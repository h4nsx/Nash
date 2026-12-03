using Application.Common.Models;

namespace Application.Common.Interfaces;

public interface ISkillService
{
    // Retrieve all active skills
    Task<List<SkillDto>> GetActiveSkillsAsync();

    // Start or resume an active test attempt
    Task<(bool Success, SkillTestAttemptDto? Attempt, string[] Errors)> StartTestAttemptAsync(string userId, Guid skillId);

    // Submit an ongoing test attempt
    Task<(bool Success, int Score, bool Passed, int PassingScore, string[] Errors)> SubmitTestAttemptAsync(string userId, Guid attemptId, string userAnswersJson);

    // Abandon an ongoing test attempt
    Task<(bool Success, string[] Errors)> AbandonTestAttemptAsync(string userId, Guid attemptId);

    // Get verified skills for a user
    Task<List<VerifiedSkillDto>> GetVerifiedSkillsAsync(string userId);

    // Admin: Get all skills (including inactive)
    Task<List<SkillDto>> GetAllSkillsAsync();

    // Admin: Create skill
    Task<(bool Success, Guid SkillId, string[] Errors)> CreateSkillAsync(CreateSkillDto request);

    // Admin: Update skill
    Task<(bool Success, string[] Errors)> UpdateSkillAsync(Guid skillId, UpdateSkillDto request);

    // Admin: Delete skill
    Task<(bool Success, string[] Errors)> DeleteSkillAsync(Guid skillId);

    // Categories overview with live statistics
    Task<List<SkillCategoryOverviewDto>> GetSkillCategoriesOverviewAsync();

    // Admin: Skill tests & attempts
    Task<List<AdminSkillTestDto>> GetSkillTestsAsync(Guid skillId);
    Task<(bool Success, bool NotFound, SaveSkillTestResultDto? Result, string Code, string Message)> CreateSkillTestAsync(Guid skillId, AdminSkillTestRequest request);
    Task<(bool Success, bool NotFound, SaveSkillTestResultDto? Result, string Code, string Message)> UpdateSkillTestAsync(Guid testId, AdminSkillTestRequest request);
    Task<(bool Found, string Message)> DeleteSkillTestAsync(Guid testId);
    Task<List<AdminSkillAttemptDto>> GetAdminAttemptsAsync();
}

public class SkillDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public int? TimeLimitMinutes { get; set; }
    public int? PassingScore { get; set; }
}

public class CreateSkillDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}

public class UpdateSkillDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}

public class SkillTestAttemptDto
{
    public Guid AttemptId { get; set; }
    public Guid SkillTestId { get; set; }
    public string Title { get; set; } = string.Empty;
    public int TimeLimitMinutes { get; set; }
    public int PassingScore { get; set; }
    public int RemainingSeconds { get; set; }
    public string TasksJson { get; set; } = string.Empty;
    public DateTime StartedAt { get; set; }
}

public class VerifiedSkillDto
{
    public Guid Id { get; set; }
    public Guid SkillId { get; set; }
    public string SkillName { get; set; } = string.Empty;
    public int? Score { get; set; }
    public DateTime VerifiedAt { get; set; }
    public DateTime? ExpiredAt { get; set; }
}

public class SkillCategoryOverviewDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool HasTest { get; set; }
    public int VerifiedFreelancersCount { get; set; }
    public int ActiveProjectsCount { get; set; }
}

public class AdminSkillTestRequest
{
    public string Title { get; set; } = string.Empty;
    public int PassingScore { get; set; } = 70;
    public int TimeLimitMinutes { get; set; } = 15;
    public string TasksJson { get; set; } = "[]";
    public bool IsActive { get; set; } = true;
}

public class AdminSkillTestDto
{
    public Guid Id { get; set; }
    public Guid SkillId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Version { get; set; } = string.Empty;
    public int PassingScore { get; set; }
    public int TimeLimitMinutes { get; set; }
    public string TasksJson { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int AttemptCount { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class SaveSkillTestResultDto
{
    public Guid Id { get; set; }
    public string Version { get; set; } = string.Empty;
    public bool ClonedNewVersion { get; set; }
    public string Message { get; set; } = string.Empty;
}

public class AdminSkillAttemptDto
{
    public Guid Id { get; set; }
    public string UserEmail { get; set; } = string.Empty;
    public string SkillName { get; set; } = string.Empty;
    public string TestVersion { get; set; } = string.Empty;
    public int Score { get; set; }
    public bool Passed { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime? StartedAt { get; set; }
    public DateTime? SubmittedAt { get; set; }
}
