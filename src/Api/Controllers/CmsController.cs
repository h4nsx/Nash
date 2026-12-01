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
public class CmsController : ControllerBase
{
    private readonly ICmsService _cmsService;
    private readonly IOutputCacheStore? _outputCache;
    private readonly IConfiguration? _configuration;

    public CmsController(ICmsService cmsService, IOutputCacheStore? outputCache = null, IConfiguration? configuration = null)
    {
        _cmsService = cmsService;
        _outputCache = outputCache;
        _configuration = configuration;
    }

    private async Task EvictCmsCacheAsync(CancellationToken ct = default)
    {
        if (_outputCache != null)
        {
            await _outputCache.EvictByTagAsync("cms", ct);
        }
    }

    // -- ARTICLES --

    [HttpGet("articles")]
    [OutputCache(PolicyName = "PublicCms")]
    [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any, VaryByHeader = "Accept-Encoding")]
    public async Task<ActionResult<ApiResponse<List<ArticleSummaryDto>>>> GetPublicArticles([FromQuery] string? category)
    {
        var articles = await _cmsService.GetPublicArticlesAsync(category);
        return Ok(ApiResponse<List<ArticleSummaryDto>>.Ok(articles));
    }

    [HttpGet("admin/articles")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    public async Task<ActionResult<ApiResponse<List<ArticleDto>>>> GetAdminArticles()
    {
        var articles = await _cmsService.GetAdminArticlesAsync();
        return Ok(ApiResponse<List<ArticleDto>>.Ok(articles));
    }

    [HttpGet("articles/{slug}")]
    [OutputCache(PolicyName = "PublicCms")]
    [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any, VaryByHeader = "Accept-Encoding")]
    public async Task<ActionResult<ApiResponse<ArticleDto>>> GetArticleBySlug(string slug)
    {
        var article = await _cmsService.GetArticleBySlugAsync(slug);
        if (article == null) return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy bài viết." });

        return Ok(ApiResponse<ArticleDto>.Ok(article));
    }

    [HttpPost("articles")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    public async Task<ActionResult<ApiResponse<object>>> CreateArticle([FromBody] CreateArticleDto request)
    {
        var authorId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (authorId == null) return Unauthorized();

        var (success, id, errors) = await _cmsService.CreateArticleAsync(request, authorId);
        if (!success) return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "CREATE_FAILED", Message = errors.FirstOrDefault() ?? "Lỗi." });

        await EvictCmsCacheAsync(HttpContext?.RequestAborted ?? default);
        return Ok(ApiResponse<object>.Ok(new { Id = id, Message = "Tạo bài viết thành công." }));
    }

    [HttpPut("articles/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateArticle(Guid id, [FromBody] UpdateArticleDto request)
    {
        var (success, errors) = await _cmsService.UpdateArticleAsync(id, request);
        if (!success) return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "UPDATE_FAILED", Message = errors.FirstOrDefault() ?? "Lỗi." });

        await EvictCmsCacheAsync(HttpContext?.RequestAborted ?? default);
        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật thành công." }));
    }

    [HttpDelete("articles/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteArticle(Guid id)
    {
        var (success, errors) = await _cmsService.DeleteArticleAsync(id);
        if (!success) return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "DELETE_FAILED", Message = errors.FirstOrDefault() ?? "Lỗi." });

        await EvictCmsCacheAsync(HttpContext?.RequestAborted ?? default);
        return Ok(ApiResponse<object>.Ok(new { Message = "Xóa thành công." }));
    }

    // -- PAGES --

    [HttpGet("pages")]
    [OutputCache(PolicyName = "PublicCms")]
    [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any, VaryByHeader = "Accept-Encoding")]
    public async Task<ActionResult<ApiResponse<List<PageDto>>>> GetPublicPages([FromQuery] string? pageType)
    {
        var pages = await _cmsService.GetPublicPagesAsync(pageType);
        return Ok(ApiResponse<List<PageDto>>.Ok(pages));
    }

    [HttpGet("admin/pages")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    public async Task<ActionResult<ApiResponse<List<PageDto>>>> GetAdminPages()
    {
        var pages = await _cmsService.GetAdminPagesAsync();
        return Ok(ApiResponse<List<PageDto>>.Ok(pages));
    }

    [HttpGet("pages/{slug}")]
    [OutputCache(PolicyName = "PublicCms")]
    [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any, VaryByHeader = "Accept-Encoding")]
    public async Task<ActionResult<ApiResponse<PageDto>>> GetPageBySlug(string slug)
    {
        var page = await _cmsService.GetPageBySlugAsync(slug);
        if (page == null) return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy trang." });

        return Ok(ApiResponse<PageDto>.Ok(page));
    }

    [HttpPost("pages")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    public async Task<ActionResult<ApiResponse<object>>> CreatePage([FromBody] CreatePageDto request)
    {
        var (success, id, errors) = await _cmsService.CreatePageAsync(request);
        if (!success) return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "CREATE_FAILED", Message = errors.FirstOrDefault() ?? "Lỗi." });

        await EvictCmsCacheAsync(HttpContext?.RequestAborted ?? default);
        return Ok(ApiResponse<object>.Ok(new { Id = id, Message = "Tạo trang thành công." }));
    }

    [HttpPut("pages/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    public async Task<ActionResult<ApiResponse<object>>> UpdatePage(Guid id, [FromBody] UpdatePageDto request)
    {
        var (success, errors) = await _cmsService.UpdatePageAsync(id, request);
        if (!success) return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "UPDATE_FAILED", Message = errors.FirstOrDefault() ?? "Lỗi." });

        await EvictCmsCacheAsync(HttpContext?.RequestAborted ?? default);
        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật thành công." }));
    }

    [HttpDelete("pages/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    public async Task<ActionResult<ApiResponse<object>>> DeletePage(Guid id)
    {
        var (success, errors) = await _cmsService.DeletePageAsync(id);
        if (!success) return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "DELETE_FAILED", Message = errors.FirstOrDefault() ?? "Lỗi." });

        await EvictCmsCacheAsync(HttpContext?.RequestAborted ?? default);
        return Ok(ApiResponse<object>.Ok(new { Message = "Xóa thành công." }));
    }

    // -- FAQS --

    [HttpGet("faqs")]
    [OutputCache(PolicyName = "PublicCms")]
    [ResponseCache(Duration = 300, Location = ResponseCacheLocation.Any, VaryByHeader = "Accept-Encoding")]
    public async Task<ActionResult<ApiResponse<List<FaqItemDto>>>> GetPublicFaqs()
    {
        var faqs = await _cmsService.GetPublicFaqsAsync();
        return Ok(ApiResponse<List<FaqItemDto>>.Ok(faqs));
    }

    [HttpGet("admin/faqs")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    public async Task<ActionResult<ApiResponse<List<FaqItemDto>>>> GetAdminFaqs()
    {
        var faqs = await _cmsService.GetAdminFaqsAsync();
        return Ok(ApiResponse<List<FaqItemDto>>.Ok(faqs));
    }

    [HttpPost("faqs")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    public async Task<ActionResult<ApiResponse<object>>> CreateFaq([FromBody] UpsertFaqDto request)
    {
        var (success, id, errors) = await _cmsService.CreateFaqAsync(request);
        if (!success) return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "CREATE_FAILED", Message = errors.FirstOrDefault() ?? "Lỗi." });

        await EvictCmsCacheAsync(HttpContext?.RequestAborted ?? default);
        return Ok(ApiResponse<object>.Ok(new { Id = id, Message = "Tạo FAQ thành công." }));
    }

    [HttpPut("faqs/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateFaq(Guid id, [FromBody] UpsertFaqDto request)
    {
        var (success, errors) = await _cmsService.UpdateFaqAsync(id, request);
        if (!success) return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "UPDATE_FAILED", Message = errors.FirstOrDefault() ?? "Lỗi." });

        await EvictCmsCacheAsync(HttpContext?.RequestAborted ?? default);
        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật FAQ thành công." }));
    }

    [HttpDelete("faqs/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteFaq(Guid id)
    {
        var (success, errors) = await _cmsService.DeleteFaqAsync(id);
        if (!success) return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "DELETE_FAILED", Message = errors.FirstOrDefault() ?? "Lỗi." });

        await EvictCmsCacheAsync(HttpContext?.RequestAborted ?? default);
        return Ok(ApiResponse<object>.Ok(new { Message = "Xóa FAQ thành công." }));
    }

    // -- SITEMAP --

    [HttpGet("sitemap.xml")]
    [OutputCache(PolicyName = "PublicCms")]
    public async Task<IActionResult> GetSitemap()
    {
        var baseUrl = (_configuration?["Frontend:BaseUrl"] ?? "https://nash.norva.id.vn").TrimEnd('/');
        var xml = await _cmsService.GenerateSitemapXmlAsync(baseUrl);
        return Content(xml, "application/xml");
    }
}
