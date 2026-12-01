using System.Security.Claims;
using Api.Authorization;
using Application.Common.Interfaces;
using Application.Common.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class SkillsController : ControllerBase
{
    private readonly ISkillService _skillService;
    private readonly IOutputCacheStore _outputCache;

    public SkillsController(ISkillService skillService, IOutputCacheStore outputCache)
    {
        _skillService = skillService;
        _outputCache = outputCache;
    }

    [HttpGet]
    [OutputCache(PolicyName = "PublicSkills")]
    [ResponseCache(Duration = 600, Location = ResponseCacheLocation.Any, VaryByHeader = "Accept-Encoding")]
    public async Task<ActionResult<ApiResponse<List<SkillDto>>>> GetSkills()
    {
        var skills = await _skillService.GetActiveSkillsAsync();
        return Ok(ApiResponse<List<SkillDto>>.Ok(skills));
    }

    [HttpGet("categories-overview")]
    [OutputCache(PolicyName = "PublicSkills")]
    [ResponseCache(Duration = 600, Location = ResponseCacheLocation.Any, VaryByHeader = "Accept-Encoding")]
    public async Task<ActionResult<ApiResponse<List<SkillCategoryOverviewDto>>>> GetCategoriesOverview()
    {
        var overview = await _skillService.GetSkillCategoriesOverviewAsync();
        return Ok(ApiResponse<List<SkillCategoryOverviewDto>>.Ok(overview));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpGet("all")]
    public async Task<ActionResult<ApiResponse<List<SkillDto>>>> GetAllSkills()
    {
        var skills = await _skillService.GetAllSkillsAsync();
        return Ok(ApiResponse<List<SkillDto>>.Ok(skills));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<object>>> CreateSkill([FromBody] CreateSkillDto request)
    {
        var (success, skillId, errors) = await _skillService.CreateSkillAsync(request);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "CREATE_SKILL_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể tạo kỹ năng."
            });
        }

        await _outputCache.EvictByTagAsync("skills", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new { Id = skillId, Message = "Tạo kỹ năng thành công." }));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpPut("{skillId}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateSkill(Guid skillId, [FromBody] UpdateSkillDto request)
    {
        var (success, errors) = await _skillService.UpdateSkillAsync(skillId, request);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "UPDATE_SKILL_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể cập nhật kỹ năng."
            });
        }

        await _outputCache.EvictByTagAsync("skills", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật kỹ năng thành công." }));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpDelete("{skillId}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteSkill(Guid skillId)
    {
        var (success, errors) = await _skillService.DeleteSkillAsync(skillId);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "DELETE_SKILL_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể xóa kỹ năng."
            });
        }

        await _outputCache.EvictByTagAsync("skills", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new { Message = "Xóa kỹ năng thành công." }));
    }

    [Authorize(Roles = "Freelancer")]
    [HttpPost("{skillId}/test/start")]
    public async Task<ActionResult<ApiResponse<SkillTestAttemptDto>>> StartTest(Guid skillId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var (success, attempt, errors) = await _skillService.StartTestAttemptAsync(userId, skillId);

        if (!success || attempt == null)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "TEST_START_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể bắt đầu bài kiểm tra."
            });
        }

        return Ok(ApiResponse<SkillTestAttemptDto>.Ok(attempt));
    }

    [Authorize(Roles = "Freelancer")]
    [HttpPost("attempts/{attemptId}/abandon")]
    public async Task<ActionResult<ApiResponse<object>>> AbandonTest(Guid attemptId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var (success, errors) = await _skillService.AbandonTestAttemptAsync(userId, attemptId);
        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "TEST_ABANDON_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể thoát bài kiểm tra."
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã kết thúc lượt làm bài." }));
    }

    [Authorize(Roles = "Freelancer")]
    [HttpPost("test/{attemptId}/submit")]
    public async Task<ActionResult<ApiResponse<object>>> SubmitTest(Guid attemptId, [FromBody] SubmitTestRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var (success, score, passed, passingScore, errors) = await _skillService.SubmitTestAttemptAsync(userId, attemptId, request.UserAnswersJson);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "TEST_SUBMIT_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể nộp bài kiểm tra."
            });
        }

        await _outputCache.EvictByTagAsync("skills", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new
        {
            Message = passed ? "Chúc mừng bạn đã vượt qua bài kiểm tra!" : "Đã nộp bài kiểm tra.",
            Score = score,
            Passed = passed,
            PassingScore = passingScore
        }));
    }

    [Authorize]
    [HttpGet("me/verified")]
    public async Task<ActionResult<ApiResponse<List<VerifiedSkillDto>>>> GetMyVerifiedSkills()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var verifiedSkills = await _skillService.GetVerifiedSkillsAsync(userId);
        return Ok(ApiResponse<List<VerifiedSkillDto>>.Ok(verifiedSkills));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpGet("{skillId}/tests")]
    public async Task<ActionResult<ApiResponse<List<AdminSkillTestDto>>>> GetSkillTests(Guid skillId)
    {
        var tests = await _skillService.GetSkillTestsAsync(skillId);
        return Ok(ApiResponse<List<AdminSkillTestDto>>.Ok(tests));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpPost("{skillId}/tests")]
    public async Task<ActionResult<ApiResponse<SaveSkillTestResultDto>>> CreateSkillTest(Guid skillId, [FromBody] AdminSkillTestRequest request)
    {
        var (success, notFound, result, code, message) = await _skillService.CreateSkillTestAsync(skillId, request);
        if (notFound)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = code, Message = message });
        if (!success || result == null)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = code, Message = message });

        await _outputCache.EvictByTagAsync("skills", HttpContext.RequestAborted);
        return Ok(ApiResponse<SaveSkillTestResultDto>.Ok(result));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpPut("tests/{testId}")]
    public async Task<ActionResult<ApiResponse<SaveSkillTestResultDto>>> UpdateSkillTest(Guid testId, [FromBody] AdminSkillTestRequest request)
    {
        var (success, notFound, result, code, message) = await _skillService.UpdateSkillTestAsync(testId, request);
        if (notFound)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = code, Message = message });
        if (!success || result == null)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = code, Message = message });

        await _outputCache.EvictByTagAsync("skills", HttpContext.RequestAborted);
        return Ok(ApiResponse<SaveSkillTestResultDto>.Ok(result));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpDelete("tests/{testId}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteSkillTest(Guid testId)
    {
        var (found, message) = await _skillService.DeleteSkillTestAsync(testId);
        if (!found)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = message });

        await _outputCache.EvictByTagAsync("skills", HttpContext.RequestAborted);
        return Ok(ApiResponse<object>.Ok(new { Message = message }));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpGet("admin/attempts")]
    public async Task<ActionResult<ApiResponse<List<AdminSkillAttemptDto>>>> GetAdminAttempts()
    {
        var attempts = await _skillService.GetAdminAttemptsAsync();
        return Ok(ApiResponse<List<AdminSkillAttemptDto>>.Ok(attempts));
    }
}

public class SubmitTestRequest
{
    public string UserAnswersJson { get; set; } = string.Empty;
}
