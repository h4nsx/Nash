using Application.Common.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Infrastructure.Services;

public class AnalyticsService : IAnalyticsService
{
    private readonly AppDbContext _context;
    private readonly IGeoIpService _geoIpService;
    private readonly IMemoryCache _cache;

    private sealed record TrafficSummaryCache(
        int TotalLogs,
        List<CountryStatDto> TopCountries,
        List<SourceStatDto> TopSources);

    public AnalyticsService(
        AppDbContext context,
        IGeoIpService geoIpService,
        IMemoryCache cache)
    {
        _context = context;
        _geoIpService = geoIpService;
        _cache = cache;
    }

    public async Task<AdminOverviewDto> GetAdminOverviewAsync()
    {
        const string cacheKey = "analytics:admin-overview";
        if (_cache.TryGetValue(cacheKey, out AdminOverviewDto? cached) && cached != null)
        {
            return cached;
        }

        var roleCounts = await _context.DomainUsers
            .AsNoTracking()
            .GroupBy(u => u.Role)
            .Select(g => new { Role = g.Key, Count = g.Count() })
            .ToListAsync();

        var totalUsers = roleCounts.Sum(x => x.Count);
        var freelancersCount = roleCounts.FirstOrDefault(x => x.Role == Role.Freelancer)?.Count ?? 0;
        var clientsCount = roleCounts.FirstOrDefault(x => x.Role == Role.Client)?.Count ?? 0;

        var totalProjects = await _context.Projects.AsNoTracking().CountAsync();
        var activeContracts = await _context.Contracts.AsNoTracking().CountAsync(c => c.Status == ContractStatus.Active);
        var totalPaidVnd = await _context.PaymentTransactions
            .AsNoTracking()
            .Where(p => p.Status == "Completed")
            .SumAsync(p => (decimal?)p.Amount) ?? 0m;
        var newInquiries = await _context.ContactInquiries.AsNoTracking().CountAsync(i => i.Status == "New");
        var totalTraffic = await _context.TrafficLogs.AsNoTracking().CountAsync();

        var recentInquiries = await _context.ContactInquiries
            .AsNoTracking()
            .OrderByDescending(i => i.CreatedAt)
            .Take(5)
            .Select(i => new RecentInquirySummaryDto
            {
                Id = i.Id,
                SenderName = i.SenderName,
                SenderEmail = i.SenderEmail,
                Subject = i.Subject,
                TopicName = i.TopicName,
                Status = i.Status,
                CreatedAt = i.CreatedAt
            })
            .ToListAsync();

        var topCountries = await _context.TrafficLogs
            .AsNoTracking()
            .GroupBy(t => t.Country)
            .Select(g => new CountryStatDto { Country = g.Key, Count = g.Count() })
            .OrderByDescending(x => x.Count)
            .Take(5)
            .ToListAsync();

        var overview = new AdminOverviewDto
        {
            TotalUsers = totalUsers,
            FreelancersCount = freelancersCount,
            ClientsCount = clientsCount,
            TotalProjects = totalProjects,
            ActiveContracts = activeContracts,
            TotalPaidVnd = totalPaidVnd,
            NewInquiries = newInquiries,
            TotalTraffic = totalTraffic,
            RecentInquiries = recentInquiries,
            TopCountries = topCountries
        };

        _cache.Set(cacheKey, overview, new MemoryCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(45),
            Size = 2
        });

        return overview;
    }

    public async Task<TrafficLogsResponseDto> GetLogsAsync(string? country, string? source, string? search, int limit = 100)
    {
        var query = _context.TrafficLogs.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(country))
        {
            var countryPattern = $"%{country.Trim()}%";
            query = query.Where(t => EF.Functions.ILike(t.Country, countryPattern));
        }

        if (!string.IsNullOrWhiteSpace(source))
        {
            var sourcePattern = $"%{source.Trim()}%";
            query = query.Where(t => EF.Functions.ILike(t.Source, sourcePattern));
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{search.Trim()}%";
            query = query.Where(t =>
                EF.Functions.ILike(t.IpAddress, pattern) ||
                EF.Functions.ILike(t.Path, pattern) ||
                EF.Functions.ILike(t.City, pattern) ||
                EF.Functions.ILike(t.Notes, pattern));
        }

        var logs = await query
            .OrderByDescending(t => t.CreatedAt)
            .Take(Math.Clamp(limit, 1, 500))
            .Select(t => new TrafficLogDto
            {
                Id = t.Id,
                IpAddress = t.IpAddress,
                Country = t.Country,
                CountryCode = t.CountryCode,
                City = t.City,
                Path = t.Path,
                Method = t.Method,
                Source = t.Source,
                UserAgent = t.UserAgent,
                Notes = t.Notes,
                StatusCode = t.StatusCode,
                CreatedAt = t.CreatedAt
            })
            .ToListAsync();

        const string summaryCacheKey = "analytics:logs-summary";
        if (!_cache.TryGetValue(summaryCacheKey, out TrafficSummaryCache? summary) || summary == null)
        {
            var totalCount = await _context.TrafficLogs.AsNoTracking().CountAsync();
            var topCountries = await _context.TrafficLogs
                .AsNoTracking()
                .GroupBy(t => t.Country)
                .Select(g => new CountryStatDto { Country = g.Key, Count = g.Count() })
                .OrderByDescending(x => x.Count)
                .Take(6)
                .ToListAsync();

            var topSources = await _context.TrafficLogs
                .AsNoTracking()
                .GroupBy(t => t.Source)
                .Select(g => new SourceStatDto { Source = g.Key, Count = g.Count() })
                .OrderByDescending(x => x.Count)
                .Take(6)
                .ToListAsync();

            summary = new TrafficSummaryCache(totalCount, topCountries, topSources);
            _cache.Set(summaryCacheKey, summary, new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromSeconds(30),
                Size = 1
            });
        }

        return new TrafficLogsResponseDto
        {
            TotalLogs = summary.TotalLogs,
            TopCountries = summary.TopCountries,
            TopSources = summary.TopSources,
            Logs = logs
        };
    }

    public async Task<(bool Success, Guid Id, string[] Errors)> CreateLogAsync(UpsertTrafficLogRequest request)
    {
        var (country, countryCode, city) = string.IsNullOrWhiteSpace(request.Country)
            ? await _geoIpService.LookupAsync(request.IpAddress)
            : (request.Country, request.CountryCode ?? "XX", request.City ?? string.Empty);

        var log = new TrafficLog
        {
            IpAddress = request.IpAddress.Trim(),
            Country = country,
            CountryCode = countryCode,
            City = city,
            Path = request.Path?.Trim() ?? "/",
            Method = request.Method?.Trim() ?? "MANUAL",
            Source = request.Source?.Trim() ?? "Manual",
            Notes = request.Notes?.Trim() ?? string.Empty,
            StatusCode = 200,
            CreatedAt = DateTime.UtcNow
        };

        _context.TrafficLogs.Add(log);
        await _context.SaveChangesAsync();
        _cache.Remove("analytics:logs-summary");
        _cache.Remove("analytics:admin-overview");

        return (true, log.Id, Array.Empty<string>());
    }

    public async Task<(bool Found, string[] Errors)> UpdateLogAsync(Guid id, UpsertTrafficLogRequest request)
    {
        var log = await _context.TrafficLogs.FindAsync(id);
        if (log == null) return (false, new[] { "Không tìm thấy bản ghi." });

        log.Notes = request.Notes?.Trim() ?? string.Empty;
        if (!string.IsNullOrWhiteSpace(request.Source)) log.Source = request.Source.Trim();
        if (!string.IsNullOrWhiteSpace(request.Country)) log.Country = request.Country.Trim();
        await _context.SaveChangesAsync();
        _cache.Remove("analytics:logs-summary");

        return (true, Array.Empty<string>());
    }

    public async Task<bool> DeleteLogAsync(Guid id)
    {
        var log = await _context.TrafficLogs.FindAsync(id);
        if (log == null) return false;

        _context.TrafficLogs.Remove(log);
        await _context.SaveChangesAsync();
        _cache.Remove("analytics:logs-summary");
        _cache.Remove("analytics:admin-overview");
        return true;
    }

    public async Task<int> PurgeAllLogsAsync()
    {
        var deleted = await _context.TrafficLogs.ExecuteDeleteAsync();
        _cache.Remove("analytics:logs-summary");
        _cache.Remove("analytics:admin-overview");
        return deleted;
    }
}
