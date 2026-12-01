using System.Security.Claims;
using Api.Authorization;
using Api.Helpers;
using Application.Common.Interfaces;
using Application.Common.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class ProjectsController : ControllerBase
{
    private readonly IProjectService _projectService;
    private readonly IOutputCacheStore? _outputCache;

    public ProjectsController(IProjectService projectService, IOutputCacheStore? outputCache = null)
    {
        _projectService = projectService;
        _outputCache = outputCache;
    }

    [Authorize(Roles = "Client")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<object>>> CreateProject([FromBody] CreateProjectDto request)
    {
        var clientId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (clientId == null) return Unauthorized();

        var (success, projectId, errors) = await _projectService.CreateProjectAsync(request, clientId);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse 
            { 
                StatusCode = 400, 
                Code = "CREATE_PROJECT_FAILED", 
                Message = errors.FirstOrDefault() ?? "Không thể tạo dự án." 
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Id = projectId, Message = "Tạo dự án thành công." }));
    }

    [Authorize(Roles = "Client")]
    [HttpPut("{projectId}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateProject(Guid projectId, [FromBody] UpdateProjectDto request)
    {
        var clientId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (clientId == null) return Unauthorized();

        var (success, errors) = await _projectService.UpdateProjectAsync(projectId, request, clientId);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse 
            { 
                StatusCode = 400, 
                Code = "UPDATE_PROJECT_FAILED", 
                Message = errors.FirstOrDefault() ?? "Không thể cập nhật dự án." 
            });
        }

        if (_outputCache != null) await _outputCache.EvictByTagAsync("catalog", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật dự án thành công." }));
    }

    [Authorize(Roles = "Client")]
    [HttpPost("{projectId}/skills")]
    public async Task<ActionResult<ApiResponse<object>>> AddSkillRequirement(Guid projectId, [FromBody] SkillRequirementDto request)
    {
        var clientId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (clientId == null) return Unauthorized();

        var (success, errors) = await _projectService.AddOrUpdateSkillRequirementAsync(projectId, request, clientId);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse 
            { 
                StatusCode = 400, 
                Code = "ADD_REQUIREMENT_FAILED", 
                Message = errors.FirstOrDefault() ?? "Không thể thêm yêu cầu kỹ năng." 
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Thêm yêu cầu kỹ năng thành công." }));
    }

    [Authorize(Roles = "Client")]
    [HttpDelete("{projectId}/skills/{requirementId}")]
    public async Task<ActionResult<ApiResponse<object>>> RemoveSkillRequirement(Guid projectId, Guid requirementId)
    {
        var clientId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (clientId == null) return Unauthorized();

        var (success, errors) = await _projectService.RemoveSkillRequirementAsync(projectId, requirementId, clientId);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse 
            { 
                StatusCode = 400, 
                Code = "REMOVE_REQUIREMENT_FAILED", 
                Message = errors.FirstOrDefault() ?? "Không thể xóa yêu cầu kỹ năng." 
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Xóa yêu cầu kỹ năng thành công." }));
    }

    [Authorize(Roles = "Client")]
    [HttpPost("{projectId}/publish")]
    public async Task<ActionResult<ApiResponse<object>>> PublishProject(Guid projectId)
    {
        var clientId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (clientId == null) return Unauthorized();

        var (success, errors) = await _projectService.PublishProjectAsync(projectId, clientId);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse 
            { 
                StatusCode = 400, 
                Code = "PUBLISH_PROJECT_FAILED", 
                Message = errors.FirstOrDefault() ?? "Không thể xuất bản dự án." 
            });
        }

        if (_outputCache != null) await _outputCache.EvictByTagAsync("catalog", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new { Message = "Xuất bản dự án thành công." }));
    }

    [Authorize(Roles = "Client")]
    [HttpPost("{projectId}/close")]
    public async Task<ActionResult<ApiResponse<object>>> CloseProject(Guid projectId)
    {
        var clientId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (clientId == null) return Unauthorized();

        var (success, errors) = await _projectService.CloseProjectAsync(projectId, clientId);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "CLOSE_PROJECT_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể đóng dự án."
            });
        }

        if (_outputCache != null) await _outputCache.EvictByTagAsync("catalog", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new { Message = "Đóng dự án thành công." }));
    }

    [Authorize(Roles = "Client")]
    [HttpGet("my-projects")]
    public async Task<ActionResult<ApiResponse<List<ProjectDto>>>> GetMyProjects()
    {
        var clientId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (clientId == null) return Unauthorized();

        var projects = await _projectService.GetClientProjectsAsync(clientId);
        return Ok(ApiResponse<List<ProjectDto>>.Ok(projects));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpGet("admin")]
    public async Task<ActionResult<ApiResponse<List<AdminProjectDto>>>> GetAllProjectsForAdmin([FromQuery] int? status, [FromQuery] string? search)
    {
        var items = await _projectService.GetAllProjectsForAdminAsync(status, search);
        return Ok(ApiResponse<List<AdminProjectDto>>.Ok(items));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpPost("admin/{projectId}/close")]
    public async Task<ActionResult<ApiResponse<object>>> AdminCloseProject(Guid projectId)
    {
        var (success, errors) = await _projectService.AdminCloseProjectAsync(projectId);
        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "ADMIN_CLOSE_PROJECT_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể đóng dự án."
            });
        }

        if (_outputCache != null) await _outputCache.EvictByTagAsync("catalog", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new { Message = "Đã đóng dự án thành công." }));
    }

    [HttpGet]
    [OutputCache(PolicyName = "PublicCatalog")]
    [ResponseCache(Duration = 60, Location = ResponseCacheLocation.Any, VaryByHeader = "Accept-Encoding")]
    public async Task<ActionResult<ApiResponse<List<ProjectDto>>>> GetPublishedProjects(
        [FromQuery] string? skill,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 100)
    {
        var result = await _projectService.GetPublishedProjectsAsync(skill, search, page, pageSize);
        this.SetPaginationHeaders(result);
        return Ok(ApiResponse<List<ProjectDto>>.Ok(result.Items));
    }

    [HttpGet("{projectId}")]
    public async Task<ActionResult<ApiResponse<ProjectDto>>> GetProjectById(Guid projectId)
    {
        var callerId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var callerRole = User.FindFirstValue(ClaimTypes.Role);
        var project = await _projectService.GetProjectByIdAsync(projectId, callerId, callerRole);
        
        if (project == null)
        {
            return NotFound(new ApiErrorResponse 
            { 
                StatusCode = 404, 
                Code = "PROJECT_NOT_FOUND", 
                Message = "Không tìm thấy dự án." 
            });
        }

        return Ok(ApiResponse<ProjectDto>.Ok(project));
    }
}
