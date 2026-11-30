using System.IO.Compression;
using System.Text;
using Api.Middleware;
using Infrastructure;
using Infrastructure.Hubs;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.ResponseCompression;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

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
    options.AddPolicy("PublicCatalog", p => p.Expire(TimeSpan.FromSeconds(60)).SetVaryByQuery("skill", "search").Tag("catalog"));
});

// Clean Architecture Infrastructure Layer
builder.Services.AddInfrastructureServices(builder.Configuration);

// Authentication & JWT
var jwtSecret = builder.Configuration["Jwt:Secret"] ?? throw new InvalidOperationException("Jwt:Secret missing");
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
            if (!string.IsNullOrEmpty(token))
            {
                context.Token = token;
            }
            return Task.CompletedTask;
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

app.UseCors("DefaultCorsPolicy");

app.UseResponseCompression();

// Global Exception Handling Middleware
app.UseMiddleware<ExceptionHandlingMiddleware>();

// OpenAPI
app.UseSwagger(c => c.SerializeAsV2 = true);
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "NASH API v1");
    c.RoutePrefix = "swagger";
});

app.UseStaticFiles();
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(uploadsPath),
    RequestPath = "/uploads",
    OnPrepareResponse = ctx =>
    {
        ctx.Context.Response.Headers.CacheControl = "public,max-age=604800,stale-while-revalidate=86400";
    }
});

app.UseRateLimiter();

app.UseAuthentication();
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

await Infrastructure.Identity.DatabaseSeeder.SeedProductionDataAsync(app.Services, app.Configuration);

app.Run();

// Required for WebApplicationFactory in integration tests
public partial class Program { }
