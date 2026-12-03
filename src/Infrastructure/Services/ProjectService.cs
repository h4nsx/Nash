using System.Text.Json;
using Application.Common.Interfaces;
using Application.Common.Models;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class ProjectService : IProjectService
{
    private readonly AppDbContext _context;
    private readonly IHtmlSanitizerService? _sanitizer;

    public ProjectService(AppDbContext context, IHtmlSanitizerService? sanitizer = null)
    {
        _context = context;
        _sanitizer = sanitizer;
    }

    private string? ValidateProjectFinancialsAndDates(
        decimal? budgetMin,
        decimal? budgetMax,
        decimal? hourlyMin,
        decimal? hourlyMax,
        DateTime? startDate,
        DateTime? endDate,
        List<string>? attachments)
    {
        if (budgetMin < 0 || budgetMax < 0 || hourlyMin < 0 || hourlyMax < 0)
            return "Ngân sách và mức thù lao không được âm.";
        if (budgetMin.HasValue && budgetMax.HasValue && budgetMax.Value < budgetMin.Value)
            return "Ngân sách tối đa phải lớn hơn hoặc bằng ngân sách tối thiểu.";
        if (hourlyMin.HasValue && hourlyMax.HasValue && hourlyMax.Value < hourlyMin.Value)
            return "Thù lao giờ tối đa phải lớn hơn hoặc bằng tối thiểu.";
        if (startDate.HasValue && endDate.HasValue &&
            Domain.Common.DateTimeUtc.EnsureUtc(endDate.Value) < Domain.Common.DateTimeUtc.EnsureUtc(startDate.Value))
            return "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.";

        if (_sanitizer != null && attachments != null)
        {
            foreach (var url in attachments)
            {
                if (!_sanitizer.TryNormalizeHttpUrl(url, out _))
                    return "Tệp đính kèm chứa đường dẫn không hợp lệ.";
            }
        }
        return null;
    }

    public async Task<(bool Success, Guid ProjectId, string[] Errors)> CreateProjectAsync(CreateProjectDto request, string clientId)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
        {
            return (false, Guid.Empty, new[] { "Tiêu đề dự án không được để trống." });
        }

        var validationError = ValidateProjectFinancialsAndDates(
            request.BudgetMin,
            request.BudgetMax,
            request.HourlyRateMin,
            request.HourlyRateMax,
            request.StartDate,
            request.EndDate,
            request.FileAttachments);
        if (validationError != null)
        {
            return (false, Guid.Empty, new[] { validationError });
        }

        var project = new Project
        {
            ClientId = Guid.Parse(clientId),
            Title = request.Title.Trim(),
            Description = request.Description,
            Category = request.Category ?? string.Empty,
            SubCategory = request.SubCategory ?? string.Empty,
            PricingType = request.PricingType,
            BudgetMin = request.PricingType == PricingType.FixedPrice ? request.BudgetMin : null,
            BudgetMax = request.PricingType == PricingType.FixedPrice ? request.BudgetMax : null,
            HourlyRateMin = request.PricingType == PricingType.Hourly ? request.HourlyRateMin : null,
            HourlyRateMax = request.PricingType == PricingType.Hourly ? request.HourlyRateMax : null,
            Scope = request.Scope,
            ExperienceLevel = request.ExperienceLevel,
            LocationPreference = string.IsNullOrWhiteSpace(request.LocationPreference) ? "Worldwide" : request.LocationPreference,
            PreferredLanguage = string.IsNullOrWhiteSpace(request.PreferredLanguage) ? "Any" : request.PreferredLanguage,
            StartDate = Domain.Common.DateTimeUtc.EnsureUtc(request.StartDate),
            EndDate = Domain.Common.DateTimeUtc.EnsureUtc(request.EndDate),
            FileAttachmentsJson = JsonSerializer.Serialize(request.FileAttachments ?? new List<string>()),
            Status = ProjectStatus.Draft,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        if (request.SkillRequirements != null && request.SkillRequirements.Any())
        {
            var distinctReqs = request.SkillRequirements
                .GroupBy(r => r.SkillId)
                .Select(g => g.First())
                .ToList();

            var requestedSkillIds = distinctReqs.Select(r => r.SkillId).ToList();
            var activeSkillIds = (await _context.Skills
                .AsNoTracking()
                .Where(s => requestedSkillIds.Contains(s.Id) && s.IsActive)
                .Select(s => s.Id)
                .ToListAsync()).ToHashSet();

            foreach (var req in distinctReqs)
            {
                if (!activeSkillIds.Contains(req.SkillId))
                    return (false, Guid.Empty, new[] { "Một hoặc nhiều kỹ năng yêu cầu không tồn tại hoặc đã ngừng hoạt động." });
                if (req.MinimumExperienceYears.HasValue && req.MinimumExperienceYears.Value < 0)
                    return (false, Guid.Empty, new[] { "Số năm kinh nghiệm tối thiểu không được âm." });

                project.SkillRequirements.Add(new ProjectSkillRequirement
                {
                    SkillId = req.SkillId,
                    IsMandatory = req.IsMandatory,
                    MinimumExperienceYears = req.MinimumExperienceYears
                });
            }
        }

        _context.Projects.Add(project);
        await _context.SaveChangesAsync();

        return (true, project.Id, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> UpdateProjectAsync(Guid projectId, UpdateProjectDto request, string clientId)
    {
        var project = await _context.Projects.FirstOrDefaultAsync(p => p.Id == projectId && p.ClientId == Guid.Parse(clientId));

        if (project == null)
        {
            return (false, new[] { "Không tìm thấy dự án hoặc bạn không có quyền truy cập." });
        }

        if (project.Status != ProjectStatus.Draft)
        {
            return (false, new[] { "Chỉ có thể chỉnh sửa dự án khi ở trạng thái Nháp (Draft)." });
        }

        if (string.IsNullOrWhiteSpace(request.Title))
        {
            return (false, new[] { "Tiêu đề dự án không được để trống." });
        }

        var validationError = ValidateProjectFinancialsAndDates(
            request.BudgetMin,
            request.BudgetMax,
            request.HourlyRateMin,
            request.HourlyRateMax,
            request.StartDate,
            request.EndDate,
            request.FileAttachments);
        if (validationError != null)
        {
            return (false, new[] { validationError });
        }

        project.Title = request.Title.Trim();
        project.Description = request.Description;
        project.Category = request.Category ?? string.Empty;
        project.SubCategory = request.SubCategory ?? string.Empty;
        project.PricingType = request.PricingType;
        project.BudgetMin = request.PricingType == PricingType.FixedPrice ? request.BudgetMin : null;
        project.BudgetMax = request.PricingType == PricingType.FixedPrice ? request.BudgetMax : null;
        project.HourlyRateMin = request.PricingType == PricingType.Hourly ? request.HourlyRateMin : null;
        project.HourlyRateMax = request.PricingType == PricingType.Hourly ? request.HourlyRateMax : null;
        project.Scope = request.Scope;
        project.ExperienceLevel = request.ExperienceLevel;
        project.LocationPreference = string.IsNullOrWhiteSpace(request.LocationPreference) ? "Worldwide" : request.LocationPreference;
        project.PreferredLanguage = string.IsNullOrWhiteSpace(request.PreferredLanguage) ? "Any" : request.PreferredLanguage;
        project.StartDate = Domain.Common.DateTimeUtc.EnsureUtc(request.StartDate);
        project.EndDate = Domain.Common.DateTimeUtc.EnsureUtc(request.EndDate);
        project.FileAttachmentsJson = JsonSerializer.Serialize(request.FileAttachments ?? new List<string>());
        project.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> AddOrUpdateSkillRequirementAsync(Guid projectId, SkillRequirementDto request, string clientId)
    {
        var project = await _context.Projects
            .Include(p => p.SkillRequirements)
            .FirstOrDefaultAsync(p => p.Id == projectId && p.ClientId == Guid.Parse(clientId));

        if (project == null)
        {
            return (false, new[] { "Không tìm thấy dự án hoặc bạn không có quyền truy cập." });
        }

        if (project.Status != ProjectStatus.Draft)
        {
            return (false, new[] { "Chỉ có thể thay đổi yêu cầu kỹ năng khi dự án ở trạng thái Nháp (Draft)." });
        }

        var skill = await _context.Skills.FindAsync(request.SkillId);
        if (skill == null || !skill.IsActive)
        {
            return (false, new[] { "Kỹ năng không tồn tại hoặc đã bị vô hiệu hóa." });
        }

        var existingReq = project.SkillRequirements.FirstOrDefault(r => r.SkillId == request.SkillId);
        if (existingReq != null)
        {
            existingReq.IsMandatory = request.IsMandatory;
            existingReq.MinimumExperienceYears = request.MinimumExperienceYears;
        }
        else
        {
            project.SkillRequirements.Add(new ProjectSkillRequirement
            {
                ProjectId = project.Id,
                SkillId = request.SkillId,
                IsMandatory = request.IsMandatory,
                MinimumExperienceYears = request.MinimumExperienceYears
            });
        }

        project.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> RemoveSkillRequirementAsync(Guid projectId, Guid skillId, string clientId)
    {
        var project = await _context.Projects
            .Include(p => p.SkillRequirements)
            .FirstOrDefaultAsync(p => p.Id == projectId && p.ClientId == Guid.Parse(clientId));

        if (project == null)
        {
            return (false, new[] { "Không tìm thấy dự án hoặc bạn không có quyền truy cập." });
        }

        if (project.Status != ProjectStatus.Draft)
        {
            return (false, new[] { "Chỉ có thể thay đổi yêu cầu kỹ năng khi dự án ở trạng thái Nháp (Draft)." });
        }

        var req = project.SkillRequirements.FirstOrDefault(r => r.Id == skillId || r.SkillId == skillId);
        if (req == null)
        {
            return (false, new[] { "Không tìm thấy yêu cầu kỹ năng trên dự án." });
        }

        _context.ProjectSkillRequirements.Remove(req);
        project.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();

        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> PublishProjectAsync(Guid projectId, string clientId)
    {
        var project = await _context.Projects
            .Include(p => p.SkillRequirements)
            .FirstOrDefaultAsync(p => p.Id == projectId && p.ClientId == Guid.Parse(clientId));

        if (project == null)
        {
            return (false, new[] { "Không tìm thấy dự án hoặc bạn không có quyền truy cập." });
        }

        if (project.Status != ProjectStatus.Draft)
        {
            return (false, new[] { "Dự án đã được xuất bản hoặc không ở trạng thái Nháp (Draft)." });
        }

        if (string.IsNullOrWhiteSpace(project.Title) || string.IsNullOrWhiteSpace(project.Description))
        {
            return (false, new[] { "Tiêu đề và mô tả dự án không được để trống." });
        }

        if (!project.SkillRequirements.Any())
        {
            return (false, new[] { "Dự án phải có ít nhất một yêu cầu kỹ năng trước khi xuất bản." });
        }

        if (!project.SkillRequirements.Any(r => r.IsMandatory))
        {
            return (false, new[] { "Dự án phải có ít nhất một kỹ năng bắt buộc (Bắt buộc) trước khi xuất bản để tìm ứng viên chính xác." });
        }

        if (project.PricingType == PricingType.FixedPrice && (!project.BudgetMax.HasValue || project.BudgetMax.Value <= 0))
        {
            return (false, new[] { "Vui lòng nhập ngân sách tối đa lớn hơn 0 VND trước khi xuất bản dự án." });
        }

        if (project.PricingType == PricingType.Hourly && (!project.HourlyRateMax.HasValue || project.HourlyRateMax.Value <= 0))
        {
            return (false, new[] { "Vui lòng nhập mức thù lao giờ tối đa lớn hơn 0 VND/giờ trước khi xuất bản dự án." });
        }

        project.Status = ProjectStatus.Published;
        project.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> CloseProjectAsync(Guid projectId, string clientId)
    {
        var project = await _context.Projects
            .FirstOrDefaultAsync(p => p.Id == projectId && p.ClientId == Guid.Parse(clientId));

        if (project == null)
        {
            return (false, new[] { "Không tìm thấy dự án hoặc bạn không có quyền truy cập." });
        }

        if (project.Status == ProjectStatus.Completed || project.Status == ProjectStatus.Cancelled || project.Status == ProjectStatus.Closed)
        {
            return (false, new[] { "Dự án đã hoàn thành hoặc đã đóng." });
        }

        var hasActiveContract = await _context.Contracts.AnyAsync(c => c.ProjectId == projectId && c.Status == ContractStatus.Active);
        if (hasActiveContract)
        {
            return (false, new[] { "Không thể đóng dự án khi đang có hợp đồng hoạt động. Vui lòng hoàn tất hoặc hủy hợp đồng trước." });
        }

        var utcNow = DateTime.UtcNow;
        project.Status = project.Status == ProjectStatus.Draft ? ProjectStatus.Cancelled : ProjectStatus.Closed;
        project.UpdatedAt = utcNow;

        await ExpireOpenInvitationsAndMatchesAsync(projectId, utcNow);
        await _context.SaveChangesAsync();

        return (true, Array.Empty<string>());
    }

    public async Task<ProjectDto?> GetProjectByIdAsync(Guid projectId, string? callerUserId = null, string? callerRole = null)
    {
        var p = await _context.Projects
            .Include(x => x.SkillRequirements)
                .ThenInclude(r => r.Skill)
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == projectId);

        if (p == null) return null;

        if (p.Status != ProjectStatus.Published)
        {
            var isAdmin = string.Equals(callerRole, "Admin", StringComparison.OrdinalIgnoreCase);
            var hasCallerGuid = Guid.TryParse(callerUserId, out var callerGuid);
            var isOwner = hasCallerGuid && p.ClientId == callerGuid;
            var isParticipant = hasCallerGuid && (
                await _context.Invitations.AsNoTracking().AnyAsync(i => i.ProjectId == projectId && i.FreelancerId == callerGuid) ||
                await _context.Contracts.AsNoTracking().AnyAsync(c => c.ProjectId == projectId && c.FreelancerId == callerGuid));

            if (!isAdmin && !isOwner && !isParticipant)
                return null;
        }

        return MapToProjectDto(p);
    }

    public async Task<List<ProjectDto>> GetClientProjectsAsync(string clientId)
    {
        var projects = await _context.Projects
            .Include(p => p.SkillRequirements)
                .ThenInclude(r => r.Skill)
            .Where(p => p.ClientId == Guid.Parse(clientId))
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();

        return projects.Select(MapToProjectDto).ToList();
    }

    public async Task<PagedItems<ProjectDto>> GetPublishedProjectsAsync(string? skill = null, string? search = null, int page = 1, int pageSize = 100)
    {
        var effectivePage = Math.Max(1, page);
        var effectivePageSize = Math.Clamp(pageSize, 1, 100);

        var query = _context.Projects
            .AsNoTracking()
            .Where(p => p.Status == ProjectStatus.Published);

        if (!string.IsNullOrWhiteSpace(skill) && skill != "all")
        {
            var skillFilter = skill.Trim();
            if (Guid.TryParse(skillFilter, out var skillGuid))
            {
                query = query.Where(p => p.SkillRequirements.Any(r => r.SkillId == skillGuid));
            }
            else
            {
                query = query.Where(p => p.SkillRequirements.Any(r => r.Skill != null && EF.Functions.ILike(r.Skill.Name, skillFilter)));
            }
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{search.Trim()}%";
            query = query.Where(p =>
                EF.Functions.ILike(p.Title, pattern) ||
                EF.Functions.ILike(p.Description, pattern) ||
                EF.Functions.ILike(p.Category, pattern));
        }

        var totalCount = await query.CountAsync();

        var projects = await query
            .Include(p => p.SkillRequirements)
                .ThenInclude(r => r.Skill)
            .OrderByDescending(p => p.CreatedAt)
            .Skip((effectivePage - 1) * effectivePageSize)
            .Take(effectivePageSize)
            .ToListAsync();

        var items = projects.Select(MapToProjectDto).ToList();
        return new PagedItems<ProjectDto>(items, totalCount, effectivePage, effectivePageSize);
    }

    public async Task<List<AdminProjectDto>> GetAllProjectsForAdminAsync(int? status = null, string? search = null)
    {
        var query = _context.Projects
            .Include(p => p.Client)
            .Include(p => p.SkillRequirements)
            .AsQueryable();

        if (status.HasValue && Enum.IsDefined(typeof(ProjectStatus), status.Value))
        {
            var statusEnum = (ProjectStatus)status.Value;
            query = query.Where(p => p.Status == statusEnum);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{search.Trim()}%";
            query = query.Where(p =>
                EF.Functions.ILike(p.Title, pattern) ||
                EF.Functions.ILike(p.Category, pattern) ||
                (p.Client != null && (
                    EF.Functions.ILike(p.Client.Email!, pattern) ||
                    EF.Functions.ILike(p.Client.FirstName + " " + p.Client.LastName, pattern))));
        }

        var items = await query.AsNoTracking().OrderByDescending(p => p.CreatedAt).Take(200).ToListAsync();

        return items.Select(p => new AdminProjectDto
        {
            Id = p.Id,
            Title = p.Title,
            Category = p.Category,
            ClientName = p.Client != null ? $"{p.Client.LastName} {p.Client.FirstName}".Trim() : string.Empty,
            ClientEmail = p.Client?.Email ?? string.Empty,
            PricingType = p.PricingType,
            BudgetMin = p.BudgetMin,
            BudgetMax = p.BudgetMax,
            HourlyRateMin = p.HourlyRateMin,
            HourlyRateMax = p.HourlyRateMax,
            Status = p.Status,
            SkillsCount = p.SkillRequirements.Count,
            CreatedAt = p.CreatedAt
        }).ToList();
    }

    public async Task<(bool Success, string[] Errors)> AdminCloseProjectAsync(Guid projectId)
    {
        var project = await _context.Projects.FirstOrDefaultAsync(p => p.Id == projectId);
        if (project == null)
        {
            return (false, new[] { "Không tìm thấy dự án." });
        }

        if (project.Status == ProjectStatus.Completed || project.Status == ProjectStatus.Cancelled || project.Status == ProjectStatus.Closed)
        {
            return (false, new[] { "Dự án đã hoàn thành hoặc đã đóng." });
        }

        var hasActiveContract = await _context.Contracts.AnyAsync(c => c.ProjectId == projectId && c.Status == ContractStatus.Active);
        if (hasActiveContract)
        {
            return (false, new[] { "Dự án đang có hợp đồng hoạt động, không thể đóng trực tiếp." });
        }

        var utcNow = DateTime.UtcNow;
        project.Status = project.Status == ProjectStatus.Draft ? ProjectStatus.Cancelled : ProjectStatus.Closed;
        project.UpdatedAt = utcNow;
        await ExpireOpenInvitationsAndMatchesAsync(projectId, utcNow);
        await _context.SaveChangesAsync();

        return (true, Array.Empty<string>());
    }

    private async Task ExpireOpenInvitationsAndMatchesAsync(Guid projectId, DateTime utcNow)
    {
        var openInvitations = await _context.Invitations
            .Where(i => i.ProjectId == projectId &&
                        (i.Status == InvitationStatus.Draft ||
                         i.Status == InvitationStatus.Sent ||
                         i.Status == InvitationStatus.Viewed ||
                         i.Status == InvitationStatus.Countered))
            .ToListAsync();
        foreach (var inv in openInvitations)
        {
            inv.Status = InvitationStatus.Expired;
            inv.UpdatedAt = utcNow;
        }

        var activeMatches = await _context.Matches
            .Where(m => m.ProjectId == projectId &&
                        (m.Status == MatchStatus.Generated ||
                         m.Status == MatchStatus.Recommended ||
                         m.Status == MatchStatus.Viewed))
            .ToListAsync();
        foreach (var m in activeMatches)
        {
            m.Status = MatchStatus.Expired;
        }
    }

    private static ProjectDto MapToProjectDto(Project p)
    {
        return new ProjectDto
        {
            Id = p.Id,
            Title = p.Title,
            Description = p.Description,
            Category = p.Category,
            SubCategory = p.SubCategory,
            PricingType = p.PricingType,
            BudgetMin = p.BudgetMin,
            BudgetMax = p.BudgetMax,
            HourlyRateMin = p.HourlyRateMin,
            HourlyRateMax = p.HourlyRateMax,
            Scope = p.Scope,
            ExperienceLevel = p.ExperienceLevel,
            LocationPreference = p.LocationPreference,
            PreferredLanguage = p.PreferredLanguage,
            StartDate = p.StartDate,
            EndDate = p.EndDate,
            FileAttachments = DeserializeList(p.FileAttachmentsJson),
            Status = p.Status,
            CreatedAt = p.CreatedAt,
            UpdatedAt = p.UpdatedAt,
            SkillRequirements = p.SkillRequirements.Select(r => new ProjectSkillRequirementDto
            {
                Id = r.Id,
                SkillId = r.SkillId,
                SkillName = r.Skill != null ? r.Skill.Name : string.Empty,
                IsMandatory = r.IsMandatory,
                MinimumExperienceYears = r.MinimumExperienceYears
            }).ToList()
        };
    }

    private static List<string> DeserializeList(string json)
    {
        if (string.IsNullOrWhiteSpace(json)) return new List<string>();
        try
        {
            return JsonSerializer.Deserialize<List<string>>(json) ?? new List<string>();
        }
        catch
        {
            return new List<string>();
        }
    }
}
