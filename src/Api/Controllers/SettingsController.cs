using Api.Authorization;
using Application.Common.Interfaces;
using Application.Common.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class SettingsController : ControllerBase
{
    private readonly ISystemSettingsService _settingsService;
    private readonly IEmailService _emailService;
    private readonly IOutputCacheStore? _outputCache;

    public SettingsController(ISystemSettingsService settingsService, IEmailService emailService, IOutputCacheStore? outputCache = null)
    {
        _settingsService = settingsService;
        _emailService = emailService;
        _outputCache = outputCache;
    }

    [HttpGet]
    [OutputCache(PolicyName = "PublicSettings")]
    [ResponseCache(Duration = 900, Location = ResponseCacheLocation.Any, VaryByHeader = "Accept-Encoding")]
    public async Task<ActionResult<ApiResponse<Dictionary<string, string>>>> GetSettings()
    {
        var settings = await _settingsService.GetPublicSettingsAsync();
        return Ok(ApiResponse<Dictionary<string, string>>.Ok(settings));
    }

    [HttpGet("public")]
    [OutputCache(PolicyName = "PublicSettings")]
    [ResponseCache(Duration = 900, Location = ResponseCacheLocation.Any, VaryByHeader = "Accept-Encoding")]
    public async Task<ActionResult<ApiResponse<Dictionary<string, string>>>> GetPublicSettings()
    {
        var settings = await _settingsService.GetPublicSettingsAsync();
        return Ok(ApiResponse<Dictionary<string, string>>.Ok(settings));
    }

    [HttpGet("admin")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("settings")]
    public async Task<ActionResult<ApiResponse<Dictionary<string, string>>>> GetAdminSettings()
    {
        var settings = await _settingsService.GetAdminSettingsAsync();
        return Ok(ApiResponse<Dictionary<string, string>>.Ok(settings));
    }

    [HttpPut]
    [Authorize(Roles = "Admin")]
    [AdminPermission("settings")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateSetting([FromBody] UpdateSettingRequest request)
    {
        var (success, errors) = await _settingsService.UpdateSettingAsync(request.Key, request.Value);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "UPDATE_SETTING_FAILED", Message = errors.FirstOrDefault() ?? "Cập nhật cài đặt thất bại." });
        }

        if (_outputCache != null) await _outputCache.EvictByTagAsync("settings", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật cài đặt thành công." }));
    }

    [HttpPut("batch")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("settings")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateSettingsBatch([FromBody] Dictionary<string, string> settings)
    {
        var (success, errors) = await _settingsService.UpdateSettingsBatchAsync(settings);
        if (!success)
        {
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "UPDATE_SETTINGS_FAILED", Message = errors.FirstOrDefault() ?? "Cập nhật cài đặt thất bại." });
        }

        if (_outputCache != null) await _outputCache.EvictByTagAsync("settings", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new { Message = "Đã lưu toàn bộ cấu hình hệ thống." }));
    }

    [HttpPost("smtp-test")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("settings")]
    public async Task<ActionResult<ApiResponse<object>>> SendTestEmail([FromBody] SmtpTestRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.ToEmail))
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "INVALID_EMAIL", Message = "Vui lòng nhập email nhận thử nghiệm." });

        var (success, error) = await _emailService.SendEmailAsync(
            request.ToEmail,
            "[NASH] Kiểm tra kết nối máy chủ SMTP",
            "<h3>Kết nối SMTP thành công!</h3><p>Email này được gửi tự động từ trang quản trị <strong>NASH Admin Settings</strong>.</p>");

        if (!success)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "SMTP_TEST_FAILED", Message = error ?? "Không thể gửi email thử nghiệm." });

        return Ok(ApiResponse<object>.Ok(new { Message = $"Đã gửi email thử nghiệm tới {request.ToEmail}." }));
    }
}

public class UpdateSettingRequest
{
    public string Key { get; set; } = string.Empty;
    public string Value { get; set; } = string.Empty;
}

public class SmtpTestRequest
{
    public string ToEmail { get; set; } = string.Empty;
}
