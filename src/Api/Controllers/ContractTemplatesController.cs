using System.Text.Json;
using Api.Authorization;
using Application.Common.Interfaces;
using Application.Common.Models;
using Domain.Entities;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
public class ContractTemplatesController : ControllerBase
{
    private readonly IContractTemplateService _templateService;
    private readonly AppDbContext? _context;
    private readonly ISystemSettingsService? _settingsService;

    public ContractTemplatesController(IContractTemplateService templateService, AppDbContext? context = null, ISystemSettingsService? settingsService = null)
    {
        _templateService = templateService;
        _context = context;
        _settingsService = settingsService;
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<ContractTemplateDto>>>> GetAllTemplates()
    {
        var templates = await _templateService.GetAllTemplatesAsync();
        if (!User.IsInRole("Admin"))
        {
            templates = templates.Where(t => t.IsActive).ToList();
        }
        return Ok(ApiResponse<List<ContractTemplateDto>>.Ok(templates));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpPost]
    public async Task<ActionResult<ApiResponse<object>>> CreateTemplate([FromBody] ContractTemplateDto request)
    {
        var (success, templateId, errors) = await _templateService.CreateTemplateAsync(request);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "CREATE_TEMPLATE_FAILED", Message = errors.FirstOrDefault() ?? "Lỗi tạo mẫu hợp đồng." });
        }

        return Ok(ApiResponse<object>.Ok(new { Id = templateId, Message = "Tạo mẫu hợp đồng thành công." }));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateTemplate(Guid id, [FromBody] ContractTemplateDto request)
    {
        var (success, errors) = await _templateService.UpdateTemplateAsync(id, request);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "UPDATE_TEMPLATE_FAILED", Message = errors.FirstOrDefault() ?? "Lỗi cập nhật mẫu hợp đồng." });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật mẫu hợp đồng thành công." }));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteTemplate(Guid id)
    {
        var template = await _context.ContractTemplates.FirstOrDefaultAsync(t => t.Id == id);
        if (template == null)
        {
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy mẫu hợp đồng." });
        }

        _context.ContractTemplates.Remove(template);
        await _context.SaveChangesAsync(CancellationToken.None);

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã xóa mẫu hợp đồng." }));
    }

    private const string CategoriesSettingKey = "contract_categories";

    private static List<ContractCategoryDto> DefaultCategories() => new()
    {
        new() { Id = "it-software", Name = "IT & Software", IsActive = true },
        new() { Id = "design-creative", Name = "Design & Creative", IsActive = true },
        new() { Id = "marketing", Name = "Marketing", IsActive = true },
        new() { Id = "general", Name = "Chung (General)", IsActive = true }
    };

    private async Task<List<ContractCategoryDto>> LoadCategoriesAsync()
    {
        if (_settingsService == null) return DefaultCategories();
        var settings = await _settingsService.GetAdminSettingsAsync();
        if (!settings.TryGetValue(CategoriesSettingKey, out var val) || string.IsNullOrWhiteSpace(val))
        {
            return DefaultCategories();
        }
        try
        {
            return JsonSerializer.Deserialize<List<ContractCategoryDto>>(val) ?? DefaultCategories();
        }
        catch
        {
            return DefaultCategories();
        }
    }

    private async Task SaveCategoriesAsync(List<ContractCategoryDto> categories)
    {
        if (_settingsService == null) return;
        var json = JsonSerializer.Serialize(categories);
        await _settingsService.UpdateSettingsBatchAsync(new Dictionary<string, string>
        {
            [CategoriesSettingKey] = json
        });
    }

    [HttpGet("categories")]
    public async Task<ActionResult<ApiResponse<List<ContractCategoryDto>>>> GetCategories()
    {
        var categories = await LoadCategoriesAsync();
        if (!User.IsInRole("Admin"))
        {
            categories = categories.Where(c => c.IsActive).ToList();
        }
        return Ok(ApiResponse<List<ContractCategoryDto>>.Ok(categories));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpPost("categories")]
    public async Task<ActionResult<ApiResponse<object>>> CreateCategory([FromBody] ContractCategoryDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "INVALID_NAME", Message = "Tên danh mục là bắt buộc." });
        }

        var categories = await LoadCategoriesAsync();
        var id = Guid.NewGuid().ToString("N")[..8];
        var item = new ContractCategoryDto
        {
            Id = id,
            Name = request.Name.Trim(),
            IsActive = request.IsActive
        };
        categories.Add(item);
        await SaveCategoriesAsync(categories);

        return Ok(ApiResponse<object>.Ok(new { item.Id, Message = "Đã thêm danh mục hợp đồng." }));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpPut("categories/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateCategory(string id, [FromBody] ContractCategoryDto request)
    {
        var categories = await LoadCategoriesAsync();
        var existing = categories.FirstOrDefault(c => c.Id == id);
        if (existing == null)
        {
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy danh mục." });
        }

        if (!string.IsNullOrWhiteSpace(request.Name)) existing.Name = request.Name.Trim();
        existing.IsActive = request.IsActive;
        await SaveCategoriesAsync(categories);

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã cập nhật danh mục hợp đồng." }));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpDelete("categories/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteCategory(string id)
    {
        var categories = await LoadCategoriesAsync();
        var removed = categories.RemoveAll(c => c.Id == id);
        if (removed == 0)
        {
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy danh mục." });
        }

        await SaveCategoriesAsync(categories);
        return Ok(ApiResponse<object>.Ok(new { Message = "Đã xóa danh mục hợp đồng." }));
    }
}

public class ContractCategoryDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}
