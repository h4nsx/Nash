using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Builder;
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
            services.AddDbContextPool<AppDbContext>(options =>
                options.UseNpgsql(connectionString, b =>
                {
                    b.MigrationsAssembly(typeof(AppDbContext).Assembly.FullName);
                    b.UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery);
                    b.EnableRetryOnFailure(maxRetryCount: 3, maxRetryDelay: TimeSpan.FromSeconds(5), errorCodesToAdd: null);
                    b.CommandTimeout(30);
                }), poolSize: 64);

            services.AddScoped<IAppDbContext>(provider => provider.GetRequiredService<AppDbContext>());
            
            services.AddMemoryCache(options =>
            {
                options.SizeLimit = 4096;
                options.CompactionPercentage = 0.25;
                options.ExpirationScanFrequency = TimeSpan.FromMinutes(2);
            });
            services.AddSingleton<ICacheService, MemoryCacheService>();
            
            services.AddRateLimiter(options =>
            {
                options.AddFixedWindowLimiter("Strict", opt =>
                {
                    opt.Window = TimeSpan.FromMinutes(1);
                    opt.PermitLimit = 5;
                    opt.QueueLimit = 0;
                });
                
                options.AddFixedWindowLimiter("Global", opt =>
                {
                    opt.Window = TimeSpan.FromMinutes(1);
                    opt.PermitLimit = 100;
                    opt.QueueLimit = 2;
                });
            });

            services.AddIdentityCore<ApplicationUser>(options => 
            {
                options.User.RequireUniqueEmail = true;
                options.Password.RequireNonAlphanumeric = false;
                options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
                options.Lockout.MaxFailedAccessAttempts = 5;
                options.Lockout.AllowedForNewUsers = true;
            })
            .AddRoles<IdentityRole>()
            .AddEntityFrameworkStores<AppDbContext>();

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
            services.AddScoped<IGeoIpService, GeoIpService>();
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
