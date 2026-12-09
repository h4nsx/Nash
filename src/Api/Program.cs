using System.IO.Compression;
using System.Security.Claims;
using System.Text;
using Api.Middleware;
using Application.Common.Interfaces;
using Infrastructure;
using Infrastructure.Hubs;
using Infrastructure.Identity;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.ResponseCompression;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.IdentityModel.Tokens;

// Auto-load local .env (without overriding existing process environment variables)
LoadDotEnvIfPresent();

var builder = WebApplication.CreateBuilder(args);

static void LoadDotEnvIfPresent()
{
    var dir = new DirectoryInfo(Directory.GetCurrentDirectory());
    for (var i = 0; i < 4 && dir != null; i++, dir = dir.Parent)
    {
        var envPath = Path.Combine(dir.FullName, ".env");
        if (!File.Exists(envPath)) continue;

        foreach (var rawLine in File.ReadAllLines(envPath))
        {
            var line = rawLine.Trim();
            if (string.IsNullOrEmpty(line) || line.StartsWith('#')) continue;
            var eqIdx = line.IndexOf('=');
            if (eqIdx <= 0) continue;

            var key = line[..eqIdx].Trim();
            var value = line[(eqIdx + 1)..].Trim();
            if ((value.StartsWith('"') && value.EndsWith('"')) || (value.StartsWith('\'') && value.EndsWith('\'')))
            {
                value = value[1..^1];
            }
            if (string.IsNullOrEmpty(Environment.GetEnvironmentVariable(key)))
            {
                Environment.SetEnvironmentVariable(key, value);
            }
        }
        break;
    }
}

// Controllers
builder.Services.AddControllers();

// Response Compression (Brotli + Gzip)
builder.Services.AddResponseCompression(options =>
{
    options.EnableForHttps = true;
    options.Providers.Add<BrotliCompressionProvider>();
    options.Providers.Add<GzipCompressionProvider>();
});
builder.Services.Configure<BrotliCompressionProviderOptions>(o => o.Level = CompressionLevel.Fastest);
builder.Services.Configure<GzipCompressionProviderOptions>(o => o.Level = CompressionLevel.Fastest);

// Bounded Output Caching (32 MB ceiling for 256MB Fly.io VM)
builder.Services.AddOutputCache(options =>
{
    options.SizeLimit = 32 * 1024 * 1024;
    options.MaximumBodySize = 512 * 1024;
    options.UseCaseSensitivePaths = false;

    options.AddPolicy("PublicSkills", p => p.Expire(TimeSpan.FromMinutes(10)).Tag("skills"));
    options.AddPolicy("PublicCms", p => p.Expire(TimeSpan.FromMinutes(5)).SetVaryByQuery("category", "pageType").Tag("cms"));
    options.AddPolicy("PublicSettings", p => p.Expire(TimeSpan.FromMinutes(15)).Tag("settings"));
    options.AddPolicy("PublicCatalog", p => p.Expire(TimeSpan.FromSeconds(60)).SetVaryByQuery("skill", "search", "page", "pageSize").Tag("catalog"));
});

// Clean Architecture Infrastructure Layer
builder.Services.AddInfrastructureServices(builder.Configuration);

// Authentication & JWT
var jwtSecret = builder.Configuration["Jwt:Secret"];
if (string.IsNullOrWhiteSpace(jwtSecret) || Encoding.UTF8.GetByteCount(jwtSecret) < 32)
{
    throw new InvalidOperationException("Jwt:Secret must be configured and at least 32 UTF-8 bytes.");
}
if (!builder.Environment.IsDevelopment() && jwtSecret.Contains("dev-secret-key", StringComparison.OrdinalIgnoreCase))
{
    throw new InvalidOperationException("Development Jwt:Secret cannot be used outside the Development environment.");
}
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "nash-api",
        ValidAudience = builder.Configuration["Jwt:Audience"] ?? "nash-web",
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret))
    };
    
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var token = context.Request.Cookies["X-Access-Token"];
            if (string.IsNullOrEmpty(token) && context.HttpContext.Request.Path.StartsWithSegments("/hubs/notifications"))
            {
                token = context.Request.Query["access_token"];
            }
            if (!string.IsNullOrEmpty(token))
            {
                context.Token = token;
            }
            return Task.CompletedTask;
        },
        OnTokenValidated = async context =>
        {
            var userIdStr = context.Principal?.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(userIdStr, out var userId))
            {
                context.Fail("Invalid user identifier.");
                return;
            }

            var tokenStamp = context.Principal?.FindFirstValue("sstamp");
            var cache = context.HttpContext.RequestServices.GetService<ICacheService>();
            var cacheKey = $"auth:stamp:{userId}";

            AuthStampSnapshot? snapshot = cache != null
                ? cache.Get<AuthStampSnapshot>(cacheKey)
                : null;

            if (snapshot == null)
            {
                var db = context.HttpContext.RequestServices.GetService<AppDbContext>();
                var userManager = context.HttpContext.RequestServices.GetService<UserManager<ApplicationUser>>();
                if (db != null && userManager != null)
                {
                    var domainUser = await db.DomainUsers.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
                    if (domainUser == null)
                    {
                        context.Fail("User not found.");
                        return;
                    }
                    var appUser = await userManager.FindByIdAsync(domainUser.IdentityId);
                    if (appUser == null)
                    {
                        context.Fail("Identity user not found.");
                        return;
                    }
                    snapshot = new AuthStampSnapshot(appUser.SecurityStamp ?? string.Empty, domainUser.IsSuspended, domainUser.Role.ToString());
                    cache?.Set(cacheKey, snapshot, TimeSpan.FromSeconds(30));
                }
            }

            if (snapshot != null)
            {
                if (snapshot.IsSuspended)
                {
                    context.Fail("Account is suspended.");
                    return;
                }
                if (!string.IsNullOrEmpty(tokenStamp) && !string.Equals(snapshot.SecurityStamp, tokenStamp, StringComparison.Ordinal))
                {
                    context.Fail("Session security stamp invalidated.");
                    return;
                }
                var tokenRole = context.Principal?.FindFirstValue(ClaimTypes.Role);
                if (!string.IsNullOrEmpty(tokenRole) && !string.Equals(snapshot.Role, tokenRole, StringComparison.Ordinal))
                {
                    context.Fail("User role changed.");
                }
            }
        }
    };
});
builder.Services.AddAuthorization();

// CORS
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? ["http://localhost:3000"];
builder.Services.AddCors(options =>
{
    options.AddPolicy("DefaultCorsPolicy", policy =>
    {
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .WithExposedHeaders("X-Total-Count", "X-Page", "X-Page-Size", "X-Total-Pages")
              .AllowCredentials();
    });
});

// Health Checks
builder.Services.AddHealthChecks();

// OpenAPI / Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo
    {
        Title = "NASH API",
        Version = "v1",
        Description = "NASH Freelance Marketplace & CMS API"
    });
});

// Ensure wwwroot/uploads exists and serve /uploads explicitly
var uploadsPath = Path.Combine(builder.Environment.ContentRootPath, "wwwroot", "uploads");
Directory.CreateDirectory(uploadsPath);

var app = builder.Build();

var forwardedOptions = new ForwardedHeadersOptions
{
    ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto
};
forwardedOptions.KnownNetworks.Clear();
forwardedOptions.KnownProxies.Clear();
app.UseForwardedHeaders(forwardedOptions);

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

app.Use(async (context, next) =>
{
    context.Response.Headers.XContentTypeOptions = "nosniff";
    context.Response.Headers.XFrameOptions = "DENY";
    context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
    await next();
});

app.UseCors("DefaultCorsPolicy");

app.UseResponseCompression();

// Global Exception Handling Middleware
app.UseMiddleware<ExceptionHandlingMiddleware>();

// OpenAPI (Development only)
if (app.Environment.IsDevelopment())
{
    app.UseSwagger(c => c.SerializeAsV2 = true);
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "NASH API v1");
        c.RoutePrefix = "swagger";
    });
}

var safeInlineImageExts = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
{
    ".png", ".jpg", ".jpeg", ".webp", ".ico"
};
app.UseStaticFiles();
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(uploadsPath),
    RequestPath = "/uploads",
    ServeUnknownFileTypes = false,
    OnPrepareResponse = ctx =>
    {
        ctx.Context.Response.Headers.XContentTypeOptions = "nosniff";
        ctx.Context.Response.Headers.ContentSecurityPolicy = "default-src 'none'; img-src 'self'; style-src 'none'; sandbox";
        var ext = Path.GetExtension(ctx.File.Name);
        if (!safeInlineImageExts.Contains(ext))
        {
            ctx.Context.Response.Headers.ContentDisposition = "attachment";
        }
        ctx.Context.Response.Headers.CacheControl = "public,max-age=604800,stale-while-revalidate=86400";
    }
});

app.UseRateLimiter();

app.UseAuthentication();

app.Use(async (context, next) =>
{
    var method = context.Request.Method;
    var isStateChanging = HttpMethods.IsPost(method) || HttpMethods.IsPut(method) || HttpMethods.IsPatch(method) || HttpMethods.IsDelete(method);
    if (isStateChanging &&
        context.Request.Path.StartsWithSegments("/api/v1") &&
        !context.Request.Path.StartsWithSegments("/api/v1/payments/webhook") &&
        context.Request.Cookies.ContainsKey("X-Access-Token") &&
        !string.Equals(context.Request.Headers["X-Requested-With"], "NashWeb", StringComparison.Ordinal))
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        await context.Response.WriteAsJsonAsync(new
        {
            statusCode = 403,
            code = "CSRF_HEADER_REQUIRED",
            message = "Yêu cầu thiếu header xác thực chống CSRF."
        });
        return;
    }
    await next();
});

app.UseAuthorization();
app.UseOutputCache();

// Health Check Endpoints
app.MapHealthChecks("/health", new HealthCheckOptions
{
    ResultStatusCodes =
    {
        [HealthStatus.Healthy] = StatusCodes.Status200OK,
        [HealthStatus.Degraded] = StatusCodes.Status200OK,
        [HealthStatus.Unhealthy] = StatusCodes.Status503ServiceUnavailable
    }
});

app.MapHealthChecks("/health/ready", new HealthCheckOptions
{
    Predicate = _ => true
});

app.MapControllers();
app.MapHub<NotificationHub>("/hubs/notifications");

await Infrastructure.Identity.DatabaseSeeder.SeedProductionDataAsync(
    app.Services, app.Configuration, app.Environment.IsDevelopment());

app.Run();

// Required for WebApplicationFactory in integration tests
public partial class Program { }

internal sealed record AuthStampSnapshot(string SecurityStamp, bool IsSuspended, string Role);
