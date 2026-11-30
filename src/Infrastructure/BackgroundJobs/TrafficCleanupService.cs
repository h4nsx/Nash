using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Infrastructure.BackgroundJobs;

public class TrafficCleanupService : BackgroundService
{
    private readonly IServiceProvider _serviceProvider;
    private readonly ILogger<TrafficCleanupService> _logger;

    public TrafficCleanupService(IServiceProvider serviceProvider, ILogger<TrafficCleanupService> logger)
    {
        _serviceProvider = serviceProvider;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // Purge old-month traffic logs on the 1st day of each month
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await PurgePreviousMonthsLogsAsync(stoppingToken);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during monthly TrafficLog cleanup.");
            }

            await Task.Delay(TimeSpan.FromHours(6), stoppingToken);
        }
    }

    public async Task<int> PurgePreviousMonthsLogsAsync(CancellationToken cancellationToken = default)
    {
        var now = DateTime.UtcNow;
        if (now.Day != 1) return 0;

        var startOfMonth = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        using var scope = _serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var oldLogs = await context.TrafficLogs
            .Where(t => t.CreatedAt < startOfMonth)
            .ToListAsync(cancellationToken);

        if (oldLogs.Count == 0) return 0;

        context.TrafficLogs.RemoveRange(oldLogs);
        await context.SaveChangesAsync(cancellationToken);
        _logger.LogInformation("Purged {Count} TrafficLogs from previous months on 1st of month.", oldLogs.Count);
        return oldLogs.Count;
    }
}

