using System.Text;
using Application.Common.Interfaces;
using Domain.Entities;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class CmsService : ICmsService
{
    private readonly AppDbContext _context;
    private readonly IHtmlSanitizerService? _sanitizer;

    public CmsService(AppDbContext context, IHtmlSanitizerService? sanitizer = null)
    {
        _context = context;
        _sanitizer = sanitizer;
    }

    public async Task<(bool Success, Guid ArticleId, string[] Errors)> CreateArticleAsync(CreateArticleDto request, string authorId)
    {
        var existing = await _context.Articles.AnyAsync(a => a.Slug == request.Slug);
        if (existing) return (false, Guid.Empty, new[] { "Đường dẫn (Slug) này đã tồn tại." });

        var article = new Article
        {
            Title = request.Title,
            Slug = request.Slug,
            Category = string.IsNullOrWhiteSpace(request.Category) ? "News" : request.Category,
            ContentHtml = _sanitizer != null ? _sanitizer.SanitizeRichHtml(request.ContentHtml) : request.ContentHtml,
            ContentJson = request.ContentJson,
            ThumbnailUrl = request.ThumbnailUrl,
            IsPublished = request.IsPublished,
            PublishedAt = request.IsPublished ? DateTime.UtcNow : null,
            SeoTitle = request.SeoTitle,
            SeoDescription = request.SeoDescription,
            SeoKeywords = request.SeoKeywords,
            AuthorId = Guid.Parse(authorId),
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Articles.Add(article);
        await _context.SaveChangesAsync();

        return (true, article.Id, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> UpdateArticleAsync(Guid id, UpdateArticleDto request)
    {
        var article = await _context.Articles.FindAsync(id);
        if (article == null) return (false, new[] { "Không tìm thấy bài viết." });

        if (article.Slug != request.Slug)
        {
            var existing = await _context.Articles.AnyAsync(a => a.Slug == request.Slug && a.Id != id);
            if (existing) return (false, new[] { "Đường dẫn (Slug) này đã tồn tại." });
        }

        article.Title = request.Title;
        article.Slug = request.Slug;
        article.Category = string.IsNullOrWhiteSpace(request.Category) ? "News" : request.Category;
        article.ContentHtml = _sanitizer != null ? _sanitizer.SanitizeRichHtml(request.ContentHtml) : request.ContentHtml;
        article.ContentJson = request.ContentJson;
        article.ThumbnailUrl = request.ThumbnailUrl;

        if (!article.IsPublished && request.IsPublished)
        {
            article.PublishedAt = DateTime.UtcNow;
        }
        article.IsPublished = request.IsPublished;

        article.SeoTitle = request.SeoTitle;
        article.SeoDescription = request.SeoDescription;
        article.SeoKeywords = request.SeoKeywords;
        article.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> DeleteArticleAsync(Guid id)
    {
        var article = await _context.Articles.FindAsync(id);
        if (article == null) return (false, new[] { "Không tìm thấy bài viết." });

        _context.Articles.Remove(article);
        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<ArticleDto?> GetArticleBySlugAsync(string slug)
    {
        var article = await _context.Articles
            .Include(a => a.Author)
            .FirstOrDefaultAsync(a => a.Slug == slug && a.IsPublished);

        if (article == null) return null;

        return MapArticle(article);
    }

    public async Task<List<ArticleSummaryDto>> GetPublicArticlesAsync(string? category = null)
    {
        var query = _context.Articles.Where(a => a.IsPublished);
        if (!string.IsNullOrWhiteSpace(category))
        {
            query = query.Where(a => a.Category == category);
        }

        return await query
            .OrderByDescending(a => a.PublishedAt)
            .Select(a => new ArticleSummaryDto
            {
                Id = a.Id,
                Title = a.Title,
                Slug = a.Slug,
                Category = a.Category,
                ThumbnailUrl = a.ThumbnailUrl,
                PublishedAt = a.PublishedAt
            })
            .ToListAsync();
    }

    public async Task<List<ArticleDto>> GetAdminArticlesAsync()
    {
        var items = await _context.Articles
            .Include(a => a.Author)
            .OrderByDescending(a => a.UpdatedAt)
            .ToListAsync();
        return items.Select(MapArticle).ToList();
    }

    private static ArticleDto MapArticle(Article a) => new()
    {
        Id = a.Id,
        Title = a.Title,
        Slug = a.Slug,
        Category = a.Category,
        ContentHtml = a.ContentHtml,
        ContentJson = a.ContentJson,
        ThumbnailUrl = a.ThumbnailUrl,
        IsPublished = a.IsPublished,
        PublishedAt = a.PublishedAt,
        SeoTitle = a.SeoTitle,
        SeoDescription = a.SeoDescription,
        SeoKeywords = a.SeoKeywords,
        AuthorName = a.Author != null ? $"{a.Author.FirstName} {a.Author.LastName}".Trim() : "Admin"
    };

    // Pages
    public async Task<(bool Success, Guid PageId, string[] Errors)> CreatePageAsync(CreatePageDto request)
    {
        var existing = await _context.Pages.AnyAsync(p => p.Slug == request.Slug);
        if (existing) return (false, Guid.Empty, new[] { "Đường dẫn (Slug) này đã tồn tại." });

        var page = new Page
        {
            Title = request.Title,
            Slug = request.Slug,
            PageType = string.IsNullOrWhiteSpace(request.PageType) ? "Docs" : request.PageType,
            ContentHtml = _sanitizer != null ? _sanitizer.SanitizeRichHtml(request.ContentHtml) : request.ContentHtml,
            ContentJson = request.ContentJson,
            IsPublished = request.IsPublished,
            SeoTitle = request.SeoTitle,
            SeoDescription = request.SeoDescription,
            SeoKeywords = request.SeoKeywords,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Pages.Add(page);
        await _context.SaveChangesAsync();

        return (true, page.Id, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> UpdatePageAsync(Guid id, UpdatePageDto request)
    {
        var page = await _context.Pages.FindAsync(id);
        if (page == null) return (false, new[] { "Không tìm thấy trang." });

        if (page.Slug != request.Slug)
        {
            var existing = await _context.Pages.AnyAsync(p => p.Slug == request.Slug && p.Id != id);
            if (existing) return (false, new[] { "Đường dẫn (Slug) này đã tồn tại." });
        }

        page.Title = request.Title;
        page.Slug = request.Slug;
        page.PageType = string.IsNullOrWhiteSpace(request.PageType) ? "Docs" : request.PageType;
        page.ContentHtml = _sanitizer != null ? _sanitizer.SanitizeRichHtml(request.ContentHtml) : request.ContentHtml;
        page.ContentJson = request.ContentJson;
        page.IsPublished = request.IsPublished;
        page.SeoTitle = request.SeoTitle;
        page.SeoDescription = request.SeoDescription;
        page.SeoKeywords = request.SeoKeywords;
        page.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> DeletePageAsync(Guid id)
    {
        var page = await _context.Pages.FindAsync(id);
        if (page == null) return (false, new[] { "Không tìm thấy trang." });

        _context.Pages.Remove(page);
        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<PageDto?> GetPageBySlugAsync(string slug)
    {
        var page = await _context.Pages.FirstOrDefaultAsync(p => p.Slug == slug && p.IsPublished);
        return page == null ? null : MapPage(page);
    }

    public async Task<List<PageDto>> GetPublicPagesAsync(string? pageType = null)
    {
        var query = _context.Pages.Where(p => p.IsPublished);
        if (!string.IsNullOrWhiteSpace(pageType))
        {
            query = query.Where(p => p.PageType == pageType);
        }

        var items = await query.OrderBy(p => p.Title).ToListAsync();
        return items.Select(MapPage).ToList();
    }

    public async Task<List<PageDto>> GetAdminPagesAsync()
    {
        var items = await _context.Pages.OrderByDescending(p => p.UpdatedAt).ToListAsync();
        return items.Select(MapPage).ToList();
    }

    private static PageDto MapPage(Page p) => new()
    {
        Id = p.Id,
        Title = p.Title,
        Slug = p.Slug,
        PageType = p.PageType,
        ContentHtml = p.ContentHtml,
        ContentJson = p.ContentJson,
        IsPublished = p.IsPublished,
        SeoTitle = p.SeoTitle,
        SeoDescription = p.SeoDescription,
        SeoKeywords = p.SeoKeywords,
        UpdatedAt = p.UpdatedAt
    };

    // FAQs
    public async Task<List<FaqItemDto>> GetPublicFaqsAsync()
    {
        return await _context.FaqItems
            .Where(f => f.IsPublished)
            .OrderBy(f => f.SortOrder)
            .ThenBy(f => f.CreatedAt)
            .Select(f => MapFaq(f))
            .ToListAsync();
    }

    public async Task<List<FaqItemDto>> GetAdminFaqsAsync()
    {
        return await _context.FaqItems
            .OrderBy(f => f.SortOrder)
            .ThenByDescending(f => f.UpdatedAt)
            .Select(f => MapFaq(f))
            .ToListAsync();
    }

    public async Task<(bool Success, Guid Id, string[] Errors)> CreateFaqAsync(UpsertFaqDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Question))
            return (false, Guid.Empty, new[] { "Câu hỏi không được để trống." });

        var faq = new FaqItem
        {
            Question = request.Question.Trim(),
            AnswerHtml = _sanitizer != null ? _sanitizer.SanitizeRichHtml(request.AnswerHtml) : request.AnswerHtml,
            Category = string.IsNullOrWhiteSpace(request.Category) ? "Chung" : request.Category.Trim(),
            SortOrder = request.SortOrder,
            IsPublished = request.IsPublished
        };

        _context.FaqItems.Add(faq);
        await _context.SaveChangesAsync();
        return (true, faq.Id, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> UpdateFaqAsync(Guid id, UpsertFaqDto request)
    {
        var faq = await _context.FaqItems.FindAsync(id);
        if (faq == null) return (false, new[] { "Không tìm thấy FAQ." });

        faq.Question = request.Question.Trim();
        faq.AnswerHtml = _sanitizer != null ? _sanitizer.SanitizeRichHtml(request.AnswerHtml) : request.AnswerHtml;
        faq.Category = string.IsNullOrWhiteSpace(request.Category) ? "Chung" : request.Category.Trim();
        faq.SortOrder = request.SortOrder;
        faq.IsPublished = request.IsPublished;
        faq.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> DeleteFaqAsync(Guid id)
    {
        var faq = await _context.FaqItems.FindAsync(id);
        if (faq == null) return (false, new[] { "Không tìm thấy FAQ." });

        _context.FaqItems.Remove(faq);
        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    private static FaqItemDto MapFaq(FaqItem f) => new()
    {
        Id = f.Id,
        Question = f.Question,
        AnswerHtml = f.AnswerHtml,
        Category = f.Category,
        SortOrder = f.SortOrder,
        IsPublished = f.IsPublished
    };

    public async Task<string> GenerateSitemapXmlAsync(string baseUrl)
    {
        var articles = await _context.Articles
            .Where(a => a.IsPublished)
            .Select(a => new { a.Slug, a.UpdatedAt })
            .ToListAsync();

        var pages = await _context.Pages
            .Where(p => p.IsPublished)
            .Select(p => new { p.Slug, p.PageType, p.UpdatedAt })
            .ToListAsync();

        var safeBase = System.Security.SecurityElement.Escape(baseUrl) ?? string.Empty;
        var sb = new StringBuilder();
        sb.AppendLine("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");
        sb.AppendLine("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">");

        sb.AppendLine("  <url>");
        sb.AppendLine($"    <loc>{safeBase}</loc>");
        sb.AppendLine("    <changefreq>daily</changefreq>");
        sb.AppendLine("    <priority>1.0</priority>");
        sb.AppendLine("  </url>");

        foreach (var p in pages)
        {
            var path = p.PageType == "Docs" ? $"docs/{Uri.EscapeDataString(p.Slug)}" : Uri.EscapeDataString(p.Slug);
            sb.AppendLine("  <url>");
            sb.AppendLine($"    <loc>{safeBase}/{path}</loc>");
            sb.AppendLine($"    <lastmod>{p.UpdatedAt:yyyy-MM-dd}</lastmod>");
            sb.AppendLine("    <changefreq>weekly</changefreq>");
            sb.AppendLine("    <priority>0.8</priority>");
            sb.AppendLine("  </url>");
        }

        foreach (var a in articles)
        {
            sb.AppendLine("  <url>");
            sb.AppendLine($"    <loc>{safeBase}/news/{Uri.EscapeDataString(a.Slug)}</loc>");
            sb.AppendLine($"    <lastmod>{a.UpdatedAt:yyyy-MM-dd}</lastmod>");
            sb.AppendLine("    <changefreq>monthly</changefreq>");
            sb.AppendLine("    <priority>0.6</priority>");
            sb.AppendLine("  </url>");
        }

        sb.AppendLine("</urlset>");
        return sb.ToString();
    }
}
