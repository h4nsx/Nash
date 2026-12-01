using System.Security.Claims;
using Api.Authorization;
using Application.Common.Interfaces;
using Application.Common.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/admin/roles")]
[Authorize(Roles = "Admin")]
public class AdminRolesController : ControllerBase
{
    private readonly IAdminRoleService _adminRoleService;

    public AdminRolesController(IAdminRoleService adminRoleService)
    {
        _adminRoleService = adminRoleService;
    }

    [HttpGet("me")]
    public async Task<ActionResult<ApiResponse<AdminMePermissionsDto>>> GetMyAdminPermissions()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        var data = await _adminRoleService.GetMyAdminPermissionsAsync(userId);
        if (data == null) return Forbid();

        return Ok(ApiResponse<AdminMePermissionsDto>.Ok(data));
    }

    [HttpGet]
    [AdminPermission("users")]
    public async Task<ActionResult<ApiResponse<List<AdminRoleDto>>>> GetRoles()
    {
        var list = await _adminRoleService.GetRolesAsync();
        return Ok(ApiResponse<List<AdminRoleDto>>.Ok(list));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<object>>> CreateRole([FromBody] UpsertAdminRoleRequest request)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        var (success, forbidden, id, code, message) = await _adminRoleService.CreateRoleAsync(userId, request);
        if (forbidden) return Forbid();
        if (!success) return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = code, Message = message });

        return Ok(ApiResponse<object>.Ok(new { Id = id, Message = message }));
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateRole(Guid id, [FromBody] UpsertAdminRoleRequest request)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        var (success, forbidden, notFound, code, message) = await _adminRoleService.UpdateRoleAsync(userId, id, request);
        if (forbidden) return Forbid();
        if (notFound) return NotFound(new ApiErrorResponse { StatusCode = 404, Code = code, Message = message });
        if (!success) return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = code, Message = message });

        return Ok(ApiResponse<object>.Ok(new { Message = message }));
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteRole(Guid id)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        var (success, forbidden, notFound, code, message) = await _adminRoleService.DeleteRoleAsync(userId, id);
        if (forbidden) return Forbid();
        if (notFound) return NotFound(new ApiErrorResponse { StatusCode = 404, Code = code, Message = message });

        return Ok(ApiResponse<object>.Ok(new { Message = message }));
    }

    [HttpGet("staff")]
    [AdminPermission("users")]
    public async Task<ActionResult<ApiResponse<List<AdminStaffDto>>>> GetStaffAccounts()
    {
        var list = await _adminRoleService.GetStaffAccountsAsync();
        return Ok(ApiResponse<List<AdminStaffDto>>.Ok(list));
    }

    [HttpPost("staff")]
    public async Task<ActionResult<ApiResponse<object>>> CreateStaffAccount([FromBody] CreateAdminStaffRequest request)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        var (success, forbidden, id, code, message) = await _adminRoleService.CreateStaffAccountAsync(userId, request);
        if (forbidden) return Forbid();
        if (!success) return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = code, Message = message });

        return Ok(ApiResponse<object>.Ok(new { Id = id, Message = message }));
    }

    [HttpPut("assign")]
    public async Task<ActionResult<ApiResponse<object>>> AssignRole([FromBody] AssignAdminRoleRequest request)
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        var (success, forbidden, notFound, code, message) = await _adminRoleService.AssignRoleAsync(userId, request);
        if (forbidden) return Forbid();
        if (notFound) return NotFound(new ApiErrorResponse { StatusCode = 404, Code = code, Message = message });

        return Ok(ApiResponse<object>.Ok(new { Message = message }));
    }
}
