using Api.Authorization;
using Application.Common.Models;
using Domain.Entities;
using Infrastructure.Persistence;
using Infrastructure.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class AnalyticsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IGeoIpService _geoIpService;

    public AnalyticsController(AppDbContext context, IGeoIpService geoIpService)
    {
        _context = context;
        _geoIpService = geoIpService;
    }

    [HttpGet("overview")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<object>>> GetAdminOverview()
    {
        var totalUsers = await _context.DomainUsers.CountAsync();
        var freelancersCount = await _context.DomainUsers.CountAsync(u => u.Role == Domain.Enums.Role.Freelancer);
        var clientsCount = await _context.DomainUsers.CountAsync(u => u.Role == Domain.Enums.Role.Client);
        var totalProjects = await _context.Projects.CountAsync();
        var activeContracts = await _context.Contracts.CountAsync(c => c.Status == Domain.Enums.ContractStatus.Active);
        var totalPaidVnd = await _context.PaymentTransactions
            .Where(p => p.Status == "Completed")
            .SumAsync(p => (decimal?)p.Amount) ?? 0m;
        var newInquiries = await _context.ContactInquiries.CountAsync(i => i.Status == "New");
        var totalTraffic = await _context.TrafficLogs.CountAsync();

        var recentInquiries = await _context.ContactInquiries
            .OrderByDescending(i => i.CreatedAt)
            .Take(5)
            .Select(i => new { i.Id, i.SenderName, i.SenderEmail, i.Subject, i.TopicName, i.Status, i.CreatedAt })
            .ToListAsync();

        var topCountries = await _context.TrafficLogs
            .GroupBy(t => t.Country)
            .Select(g => new { Country = g.Key, Count = g.Count() })
            .OrderByDescending(x => x.Count)
            .Take(5)
            .ToListAsync();

        return Ok(ApiResponse<object>.Ok(new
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
        }));
    }

    [HttpPost("track")]
    public async Task<ActionResult<ApiResponse<object>>> TrackVisit([FromBody] TrackVisitRequest request)
    {
        var ip = HttpContext.Request.Headers["Fly-Client-IP"].FirstOrDefault()
              ?? HttpContext.Request.Headers["CF-Connecting-IP"].FirstOrDefault()
              ?? HttpContext.Request.Headers["X-Forwarded-For"].FirstOrDefault()?.Split(',')[0].Trim()
              ?? HttpContext.Connection.RemoteIpAddress?.ToString()
              ?? "127.0.0.1";

        var (country, countryCode, city) = await _geoIpService.LookupAsync(ip);

        var source = string.IsNullOrWhiteSpace(request.Source) ? "Direct" : request.Source.Trim();
        var log = new TrafficLog
        {
            IpAddress = ip,
            Country = country,
            CountryCode = countryCode,
            City = city,
            Path = string.IsNullOrWhiteSpace(request.Path) ? "/" : request.Path.Trim(),
            Method = "VISIT",
            Source = source,
            UserAgent = HttpContext.Request.Headers["User-Agent"].FirstOrDefault() ?? string.Empty,
            StatusCode = 200,
            CreatedAt = DateTime.UtcNow
        };

        _context.TrafficLogs.Add(log);
        await _context.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { Tracked = true }));
    }

    [HttpGet("logs")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("analytics")]
    public async Task<ActionResult<ApiResponse<object>>> GetLogs(
        [FromQuery] string? country,
        [FromQuery] string? source,
        [FromQuery] string? search,
        [FromQuery] int limit = 100)
    {
        var query = _context.TrafficLogs.AsNoTracking().AsQueryable();

        if (!string.IsNullOrWhiteSpace(country))
            query = query.Where(t => t.Country.ToLower().Contains(country.ToLower()));

        if (!string.IsNullOrWhiteSpace(source))
            query = query.Where(t => t.Source.ToLower().Contains(source.ToLower()));

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(t =>
                t.IpAddress.ToLower().Contains(term) ||
                t.Path.ToLower().Contains(term) ||
                t.City.ToLower().Contains(term) ||
                t.Notes.ToLower().Contains(term));
        }

        var logs = await query
            .OrderByDescending(t => t.CreatedAt)
            .Take(Math.Clamp(limit, 1, 500))
            .ToListAsync();

        var totalCount = await _context.TrafficLogs.CountAsync();
        var topCountries = await _context.TrafficLogs
            .GroupBy(t => t.Country)
            .Select(g => new { Country = g.Key, Count = g.Count() })
            .OrderByDescending(x => x.Count)
            .Take(6)
            .ToListAsync();

        var topSources = await _context.TrafficLogs
            .GroupBy(t => t.Source)
            .Select(g => new { Source = g.Key, Count = g.Count() })
            .OrderByDescending(x => x.Count)
            .Take(6)
            .ToListAsync();

        return Ok(ApiResponse<object>.Ok(new
        {
            TotalLogs = totalCount,
            TopCountries = topCountries,
            TopSources = topSources,
            Logs = logs
        }));
    }

    [HttpPost("logs")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("analytics")]
    public async Task<ActionResult<ApiResponse<object>>> CreateLog([FromBody] UpsertTrafficLogRequest request)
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

        return Ok(ApiResponse<object>.Ok(new { Id = log.Id, Message = "Đã thêm bản ghi traffic." }));
    }

    [HttpPut("logs/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("analytics")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateLog(Guid id, [FromBody] UpsertTrafficLogRequest request)
    {
        var log = await _context.TrafficLogs.FindAsync(id);
        if (log == null)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy bản ghi." });

        log.Notes = request.Notes?.Trim() ?? string.Empty;
        if (!string.IsNullOrWhiteSpace(request.Source)) log.Source = request.Source.Trim();
        if (!string.IsNullOrWhiteSpace(request.Country)) log.Country = request.Country.Trim();
        await _context.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã cập nhật bản ghi." }));
    }

    [HttpDelete("logs/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("analytics")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteLog(Guid id)
    {
        var log = await _context.TrafficLogs.FindAsync(id);
        if (log == null)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy bản ghi." });

        _context.TrafficLogs.Remove(log);
        await _context.SaveChangesAsync();
        return Ok(ApiResponse<object>.Ok(new { Message = "Đã xóa bản ghi." }));
    }

    [HttpDelete("logs/purge")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("analytics")]
    public async Task<ActionResult<ApiResponse<object>>> PurgeAllLogs()
    {
        var all = await _context.TrafficLogs.ToListAsync();
        _context.TrafficLogs.RemoveRange(all);
        await _context.SaveChangesAsync();
        return Ok(ApiResponse<object>.Ok(new { Deleted = all.Count, Message = $"Đã dọn dẹp {all.Count} bản ghi traffic." }));
    }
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

