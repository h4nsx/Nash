using Application.Common.Models;
using Domain.Enums;

namespace Application.Common.Interfaces;

public interface IUserService
{
    Task<PagedItems<UserDto>> GetAllUsersAsync(int page = 1, int pageSize = 100);
    Task<(bool Success, string[] Errors)> UpdateUserAsync(Guid id, UpdateUserDto request, Guid? actorUserId = null);
    Task<(bool Success, string[] Errors)> DeleteUserAsync(Guid id, Guid? actorUserId = null);
    
    // Freelancer Profile & Unified Portfolio
    Task<FreelancerProfileDto?> GetFreelancerProfileAsync(string userId);
    Task<(bool Success, string[] Errors)> UpdateFreelancerProfileAsync(string userId, UpdateFreelancerProfileDto request);
    Task<(bool Success, string[] Errors)> UpdateAvailabilityAsync(string userId, bool isAvailable);
    Task<(bool Success, string[] Errors)> UpdateBankingAsync(string userId, UpdateBankingDto request);
    Task<PublicFreelancerDto?> GetPublicFreelancerByIdAsync(Guid freelancerId);
    Task<PagedItems<PublicFreelancerDto>> GetPublicFreelancersAsync(string? skill = null, string? search = null, int page = 1, int pageSize = 100);

    // Client Profile
    Task<ClientProfileDto?> GetClientProfileAsync(string userId);
    Task<(bool Success, string[] Errors)> UpdateClientProfileAsync(string userId, UpdateClientProfileDto request);
    Task<PublicClientDto?> GetPublicClientByIdAsync(Guid clientId);
}

public class UserDto
{
    public Guid Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public bool IsSuspended { get; set; }
    public string? AdminRoleName { get; set; }
    public string? ProfileSummary { get; set; }
    public string? Location { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class UpdateUserDto
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public bool? IsSuspended { get; set; }
}

public class PortfolioItemDto
{
    public Guid Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string? LiveUrl { get; set; }
    public string? RepoUrl { get; set; }
    public List<string> TechStack { get; set; } = new();
    public List<string> ImageUrls { get; set; } = new();
    public DateTime? CompletedAt { get; set; }
}

public class WorkExperienceDto
{
    public Guid Id { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public string Position { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public bool IsCurrentRole { get; set; }
    public string Description { get; set; } = string.Empty;
}

public class EducationDto
{
    public Guid Id { get; set; }
    public string School { get; set; } = string.Empty;
    public string Degree { get; set; } = string.Empty;
    public string FieldOfStudy { get; set; } = string.Empty;
    public int StartYear { get; set; }
    public int? EndYear { get; set; }
}

public class CertificationDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public DateTime? IssueDate { get; set; }
    public string? CredentialId { get; set; }
    public string? CredentialUrl { get; set; }
}

public class LanguageProficiencyDto
{
    public Guid Id { get; set; }
    public string Language { get; set; } = string.Empty;
    public string ProficiencyLevel { get; set; } = string.Empty;
}

public class FreelancerProfileDto
{
    public Guid Id { get; set; }
    public string Headline { get; set; } = string.Empty;
    public decimal? HourlyRate { get; set; }
    public int? YearsOfExperience { get; set; }
    public bool IsAvailable { get; set; }
    public string Bio { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Timezone { get; set; } = string.Empty;
    public string HoursPerWeek { get; set; } = string.Empty;
    public string? GithubUrl { get; set; }
    public string? LinkedinUrl { get; set; }
    public string? WebsiteUrl { get; set; }
    public decimal JobSuccessScore { get; set; }
    public string? BankBin { get; set; }
    public string? BankName { get; set; }
    public string? BankAccountNumber { get; set; }
    public string? BankAccountName { get; set; }
    public List<string> Skills { get; set; } = new();
    public List<PortfolioItemDto> PortfolioItems { get; set; } = new();
    public List<WorkExperienceDto> WorkExperiences { get; set; } = new();
    public List<EducationDto> Educations { get; set; } = new();
    public List<CertificationDto> Certifications { get; set; } = new();
    public List<LanguageProficiencyDto> Languages { get; set; } = new();
}

public class UpdateFreelancerProfileDto
{
    public string? Headline { get; set; }
    public decimal? HourlyRate { get; set; }
    public int? YearsOfExperience { get; set; }
    public bool? IsAvailable { get; set; }
    public string? Bio { get; set; }
    public string? City { get; set; }
    public string? Country { get; set; }
    public string? Timezone { get; set; }
    public string? HoursPerWeek { get; set; }
    public string? GithubUrl { get; set; }
    public string? LinkedinUrl { get; set; }
    public string? WebsiteUrl { get; set; }
    public string? BankBin { get; set; }
    public string? BankName { get; set; }
    public string? BankAccountNumber { get; set; }
    public string? BankAccountName { get; set; }
    public List<PortfolioItemDto>? PortfolioItems { get; set; }
    public List<WorkExperienceDto>? WorkExperiences { get; set; }
    public List<EducationDto>? Educations { get; set; }
    public List<CertificationDto>? Certifications { get; set; }
    public List<LanguageProficiencyDto>? Languages { get; set; }
}

public class UpdateAvailabilityDto
{
    public bool IsAvailable { get; set; }
}

public class UpdateBankingDto
{
    public string BankBin { get; set; } = string.Empty;
    public string BankName { get; set; } = string.Empty;
    public string BankAccountNumber { get; set; } = string.Empty;
    public string BankAccountName { get; set; } = string.Empty;
}

public class PublicFreelancerDto
{
    public Guid Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Headline { get; set; } = string.Empty;
    public decimal? HourlyRate { get; set; }
    public int? YearsOfExperience { get; set; }
    public bool IsAvailable { get; set; }
    public string Bio { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Timezone { get; set; } = string.Empty;
    public string HoursPerWeek { get; set; } = string.Empty;
    public string? GithubUrl { get; set; }
    public string? LinkedinUrl { get; set; }
    public string? WebsiteUrl { get; set; }
    public decimal JobSuccessScore { get; set; }
    public decimal AverageRating { get; set; }
    public int ReviewsCount { get; set; }
    public List<string> VerifiedSkills { get; set; } = new();
    public int CompletedProjectsCount { get; set; }
    public List<PortfolioItemDto> PortfolioItems { get; set; } = new();
    public List<WorkExperienceDto> WorkExperiences { get; set; } = new();
    public List<EducationDto> Educations { get; set; } = new();
    public List<CertificationDto> Certifications { get; set; } = new();
    public List<LanguageProficiencyDto> Languages { get; set; } = new();
    public List<FreelancerReviewSummaryDto> Reviews { get; set; } = new();
}

public class FreelancerReviewSummaryDto
{
    public Guid Id { get; set; }
    public int Rating { get; set; }
    public string Comment { get; set; } = string.Empty;
    public string ReviewerName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class ClientProfileDto
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Email { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public string Industry { get; set; } = string.Empty;
    public string CompanySize { get; set; } = string.Empty;
    public string WebsiteUrl { get; set; } = string.Empty;
    public string TaxCode { get; set; } = string.Empty;
    public string BillingAddress { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = "Việt Nam";
    public string ContactPhone { get; set; } = string.Empty;
    public string Bio { get; set; } = string.Empty;
    public int PublishedProjectsCount { get; set; }
    public int ActiveContractsCount { get; set; }
    public int CompletedContractsCount { get; set; }
}

public class UpdateClientProfileDto
{
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string CompanyName { get; set; } = string.Empty;
    public string Industry { get; set; } = string.Empty;
    public string CompanySize { get; set; } = string.Empty;
    public string WebsiteUrl { get; set; } = string.Empty;
    public string TaxCode { get; set; } = string.Empty;
    public string BillingAddress { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = "Việt Nam";
    public string ContactPhone { get; set; } = string.Empty;
    public string Bio { get; set; } = string.Empty;
}

public class PublicClientDto
{
    public Guid Id { get; set; }
    public string DisplayName { get; set; } = string.Empty;
    public string CompanyName { get; set; } = string.Empty;
    public string Industry { get; set; } = string.Empty;
    public string CompanySize { get; set; } = string.Empty;
    public string WebsiteUrl { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Bio { get; set; } = string.Empty;
    public int PublishedProjectsCount { get; set; }
    public int CompletedContractsCount { get; set; }
}
