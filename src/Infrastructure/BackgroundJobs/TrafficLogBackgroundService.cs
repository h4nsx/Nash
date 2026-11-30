using System.Threading.Channels;
using Domain.Entities;
using Infrastructure.Persistence;
using Infrastructure.Services;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Infrastructure.BackgroundJobs;

public sealed record TrafficLogEvent(
    string IpAddress,
    string Path,
    string Source,
    string UserAgent,
    DateTime CreatedAt);

public interface ITrafficLogQueue
{
    bool TryEnqueue(TrafficLogEvent item);
}

public sealed class TrafficLogBackgroundService : BackgroundService, ITrafficLogQueue
{
    private readonly Channel<TrafficLogEvent> _channel;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<TrafficLogBackgroundService> _logger;

    public TrafficLogBackgroundService(
        IServiceScopeFactory scopeFactory,
        ILogger<TrafficLogBackgroundService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
        _channel = Channel.CreateBounded<TrafficLogEvent>(new BoundedChannelOptions(500)
        {
            FullMode = BoundedChannelFullMode.DropOldest,
            SingleReader = true
        });
    }

    public bool TryEnqueue(TrafficLogEvent item) => _channel.Writer.TryWrite(item);

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var batch = new List<TrafficLogEvent>(32);

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                if (!await _channel.Reader.WaitToReadAsync(stoppingToken))
                    break;

                while (batch.Count < 32 && _channel.Reader.TryRead(out var item))
                {
                    batch.Add(item);
                }

                if (batch.Count == 0) continue;

                using var scope = _scopeFactory.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
                var geoIp = scope.ServiceProvider.GetRequiredService<IGeoIpService>();

                var logs = new List<TrafficLog>(batch.Count);
                foreach (var ev in batch)
                {
                    var (country, countryCode, city) = await geoIp.LookupAsync(ev.IpAddress);
                    logs.Add(new TrafficLog
                    {
                        IpAddress = ev.IpAddress,
                        Country = country,
                        CountryCode = countryCode,
                        City = city,
                        Path = ev.Path,
                        Method = "VISIT",
                        Source = ev.Source,
                        UserAgent = ev.UserAgent,
                        StatusCode = 200,
                        CreatedAt = ev.CreatedAt
                    });
                }

                db.TrafficLogs.AddRange(logs);
                await db.SaveChangesAsync(stoppingToken);
                batch.Clear();
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                break;
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to flush batched traffic logs.");
                batch.Clear();
                await Task.Delay(TimeSpan.FromSeconds(5), stoppingToken);
            }
        }
    }
}

