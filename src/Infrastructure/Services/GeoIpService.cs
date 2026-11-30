using System.Net.Http.Json;
using Microsoft.Extensions.Caching.Memory;

namespace Infrastructure.Services;

public interface IGeoIpService
{
    Task<(string Country, string CountryCode, string City)> LookupAsync(string ipAddress);
}

public class GeoIpService : IGeoIpService
{
    private readonly IMemoryCache _cache;
    private static readonly HttpClient _http = new() { Timeout = TimeSpan.FromSeconds(2) };

    public GeoIpService(IMemoryCache cache)
    {
        _cache = cache;
    }

    public async Task<(string Country, string CountryCode, string City)> LookupAsync(string ipAddress)
    {
        if (string.IsNullOrWhiteSpace(ipAddress) || ipAddress == "::1" || ipAddress.StartsWith("127.") || ipAddress.StartsWith("192.168.") || ipAddress.StartsWith("10."))
        {
            return ("Localhost / VN", "VN", "Local");
        }

        var cacheKey = $"geoip:{ipAddress}";
        if (_cache.TryGetValue(cacheKey, out (string, string, string) cached))
        {
            return cached;
        }

        try
        {
            var res = await _http.GetFromJsonAsync<IpApiResponse>($"http://ip-api.com/json/{Uri.EscapeDataString(ipAddress)}?fields=status,country,countryCode,city");
            if (res != null && res.Status == "success")
            {
                var result = (res.Country ?? "Unknown", res.CountryCode ?? "XX", res.City ?? string.Empty);
                _cache.Set(cacheKey, result, new MemoryCacheEntryOptions
                {
                    AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(24),
                    Size = 1
                });
                return result;
            }
        }
        catch
        {
            // Never block request flow if external GeoIP lookup times out or fails
        }

        var fallback = ("Unknown", "XX", string.Empty);
        _cache.Set(cacheKey, fallback, new MemoryCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(15),
            Size = 1
        });
        return fallback;
    }

    private class IpApiResponse
    {
        public string? Status { get; set; }
        public string? Country { get; set; }
        public string? CountryCode { get; set; }
        public string? City { get; set; }
    }
}

