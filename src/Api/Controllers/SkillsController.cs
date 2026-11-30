using System.Security.Claims;
using System.Text.Json;
using Api.Authorization;
using Application.Common.Interfaces;
using Application.Common.Models;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class SkillsController : ControllerBase
{
    private readonly ISkillService _skillService;
    private readonly AppDbContext _context;
    private readonly IOutputCacheStore _outputCache;

    public SkillsController(ISkillService skillService, AppDbContext context, IOutputCacheStore outputCache)
    {
        _skillService = skillService;
        _context = context;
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

        return Ok(ApiResponse<object>.Ok(new { Message = "Xóa kỹ năng thành công." }));
    }

    [Authorize]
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

    [Authorize]
    [HttpPost("test/{attemptId}/submit")]
    public async Task<ActionResult<ApiResponse<object>>> SubmitTest(Guid attemptId, [FromBody] SubmitTestRequest request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var (success, score, errors) = await _skillService.SubmitTestAttemptAsync(userId, attemptId, request.UserAnswersJson);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse 
            { 
                StatusCode = 400, 
                Code = "TEST_SUBMIT_FAILED", 
                Message = errors.FirstOrDefault() ?? "Không thể nộp bài kiểm tra." 
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã nộp bài kiểm tra thành công.", Score = score }));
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
    public async Task<ActionResult<ApiResponse<object>>> GetSkillTests(Guid skillId)
    {
        var tests = await _context.SkillTests
            .Where(t => t.SkillId == skillId)
            .OrderByDescending(t => t.Version)
            .Select(t => new
            {
                t.Id,
                t.SkillId,
                t.Title,
                t.Version,
                t.PassingScore,
                t.TimeLimitMinutes,
                t.TasksJson,
                Status = t.Status.ToString(),
                AttemptCount = _context.SkillTestAttempts.Count(a => a.SkillTestId == t.Id),
                t.CreatedAt
            })
            .ToListAsync();

        return Ok(ApiResponse<object>.Ok(tests));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpPost("{skillId}/tests")]
    public async Task<ActionResult<ApiResponse<object>>> CreateSkillTest(Guid skillId, [FromBody] AdminSkillTestRequest request)
    {
        var skill = await _context.Skills.FirstOrDefaultAsync(s => s.Id == skillId);
        if (skill == null)
        {
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy kỹ năng." });
        }

        if (request.PassingScore < 1 || request.PassingScore > 100 || request.TimeLimitMinutes < 1 || string.IsNullOrWhiteSpace(request.TasksJson))
        {
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "INVALID_TEST", Message = "Điểm đạt (1-100), thời gian (>0) và danh sách câu hỏi là bắt buộc." });
        }

        var existingVersions = await _context.SkillTests
            .Where(t => t.SkillId == skillId)
            .Select(t => t.Version)
            .ToListAsync();
        var nextVersion = existingVersions
            .Select(v => int.TryParse(v, out var n) ? n : 0)
            .DefaultIfEmpty(0)
            .Max() + 1;

        if (request.IsActive)
        {
            var activeTests = await _context.SkillTests
                .Where(t => t.SkillId == skillId && t.Status == TestStatus.Active)
                .ToListAsync();
            foreach (var old in activeTests)
            {
                old.Status = TestStatus.Archived;
            }
        }

        var newTest = new SkillTest
        {
            Id = Guid.NewGuid(),
            SkillId = skillId,
            Title = string.IsNullOrWhiteSpace(request.Title) ? $"{skill.Name} Assessment v{nextVersion}" : request.Title.Trim(),
            Version = nextVersion.ToString(),
            PassingScore = request.PassingScore,
            TimeLimitMinutes = request.TimeLimitMinutes,
            TasksJson = request.TasksJson,
            Status = request.IsActive ? TestStatus.Active : TestStatus.Draft,
            CreatedAt = DateTime.UtcNow
        };

        _context.SkillTests.Add(newTest);
        await _context.SaveChangesAsync(CancellationToken.None);

        return Ok(ApiResponse<object>.Ok(new { newTest.Id, newTest.Version, Message = "Tạo bài kiểm tra thành công." }));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpPut("tests/{testId}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateSkillTest(Guid testId, [FromBody] AdminSkillTestRequest request)
    {
        var test = await _context.SkillTests.FirstOrDefaultAsync(t => t.Id == testId);
        if (test == null)
        {
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy bài kiểm tra." });
        }

        var attemptCount = await _context.SkillTestAttempts.CountAsync(a => a.SkillTestId == testId);
        if (attemptCount > 0)
        {
            // Immutability rule: clone into a new version instead of mutating historical attempts
            var existingVersions = await _context.SkillTests
                .Where(t => t.SkillId == test.SkillId)
                .Select(t => t.Version)
                .ToListAsync();
            var nextVersion = existingVersions
                .Select(v => int.TryParse(v, out var n) ? n : 0)
                .DefaultIfEmpty(0)
                .Max() + 1;

            test.Status = TestStatus.Archived;

            var cloned = new SkillTest
            {
                Id = Guid.NewGuid(),
                SkillId = test.SkillId,
                Title = string.IsNullOrWhiteSpace(request.Title) ? test.Title : request.Title.Trim(),
                Version = nextVersion.ToString(),
                PassingScore = request.PassingScore,
                TimeLimitMinutes = request.TimeLimitMinutes,
                TasksJson = request.TasksJson,
                Status = request.IsActive ? TestStatus.Active : TestStatus.Draft,
                CreatedAt = DateTime.UtcNow
            };

            _context.SkillTests.Add(cloned);
            await _context.SaveChangesAsync(CancellationToken.None);

            return Ok(ApiResponse<object>.Ok(new { cloned.Id, cloned.Version, ClonedNewVersion = true, Message = $"Bài test đã có lượt thi — đã tạo Phiên bản mới v{cloned.Version}." }));
        }

        test.Title = string.IsNullOrWhiteSpace(request.Title) ? test.Title : request.Title.Trim();
        test.PassingScore = request.PassingScore;
        test.TimeLimitMinutes = request.TimeLimitMinutes;
        test.TasksJson = request.TasksJson;
        test.Status = request.IsActive ? TestStatus.Active : TestStatus.Draft;

        if (request.IsActive)
        {
            var otherActive = await _context.SkillTests
                .Where(t => t.SkillId == test.SkillId && t.Id != test.Id && t.Status == TestStatus.Active)
                .ToListAsync();
            foreach (var old in otherActive)
            {
                old.Status = TestStatus.Archived;
            }
        }

        await _context.SaveChangesAsync(CancellationToken.None);
        return Ok(ApiResponse<object>.Ok(new { test.Id, test.Version, ClonedNewVersion = false, Message = "Cập nhật bài kiểm tra thành công." }));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpDelete("tests/{testId}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteSkillTest(Guid testId)
    {
        var test = await _context.SkillTests.FirstOrDefaultAsync(t => t.Id == testId);
        if (test == null)
        {
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy bài kiểm tra." });
        }

        var attemptCount = await _context.SkillTestAttempts.CountAsync(a => a.SkillTestId == testId);
        if (attemptCount > 0)
        {
            test.Status = TestStatus.Archived;
            await _context.SaveChangesAsync(CancellationToken.None);
            return Ok(ApiResponse<object>.Ok(new { Message = "Bài test đã có lượt thi nên được chuyển sang Lưu trữ (Archived)." }));
        }

        _context.SkillTests.Remove(test);
        await _context.SaveChangesAsync(CancellationToken.None);
        return Ok(ApiResponse<object>.Ok(new { Message = "Đã xóa bài kiểm tra." }));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpGet("admin/attempts")]
    public async Task<ActionResult<ApiResponse<object>>> GetAdminAttempts()
    {
        var attempts = await _context.SkillTestAttempts
            .Include(a => a.SkillTest)
                .ThenInclude(t => t!.Skill)
            .Include(a => a.User)
            .OrderByDescending(a => a.StartedAt)
            .Take(100)
            .Select(a => new
            {
                a.Id,
                UserEmail = a.User != null ? a.User.Email : "N/A",
                SkillName = a.SkillTest != null && a.SkillTest.Skill != null ? a.SkillTest.Skill.Name : "N/A",
                TestVersion = a.SkillTest != null ? a.SkillTest.Version : "0",
                a.Score,
                Passed = a.Status == AttemptStatus.Passed,
                Status = a.Status.ToString(),
                a.StartedAt,
                a.SubmittedAt
            })
            .ToListAsync();

        return Ok(ApiResponse<object>.Ok(attempts));
    }
}

public class SubmitTestRequest
{
    public string UserAnswersJson { get; set; } = string.Empty;
}

public class AdminSkillTestRequest
{
    public string Title { get; set; } = string.Empty;
    public int PassingScore { get; set; } = 70;
    public int TimeLimitMinutes { get; set; } = 15;
    public string TasksJson { get; set; } = "[]";
    public bool IsActive { get; set; } = true;
}
