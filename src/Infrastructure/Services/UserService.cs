using System.Text.Json;
using Application.Common.Interfaces;
using Application.Common.Models;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Identity;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class UserService : IUserService
{
    private readonly AppDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly ICacheService? _cache;
    private readonly IHtmlSanitizerService? _sanitizer;

    public UserService(
        AppDbContext context,
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole>? roleManager = null,
        ICacheService? cache = null,
        IHtmlSanitizerService? sanitizer = null)
    {
        _context = context;
        _userManager = userManager;
        _roleManager = roleManager;
        _cache = cache;
        _sanitizer = sanitizer;
    }

    private async Task<bool> IsActorSuperAdminAsync(Guid? actorUserId)
    {
        if (!actorUserId.HasValue) return false;
        var actor = await _context.DomainUsers
            .Include(u => u.AdminRole)
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == actorUserId.Value);
        return actor != null &&
               !actor.IsSuspended &&
               actor.Role == Role.Admin &&
               (actor.AdminRoleId == null ||
                (actor.AdminRole is { IsActive: true } r && r.PermissionsJson.Contains("\"*\"", StringComparison.Ordinal)));
    }

    public async Task<PagedItems<UserDto>> GetAllUsersAsync(int page = 1, int pageSize = 100)
    {
        var effectivePage = Math.Max(1, page);
        var effectivePageSize = Math.Clamp(pageSize, 1, 100);

        var query = _context.DomainUsers
            .AsNoTracking()
            .OrderByDescending(u => u.CreatedAt);

        var totalCount = await query.CountAsync();
        var items = await query
            .Skip((effectivePage - 1) * effectivePageSize)
            .Take(effectivePageSize)
            .Select(u => new UserDto
            {
                Id = u.Id,
                Email = u.Email,
                FirstName = u.FirstName,
                LastName = u.LastName,
                Role = u.Role.ToString(),
                IsSuspended = u.IsSuspended,
                AdminRoleName = u.Role == Role.Admin ? (u.AdminRole != null ? u.AdminRole.Name : "SuperAdmin") : null,
                ProfileSummary = u.Role == Role.Freelancer && u.FreelancerProfile != null
                    ? u.FreelancerProfile.Headline
                    : (u.Role == Role.Client && u.ClientProfile != null ? u.ClientProfile.CompanyName : null),
                Location = u.Role == Role.Freelancer && u.FreelancerProfile != null
                    ? u.FreelancerProfile.City
                    : (u.Role == Role.Client && u.ClientProfile != null ? u.ClientProfile.City : null),
                CreatedAt = u.CreatedAt
            })
            .ToListAsync();

        return new PagedItems<UserDto>(items, totalCount, effectivePage, effectivePageSize);
    }

    public async Task<(bool Success, string[] Errors)> UpdateUserAsync(Guid id, UpdateUserDto request, Guid? actorUserId = null)
    {
        var user = await _context.DomainUsers.FindAsync(id);
        if (user == null)
        {
            return (false, new[] { "Không tìm thấy người dùng." });
        }

        var actorIsSuperAdmin = await IsActorSuperAdminAsync(actorUserId);
        if (user.Role == Role.Admin && !actorIsSuperAdmin)
        {
            return (false, new[] { "Chỉ SuperAdmin mới có quyền chỉnh sửa tài khoản Quản trị viên." });
        }

        var oldRole = user.Role;
        if (Enum.TryParse<Role>(request.Role, true, out var newRole) && newRole != oldRole)
        {
            if ((newRole == Role.Admin || oldRole == Role.Admin) && !actorIsSuperAdmin)
            {
                return (false, new[] { "Bạn không có quyền cấp hoặc thu hồi vai trò Quản trị viên." });
            }
            user.Role = newRole;
        }

        user.FirstName = request.FirstName?.Trim() ?? user.FirstName;
        user.LastName = request.LastName?.Trim() ?? user.LastName;

        if (request.IsSuspended.HasValue)
        {
            if (actorUserId == user.Id && request.IsSuspended.Value)
            {
                return (false, new[] { "Không thể tự khóa tài khoản đang đăng nhập." });
            }
            user.IsSuspended = request.IsSuspended.Value;
        }

        var identityUser = await _userManager.FindByIdAsync(user.IdentityId);
        if (identityUser != null)
        {
            if (user.Role != oldRole)
            {
                var currentIdentityRoles = await _userManager.GetRolesAsync(identityUser);
                if (currentIdentityRoles.Count > 0)
                {
                    await _userManager.RemoveFromRolesAsync(identityUser, currentIdentityRoles);
                }
                var roleName = user.Role.ToString();
                if (_roleManager != null && !await _roleManager.RoleExistsAsync(roleName))
                {
                    await _roleManager.CreateAsync(new IdentityRole(roleName));
                }
                await _userManager.AddToRoleAsync(identityUser, roleName);
            }

            if (request.IsSuspended.HasValue)
            {
                await _userManager.SetLockoutEndDateAsync(
                    identityUser,
                    request.IsSuspended.Value ? DateTimeOffset.MaxValue : null);
            }

            if (user.Role != oldRole || request.IsSuspended.HasValue)
            {
                await _userManager.UpdateSecurityStampAsync(identityUser);
            }
        }

        await _context.SaveChangesAsync();
        _cache?.Remove($"auth:stamp:{user.Id}");
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> DeleteUserAsync(Guid id, Guid? actorUserId = null)
    {
        var domainUser = await _context.DomainUsers.FindAsync(id);
        if (domainUser == null)
        {
            return (false, new[] { "Không tìm thấy người dùng." });
        }

        if (domainUser.Role == Role.Admin && !await IsActorSuperAdminAsync(actorUserId))
        {
            return (false, new[] { "Chỉ SuperAdmin mới có quyền xóa tài khoản Quản trị viên." });
        }

        if (await _context.Articles.AnyAsync(a => a.AuthorId == id))
        {
            return (false, new[] { "Không thể xóa tài khoản đang là tác giả bài viết CMS." });
        }

        var hasHistory =
            await _context.Contracts.AnyAsync(c => c.FreelancerId == id || c.Project.ClientId == id) ||
            await _context.PaymentTransactions.AnyAsync(t => t.PayerId == id || t.PayeeId == id) ||
            await _context.Reviews.AnyAsync(r => r.ReviewerId == id || r.RevieweeId == id);

        if (hasHistory)
        {
            return (false, new[] { "Tài khoản đã phát sinh hợp đồng, thanh toán hoặc đánh giá. Vui lòng sử dụng chức năng Khóa tài khoản (Tạm ngưng) thay vì xóa vĩnh viễn." });
        }

        var drafts = await _context.ContractDrafts
            .Where(d => d.CreatedById == id)
            .ToListAsync();
        if (drafts.Count > 0) _context.ContractDrafts.RemoveRange(drafts);

        var invitations = await _context.Invitations
            .Where(i => i.FreelancerId == id || i.SenderId == id)
            .ToListAsync();
        if (invitations.Count > 0) _context.Invitations.RemoveRange(invitations);

        var identityUser = await _userManager.FindByIdAsync(domainUser.IdentityId);

        _context.DomainUsers.Remove(domainUser);
        await _context.SaveChangesAsync();
        _cache?.Remove($"auth:stamp:{id}");

        if (identityUser != null)
        {
            await _userManager.DeleteAsync(identityUser);
        }

        return (true, Array.Empty<string>());
    }

    public async Task<FreelancerProfileDto?> GetFreelancerProfileAsync(string userId)
    {
        var user = await _context.DomainUsers
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.PortfolioItems)
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.WorkExperiences)
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.Educations)
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.Certifications)
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.Languages)
            .Include(u => u.VerifiedSkills)
                .ThenInclude(vs => vs.Skill)
            .AsSplitQuery()
            .FirstOrDefaultAsync(u => u.Id == Guid.Parse(userId));

        if (user == null || user.Role != Role.Freelancer)
            return null;

        if (user.FreelancerProfile == null)
        {
            try
            {
                var newProfile = new Domain.Entities.FreelancerProfile
                {
                    UserId = user.Id
                };
                _context.Add(newProfile);
                await _context.SaveChangesAsync();
                user.FreelancerProfile = newProfile;
            }
            catch (DbUpdateException)
            {
                _context.ChangeTracker.Clear();
                user.FreelancerProfile = await _context.FreelancerProfiles
                    .Include(fp => fp.PortfolioItems)
                    .Include(fp => fp.WorkExperiences)
                    .Include(fp => fp.Educations)
                    .Include(fp => fp.Certifications)
                    .Include(fp => fp.Languages)
                    .FirstOrDefaultAsync(fp => fp.UserId == user.Id);
            }
        }

        var profile = user.FreelancerProfile!;
        var utcNow = DateTime.UtcNow;

        return new FreelancerProfileDto
        {
            Id = profile.Id,
            Headline = profile.Headline,
            HourlyRate = profile.HourlyRate,
            YearsOfExperience = profile.YearsOfExperience,
            IsAvailable = profile.IsAvailable,
            Bio = profile.Bio,
            City = profile.City,
            Country = profile.Country,
            Timezone = profile.Timezone,
            HoursPerWeek = profile.HoursPerWeek,
            GithubUrl = profile.GithubUrl,
            LinkedinUrl = profile.LinkedinUrl,
            WebsiteUrl = profile.WebsiteUrl,
            JobSuccessScore = profile.JobSuccessScore,
            BankBin = profile.BankBin,
            BankName = profile.BankName,
            BankAccountNumber = profile.BankAccountNumber,
            BankAccountName = profile.BankAccountName,
            Skills = user.VerifiedSkills
                .Where(vs => vs.Status == VerifiedSkillStatus.Verified && (vs.ExpiredAt == null || vs.ExpiredAt > utcNow))
                .Select(vs => vs.Skill.Name)
                .Distinct()
                .ToList(),
            PortfolioItems = profile.PortfolioItems.Select(p => new PortfolioItemDto
            {
                Id = p.Id,
                Title = p.Title,
                Role = p.Role,
                Description = p.Description,
                LiveUrl = p.LiveUrl,
                RepoUrl = p.RepoUrl,
                TechStack = DeserializeList(p.TechStackJson),
                ImageUrls = DeserializeList(p.ImageUrlsJson),
                CompletedAt = p.CompletedAt
            }).ToList(),
            WorkExperiences = profile.WorkExperiences.Select(w => new WorkExperienceDto
            {
                Id = w.Id,
                CompanyName = w.CompanyName,
                Position = w.Position,
                StartDate = w.StartDate,
                EndDate = w.EndDate,
                IsCurrentRole = w.IsCurrentRole,
                Description = w.Description
            }).OrderByDescending(w => w.StartDate).ToList(),
            Educations = profile.Educations.Select(e => new EducationDto
            {
                Id = e.Id,
                School = e.School,
                Degree = e.Degree,
                FieldOfStudy = e.FieldOfStudy,
                StartYear = e.StartYear,
                EndYear = e.EndYear
            }).OrderByDescending(e => e.StartYear).ToList(),
            Certifications = profile.Certifications.Select(c => new CertificationDto
            {
                Id = c.Id,
                Name = c.Name,
                Issuer = c.Issuer,
                IssueDate = c.IssueDate,
                CredentialId = c.CredentialId,
                CredentialUrl = c.CredentialUrl
            }).OrderByDescending(c => c.IssueDate).ToList(),
            Languages = profile.Languages.Select(l => new LanguageProficiencyDto
            {
                Id = l.Id,
                Language = l.Language,
                ProficiencyLevel = l.ProficiencyLevel
            }).ToList()
        };
    }

    private static readonly System.Text.RegularExpressions.Regex BankBinRegex = new(@"^\d{6}$", System.Text.RegularExpressions.RegexOptions.Compiled);
    private static readonly System.Text.RegularExpressions.Regex BankAccountRegex = new(@"^[A-Za-z0-9]{6,25}$", System.Text.RegularExpressions.RegexOptions.Compiled);

    private string? NormalizeProfileUrl(string? rawUrl, string fieldName, List<string> errors)
    {
        if (rawUrl == null) return null;
        if (string.IsNullOrWhiteSpace(rawUrl)) return null;
        if (_sanitizer != null)
        {
            if (!_sanitizer.TryNormalizeHttpUrl(rawUrl, out var normalized))
            {
                errors.Add($"{fieldName} phải là URL hợp lệ (http:// hoặc https://).");
                return null;
            }
            return normalized;
        }
        return rawUrl.Trim();
    }

    public async Task<(bool Success, string[] Errors)> UpdateFreelancerProfileAsync(string userId, UpdateFreelancerProfileDto request)
    {
        var user = await _context.DomainUsers
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.PortfolioItems)
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.WorkExperiences)
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.Educations)
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.Certifications)
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.Languages)
            .AsSplitQuery()
            .FirstOrDefaultAsync(u => u.Id == Guid.Parse(userId));

        if (user == null || user.Role != Role.Freelancer)
        {
            return (false, new[] { "Không tìm thấy hồ sơ Freelancer." });
        }

        if (request.HourlyRate.HasValue && request.HourlyRate.Value < 0)
            return (false, new[] { "Mức thù lao theo giờ không được âm." });

        if (request.YearsOfExperience.HasValue && (request.YearsOfExperience.Value < 0 || request.YearsOfExperience.Value > 60))
            return (false, new[] { "Số năm kinh nghiệm phải nằm trong khoảng 0 đến 60." });

        var urlErrors = new List<string>();
        var githubUrl = request.GithubUrl != null ? NormalizeProfileUrl(request.GithubUrl, "GitHub URL", urlErrors) : null;
        var linkedinUrl = request.LinkedinUrl != null ? NormalizeProfileUrl(request.LinkedinUrl, "LinkedIn URL", urlErrors) : null;
        var websiteUrl = request.WebsiteUrl != null ? NormalizeProfileUrl(request.WebsiteUrl, "Website URL", urlErrors) : null;

        if (!string.IsNullOrWhiteSpace(request.BankBin) && !BankBinRegex.IsMatch(request.BankBin.Trim()))
            urlErrors.Add("Mã BIN ngân hàng phải gồm đúng 6 chữ số.");
        if (!string.IsNullOrWhiteSpace(request.BankAccountNumber) && !BankAccountRegex.IsMatch(request.BankAccountNumber.Trim()))
            urlErrors.Add("Số tài khoản ngân hàng chỉ được chứa 6–25 ký tự chữ hoặc số.");

        if (urlErrors.Count > 0)
            return (false, urlErrors.ToArray());

        if (user.FreelancerProfile == null)
        {
            user.FreelancerProfile = new Domain.Entities.FreelancerProfile { UserId = user.Id };
            _context.Add(user.FreelancerProfile);
        }

        var profile = user.FreelancerProfile;
        if (request.Headline != null) profile.Headline = request.Headline.Trim();
        if (request.HourlyRate.HasValue) profile.HourlyRate = request.HourlyRate;
        if (request.YearsOfExperience.HasValue) profile.YearsOfExperience = request.YearsOfExperience;
        if (request.IsAvailable.HasValue) profile.IsAvailable = request.IsAvailable.Value;
        if (request.Bio != null) profile.Bio = request.Bio.Trim();
        if (request.City != null) profile.City = request.City.Trim();
        if (request.Country != null) profile.Country = request.Country.Trim();
        if (!string.IsNullOrWhiteSpace(request.Timezone)) profile.Timezone = request.Timezone.Trim();
        if (!string.IsNullOrWhiteSpace(request.HoursPerWeek)) profile.HoursPerWeek = request.HoursPerWeek.Trim();
        if (request.GithubUrl != null) profile.GithubUrl = githubUrl;
        if (request.LinkedinUrl != null) profile.LinkedinUrl = linkedinUrl;
        if (request.WebsiteUrl != null) profile.WebsiteUrl = websiteUrl;
        if (request.BankBin != null) profile.BankBin = request.BankBin.Trim();
        if (request.BankName != null) profile.BankName = request.BankName.Trim();
        if (request.BankAccountNumber != null) profile.BankAccountNumber = request.BankAccountNumber.Trim();
        if (request.BankAccountName != null) profile.BankAccountName = request.BankAccountName.Trim();

        // Non-destructive partial collection sync: only replace a child list when explicitly sent (!= null)
        if (request.PortfolioItems != null)
        {
            _context.PortfolioItems.RemoveRange(profile.PortfolioItems);
            foreach (var item in request.PortfolioItems)
            {
                profile.PortfolioItems.Add(new PortfolioItem
                {
                    FreelancerProfileId = profile.Id,
                    Title = item.Title,
                    Role = item.Role,
                    Description = item.Description,
                    LiveUrl = NormalizeProfileUrl(item.LiveUrl, "Live URL", urlErrors),
                    RepoUrl = NormalizeProfileUrl(item.RepoUrl, "Repository URL", urlErrors),
                    TechStackJson = JsonSerializer.Serialize(item.TechStack ?? new List<string>()),
                    ImageUrlsJson = JsonSerializer.Serialize(item.ImageUrls ?? new List<string>()),
                    CompletedAt = Domain.Common.DateTimeUtc.EnsureUtc(item.CompletedAt)
                });
            }
        }

        if (request.WorkExperiences != null)
        {
            _context.WorkExperiences.RemoveRange(profile.WorkExperiences);
            foreach (var exp in request.WorkExperiences)
            {
                profile.WorkExperiences.Add(new WorkExperience
                {
                    FreelancerProfileId = profile.Id,
                    CompanyName = exp.CompanyName,
                    Position = exp.Position,
                    StartDate = Domain.Common.DateTimeUtc.EnsureUtc(exp.StartDate),
                    EndDate = Domain.Common.DateTimeUtc.EnsureUtc(exp.EndDate),
                    IsCurrentRole = exp.IsCurrentRole,
                    Description = exp.Description
                });
            }
        }

        if (request.Educations != null)
        {
            _context.Educations.RemoveRange(profile.Educations);
            foreach (var edu in request.Educations)
            {
                profile.Educations.Add(new Education
                {
                    FreelancerProfileId = profile.Id,
                    School = edu.School,
                    Degree = edu.Degree,
                    FieldOfStudy = edu.FieldOfStudy,
                    StartYear = edu.StartYear,
                    EndYear = edu.EndYear
                });
            }
        }

        if (request.Certifications != null)
        {
            _context.Certifications.RemoveRange(profile.Certifications);
            foreach (var cert in request.Certifications)
            {
                profile.Certifications.Add(new Certification
                {
                    FreelancerProfileId = profile.Id,
                    Name = cert.Name,
                    Issuer = cert.Issuer,
                    IssueDate = Domain.Common.DateTimeUtc.EnsureUtc(cert.IssueDate),
                    CredentialId = cert.CredentialId,
                    CredentialUrl = NormalizeProfileUrl(cert.CredentialUrl, "Credential URL", urlErrors)
                });
            }
        }

        if (request.Languages != null)
        {
            _context.Languages.RemoveRange(profile.Languages);
            foreach (var lang in request.Languages)
            {
                profile.Languages.Add(new LanguageProficiency
                {
                    FreelancerProfileId = profile.Id,
                    Language = lang.Language,
                    ProficiencyLevel = lang.ProficiencyLevel
                });
            }
        }

        if (urlErrors.Count > 0)
            return (false, urlErrors.ToArray());

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> UpdateAvailabilityAsync(string userId, bool isAvailable)
    {
        if (!Guid.TryParse(userId, out var userGuid))
            return (false, new[] { "Mã người dùng không hợp lệ." });

        var user = await _context.DomainUsers
            .Include(u => u.FreelancerProfile)
            .FirstOrDefaultAsync(u => u.Id == userGuid && u.Role == Role.Freelancer);

        if (user == null)
            return (false, new[] { "Không tìm thấy hồ sơ Freelancer." });

        if (user.FreelancerProfile == null)
        {
            user.FreelancerProfile = new FreelancerProfile { UserId = user.Id, IsAvailable = isAvailable };
            _context.FreelancerProfiles.Add(user.FreelancerProfile);
        }
        else
        {
            user.FreelancerProfile.IsAvailable = isAvailable;
        }

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> UpdateBankingAsync(string userId, UpdateBankingDto request)
    {
        if (!Guid.TryParse(userId, out var userGuid))
            return (false, new[] { "Mã người dùng không hợp lệ." });

        if (!BankBinRegex.IsMatch((request.BankBin ?? string.Empty).Trim()))
            return (false, new[] { "Mã BIN ngân hàng phải gồm đúng 6 chữ số." });
        if (string.IsNullOrWhiteSpace(request.BankName))
            return (false, new[] { "Vui lòng chọn tên ngân hàng." });
        if (!BankAccountRegex.IsMatch((request.BankAccountNumber ?? string.Empty).Trim()))
            return (false, new[] { "Số tài khoản ngân hàng chỉ được chứa 6–25 ký tự chữ hoặc số." });
        if (string.IsNullOrWhiteSpace(request.BankAccountName))
            return (false, new[] { "Tên chủ tài khoản không được để trống." });

        var user = await _context.DomainUsers
            .Include(u => u.FreelancerProfile)
            .FirstOrDefaultAsync(u => u.Id == userGuid && u.Role == Role.Freelancer);

        if (user == null)
            return (false, new[] { "Không tìm thấy hồ sơ Freelancer." });

        if (user.FreelancerProfile == null)
        {
            user.FreelancerProfile = new FreelancerProfile { UserId = user.Id };
            _context.FreelancerProfiles.Add(user.FreelancerProfile);
        }

        user.FreelancerProfile.BankBin = request.BankBin.Trim();
        user.FreelancerProfile.BankName = request.BankName.Trim();
        user.FreelancerProfile.BankAccountNumber = request.BankAccountNumber.Trim();
        user.FreelancerProfile.BankAccountName = request.BankAccountName.Trim().ToUpperInvariant();

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<PublicFreelancerDto?> GetPublicFreelancerByIdAsync(Guid freelancerId)
    {
        var user = await _context.DomainUsers
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.PortfolioItems)
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.WorkExperiences)
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.Educations)
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.Certifications)
            .Include(u => u.FreelancerProfile)
                .ThenInclude(fp => fp!.Languages)
            .Include(u => u.VerifiedSkills)
                .ThenInclude(vs => vs.Skill)
            .Include(u => u.ContractsAsFreelancer)
            .Include(u => u.ReviewsReceived)
                .ThenInclude(r => r.Reviewer)
            .AsSplitQuery()
            .FirstOrDefaultAsync(u => u.Id == freelancerId && u.Role == Role.Freelancer && !u.IsSuspended);

        if (user == null) return null;

        var utcNow = DateTime.UtcNow;
        var profile = user.FreelancerProfile;
        var reviews = user.ReviewsReceived
            .OrderByDescending(r => r.CreatedAt)
            .Select(r => new FreelancerReviewSummaryDto
            {
                Id = r.Id,
                Rating = r.Rating,
                Comment = r.Comment,
                ReviewerName = r.Reviewer != null ? $"{r.Reviewer.LastName} {r.Reviewer.FirstName}".Trim() : "Khách hàng",
                CreatedAt = r.CreatedAt
            })
            .ToList();

        return new PublicFreelancerDto
        {
            Id = user.Id,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Headline = profile?.Headline ?? string.Empty,
            HourlyRate = profile?.HourlyRate,
            YearsOfExperience = profile?.YearsOfExperience,
            IsAvailable = profile?.IsAvailable ?? true,
            Bio = profile?.Bio ?? string.Empty,
            City = profile?.City ?? string.Empty,
            Country = profile?.Country ?? string.Empty,
            Timezone = profile?.Timezone ?? "UTC+7",
            HoursPerWeek = profile?.HoursPerWeek ?? "> 30 hrs/week",
            GithubUrl = profile?.GithubUrl,
            LinkedinUrl = profile?.LinkedinUrl,
            WebsiteUrl = profile?.WebsiteUrl,
            JobSuccessScore = profile?.JobSuccessScore ?? 100,
            AverageRating = reviews.Count > 0 ? Math.Round((decimal)reviews.Average(r => r.Rating), 1) : 0m,
            ReviewsCount = reviews.Count,
            VerifiedSkills = user.VerifiedSkills
                .Where(vs => vs.Status == VerifiedSkillStatus.Verified && (vs.ExpiredAt == null || vs.ExpiredAt > utcNow))
                .Select(vs => vs.Skill.Name)
                .Distinct()
                .ToList(),
            CompletedProjectsCount = user.ContractsAsFreelancer.Count(c => c.Status == ContractStatus.Completed),
            Reviews = reviews,
            PortfolioItems = profile?.PortfolioItems.Select(p => new PortfolioItemDto
            {
                Id = p.Id,
                Title = p.Title,
                Role = p.Role,
                Description = p.Description,
                LiveUrl = p.LiveUrl,
                RepoUrl = p.RepoUrl,
                TechStack = DeserializeList(p.TechStackJson),
                ImageUrls = DeserializeList(p.ImageUrlsJson),
                CompletedAt = p.CompletedAt
            }).ToList() ?? new List<PortfolioItemDto>(),
            WorkExperiences = profile?.WorkExperiences.Select(w => new WorkExperienceDto
            {
                Id = w.Id,
                CompanyName = w.CompanyName,
                Position = w.Position,
                StartDate = w.StartDate,
                EndDate = w.EndDate,
                IsCurrentRole = w.IsCurrentRole,
                Description = w.Description
            }).OrderByDescending(w => w.StartDate).ToList() ?? new List<WorkExperienceDto>(),
            Educations = profile?.Educations.Select(e => new EducationDto
            {
                Id = e.Id,
                School = e.School,
                Degree = e.Degree,
                FieldOfStudy = e.FieldOfStudy,
                StartYear = e.StartYear,
                EndYear = e.EndYear
            }).OrderByDescending(e => e.StartYear).ToList() ?? new List<EducationDto>(),
            Certifications = profile?.Certifications.Select(c => new CertificationDto
            {
                Id = c.Id,
                Name = c.Name,
                Issuer = c.Issuer,
                IssueDate = c.IssueDate,
                CredentialId = c.CredentialId,
                CredentialUrl = c.CredentialUrl
            }).OrderByDescending(c => c.IssueDate).ToList() ?? new List<CertificationDto>(),
            Languages = profile?.Languages.Select(l => new LanguageProficiencyDto
            {
                Id = l.Id,
                Language = l.Language,
                ProficiencyLevel = l.ProficiencyLevel
            }).ToList() ?? new List<LanguageProficiencyDto>()
        };
    }

    public async Task<PagedItems<PublicFreelancerDto>> GetPublicFreelancersAsync(string? skill = null, string? search = null, int page = 1, int pageSize = 100)
    {
        var effectivePage = Math.Max(1, page);
        var effectivePageSize = Math.Clamp(pageSize, 1, 100);
        var utcNow = DateTime.UtcNow;

        var query = _context.DomainUsers
            .AsNoTracking()
            .Where(u => u.Role == Role.Freelancer && !u.IsSuspended && (u.FreelancerProfile == null || u.FreelancerProfile.IsAvailable));

        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{search.Trim()}%";
            query = query.Where(u =>
                EF.Functions.ILike(u.FirstName, pattern) ||
                EF.Functions.ILike(u.LastName, pattern) ||
                (u.FreelancerProfile != null && (
                    EF.Functions.ILike(u.FreelancerProfile.Headline, pattern) ||
                    EF.Functions.ILike(u.FreelancerProfile.Bio, pattern)
                )) ||
                u.VerifiedSkills.Any(vs =>
                    vs.Status == VerifiedSkillStatus.Verified &&
                    (vs.ExpiredAt == null || vs.ExpiredAt > utcNow) &&
                    EF.Functions.ILike(vs.Skill.Name, pattern)));
        }

        if (!string.IsNullOrWhiteSpace(skill) && skill != "all")
        {
            var skillPattern = skill.Trim();
            query = query.Where(u => u.VerifiedSkills.Any(vs =>
                vs.Status == VerifiedSkillStatus.Verified &&
                (vs.ExpiredAt == null || vs.ExpiredAt > utcNow) &&
                EF.Functions.ILike(vs.Skill.Name, skillPattern)));
        }

        var totalCount = await query.CountAsync();

        var projected = await query
            .OrderByDescending(u => u.FreelancerProfile != null ? u.FreelancerProfile.JobSuccessScore : 100m)
            .ThenByDescending(u => u.CreatedAt)
            .Skip((effectivePage - 1) * effectivePageSize)
            .Take(effectivePageSize)
            .Select(u => new
            {
                u.Id,
                u.FirstName,
                u.LastName,
                Headline = u.FreelancerProfile != null ? u.FreelancerProfile.Headline : string.Empty,
                HourlyRate = u.FreelancerProfile != null ? u.FreelancerProfile.HourlyRate : null,
                YearsOfExperience = u.FreelancerProfile != null ? u.FreelancerProfile.YearsOfExperience : null,
                IsAvailable = u.FreelancerProfile == null || u.FreelancerProfile.IsAvailable,
                Bio = u.FreelancerProfile != null ? u.FreelancerProfile.Bio : string.Empty,
                City = u.FreelancerProfile != null ? u.FreelancerProfile.City : string.Empty,
                Country = u.FreelancerProfile != null ? u.FreelancerProfile.Country : string.Empty,
                Timezone = u.FreelancerProfile != null ? u.FreelancerProfile.Timezone : "UTC+7",
                HoursPerWeek = u.FreelancerProfile != null ? u.FreelancerProfile.HoursPerWeek : "> 30 hrs/week",
                GithubUrl = u.FreelancerProfile != null ? u.FreelancerProfile.GithubUrl : null,
                LinkedinUrl = u.FreelancerProfile != null ? u.FreelancerProfile.LinkedinUrl : null,
                WebsiteUrl = u.FreelancerProfile != null ? u.FreelancerProfile.WebsiteUrl : null,
                JobSuccessScore = u.FreelancerProfile != null ? u.FreelancerProfile.JobSuccessScore : 100m,
                RawAverageRating = u.ReviewsReceived.Select(r => (double?)r.Rating).Average(),
                ReviewsCount = u.ReviewsReceived.Count(),
                VerifiedSkills = u.VerifiedSkills
                    .Where(vs => vs.Status == VerifiedSkillStatus.Verified && (vs.ExpiredAt == null || vs.ExpiredAt > utcNow))
                    .Select(vs => vs.Skill.Name)
                    .ToList(),
                CompletedProjectsCount = u.ContractsAsFreelancer.Count(c => c.Status == ContractStatus.Completed)
            })
            .AsSplitQuery()
            .ToListAsync();

        var items = projected.Select(u => new PublicFreelancerDto
        {
            Id = u.Id,
            FirstName = u.FirstName,
            LastName = u.LastName,
            Headline = u.Headline,
            HourlyRate = u.HourlyRate,
            YearsOfExperience = u.YearsOfExperience,
            IsAvailable = u.IsAvailable,
            Bio = u.Bio,
            City = u.City,
            Country = u.Country,
            Timezone = u.Timezone,
            HoursPerWeek = u.HoursPerWeek,
            GithubUrl = u.GithubUrl,
            LinkedinUrl = u.LinkedinUrl,
            WebsiteUrl = u.WebsiteUrl,
            JobSuccessScore = u.JobSuccessScore,
            AverageRating = u.RawAverageRating.HasValue ? Math.Round((decimal)u.RawAverageRating.Value, 1) : 0m,
            ReviewsCount = u.ReviewsCount,
            VerifiedSkills = u.VerifiedSkills.Distinct().ToList(),
            CompletedProjectsCount = u.CompletedProjectsCount
        }).ToList();

        return new PagedItems<PublicFreelancerDto>(items, totalCount, effectivePage, effectivePageSize);
    }

    public async Task<ClientProfileDto?> GetClientProfileAsync(string userId)
    {
        if (!Guid.TryParse(userId, out var userGuid)) return null;

        var user = await _context.DomainUsers
            .Include(u => u.ClientProfile)
            .Include(u => u.Projects)
                .ThenInclude(p => p.Contracts)
            .FirstOrDefaultAsync(u => u.Id == userGuid);

        if (user == null || user.Role != Role.Client)
            return null;

        if (user.ClientProfile == null)
        {
            var newProfile = new ClientProfile
            {
                UserId = user.Id,
                Country = "Việt Nam",
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            _context.ClientProfiles.Add(newProfile);
            await _context.SaveChangesAsync();
            user.ClientProfile = newProfile;
        }

        var profile = user.ClientProfile;
        var allContracts = user.Projects.SelectMany(p => p.Contracts).ToList();

        return new ClientProfileDto
        {
            Id = profile.Id,
            UserId = user.Id,
            Email = user.Email,
            FirstName = user.FirstName,
            LastName = user.LastName,
            CompanyName = profile.CompanyName,
            Industry = profile.Industry,
            CompanySize = profile.CompanySize,
            WebsiteUrl = profile.WebsiteUrl,
            TaxCode = profile.TaxCode,
            BillingAddress = profile.BillingAddress,
            City = profile.City,
            Country = profile.Country,
            ContactPhone = profile.ContactPhone,
            Bio = profile.Bio,
            PublishedProjectsCount = user.Projects.Count(p => p.Status != ProjectStatus.Draft && p.Status != ProjectStatus.Cancelled),
            ActiveContractsCount = allContracts.Count(c => c.Status == ContractStatus.Active),
            CompletedContractsCount = allContracts.Count(c => c.Status == ContractStatus.Completed)
        };
    }

    public async Task<(bool Success, string[] Errors)> UpdateClientProfileAsync(string userId, UpdateClientProfileDto request)
    {
        if (!Guid.TryParse(userId, out var userGuid))
            return (false, new[] { "Mã người dùng không hợp lệ." });

        var user = await _context.DomainUsers
            .Include(u => u.ClientProfile)
            .FirstOrDefaultAsync(u => u.Id == userGuid);

        if (user == null || user.Role != Role.Client)
        {
            return (false, new[] { "Không tìm thấy hồ sơ Khách hàng." });
        }

        if (!string.IsNullOrWhiteSpace(request.FirstName))
            user.FirstName = request.FirstName.Trim();
        if (!string.IsNullOrWhiteSpace(request.LastName))
            user.LastName = request.LastName.Trim();

        if (user.ClientProfile == null)
        {
            user.ClientProfile = new ClientProfile
            {
                UserId = user.Id,
                CreatedAt = DateTime.UtcNow
            };
            _context.ClientProfiles.Add(user.ClientProfile);
        }

        var profile = user.ClientProfile;
        profile.CompanyName = request.CompanyName?.Trim() ?? string.Empty;
        profile.Industry = request.Industry?.Trim() ?? string.Empty;
        profile.CompanySize = request.CompanySize?.Trim() ?? string.Empty;
        profile.WebsiteUrl = request.WebsiteUrl?.Trim() ?? string.Empty;
        profile.TaxCode = request.TaxCode?.Trim() ?? string.Empty;
        profile.BillingAddress = request.BillingAddress?.Trim() ?? string.Empty;
        profile.City = request.City?.Trim() ?? string.Empty;
        profile.Country = string.IsNullOrWhiteSpace(request.Country) ? "Việt Nam" : request.Country.Trim();
        profile.ContactPhone = request.ContactPhone?.Trim() ?? string.Empty;
        profile.Bio = request.Bio?.Trim() ?? string.Empty;
        profile.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<PublicClientDto?> GetPublicClientByIdAsync(Guid clientId)
    {
        var user = await _context.DomainUsers
            .Include(u => u.ClientProfile)
            .Include(u => u.Projects)
                .ThenInclude(p => p.Contracts)
            .FirstOrDefaultAsync(u => u.Id == clientId && u.Role == Role.Client);

        if (user == null) return null;

        var profile = user.ClientProfile;
        var contracts = user.Projects.SelectMany(p => p.Contracts).ToList();

        return new PublicClientDto
        {
            Id = user.Id,
            DisplayName = $"{user.LastName} {user.FirstName}".Trim(),
            CompanyName = profile?.CompanyName ?? string.Empty,
            Industry = profile?.Industry ?? string.Empty,
            CompanySize = profile?.CompanySize ?? string.Empty,
            WebsiteUrl = profile?.WebsiteUrl ?? string.Empty,
            City = profile?.City ?? string.Empty,
            Country = profile?.Country ?? "Việt Nam",
            Bio = profile?.Bio ?? string.Empty,
            PublishedProjectsCount = user.Projects.Count(p => p.Status != ProjectStatus.Draft && p.Status != ProjectStatus.Cancelled),
            CompletedContractsCount = contracts.Count(c => c.Status == ContractStatus.Completed)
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
