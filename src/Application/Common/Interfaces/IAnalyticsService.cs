namespace Application.Common.Interfaces;

public interface IAnalyticsService
{
    Task<AdminOverviewDto> GetAdminOverviewAsync();
    Task<TrafficLogsResponseDto> GetLogsAsync(string? country, string? source, string? search, int limit = 100);
    Task<(bool Success, Guid Id, string[] Errors)> CreateLogAsync(UpsertTrafficLogRequest request);
    Task<(bool Found, string[] Errors)> UpdateLogAsync(Guid id, UpsertTrafficLogRequest request);
    Task<bool> DeleteLogAsync(Guid id);
    Task<int> PurgeAllLogsAsync();
}

public class AdminOverviewDto
{
    public int TotalUsers { get; set; }
    public int FreelancersCount { get; set; }
    public int ClientsCount { get; set; }
    public int TotalProjects { get; set; }
    public int ActiveContracts { get; set; }
    public decimal TotalPaidVnd { get; set; }
    public int NewInquiries { get; set; }
    public int TotalTraffic { get; set; }
    public List<RecentInquirySummaryDto> RecentInquiries { get; set; } = new();
    public List<CountryStatDto> TopCountries { get; set; } = new();
}

public class RecentInquirySummaryDto
{
    public Guid Id { get; set; }
    public string SenderName { get; set; } = string.Empty;
    public string SenderEmail { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string TopicName { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class CountryStatDto
{
    public string Country { get; set; } = string.Empty;
    public int Count { get; set; }
}

public class SourceStatDto
{
    public string Source { get; set; } = string.Empty;
    public int Count { get; set; }
}

public class TrafficLogDto
{
    public Guid Id { get; set; }
    public string IpAddress { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string CountryCode { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Path { get; set; } = string.Empty;
    public string Method { get; set; } = string.Empty;
    public string Source { get; set; } = string.Empty;
    public string UserAgent { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public int StatusCode { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class TrafficLogsResponseDto
{
    public int TotalLogs { get; set; }
    public List<CountryStatDto> TopCountries { get; set; } = new();
    public List<SourceStatDto> TopSources { get; set; } = new();
    public List<TrafficLogDto> Logs { get; set; } = new();
}

public class TrackVisitRequest
{
    public string Path { get; set; } = "/";
    public string Source { get; set; } = "Direct";
}

public class UpsertTrafficLogRequest
{
    public string IpAddress { get; set; } = string.Empty;
    public string? Country { get; set; }
    public string? CountryCode { get; set; }
    public string? City { get; set; }
    public string? Path { get; set; }
    public string? Method { get; set; }
    public string? Source { get; set; }
    public string? Notes { get; set; }
}
