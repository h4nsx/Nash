using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.RateLimiting;
using Application.Common.Interfaces;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using Infrastructure.Identity;
using Infrastructure.Services;
using Infrastructure.BackgroundJobs;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructureServices(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("Default");

        if (!string.IsNullOrWhiteSpace(connectionString))
        {
            var poolSize = Math.Clamp(configuration.GetValue("Database:PoolSize", 16), 4, 64);
            services.AddDbContextPool<AppDbContext>(options =>
                options.UseNpgsql(connectionString, b =>
                {
                    b.MigrationsAssembly(typeof(AppDbContext).Assembly.FullName);
                    b.UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery);
                    b.EnableRetryOnFailure(maxRetryCount: 3, maxRetryDelay: TimeSpan.FromSeconds(5), errorCodesToAdd: null);
                    b.CommandTimeout(30);
                }), poolSize: poolSize);

            services.AddScoped<IAppDbContext>(provider => provider.GetRequiredService<AppDbContext>());
            
            services.AddMemoryCache(options =>
            {
                options.SizeLimit = configuration.GetValue<long>("Cache:SizeLimit", 1024);
                options.CompactionPercentage = 0.25;
                options.ExpirationScanFrequency = TimeSpan.FromMinutes(2);
            });
            services.AddSingleton<ICacheService, MemoryCacheService>();
            
            services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

                static string GetClientIp(HttpContext ctx) =>
                    ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown";

                static string GetUserOrIp(HttpContext ctx) =>
                    ctx.User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value
                    ?? GetClientIp(ctx);

                options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(ctx =>
                    RateLimitPartition.GetFixedWindowLimiter(
                        GetClientIp(ctx),
                        _ => new FixedWindowRateLimiterOptions { PermitLimit = 120, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));

                options.AddPolicy("AuthStrict", ctx =>
                    RateLimitPartition.GetFixedWindowLimiter(
                        GetClientIp(ctx),
                        _ => new FixedWindowRateLimiterOptions { PermitLimit = 5, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));

                options.AddPolicy("PublicWrite", ctx =>
                    RateLimitPartition.GetFixedWindowLimiter(
                        GetClientIp(ctx),
                        _ => new FixedWindowRateLimiterOptions { PermitLimit = 5, Window = TimeSpan.FromMinutes(10), QueueLimit = 0 }));

                options.AddPolicy("MatchGenerate", ctx =>
                    RateLimitPartition.GetFixedWindowLimiter(
                        GetUserOrIp(ctx),
                        _ => new FixedWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
            });

            services.AddIdentityCore<ApplicationUser>(options =>
            {
                options.User.RequireUniqueEmail = true;
                options.Password.RequiredLength = 8;
                options.Password.RequireNonAlphanumeric = false;
                options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
                options.Lockout.MaxFailedAccessAttempts = 5;
                options.Lockout.AllowedForNewUsers = true;
            })
            .AddRoles<IdentityRole>()
            .AddEntityFrameworkStores<AppDbContext>()
            .AddErrorDescriber<VietnameseIdentityErrorDescriber>()
            .AddDefaultTokenProviders();

            services.Configure<DataProtectionTokenProviderOptions>(options =>
            {
                options.TokenLifespan = TimeSpan.FromMinutes(30);
            });

            services.AddSingleton<IHtmlSanitizerService, HtmlSanitizerService>();
            services.AddScoped<IJwtService, JwtService>();
            services.AddScoped<IIdentityService, IdentityService>();
            services.AddScoped<ISkillService, SkillService>();
            services.AddScoped<IProjectService, ProjectService>();
            services.AddScoped<IUserService, UserService>();
            services.AddScoped<IMatchEngineService, MatchEngineService>();
            services.AddScoped<IContractTemplateService, ContractTemplateService>();
            services.AddScoped<IHandshakeService, HandshakeService>();
            services.AddScoped<IWorkService, WorkService>();
            services.AddScoped<IPaymentService, PaymentService>();
            services.AddScoped<ISystemSettingsService, SystemSettingsService>();
            services.AddScoped<IEmailService, EmailService>();
            services.AddScoped<ICmsService, CmsService>();
            services.AddScoped<ICrmService, CrmService>();
            services.AddScoped<IAnalyticsService, AnalyticsService>();
            services.AddScoped<IAdminRoleService, AdminRoleService>();
            services.AddHttpClient<IGeoIpService, GeoIpService>(client =>
            {
                client.Timeout = TimeSpan.FromMilliseconds(1500);
            });
            services.AddScoped<IStorageService, LocalFileStorageService>();
            
            services.AddSignalR();
            services.AddScoped<IRealTimeNotificationService, RealTimeNotificationService>();
            
            services.AddHostedService<InvitationExpirationService>();
            services.AddSingleton<TrafficLogBackgroundService>();
            services.AddSingleton<ITrafficLogQueue>(sp => sp.GetRequiredService<TrafficLogBackgroundService>());
            services.AddHostedService(sp => sp.GetRequiredService<TrafficLogBackgroundService>());
            services.AddHostedService<TrafficCleanupService>();
        }

        return services;
    }
}
