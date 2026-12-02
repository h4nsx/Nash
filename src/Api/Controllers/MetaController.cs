using Application.Common.Interfaces;
using Application.Common.Models;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class MetaController : ControllerBase
{
    private readonly ISystemSettingsService _settingsService;

    public MetaController(ISystemSettingsService settingsService)
    {
        _settingsService = settingsService;
    }

    [HttpGet]
    public ActionResult<ApiResponse<object>> GetMeta()
    {
        var meta = new
        {
            Service = "NASH API",
            Version = "1.0.0",
            Timestamp = DateTime.UtcNow
        };

        return Ok(ApiResponse<object>.Ok(meta, requestId: HttpContext.TraceIdentifier));
    }

    [HttpGet("keep-alive")]
    public async Task<ActionResult<ApiResponse<object>>> GetKeepAliveStatus()
    {
        var raw = await _settingsService.GetRawSettingsAsync();
        var enabled = !raw.TryGetValue("System:KeepAliveEnabled", out var val)
                      || !string.Equals(val, "false", StringComparison.OrdinalIgnoreCase);

        return Ok(ApiResponse<object>.Ok(new { Enabled = enabled }));
    }
}
