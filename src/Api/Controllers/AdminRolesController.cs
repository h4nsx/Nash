using System.Security.Claims;
using System.Text.Json;
using Api.Authorization;
using Application.Common.Models;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Identity;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/admin/roles")]
[Authorize(Roles = "Admin")]
public class AdminRolesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;

    public AdminRolesController(
        AppDbContext context,
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager)
    {
        _context = context;
        _userManager = userManager;
        _roleManager = roleManager;
    }

    private async Task<bool> IsSuperAdminAsync()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId)) return false;
        var user = await _context.DomainUsers.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId);
        return user != null && user.Role == Role.Admin && user.AdminRoleId == null;
    }

    [HttpGet("me")]
    public async Task<ActionResult<ApiResponse<object>>> GetMyAdminPermissions()
    {
        var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId)) return Unauthorized();

        var user = await _context.DomainUsers
            .Include(u => u.AdminRole)
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null || user.Role != Role.Admin) return Forbid();

        if (user.AdminRoleId == null)
        {
            return Ok(ApiResponse<object>.Ok(new
            {
                RoleName = "SuperAdmin",
                IsSuperAdmin = true,
                Permissions = new[] { "cms", "crm", "analytics", "users", "settings" }
            }));
        }

        var perms = user.AdminRole != null && user.AdminRole.IsActive
            ? JsonSerializer.Deserialize<List<string>>(user.AdminRole.PermissionsJson) ?? new List<string>()
            : new List<string>();

        return Ok(ApiResponse<object>.Ok(new
        {
            RoleName = user.AdminRole?.Name ?? "Staff",
            IsSuperAdmin = false,
            Permissions = perms
        }));
    }

    [HttpGet]
    [AdminPermission("users")]
    public async Task<ActionResult<ApiResponse<List<AdminRoleDto>>>> GetRoles()
    {
        var roles = await _context.AdminRoles
            .Include(r => r.Users)
            .OrderBy(r => r.Name)
            .ToListAsync();

        var list = roles.Select(r => new AdminRoleDto
        {
            Id = r.Id,
            Name = r.Name,
            Description = r.Description,
            Permissions = JsonSerializer.Deserialize<List<string>>(r.PermissionsJson) ?? new List<string>(),
            IsActive = r.IsActive,
            UsersCount = r.Users.Count,
            CreatedAt = r.CreatedAt
        }).ToList();

        return Ok(ApiResponse<List<AdminRoleDto>>.Ok(list));
    }

    [HttpPost]
    public async Task<ActionResult<ApiResponse<object>>> CreateRole([FromBody] UpsertAdminRoleRequest request)
    {
        if (!await IsSuperAdminAsync()) return Forbid();
        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "INVALID_NAME", Message = "Tên vai trò không được để trống." });

        if (await _context.AdminRoles.AnyAsync(r => r.Name.ToLower() == request.Name.Trim().ToLower()))
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "DUPLICATE_ROLE", Message = "Tên vai trò đã tồn tại." });

        var role = new AdminRole
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim() ?? string.Empty,
            PermissionsJson = JsonSerializer.Serialize(request.Permissions.Distinct().ToList()),
            IsActive = request.IsActive
        };

        _context.AdminRoles.Add(role);
        await _context.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { Id = role.Id, Message = "Tạo vai trò quản trị thành công." }));
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateRole(Guid id, [FromBody] UpsertAdminRoleRequest request)
    {
        if (!await IsSuperAdminAsync()) return Forbid();
        var role = await _context.AdminRoles.FindAsync(id);
        if (role == null)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy vai trò." });

        role.Name = request.Name.Trim();
        role.Description = request.Description?.Trim() ?? string.Empty;
        role.PermissionsJson = JsonSerializer.Serialize(request.Permissions.Distinct().ToList());
        role.IsActive = request.IsActive;
        role.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật vai trò thành công." }));
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteRole(Guid id)
    {
        if (!await IsSuperAdminAsync()) return Forbid();
        var role = await _context.AdminRoles.FindAsync(id);
        if (role == null)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy vai trò." });

        _context.AdminRoles.Remove(role);
        await _context.SaveChangesAsync();
        return Ok(ApiResponse<object>.Ok(new { Message = "Đã xóa vai trò." }));
    }

    [HttpGet("staff")]
    [AdminPermission("users")]
    public async Task<ActionResult<ApiResponse<List<AdminStaffDto>>>> GetStaffAccounts()
    {
        var admins = await _context.DomainUsers
            .Include(u => u.AdminRole)
            .Where(u => u.Role == Role.Admin)
            .OrderBy(u => u.Email)
            .ToListAsync();

        var list = admins.Select(u => new AdminStaffDto
        {
            Id = u.Id,
            Email = u.Email,
            FirstName = u.FirstName,
            LastName = u.LastName,
            AdminRoleId = u.AdminRoleId,
            AdminRoleName = u.AdminRoleId == null ? "SuperAdmin" : (u.AdminRole?.Name ?? "Chưa phân quyền"),
            Permissions = u.AdminRoleId == null
                ? new List<string> { "cms", "crm", "analytics", "users", "settings" }
                : (u.AdminRole != null ? JsonSerializer.Deserialize<List<string>>(u.AdminRole.PermissionsJson) ?? new List<string>() : new List<string>())
        }).ToList();

        return Ok(ApiResponse<List<AdminStaffDto>>.Ok(list));
    }

    [HttpPost("staff")]
    public async Task<ActionResult<ApiResponse<object>>> CreateStaffAccount([FromBody] CreateAdminStaffRequest request)
    {
        if (!await IsSuperAdminAsync()) return Forbid();
        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "INVALID_INPUT", Message = "Email và mật khẩu là bắt buộc." });

        if (await _userManager.FindByEmailAsync(request.Email.Trim()) != null)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "EMAIL_EXISTS", Message = "Email đã tồn tại." });

        var appUser = new ApplicationUser
        {
            UserName = request.Email.Trim(),
            Email = request.Email.Trim(),
            EmailConfirmed = true
        };
        appUser.PasswordHash = _userManager.PasswordHasher.HashPassword(appUser, request.Password);

        var createResult = await _userManager.CreateAsync(appUser);
        if (!createResult.Succeeded)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "CREATE_FAILED", Message = createResult.Errors.FirstOrDefault()?.Description ?? "Lỗi tạo tài khoản." });

        if (!await _roleManager.RoleExistsAsync("Admin"))
            await _roleManager.CreateAsync(new IdentityRole("Admin"));
        await _userManager.AddToRoleAsync(appUser, "Admin");

        var domainUser = new User
        {
            IdentityId = appUser.Id,
            Email = request.Email.Trim(),
            FirstName = request.FirstName?.Trim() ?? "Staff",
            LastName = request.LastName?.Trim() ?? "NASH",
            Role = Role.Admin,
            AdminRoleId = request.AdminRoleId
        };

        _context.DomainUsers.Add(domainUser);
        await _context.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { Id = domainUser.Id, Message = "Tạo tài khoản nhân sự quản trị thành công." }));
    }

    [HttpPut("assign")]
    public async Task<ActionResult<ApiResponse<object>>> AssignRole([FromBody] AssignAdminRoleRequest request)
    {
        if (!await IsSuperAdminAsync()) return Forbid();
        var user = await _context.DomainUsers.FindAsync(request.UserId);
        if (user == null || user.Role != Role.Admin)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "NOT_FOUND", Message = "Không tìm thấy tài khoản quản trị." });

        user.AdminRoleId = request.AdminRoleId;
        await _context.SaveChangesAsync();

        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật phân quyền thành công." }));
    }
}

public class AdminRoleDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public List<string> Permissions { get; set; } = new();
    public bool IsActive { get; set; }
    public int UsersCount { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class UpsertAdminRoleRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public List<string> Permissions { get; set; } = new();
    public bool IsActive { get; set; } = true;
}

public class AdminStaffDto
{
    public Guid Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public Guid? AdminRoleId { get; set; }
    public string AdminRoleName { get; set; } = string.Empty;
    public List<string> Permissions { get; set; } = new();
}

public class CreateAdminStaffRequest
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public Guid? AdminRoleId { get; set; }
}

public class AssignAdminRoleRequest
{
    public Guid UserId { get; set; }
    public Guid? AdminRoleId { get; set; }
}

