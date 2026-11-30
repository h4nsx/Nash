namespace Domain.Entities;

public class TrafficLog
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string IpAddress { get; set; } = string.Empty;
    public string Country { get; set; } = "Unknown";
    public string CountryCode { get; set; } = "XX";
    public string City { get; set; } = string.Empty;

    public string Path { get; set; } = "/";
    public string Method { get; set; } = "GET";
    public string Source { get; set; } = "Direct";
    public string UserAgent { get; set; } = string.Empty;
    public int StatusCode { get; set; } = 200;
    public string Notes { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

