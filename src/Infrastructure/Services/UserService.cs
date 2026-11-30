using System.Text.Json;
using Application.Common.Interfaces;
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

    public UserService(AppDbContext context, UserManager<ApplicationUser> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    public async Task<List<UserDto>> GetAllUsersAsync()
    {
        return await _context.DomainUsers
            .Include(u => u.AdminRole)
            .Include(u => u.FreelancerProfile)
            .Include(u => u.ClientProfile)
            .OrderByDescending(u => u.CreatedAt)
            .Select(u => new UserDto
            {
                Id = u.Id,
                Email = u.Email,
                FirstName = u.FirstName,
                LastName = u.LastName,
                Role = u.Role.ToString(),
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
    }

    public async Task<(bool Success, string[] Errors)> UpdateUserAsync(Guid id, UpdateUserDto request)
    {
        var user = await _context.DomainUsers.FindAsync(id);
        if (user == null)
        {
            return (false, new[] { "Không tìm thấy người dùng." });
        }

        user.FirstName = request.FirstName;
        user.LastName = request.LastName;

        if (Enum.TryParse<Role>(request.Role, true, out var role))
        {
            user.Role = role;
        }

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> DeleteUserAsync(Guid id)
    {
        var domainUser = await _context.DomainUsers.FindAsync(id);
        if (domainUser == null)
        {
            return (false, new[] { "Không tìm thấy người dùng." });
        }

        if (await _context.Articles.AnyAsync(a => a.AuthorId == id))
        {
            return (false, new[] { "Không thể xóa tài khoản đang là tác giả bài viết CMS." });
        }

        // Remove dependent records with Restrict foreign keys before removing DomainUser
        var paymentTxs = await _context.PaymentTransactions
            .Where(t => t.PayerId == id || t.PayeeId == id)
            .ToListAsync();
        if (paymentTxs.Count > 0) _context.PaymentTransactions.RemoveRange(paymentTxs);

        var reviews = await _context.Reviews
            .Where(r => r.ReviewerId == id || r.RevieweeId == id)
            .ToListAsync();
        if (reviews.Count > 0) _context.Reviews.RemoveRange(reviews);

        var contracts = await _context.Contracts
            .Include(c => c.Project)
            .Where(c => c.FreelancerId == id || c.Project.ClientId == id)
            .ToListAsync();
        if (contracts.Count > 0) _context.Contracts.RemoveRange(contracts);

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
            var newProfile = new Domain.Entities.FreelancerProfile
            {
                UserId = user.Id
            };
            _context.Add(newProfile);
            await _context.SaveChangesAsync();
            user.FreelancerProfile = newProfile;
        }

        var profile = user.FreelancerProfile;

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
            Skills = user.VerifiedSkills.Select(vs => vs.Skill.Name).Distinct().ToList(),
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

        if (user.FreelancerProfile == null)
        {
            user.FreelancerProfile = new Domain.Entities.FreelancerProfile { UserId = user.Id };
            _context.Add(user.FreelancerProfile);
        }

        var profile = user.FreelancerProfile;
        profile.Headline = request.Headline ?? string.Empty;
        profile.HourlyRate = request.HourlyRate;
        profile.YearsOfExperience = request.YearsOfExperience;
        profile.IsAvailable = request.IsAvailable;
        profile.Bio = request.Bio ?? string.Empty;
        profile.City = request.City ?? string.Empty;
        profile.Country = request.Country ?? string.Empty;
        profile.Timezone = string.IsNullOrWhiteSpace(request.Timezone) ? "UTC+7" : request.Timezone;
        profile.HoursPerWeek = string.IsNullOrWhiteSpace(request.HoursPerWeek) ? "> 30 hrs/week" : request.HoursPerWeek;
        profile.GithubUrl = request.GithubUrl;
        profile.LinkedinUrl = request.LinkedinUrl;
        profile.WebsiteUrl = request.WebsiteUrl;
        profile.BankBin = request.BankBin;
        profile.BankName = request.BankName;
        profile.BankAccountNumber = request.BankAccountNumber;
        profile.BankAccountName = request.BankAccountName;

        // Sync PortfolioItems
        _context.PortfolioItems.RemoveRange(profile.PortfolioItems);
        if (request.PortfolioItems != null)
        {
            foreach (var item in request.PortfolioItems)
            {
                profile.PortfolioItems.Add(new PortfolioItem
                {
                    FreelancerProfileId = profile.Id,
                    Title = item.Title,
                    Role = item.Role,
                    Description = item.Description,
                    LiveUrl = item.LiveUrl,
                    RepoUrl = item.RepoUrl,
                    TechStackJson = JsonSerializer.Serialize(item.TechStack ?? new List<string>()),
                    ImageUrlsJson = JsonSerializer.Serialize(item.ImageUrls ?? new List<string>()),
                    CompletedAt = item.CompletedAt
                });
            }
        }

        // Sync WorkExperiences
        _context.WorkExperiences.RemoveRange(profile.WorkExperiences);
        if (request.WorkExperiences != null)
        {
            foreach (var exp in request.WorkExperiences)
            {
                profile.WorkExperiences.Add(new WorkExperience
                {
                    FreelancerProfileId = profile.Id,
                    CompanyName = exp.CompanyName,
                    Position = exp.Position,
                    StartDate = exp.StartDate.ToUniversalTime(),
                    EndDate = exp.EndDate.HasValue ? exp.EndDate.Value.ToUniversalTime() : null,
                    IsCurrentRole = exp.IsCurrentRole,
                    Description = exp.Description
                });
            }
        }

        // Sync Educations
        _context.Educations.RemoveRange(profile.Educations);
        if (request.Educations != null)
        {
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

        // Sync Certifications
        _context.Certifications.RemoveRange(profile.Certifications);
        if (request.Certifications != null)
        {
            foreach (var cert in request.Certifications)
            {
                profile.Certifications.Add(new Certification
                {
                    FreelancerProfileId = profile.Id,
                    Name = cert.Name,
                    Issuer = cert.Issuer,
                    IssueDate = cert.IssueDate.HasValue ? cert.IssueDate.Value.ToUniversalTime() : null,
                    CredentialId = cert.CredentialId,
                    CredentialUrl = cert.CredentialUrl
                });
            }
        }

        // Sync Languages
        _context.Languages.RemoveRange(profile.Languages);
        if (request.Languages != null)
        {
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
            .FirstOrDefaultAsync(u => u.Id == freelancerId && u.Role == Role.Freelancer);

        if (user == null) return null;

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
            VerifiedSkills = user.VerifiedSkills.Select(vs => vs.Skill.Name).Distinct().ToList(),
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

    public async Task<List<PublicFreelancerDto>> GetPublicFreelancersAsync(string? skill = null, string? search = null)
    {
        var query = _context.DomainUsers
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
            .Where(u => u.Role == Role.Freelancer && (u.FreelancerProfile == null || u.FreelancerProfile.IsAvailable));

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
                u.VerifiedSkills.Any(vs => EF.Functions.ILike(vs.Skill.Name, pattern)));
        }

        if (!string.IsNullOrWhiteSpace(skill) && skill != "all")
        {
            var skillPattern = skill.Trim();
            query = query.Where(u => u.VerifiedSkills.Any(vs => EF.Functions.ILike(vs.Skill.Name, skillPattern)));
        }

        var users = await query.AsNoTracking().AsSplitQuery().Take(100).ToListAsync();

        return users.Select(u => new PublicFreelancerDto
        {
            Id = u.Id,
            FirstName = u.FirstName,
            LastName = u.LastName,
            Headline = u.FreelancerProfile?.Headline ?? string.Empty,
            HourlyRate = u.FreelancerProfile?.HourlyRate,
            YearsOfExperience = u.FreelancerProfile?.YearsOfExperience,
            IsAvailable = u.FreelancerProfile?.IsAvailable ?? true,
            Bio = u.FreelancerProfile?.Bio ?? string.Empty,
            City = u.FreelancerProfile?.City ?? string.Empty,
            Country = u.FreelancerProfile?.Country ?? string.Empty,
            Timezone = u.FreelancerProfile?.Timezone ?? "UTC+7",
            HoursPerWeek = u.FreelancerProfile?.HoursPerWeek ?? "> 30 hrs/week",
            GithubUrl = u.FreelancerProfile?.GithubUrl,
            LinkedinUrl = u.FreelancerProfile?.LinkedinUrl,
            WebsiteUrl = u.FreelancerProfile?.WebsiteUrl,
            JobSuccessScore = u.FreelancerProfile?.JobSuccessScore ?? 100,
            AverageRating = u.ReviewsReceived.Any() ? Math.Round((decimal)u.ReviewsReceived.Average(r => r.Rating), 1) : 0m,
            ReviewsCount = u.ReviewsReceived.Count,
            VerifiedSkills = u.VerifiedSkills.Select(vs => vs.Skill.Name).Distinct().ToList(),
            CompletedProjectsCount = u.ContractsAsFreelancer.Count(c => c.Status == ContractStatus.Completed),
            PortfolioItems = u.FreelancerProfile?.PortfolioItems.Select(p => new PortfolioItemDto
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
            WorkExperiences = u.FreelancerProfile?.WorkExperiences.Select(w => new WorkExperienceDto
            {
                Id = w.Id,
                CompanyName = w.CompanyName,
                Position = w.Position,
                StartDate = w.StartDate,
                EndDate = w.EndDate,
                IsCurrentRole = w.IsCurrentRole,
                Description = w.Description
            }).OrderByDescending(w => w.StartDate).ToList() ?? new List<WorkExperienceDto>(),
            Educations = u.FreelancerProfile?.Educations.Select(e => new EducationDto
            {
                Id = e.Id,
                School = e.School,
                Degree = e.Degree,
                FieldOfStudy = e.FieldOfStudy,
                StartYear = e.StartYear,
                EndYear = e.EndYear
            }).OrderByDescending(e => e.StartYear).ToList() ?? new List<EducationDto>(),
            Certifications = u.FreelancerProfile?.Certifications.Select(c => new CertificationDto
            {
                Id = c.Id,
                Name = c.Name,
                Issuer = c.Issuer,
                IssueDate = c.IssueDate,
                CredentialId = c.CredentialId,
                CredentialUrl = c.CredentialUrl
            }).OrderByDescending(c => c.IssueDate).ToList() ?? new List<CertificationDto>(),
            Languages = u.FreelancerProfile?.Languages.Select(l => new LanguageProficiencyDto
            {
                Id = l.Id,
                Language = l.Language,
                ProficiencyLevel = l.ProficiencyLevel
            }).ToList() ?? new List<LanguageProficiencyDto>()
        }).ToList();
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
