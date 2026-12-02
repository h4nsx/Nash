using Api.Authorization;
using Application.Common.Interfaces;
using Application.Common.Models;
using Infrastructure.BackgroundJobs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class AnalyticsController : ControllerBase
{
    private readonly IAnalyticsService _analyticsService;
    private readonly ITrafficLogQueue _trafficQueue;

    public AnalyticsController(
        IAnalyticsService analyticsService,
        ITrafficLogQueue trafficQueue)
    {
        _analyticsService = analyticsService;
        _trafficQueue = trafficQueue;
    }

    [HttpGet("overview")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("analytics")]
    public async Task<ActionResult<ApiResponse<AdminOverviewDto>>> GetAdminOverview()
    {
        var overview = await _analyticsService.GetAdminOverviewAsync();
        return Ok(ApiResponse<AdminOverviewDto>.Ok(overview));
    }

    [HttpPost("track")]
    public ActionResult<ApiResponse<object>> TrackVisit([FromBody] TrackVisitRequest request)
    {
        var ip = HttpContext.Request.Headers["Fly-Client-IP"].FirstOrDefault()
              ?? HttpContext.Request.Headers["CF-Connecting-IP"].FirstOrDefault()
              ?? HttpContext.Request.Headers["X-Forwarded-For"].FirstOrDefault()?.Split(',')[0].Trim()
              ?? HttpContext.Connection.RemoteIpAddress?.ToString()
              ?? "127.0.0.1";

        var source = string.IsNullOrWhiteSpace(request.Source) ? "Direct" : request.Source.Trim();
        var path = string.IsNullOrWhiteSpace(request.Path) ? "/" : request.Path.Trim();
        var userAgent = HttpContext.Request.Headers["User-Agent"].FirstOrDefault() ?? string.Empty;

        _trafficQueue.TryEnqueue(new TrafficLogEvent(ip, path, source, userAgent, DateTime.UtcNow));

        return Ok(ApiResponse<object>.Ok(new { Tracked = true }));
    }

    [HttpGet("logs")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("analytics")]
    public async Task<ActionResult<ApiResponse<TrafficLogsResponseDto>>> GetLogs(
        [FromQuery] string? country,
        [FromQuery] string? source,
        [FromQuery] string? search,
        [FromQuery] int limit = 100)
    {
        var logs = await _analyticsService.GetLogsAsync(country, source, search, limit);
        return Ok(ApiResponse<TrafficLogsResponseDto>.Ok(logs));
    }

    [HttpPost("logs")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("analytics")]
    public async Task<ActionResult<ApiResponse<object>>> CreateLog([FromBody] UpsertTrafficLogRequest request)
    {
        var (_, id, _) = await _analyticsService.CreateLogAsync(request);
        return Ok(ApiResponse<object>.Ok(new { Id = id, Message = "Đã thêm bản ghi traffic." }));
    }

    [HttpPut("logs/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("analytics")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateLog(Guid id, [FromBody] UpsertTrafficLogRequest request)
    {
        var (found, _) = await _analyticsService.UpdateLogAsync(id, request);
        if (!found)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy bản ghi." });

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã cập nhật bản ghi." }));
    }

    [HttpDelete("logs/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("analytics")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteLog(Guid id)
    {
        var found = await _analyticsService.DeleteLogAsync(id);
        if (!found)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy bản ghi." });

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã xóa bản ghi." }));
    }

    [HttpDelete("logs/purge")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("analytics")]
    public async Task<ActionResult<ApiResponse<object>>> PurgeAllLogs()
    {
        var deleted = await _analyticsService.PurgeAllLogsAsync();
        return Ok(ApiResponse<object>.Ok(new { Deleted = deleted, Message = $"Đã dọn dẹp {deleted} bản ghi traffic." }));
    }
}
