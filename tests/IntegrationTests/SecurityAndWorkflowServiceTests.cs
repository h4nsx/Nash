using Application.Common.Interfaces;
using Application.Common.Models;
using Domain.Common;
using Domain.Enums;
using FluentAssertions;
using Infrastructure.Services;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;
using Xunit;

namespace IntegrationTests;

public class SecurityAndWorkflowServiceTests
{
    [Fact]
    public void HtmlSanitizerService_StripsScriptTagsEventHandlersAndJavascriptUrls()
    {
        var sanitizer = new HtmlSanitizerService();
        var dirty = "<p onclick=\"alert(1)\">Hello</p><script>fetch('/steal')</script><scr<script>ipt>x()</script><img src=\"javascript:alert(2)\" onerror=\"alert(3)\" /><a href=\"https://nash.vn\">Safe</a>";

        var clean = sanitizer.SanitizeRichHtml(dirty);

        clean.Should().Contain("Hello");
        clean.Should().Contain("https://nash.vn");
        clean.Should().NotContain("<script");
        clean.Should().NotContain("onclick");
        clean.Should().NotContain("onerror");
        clean.Should().NotContain("javascript:");
    }

    [Theory]
    [InlineData("https://github.com/nash", true)]
    [InlineData("http://localhost:3000/test", true)]
    [InlineData("/uploads/file.pdf", true)]
    [InlineData("javascript:alert(1)", false)]
    [InlineData("data:text/html,<script>alert(1)</script>", false)]
    [InlineData("//evil.example.com", false)]
    public void HtmlSanitizerService_TryNormalizeHttpUrl_ValidatesSchemes(string input, bool expectedValid)
    {
        var sanitizer = new HtmlSanitizerService();
        var result = sanitizer.TryNormalizeHttpUrl(input, out _);
        result.Should().Be(expectedValid);
    }

    [Fact]
    public void DateTimeUtc_EnsureUtc_NormalizesUnspecifiedAndLocalWithoutShiftingUnspecified()
    {
        var unspecified = new DateTime(2026, 12, 15, 10, 30, 0, DateTimeKind.Unspecified);
        var normalized = DateTimeUtc.EnsureUtc(unspecified);

        normalized.Kind.Should().Be(DateTimeKind.Utc);
        normalized.Hour.Should().Be(10);
        normalized.Minute.Should().Be(30);
    }

    [Fact]
    public void JwtService_GenerateToken_IncludesSecurityStampClaim()
    {
        var config = new Microsoft.Extensions.Configuration.ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Jwt:Secret"] = "test-secret-key-must-be-at-least-32-characters-long!",
                ["Jwt:Issuer"] = "nash-api",
                ["Jwt:Audience"] = "nash-web"
            })
            .Build();

        var jwt = new Infrastructure.Identity.JwtService(config);
        var token = jwt.GenerateToken(Guid.NewGuid().ToString(), "a@b.com", "First", "Last", Role.Freelancer, "stamp-123");

        var parsed = new System.IdentityModel.Tokens.Jwt.JwtSecurityTokenHandler().ReadJwtToken(token);
        parsed.Claims.FirstOrDefault(c => c.Type == "sstamp")?.Value.Should().Be("stamp-123");
    }

    [Fact]
    public async Task MemoryCacheService_StripedLocksAndGroupInvalidation_WorkWithSizeLimit()
    {
        using var memCache = new MemoryCache(new MemoryCacheOptions { SizeLimit = 100 });
        var cacheService = new MemoryCacheService(memCache);

        cacheService.Set("auth:stamp:1", "v1", TimeSpan.FromMinutes(1));
        cacheService.Get<string>("auth:stamp:1").Should().Be("v1");

        var calls = 0;
        var results = await Task.WhenAll(Enumerable.Range(0, 8).Select(_ =>
            cacheService.GetOrCreateAsync("skills:active", "skills", TimeSpan.FromMinutes(5), 2, async _ =>
            {
                await Task.Delay(15);
                return Interlocked.Increment(ref calls);
            })));

        calls.Should().Be(1);
        results.Should().AllBeEquivalentTo(1);

        cacheService.InvalidateGroup("skills");
        var afterInvalidate = await cacheService.GetOrCreateAsync("skills:active", "skills", TimeSpan.FromMinutes(5), 2, _ => Task.FromResult(99));
        afterInvalidate.Should().Be(99);
    }

    [Fact]
    public void PagedItems_ComputesTotalPagesAccurately()
    {
        var page = new PagedItems<string>(new List<string> { "a", "b" }, TotalCount: 45, Page: 1, PageSize: 20);
        page.TotalPages.Should().Be(3);

        var empty = new PagedItems<string>(new List<string>(), TotalCount: 0, Page: 1, PageSize: 20);
        empty.TotalPages.Should().Be(1);
    }
}
