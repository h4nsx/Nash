using System.Security.Claims;
using Api.Controllers;
using Application.Common.Interfaces;
using Application.Common.Models;
using Domain.Enums;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Xunit;

namespace IntegrationTests;

public class AdminCmsCrmAnalyticsTests
{
    private static void SetAdminClaims(ControllerBase controller, Guid userId)
    {
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
            new Claim(ClaimTypes.Email, "admin@nash.test"),
            new Claim(ClaimTypes.Role, "Admin")
        };
        controller.ControllerContext = new ControllerContext
        {
            HttpContext = new DefaultHttpContext
            {
                User = new ClaimsPrincipal(new ClaimsIdentity(claims, "TestAuth"))
            }
        };
    }

    [Fact]
    public async Task AuthController_Register_RejectsAdminRole()
    {
        var controller = new AuthController(new AdminStubIdentityService());
        var result = await controller.Register(new RegisterRequest
        {
            Email = "hacker@nash.test",
            Password = "Password123!",
            FirstName = "Test",
            LastName = "Admin",
            Role = "Admin"
        });

        result.Result.Should().BeOfType<BadRequestObjectResult>();
    }

    [Fact]
    public async Task SettingsController_PublicVsAdmin_FiltersAndMasksSecrets()
    {
        var controller = new SettingsController(new StubSettingsService(), new StubEmailService());

        var pubResult = await controller.GetPublicSettings();
        var pubOk = pubResult.Result.Should().BeOfType<OkObjectResult>().Subject;
        var pubPayload = pubOk.Value.Should().BeOfType<ApiResponse<Dictionary<string, string>>>().Subject;
        pubPayload.Data.Should().ContainKey("Seo:SiteTitle");
        pubPayload.Data.Should().NotContainKey("Smtp:Password");

        var adminResult = await controller.GetAdminSettings();
        var adminOk = adminResult.Result.Should().BeOfType<OkObjectResult>().Subject;
        var adminPayload = adminOk.Value.Should().BeOfType<ApiResponse<Dictionary<string, string>>>().Subject;
        adminPayload.Data!["Smtp:Password"].Should().Be("********");
    }

    [Fact]
    public async Task SettingsController_SmtpTest_ValidatesAndSends()
    {
        var controller = new SettingsController(new StubSettingsService(), new StubEmailService());
        var result = await controller.SendTestEmail(new SmtpTestRequest { ToEmail = "ops@nash.test" });

        result.Result.Should().BeOfType<OkObjectResult>();
    }

    [Fact]
    public async Task CmsController_CreateFaqAndArticle_ReturnsOk()
    {
        var controller = new CmsController(new StubCmsService());
        SetAdminClaims(controller, Guid.NewGuid());

        var faqResult = await controller.CreateFaq(new UpsertFaqDto
        {
            Question = "NASH hoạt động thế nào?",
            AnswerHtml = "<p>Smart Match & Direct Handshake.</p>",
            Category = "Chung",
            IsPublished = true
        });
        faqResult.Result.Should().BeOfType<OkObjectResult>();

        var artResult = await controller.CreateArticle(new CreateArticleDto
        {
            Title = "Tin tức ra mắt",
            Slug = "tin-tuc-ra-mat",
            Category = "News",
            ContentHtml = "<p><strong>Xin chào!</strong></p>",
            IsPublished = true
        });
        artResult.Result.Should().BeOfType<OkObjectResult>();
    }

    [Fact]
    public async Task CrmController_SubmitContactAndReply_ReturnsOk()
    {
        var controller = new CrmController(new StubCrmService());

        var submitRes = await controller.SubmitContact(new SubmitContactRequest
        {
            SenderName = "An",
            SenderEmail = "an@example.com",
            Subject = "Hợp tác",
            Message = "Cần tư vấn"
        });
        submitRes.Result.Should().BeOfType<OkObjectResult>();

        SetAdminClaims(controller, Guid.NewGuid());
        var replyRes = await controller.ReplyInquiry(Guid.NewGuid(), new ReplyInquiryRequest
        {
            Subject = "Re: Hợp tác",
            BodyHtml = "<p>Chào bạn An</p>",
            CcEmails = new List<string> { "sales@nash.test" }
        });
        replyRes.Result.Should().BeOfType<OkObjectResult>();
    }

    private sealed class AdminStubIdentityService : IIdentityService
    {
        public Task<(bool Success, string[] Errors)> RegisterUserAsync(string email, string password, string firstName, string lastName, Role role)
            => Task.FromResult((true, Array.Empty<string>()));
        public Task<(bool Success, AuthResponse? AuthResponse, string[] Errors)> LoginAsync(string email, string password)
            => Task.FromResult<(bool, AuthResponse?, string[])>((true, null, Array.Empty<string>()));
        public Task<(bool Success, string? ResetToken, string[] Errors)> ForgotPasswordAsync(string email)
            => Task.FromResult<(bool, string?, string[])>((true, "t", Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> ResetPasswordAsync(string email, string token, string newPassword)
            => Task.FromResult((true, Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> ChangePasswordAsync(Guid userId, string currentPassword, string newPassword)
            => Task.FromResult((true, Array.Empty<string>()));
    }

    private sealed class StubSettingsService : ISystemSettingsService
    {
        public Task<Dictionary<string, string>> GetSettingsAsync() => GetPublicSettingsAsync();
        public Task<Dictionary<string, string>> GetPublicSettingsAsync() => Task.FromResult(new Dictionary<string, string>
        {
            ["Seo:SiteTitle"] = "NASH Platform",
            ["Footer:Email"] = "support@norva.id.vn"
        });
        public Task<Dictionary<string, string>> GetAdminSettingsAsync() => Task.FromResult(new Dictionary<string, string>
        {
            ["Seo:SiteTitle"] = "NASH Platform",
            ["Smtp:Password"] = "********"
        });
        public Task<Dictionary<string, string>> GetRawSettingsAsync() => Task.FromResult(new Dictionary<string, string>());
        public Task<(bool Success, string[] Errors)> UpdateSettingAsync(string key, string value) => Task.FromResult((true, Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> UpdateSettingsBatchAsync(Dictionary<string, string> settings) => Task.FromResult((true, Array.Empty<string>()));
    }

    private sealed class StubEmailService : IEmailService
    {
        public Task<(bool Success, string? Error)> SendEmailAsync(string toEmail, string subject, string htmlBody, IEnumerable<string>? ccEmails = null)
            => Task.FromResult<(bool, string?)>((true, null));
    }

    private sealed class StubCmsService : ICmsService
    {
        public Task<(bool Success, Guid ArticleId, string[] Errors)> CreateArticleAsync(CreateArticleDto request, string authorId)
            => Task.FromResult((true, Guid.NewGuid(), Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> UpdateArticleAsync(Guid id, UpdateArticleDto request) => Task.FromResult((true, Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> DeleteArticleAsync(Guid id) => Task.FromResult((true, Array.Empty<string>()));
        public Task<ArticleDto?> GetArticleBySlugAsync(string slug) => Task.FromResult<ArticleDto?>(null);
        public Task<List<ArticleSummaryDto>> GetPublicArticlesAsync(string? category = null) => Task.FromResult(new List<ArticleSummaryDto>());
        public Task<List<ArticleDto>> GetAdminArticlesAsync() => Task.FromResult(new List<ArticleDto>());
        public Task<(bool Success, Guid PageId, string[] Errors)> CreatePageAsync(CreatePageDto request) => Task.FromResult((true, Guid.NewGuid(), Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> UpdatePageAsync(Guid id, UpdatePageDto request) => Task.FromResult((true, Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> DeletePageAsync(Guid id) => Task.FromResult((true, Array.Empty<string>()));
        public Task<PageDto?> GetPageBySlugAsync(string slug) => Task.FromResult<PageDto?>(null);
        public Task<List<PageDto>> GetPublicPagesAsync(string? pageType = null) => Task.FromResult(new List<PageDto>());
        public Task<List<PageDto>> GetAdminPagesAsync() => Task.FromResult(new List<PageDto>());
        public Task<List<FaqItemDto>> GetPublicFaqsAsync() => Task.FromResult(new List<FaqItemDto>());
        public Task<List<FaqItemDto>> GetAdminFaqsAsync() => Task.FromResult(new List<FaqItemDto>());
        public Task<(bool Success, Guid Id, string[] Errors)> CreateFaqAsync(UpsertFaqDto request) => Task.FromResult((true, Guid.NewGuid(), Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> UpdateFaqAsync(Guid id, UpsertFaqDto request) => Task.FromResult((true, Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> DeleteFaqAsync(Guid id) => Task.FromResult((true, Array.Empty<string>()));
        public Task<string> GenerateSitemapXmlAsync(string baseUrl) => Task.FromResult("<urlset />");
    }

    private sealed class StubCrmService : ICrmService
    {
        public Task<List<ContactTopicDto>> GetActiveTopicsAsync() => Task.FromResult(new List<ContactTopicDto>());
        public Task<(bool Success, Guid InquiryId, string[] Errors)> SubmitContactAsync(SubmitContactRequest request) => Task.FromResult((true, Guid.NewGuid(), Array.Empty<string>()));
        public Task<List<ContactInquiryDto>> GetInquiriesAsync(string? status = null, string? search = null) => Task.FromResult(new List<ContactInquiryDto>());
        public Task<(bool Success, string[] Errors)> UpdateInquiryAsync(Guid id, UpdateInquiryRequest request) => Task.FromResult((true, Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> DeleteInquiryAsync(Guid id) => Task.FromResult((true, Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> ReplyToInquiryAsync(Guid id, ReplyInquiryRequest request) => Task.FromResult((true, Array.Empty<string>()));
        public Task<List<ContactTopicDto>> GetAllTopicsAsync() => Task.FromResult(new List<ContactTopicDto>());
        public Task<(bool Success, Guid Id, string[] Errors)> CreateTopicAsync(UpsertContactTopicRequest request) => Task.FromResult((true, Guid.NewGuid(), Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> UpdateTopicAsync(Guid id, UpsertContactTopicRequest request) => Task.FromResult((true, Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> DeleteTopicAsync(Guid id) => Task.FromResult((true, Array.Empty<string>()));
        public Task<List<CcEmailContactDto>> GetCcEmailsAsync() => Task.FromResult(new List<CcEmailContactDto>());
        public Task<(bool Success, Guid Id, string[] Errors)> CreateCcEmailAsync(UpsertCcEmailRequest request) => Task.FromResult((true, Guid.NewGuid(), Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> UpdateCcEmailAsync(Guid id, UpsertCcEmailRequest request) => Task.FromResult((true, Array.Empty<string>()));
        public Task<(bool Success, string[] Errors)> DeleteCcEmailAsync(Guid id) => Task.FromResult((true, Array.Empty<string>()));
        public Task<List<EmailTemplateDto>> GetEmailTemplatesAsync() => Task.FromResult(new List<EmailTemplateDto>());
        public Task<(bool Success, string[] Errors)> UpdateEmailTemplateAsync(Guid id, UpdateEmailTemplateRequest request) => Task.FromResult((true, Array.Empty<string>()));
    }
}
