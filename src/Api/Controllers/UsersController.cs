using Api.Authorization;
using Api.Helpers;
using Application.Common.Interfaces;
using Application.Common.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using System.Security.Claims;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;
    private readonly IOutputCacheStore? _outputCache;

    public UsersController(IUserService userService, IOutputCacheStore? outputCache = null)
    {
        _userService = userService;
        _outputCache = outputCache;
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("users")]
    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<UserDto>>>> GetAllUsers([FromQuery] int page = 1, [FromQuery] int pageSize = 100)
    {
        var result = await _userService.GetAllUsersAsync(page, pageSize);
        this.SetPaginationHeaders(result);
        return Ok(ApiResponse<List<UserDto>>.Ok(result.Items));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("users")]
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateUser(Guid id, [FromBody] UpdateUserDto request)
    {
        var actorIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        Guid? actorUserId = Guid.TryParse(actorIdStr, out var parsedActor) ? parsedActor : null;

        var (success, errors) = await _userService.UpdateUserAsync(id, request, actorUserId);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse 
            { 
                StatusCode = 400, 
                Code = "UPDATE_USER_FAILED", 
                Message = errors.FirstOrDefault() ?? "Không thể cập nhật người dùng." 
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật người dùng thành công." }));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("users")]
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteUser(Guid id)
    {
        var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (currentUserId == id.ToString())
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "CANNOT_DELETE_SELF",
                Message = "Không thể tự xóa tài khoản quản trị đang đăng nhập."
            });
        }

        Guid? actorUserId = Guid.TryParse(currentUserId, out var parsedActor) ? parsedActor : null;
        var (success, errors) = await _userService.DeleteUserAsync(id, actorUserId);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse 
            { 
                StatusCode = 400, 
                Code = "DELETE_USER_FAILED", 
                Message = errors.FirstOrDefault() ?? "Không thể xóa người dùng." 
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Xóa người dùng thành công." }));
    }

    [Authorize(Roles = "Freelancer")]
    [HttpGet("me/profile")]
    public async Task<ActionResult<ApiResponse<FreelancerProfileDto>>> GetMyProfile()
    {
        var userId = User.FindFirstValue(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var profile = await _userService.GetFreelancerProfileAsync(userId);
        if (profile == null)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "PROFILE_NOT_FOUND", Message = "Không tìm thấy hồ sơ." });

        return Ok(ApiResponse<FreelancerProfileDto>.Ok(profile));
    }

    [Authorize(Roles = "Freelancer")]
    [HttpPut("me/profile")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateMyProfile([FromBody] UpdateFreelancerProfileDto request)
    {
        var userId = User.FindFirstValue(System.Security.Claims.ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var result = await _userService.UpdateFreelancerProfileAsync(userId, request);

        if (!result.Success)
        {
            return BadRequest(new ApiErrorResponse 
            { 
                StatusCode = 400, 
                Code = "UPDATE_PROFILE_FAILED", 
                Message = result.Errors.FirstOrDefault() ?? "Không thể cập nhật hồ sơ." 
            });
        }

        if (_outputCache != null) await _outputCache.EvictByTagAsync("catalog", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật hồ sơ thành công." }));
    }

    [Authorize(Roles = "Freelancer")]
    [HttpPatch("me/availability")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateMyAvailability([FromBody] UpdateAvailabilityDto request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var (success, errors) = await _userService.UpdateAvailabilityAsync(userId, request.IsAvailable);
        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "UPDATE_AVAILABILITY_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể cập nhật trạng thái sẵn sàng."
            });
        }

        if (_outputCache != null) await _outputCache.EvictByTagAsync("catalog", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật trạng thái sẵn sàng thành công.", IsAvailable = request.IsAvailable }));
    }

    [Authorize(Roles = "Freelancer")]
    [HttpPut("me/banking")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateMyBanking([FromBody] UpdateBankingDto request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var (success, errors) = await _userService.UpdateBankingAsync(userId, request);
        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "UPDATE_BANKING_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể cập nhật thông tin ngân hàng."
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật thông tin tài khoản nhận thanh toán thành công." }));
    }

    [HttpGet("freelancers")]
    [OutputCache(PolicyName = "PublicCatalog")]
    [ResponseCache(Duration = 60, Location = ResponseCacheLocation.Any, VaryByHeader = "Accept-Encoding")]
    public async Task<ActionResult<ApiResponse<List<PublicFreelancerDto>>>> GetPublicFreelancers(
        [FromQuery] string? skill,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 100)
    {
        var result = await _userService.GetPublicFreelancersAsync(skill, search, page, pageSize);
        this.SetPaginationHeaders(result);
        return Ok(ApiResponse<List<PublicFreelancerDto>>.Ok(result.Items));
    }

    [HttpGet("freelancers/{id}")]
    public async Task<ActionResult<ApiResponse<PublicFreelancerDto>>> GetPublicFreelancerById(Guid id)
    {
        var freelancer = await _userService.GetPublicFreelancerByIdAsync(id);
        if (freelancer == null)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "FREELANCER_NOT_FOUND", Message = "Không tìm thấy hồ sơ ứng viên." });

        return Ok(ApiResponse<PublicFreelancerDto>.Ok(freelancer));
    }

    [Authorize(Roles = "Client")]
    [HttpGet("me/client-profile")]
    public async Task<ActionResult<ApiResponse<ClientProfileDto>>> GetMyClientProfile()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var profile = await _userService.GetClientProfileAsync(userId);
        if (profile == null)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "CLIENT_PROFILE_NOT_FOUND", Message = "Không tìm thấy hồ sơ doanh nghiệp." });

        return Ok(ApiResponse<ClientProfileDto>.Ok(profile));
    }

    [Authorize(Roles = "Client")]
    [HttpPut("me/client-profile")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateMyClientProfile([FromBody] UpdateClientProfileDto request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var (success, errors) = await _userService.UpdateClientProfileAsync(userId, request);
        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "UPDATE_CLIENT_PROFILE_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể cập nhật hồ sơ doanh nghiệp."
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật hồ sơ doanh nghiệp thành công." }));
    }

    [HttpGet("clients/{id}")]
    public async Task<ActionResult<ApiResponse<PublicClientDto>>> GetPublicClientById(Guid id)
    {
        var client = await _userService.GetPublicClientByIdAsync(id);
        if (client == null)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "CLIENT_NOT_FOUND", Message = "Không tìm thấy hồ sơ khách hàng." });

        return Ok(ApiResponse<PublicClientDto>.Ok(client));
    }
}
