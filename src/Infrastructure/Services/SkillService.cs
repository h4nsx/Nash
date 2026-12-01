using Application.Common.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Microsoft.EntityFrameworkCore;

using Infrastructure.Persistence;

namespace Infrastructure.Services;

public class SkillService : ISkillService
{
    private readonly AppDbContext _context;
    private readonly ICacheService _cache;

    public SkillService(AppDbContext context, ICacheService cache)
    {
        _context = context;
        _cache = cache;
    }

    public Task<List<SkillDto>> GetActiveSkillsAsync()
    {
        return _cache.GetOrCreateAsync(
            "skills:active",
            "skills",
            TimeSpan.FromMinutes(10),
            size: 2,
            ct => _context.Skills
                .AsNoTracking()
                .Where(s => s.IsActive)
                .Select(s => new SkillDto
                {
                    Id = s.Id,
                    Name = s.Name,
                    Description = s.Description,
                    IsActive = s.IsActive,
                    TimeLimitMinutes = s.Tests.Where(t => t.Status == TestStatus.Active).Select(t => (int?)t.TimeLimitMinutes).FirstOrDefault(),
                    PassingScore = s.Tests.Where(t => t.Status == TestStatus.Active).Select(t => (int?)t.PassingScore).FirstOrDefault()
                })
                .ToListAsync(ct));
    }

    public async Task<List<SkillDto>> GetAllSkillsAsync()
    {
        return await _context.Skills
            .Select(s => new SkillDto
            {
                Id = s.Id,
                Name = s.Name,
                Description = s.Description,
                IsActive = s.IsActive
            })
            .ToListAsync();
    }

    public async Task<(bool Success, Guid SkillId, string[] Errors)> CreateSkillAsync(CreateSkillDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return (false, Guid.Empty, new[] { "Tên kỹ năng không được để trống." });
        }

        var skill = new Skill
        {
            Name = request.Name,
            Description = request.Description,
            IsActive = request.IsActive
        };

        _context.Skills.Add(skill);
        await _context.SaveChangesAsync();
        _cache.InvalidateGroup("skills");

        return (true, skill.Id, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> UpdateSkillAsync(Guid skillId, UpdateSkillDto request)
    {
        var skill = await _context.Skills.FindAsync(skillId);
        if (skill == null)
        {
            return (false, new[] { "Không tìm thấy kỹ năng." });
        }

        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return (false, new[] { "Tên kỹ năng không được để trống." });
        }

        skill.Name = request.Name;
        skill.Description = request.Description;
        skill.IsActive = request.IsActive;

        await _context.SaveChangesAsync();
        _cache.InvalidateGroup("skills");
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> DeleteSkillAsync(Guid skillId)
    {
        var skill = await _context.Skills.FindAsync(skillId);
        if (skill == null)
        {
            return (false, new[] { "Không tìm thấy kỹ năng." });
        }

        var isReferenced =
            await _context.SkillTests.AnyAsync(t => t.SkillId == skillId) ||
            await _context.VerifiedSkills.AnyAsync(vs => vs.SkillId == skillId) ||
            await _context.ProjectSkillRequirements.AnyAsync(psr => psr.SkillId == skillId);

        if (isReferenced)
        {
            skill.IsActive = false;
        }
        else
        {
            _context.Skills.Remove(skill);
        }

        await _context.SaveChangesAsync();
        _cache.InvalidateGroup("skills");

        return (true, Array.Empty<string>());
    }

    private static string StripAnswerKeysFromTasksJson(string tasksJson)
    {
        try
        {
            using var doc = System.Text.Json.JsonDocument.Parse(string.IsNullOrWhiteSpace(tasksJson) ? "[]" : tasksJson);
            if (doc.RootElement.ValueKind != System.Text.Json.JsonValueKind.Array)
                return "[]";

            var sanitized = new List<object>();
            var index = 0;
            foreach (var item in doc.RootElement.EnumerateArray())
            {
                var id = item.TryGetProperty("id", out var idProp) && idProp.ValueKind == System.Text.Json.JsonValueKind.String
                    ? idProp.GetString()
                    : $"q-{index + 1}";
                var question = item.TryGetProperty("question", out var qProp) && qProp.ValueKind == System.Text.Json.JsonValueKind.String
                    ? qProp.GetString() ?? string.Empty
                    : string.Empty;
                var options = new List<string>();
                if (item.TryGetProperty("options", out var optProp) && optProp.ValueKind == System.Text.Json.JsonValueKind.Array)
                {
                    foreach (var o in optProp.EnumerateArray())
                    {
                        options.Add(o.GetString() ?? string.Empty);
                    }
                }
                sanitized.Add(new { id, question, options });
                index++;
            }
            return System.Text.Json.JsonSerializer.Serialize(sanitized);
        }
        catch
        {
            return "[]";
        }
    }

    public async Task<(bool Success, SkillTestAttemptDto? Attempt, string[] Errors)> StartTestAttemptAsync(string userId, Guid skillId)
    {
        var utcNow = DateTime.UtcNow;
        var userGuid = Guid.Parse(userId);

        // 0. Check if user already holds a valid non-expired VerifiedSkill for this skill
        var alreadyVerified = await _context.VerifiedSkills
            .AnyAsync(vs => vs.UserId == userGuid &&
                            vs.SkillId == skillId &&
                            vs.Status == VerifiedSkillStatus.Verified &&
                            (vs.ExpiredAt == null || vs.ExpiredAt > utcNow));
        if (alreadyVerified)
        {
            return (false, null, new[] { "Bạn đã đạt huy hiệu xác thực còn hiệu lực cho kỹ năng này." });
        }

        // 1. Get the latest active test for the skill
        var skillTest = await _context.SkillTests
            .Where(st => st.SkillId == skillId && st.Status == TestStatus.Active)
            .OrderByDescending(st => st.CreatedAt)
            .FirstOrDefaultAsync();

        if (skillTest == null)
        {
            return (false, null, new[] { "Không tìm thấy bài kiểm tra nào cho kỹ năng này." });
        }

        // 2. Enforce 15-minute cooldown after a Failed attempt
        var lastFailed = await _context.SkillTestAttempts
            .Where(a => a.UserId == userGuid && a.SkillTest.SkillId == skillId && a.Status == AttemptStatus.Failed && a.SubmittedAt != null)
            .OrderByDescending(a => a.SubmittedAt)
            .FirstOrDefaultAsync();
        if (lastFailed?.SubmittedAt != null && lastFailed.SubmittedAt.Value.AddMinutes(15) > utcNow)
        {
            var waitMins = Math.Max(1, (int)Math.Ceiling((lastFailed.SubmittedAt.Value.AddMinutes(15) - utcNow).TotalMinutes));
            return (false, null, new[] { $"Vui lòng ôn tập thêm và thử lại sau {waitMins} phút." });
        }

        // 3. Check for existing InProgress attempt: auto-expire if timed out, otherwise resume seamlessly
        var existingAttempt = await _context.SkillTestAttempts
            .FirstOrDefaultAsync(a => a.UserId == userGuid && a.SkillTestId == skillTest.Id && a.Status == AttemptStatus.InProgress);

        if (existingAttempt != null)
        {
            var deadline = existingAttempt.StartedAt!.Value.AddMinutes(skillTest.TimeLimitMinutes);
            if (deadline <= utcNow)
            {
                existingAttempt.Status = AttemptStatus.Failed;
                existingAttempt.Score = 0;
                existingAttempt.SubmittedAt = deadline;
                await _context.SaveChangesAsync();
            }
            else
            {
                var remainingSec = Math.Max(1, (int)(deadline - utcNow).TotalSeconds);
                return (true, new SkillTestAttemptDto
                {
                    AttemptId = existingAttempt.Id,
                    SkillTestId = skillTest.Id,
                    Title = skillTest.Title,
                    TimeLimitMinutes = skillTest.TimeLimitMinutes,
                    PassingScore = skillTest.PassingScore,
                    RemainingSeconds = remainingSec,
                    TasksJson = StripAnswerKeysFromTasksJson(skillTest.TasksJson),
                    StartedAt = existingAttempt.StartedAt.Value
                }, Array.Empty<string>());
            }
        }

        // 4. Create new attempt
        var attempt = new SkillTestAttempt
        {
            UserId = userGuid,
            SkillTestId = skillTest.Id,
            Status = AttemptStatus.InProgress,
            StartedAt = utcNow
        };

        _context.SkillTestAttempts.Add(attempt);
        await _context.SaveChangesAsync();

        var dto = new SkillTestAttemptDto
        {
            AttemptId = attempt.Id,
            SkillTestId = skillTest.Id,
            Title = skillTest.Title,
            TimeLimitMinutes = skillTest.TimeLimitMinutes,
            PassingScore = skillTest.PassingScore,
            RemainingSeconds = skillTest.TimeLimitMinutes * 60,
            TasksJson = StripAnswerKeysFromTasksJson(skillTest.TasksJson),
            StartedAt = attempt.StartedAt.Value
        };

        return (true, dto, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> AbandonTestAttemptAsync(string userId, Guid attemptId)
    {
        var userGuid = Guid.Parse(userId);
        var attempt = await _context.SkillTestAttempts
            .FirstOrDefaultAsync(a => a.Id == attemptId && a.UserId == userGuid);

        if (attempt == null)
            return (false, new[] { "Không tìm thấy lượt thi." });

        if (attempt.Status != AttemptStatus.InProgress)
            return (true, Array.Empty<string>());

        attempt.Status = AttemptStatus.Failed;
        attempt.Score = 0;
        attempt.SubmittedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, int Score, bool Passed, int PassingScore, string[] Errors)> SubmitTestAttemptAsync(string userId, Guid attemptId, string userAnswersJson)
    {
        var attempt = await _context.SkillTestAttempts
            .Include(a => a.SkillTest)
            .FirstOrDefaultAsync(a => a.Id == attemptId && a.UserId == Guid.Parse(userId));

        if (attempt == null)
        {
            return (false, 0, false, 0, new[] { "Không tìm thấy bài kiểm tra." });
        }

        if (attempt.Status != AttemptStatus.InProgress)
        {
            return (false, 0, false, attempt.SkillTest.PassingScore, new[] { "Bài kiểm tra này đã được nộp hoặc chưa bắt đầu." });
        }

        // Time validation (with 2 min buffer for network latency)
        var utcNow = DateTime.UtcNow;
        var timeElapsed = utcNow - attempt.StartedAt!.Value;
        if (timeElapsed.TotalMinutes > attempt.SkillTest.TimeLimitMinutes + 2)
        {
            attempt.Status = AttemptStatus.Failed;
            attempt.Score = 0;
            attempt.SubmittedAt = utcNow;
            await _context.SaveChangesAsync();
            return (false, 0, false, attempt.SkillTest.PassingScore, new[] { "Hết thời gian làm bài." });
        }

        var score = ComputeDeterministicScore(attempt.SkillTest.TasksJson, userAnswersJson);

        attempt.UserAnswersJson = userAnswersJson;
        attempt.SubmittedAt = utcNow;
        attempt.Score = score;

        var passed = score >= attempt.SkillTest.PassingScore;
        attempt.Status = passed ? AttemptStatus.Passed : AttemptStatus.Failed;

        if (passed)
        {
            var existingVerified = await _context.VerifiedSkills
                .FirstOrDefaultAsync(vs => vs.UserId == attempt.UserId &&
                                           vs.SkillId == attempt.SkillTest.SkillId &&
                                           vs.Status == VerifiedSkillStatus.Verified);
            if (existingVerified != null)
            {
                existingVerified.SkillTestAttemptId = attempt.Id;
                existingVerified.VerifiedAt = utcNow;
                existingVerified.ExpiredAt = null;
            }
            else
            {
                _context.VerifiedSkills.Add(new VerifiedSkill
                {
                    UserId = attempt.UserId,
                    SkillId = attempt.SkillTest.SkillId,
                    SkillTestAttemptId = attempt.Id,
                    Status = VerifiedSkillStatus.Verified,
                    VerifiedAt = utcNow
                });
            }
        }

        await _context.SaveChangesAsync();

        return (true, score, passed, attempt.SkillTest.PassingScore, Array.Empty<string>());
    }

    private static int ComputeDeterministicScore(string tasksJson, string userAnswersJson)
    {
        try
        {
            using var tasksDoc = System.Text.Json.JsonDocument.Parse(string.IsNullOrWhiteSpace(tasksJson) ? "[]" : tasksJson);
            using var answersDoc = System.Text.Json.JsonDocument.Parse(string.IsNullOrWhiteSpace(userAnswersJson) ? "{}" : userAnswersJson);

            if (tasksDoc.RootElement.ValueKind != System.Text.Json.JsonValueKind.Array)
                return 0;

            var total = tasksDoc.RootElement.GetArrayLength();
            if (total == 0) return 0;

            var correct = 0;
            var index = 0;
            foreach (var item in tasksDoc.RootElement.EnumerateArray())
            {
                var hasExpected = item.TryGetProperty("answer", out var expectedProp) ||
                                  item.TryGetProperty("correctIndex", out expectedProp);
                if (hasExpected &&
                    expectedProp.TryGetInt32(out var expectedAnswer) &&
                    answersDoc.RootElement.ValueKind == System.Text.Json.JsonValueKind.Object &&
                    answersDoc.RootElement.TryGetProperty(index.ToString(), out var userProp) &&
                    userProp.TryGetInt32(out var userAnswer) &&
                    userAnswer == expectedAnswer)
                {
                    correct++;
                }
                index++;
            }

            return (int)Math.Round((double)correct * 100 / total);
        }
        catch
        {
            return 0;
        }
    }

    public async Task<List<VerifiedSkillDto>> GetVerifiedSkillsAsync(string userId)
    {
        var utcNow = DateTime.UtcNow;
        return await _context.VerifiedSkills
            .Include(vs => vs.Skill)
            .Where(vs => vs.UserId == Guid.Parse(userId) &&
                         vs.Status == VerifiedSkillStatus.Verified &&
                         (vs.ExpiredAt == null || vs.ExpiredAt > utcNow))
            .Select(vs => new VerifiedSkillDto
            {
                Id = vs.Id,
                SkillName = vs.Skill.Name,
                VerifiedAt = vs.VerifiedAt,
                ExpiredAt = vs.ExpiredAt
            })
            .ToListAsync();
    }

    public Task<List<SkillCategoryOverviewDto>> GetSkillCategoriesOverviewAsync()
    {
        return _cache.GetOrCreateAsync(
            "skills:categories-overview",
            "skills",
            TimeSpan.FromMinutes(10),
            size: 2,
            async ct =>
            {
                var utcNow = DateTime.UtcNow;
                var skills = await _context.Skills
                    .AsNoTracking()
                    .Include(s => s.Tests)
                    .Where(s => s.IsActive)
                    .OrderBy(s => s.Name)
                    .ToListAsync(ct);

                var verifiedCounts = await _context.VerifiedSkills
                    .AsNoTracking()
                    .Where(vs => vs.Status == VerifiedSkillStatus.Verified && (vs.ExpiredAt == null || vs.ExpiredAt > utcNow))
                    .GroupBy(vs => vs.SkillId)
                    .Select(g => new { SkillId = g.Key, Count = g.Select(x => x.UserId).Distinct().Count() })
                    .ToDictionaryAsync(x => x.SkillId, x => x.Count, ct);

                var projectCounts = await _context.ProjectSkillRequirements
                    .AsNoTracking()
                    .Include(psr => psr.Project)
                    .Where(psr => psr.Project.Status == ProjectStatus.Published || psr.Project.Status == ProjectStatus.InProgress)
                    .GroupBy(psr => psr.SkillId)
                    .Select(g => new { SkillId = g.Key, Count = g.Select(x => x.ProjectId).Distinct().Count() })
                    .ToDictionaryAsync(x => x.SkillId, x => x.Count, ct);

                return skills.Select(s => new SkillCategoryOverviewDto
                {
                    Id = s.Id,
                    Name = s.Name,
                    Description = s.Description,
                    HasTest = s.Tests.Any(t => t.Status == TestStatus.Active),
                    VerifiedFreelancersCount = verifiedCounts.TryGetValue(s.Id, out var vc) ? vc : 0,
                    ActiveProjectsCount = projectCounts.TryGetValue(s.Id, out var pc) ? pc : 0
                }).ToList();
            });
    }

    private static int ParseNumericVersion(string? version)
    {
        if (string.IsNullOrWhiteSpace(version)) return 0;
        var match = System.Text.RegularExpressions.Regex.Match(version, @"\d+");
        return match.Success && int.TryParse(match.Value, out var n) ? n : 0;
    }

    public async Task<List<AdminSkillTestDto>> GetSkillTestsAsync(Guid skillId)
    {
        var rawTests = await _context.SkillTests
            .AsNoTracking()
            .Where(t => t.SkillId == skillId)
            .Select(t => new AdminSkillTestDto
            {
                Id = t.Id,
                SkillId = t.SkillId,
                Title = t.Title,
                Version = t.Version,
                PassingScore = t.PassingScore,
                TimeLimitMinutes = t.TimeLimitMinutes,
                TasksJson = t.TasksJson,
                Status = t.Status.ToString(),
                AttemptCount = _context.SkillTestAttempts.Count(a => a.SkillTestId == t.Id),
                CreatedAt = t.CreatedAt
            })
            .ToListAsync();

        return rawTests
            .OrderByDescending(t => ParseNumericVersion(t.Version))
            .ThenByDescending(t => t.CreatedAt)
            .ToList();
    }

    public async Task<(bool Success, bool NotFound, SaveSkillTestResultDto? Result, string Code, string Message)> CreateSkillTestAsync(Guid skillId, AdminSkillTestRequest request)
    {
        var skill = await _context.Skills.FirstOrDefaultAsync(s => s.Id == skillId);
        if (skill == null)
        {
            return (false, true, null, "NOT_FOUND", "Không tìm thấy kỹ năng.");
        }

        if (request.PassingScore < 1 || request.PassingScore > 100 || request.TimeLimitMinutes < 1 || string.IsNullOrWhiteSpace(request.TasksJson))
        {
            return (false, false, null, "INVALID_TEST", "Điểm đạt (1-100), thời gian (>0) và danh sách câu hỏi là bắt buộc.");
        }

        var existingVersions = await _context.SkillTests
            .Where(t => t.SkillId == skillId)
            .Select(t => t.Version)
            .ToListAsync();
        var nextVersion = existingVersions
            .Select(ParseNumericVersion)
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
        await _context.SaveChangesAsync();
        _cache.InvalidateGroup("skills");

        return (true, false, new SaveSkillTestResultDto
        {
            Id = newTest.Id,
            Version = newTest.Version,
            ClonedNewVersion = false,
            Message = "Tạo bài kiểm tra thành công."
        }, string.Empty, "Tạo bài kiểm tra thành công.");
    }

    public async Task<(bool Success, bool NotFound, SaveSkillTestResultDto? Result, string Code, string Message)> UpdateSkillTestAsync(Guid testId, AdminSkillTestRequest request)
    {
        if (request.PassingScore < 1 || request.PassingScore > 100 || request.TimeLimitMinutes < 1 || string.IsNullOrWhiteSpace(request.TasksJson))
        {
            return (false, false, null, "INVALID_TEST", "Điểm đạt (1-100), thời gian (>0) và danh sách câu hỏi là bắt buộc.");
        }

        var test = await _context.SkillTests.FirstOrDefaultAsync(t => t.Id == testId);
        if (test == null)
        {
            return (false, true, null, "NOT_FOUND", "Không tìm thấy bài kiểm tra.");
        }

        var attemptCount = await _context.SkillTestAttempts.CountAsync(a => a.SkillTestId == testId);
        if (attemptCount > 0)
        {
            var existingVersions = await _context.SkillTests
                .Where(t => t.SkillId == test.SkillId)
                .Select(t => t.Version)
                .ToListAsync();
            var nextVersion = existingVersions
                .Select(ParseNumericVersion)
                .DefaultIfEmpty(0)
                .Max() + 1;

            if (request.IsActive)
            {
                var otherActive = await _context.SkillTests
                    .Where(t => t.SkillId == test.SkillId && t.Status == TestStatus.Active)
                    .ToListAsync();
                foreach (var old in otherActive)
                {
                    old.Status = TestStatus.Archived;
                }
            }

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
            await _context.SaveChangesAsync();
            _cache.InvalidateGroup("skills");

            return (true, false, new SaveSkillTestResultDto
            {
                Id = cloned.Id,
                Version = cloned.Version,
                ClonedNewVersion = true,
                Message = $"Bài test đã có lượt thi — đã tạo Phiên bản mới v{cloned.Version}."
            }, string.Empty, $"Bài test đã có lượt thi — đã tạo Phiên bản mới v{cloned.Version}.");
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

        await _context.SaveChangesAsync();
        _cache.InvalidateGroup("skills");

        return (true, false, new SaveSkillTestResultDto
        {
            Id = test.Id,
            Version = test.Version,
            ClonedNewVersion = false,
            Message = "Cập nhật bài kiểm tra thành công."
        }, string.Empty, "Cập nhật bài kiểm tra thành công.");
    }

    public async Task<(bool Found, string Message)> DeleteSkillTestAsync(Guid testId)
    {
        var test = await _context.SkillTests.FirstOrDefaultAsync(t => t.Id == testId);
        if (test == null)
        {
            return (false, "Không tìm thấy bài kiểm tra.");
        }

        var attemptCount = await _context.SkillTestAttempts.CountAsync(a => a.SkillTestId == testId);
        if (attemptCount > 0)
        {
            test.Status = TestStatus.Archived;
            await _context.SaveChangesAsync();
            _cache.InvalidateGroup("skills");
            return (true, "Bài test đã có lượt thi nên được chuyển sang Lưu trữ (Archived).");
        }

        _context.SkillTests.Remove(test);
        await _context.SaveChangesAsync();
        _cache.InvalidateGroup("skills");
        return (true, "Đã xóa bài kiểm tra.");
    }

    public async Task<List<AdminSkillAttemptDto>> GetAdminAttemptsAsync()
    {
        return await _context.SkillTestAttempts
            .AsNoTracking()
            .OrderByDescending(a => a.StartedAt)
            .Take(100)
            .Select(a => new AdminSkillAttemptDto
            {
                Id = a.Id,
                UserEmail = a.User != null ? a.User.Email : "N/A",
                SkillName = a.SkillTest != null && a.SkillTest.Skill != null ? a.SkillTest.Skill.Name : "N/A",
                TestVersion = a.SkillTest != null ? a.SkillTest.Version : "0",
                Score = a.Score ?? 0,
                Passed = a.Status == AttemptStatus.Passed,
                Status = a.Status.ToString(),
                StartedAt = a.StartedAt,
                SubmittedAt = a.SubmittedAt
            })
            .ToListAsync();
    }
}
