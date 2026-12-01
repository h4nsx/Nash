using System.Text.Json;
using Application.Common.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Identity;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class AdminRoleService : IAdminRoleService
{
    private readonly AppDbContext _context;
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly ICacheService? _cache;

    private static readonly string[] AllAdminPermissions = { "cms", "crm", "analytics", "users", "settings" };

    public AdminRoleService(
        AppDbContext context,
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        ICacheService? cache = null)
    {
        _context = context;
        _userManager = userManager;
        _roleManager = roleManager;
        _cache = cache;
    }

    private async Task<bool> IsSuperAdminAsync(Guid userId)
    {
        var user = await _context.DomainUsers
            .Include(u => u.AdminRole)
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == userId);

        return user != null &&
               !user.IsSuspended &&
               user.Role == Role.Admin &&
               (user.AdminRoleId == null ||
                (user.AdminRole is { IsActive: true } r && r.PermissionsJson.Contains("\"*\"", StringComparison.Ordinal)));
    }

    public async Task<bool> HasPermissionAsync(Guid userId, string permission)
    {
        var domainUser = await _context.DomainUsers
            .Include(u => u.AdminRole)
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (domainUser == null || domainUser.Role != Role.Admin || domainUser.IsSuspended)
            return false;

        if (domainUser.AdminRoleId == null ||
            (domainUser.AdminRole is { IsActive: true } superRole &&
             superRole.PermissionsJson.Contains("\"*\"", StringComparison.Ordinal)))
            return true;

        if (domainUser.AdminRole == null || !domainUser.AdminRole.IsActive)
            return false;

        var permissions = JsonSerializer.Deserialize<List<string>>(domainUser.AdminRole.PermissionsJson) ?? new List<string>();
        return permissions.Contains("*", StringComparer.OrdinalIgnoreCase) ||
               permissions.Contains(permission, StringComparer.OrdinalIgnoreCase);
    }

    public async Task<AdminMePermissionsDto?> GetMyAdminPermissionsAsync(Guid userId)
    {
        var user = await _context.DomainUsers
            .Include(u => u.AdminRole)
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null || user.Role != Role.Admin || user.IsSuspended)
            return null;

        if (user.AdminRoleId == null)
        {
            return new AdminMePermissionsDto
            {
                RoleName = "SuperAdmin",
                IsSuperAdmin = true,
                Permissions = AllAdminPermissions
            };
        }

        var perms = user.AdminRole != null && user.AdminRole.IsActive
            ? JsonSerializer.Deserialize<List<string>>(user.AdminRole.PermissionsJson) ?? new List<string>()
            : new List<string>();

        return new AdminMePermissionsDto
        {
            RoleName = user.AdminRole?.Name ?? "Staff",
            IsSuperAdmin = perms.Contains("*"),
            Permissions = perms.ToArray()
        };
    }

    public async Task<List<AdminRoleDto>> GetRolesAsync()
    {
        var roles = await _context.AdminRoles
            .Include(r => r.Users)
            .AsNoTracking()
            .OrderBy(r => r.Name)
            .ToListAsync();

        return roles.Select(r => new AdminRoleDto
        {
            Id = r.Id,
            Name = r.Name,
            Description = r.Description,
            Permissions = JsonSerializer.Deserialize<List<string>>(r.PermissionsJson) ?? new List<string>(),
            IsActive = r.IsActive,
            UsersCount = r.Users.Count,
            CreatedAt = r.CreatedAt
        }).ToList();
    }

    public async Task<(bool Success, bool Forbidden, Guid Id, string Code, string Message)> CreateRoleAsync(Guid actorUserId, UpsertAdminRoleRequest request)
    {
        if (!await IsSuperAdminAsync(actorUserId))
            return (false, true, Guid.Empty, "FORBIDDEN", string.Empty);

        if (string.IsNullOrWhiteSpace(request.Name))
            return (false, false, Guid.Empty, "INVALID_NAME", "Tên vai trò không được để trống.");

        var normalized = request.Name.Trim().ToLower();
        if (await _context.AdminRoles.AnyAsync(r => r.Name.ToLower() == normalized))
            return (false, false, Guid.Empty, "DUPLICATE_ROLE", "Tên vai trò đã tồn tại.");

        var role = new AdminRole
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim() ?? string.Empty,
            PermissionsJson = JsonSerializer.Serialize(request.Permissions.Distinct().ToList()),
            IsActive = request.IsActive
        };

        _context.AdminRoles.Add(role);
        await _context.SaveChangesAsync();

        return (true, false, role.Id, string.Empty, "Tạo vai trò quản trị thành công.");
    }

    public async Task<(bool Success, bool Forbidden, bool NotFound, string Code, string Message)> UpdateRoleAsync(Guid actorUserId, Guid id, UpsertAdminRoleRequest request)
    {
        if (!await IsSuperAdminAsync(actorUserId))
            return (false, true, false, "FORBIDDEN", string.Empty);

        var role = await _context.AdminRoles.FindAsync(id);
        if (role == null)
            return (false, false, true, "NOT_FOUND", "Không tìm thấy vai trò.");

        role.Name = request.Name.Trim();
        role.Description = request.Description?.Trim() ?? string.Empty;
        role.PermissionsJson = JsonSerializer.Serialize(request.Permissions.Distinct().ToList());
        role.IsActive = request.IsActive;
        role.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return (true, false, false, string.Empty, "Cập nhật vai trò thành công.");
    }

    public async Task<(bool Success, bool Forbidden, bool NotFound, string Code, string Message)> DeleteRoleAsync(Guid actorUserId, Guid id)
    {
        if (!await IsSuperAdminAsync(actorUserId))
            return (false, true, false, "FORBIDDEN", string.Empty);

        var role = await _context.AdminRoles.FindAsync(id);
        if (role == null)
            return (false, false, true, "NOT_FOUND", "Không tìm thấy vai trò.");

        _context.AdminRoles.Remove(role);
        await _context.SaveChangesAsync();
        return (true, false, false, string.Empty, "Đã xóa vai trò.");
    }

    public async Task<List<AdminStaffDto>> GetStaffAccountsAsync()
    {
        var admins = await _context.DomainUsers
            .Include(u => u.AdminRole)
            .AsNoTracking()
            .Where(u => u.Role == Role.Admin)
            .OrderBy(u => u.Email)
            .ToListAsync();

        return admins.Select(u => new AdminStaffDto
        {
            Id = u.Id,
            Email = u.Email,
            FirstName = u.FirstName,
            LastName = u.LastName,
            AdminRoleId = u.AdminRoleId,
            AdminRoleName = u.AdminRoleId == null ? "SuperAdmin" : (u.AdminRole?.Name ?? "Chưa phân quyền"),
            Permissions = u.AdminRoleId == null
                ? AllAdminPermissions.ToList()
                : (u.AdminRole != null ? JsonSerializer.Deserialize<List<string>>(u.AdminRole.PermissionsJson) ?? new List<string>() : new List<string>())
        }).ToList();
    }

    public async Task<(bool Success, bool Forbidden, Guid Id, string Code, string Message)> CreateStaffAccountAsync(Guid actorUserId, CreateAdminStaffRequest request)
    {
        if (!await IsSuperAdminAsync(actorUserId))
            return (false, true, Guid.Empty, "FORBIDDEN", string.Empty);

        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
            return (false, false, Guid.Empty, "INVALID_INPUT", "Email và mật khẩu là bắt buộc.");

        var email = request.Email.Trim();
        if (await _userManager.FindByEmailAsync(email) != null)
            return (false, false, Guid.Empty, "EMAIL_EXISTS", "Email đã tồn tại.");

        var appUser = new ApplicationUser
        {
            UserName = email,
            Email = email,
            EmailConfirmed = true
        };

        var createResult = await _userManager.CreateAsync(appUser, request.Password);
        if (!createResult.Succeeded)
            return (false, false, Guid.Empty, "CREATE_FAILED", createResult.Errors.FirstOrDefault()?.Description ?? "Lỗi tạo tài khoản.");

        if (!await _roleManager.RoleExistsAsync("Admin"))
            await _roleManager.CreateAsync(new IdentityRole("Admin"));
        await _userManager.AddToRoleAsync(appUser, "Admin");

        var domainUser = new User
        {
            IdentityId = appUser.Id,
            Email = email,
            FirstName = request.FirstName?.Trim() ?? "Staff",
            LastName = request.LastName?.Trim() ?? "NASH",
            Role = Role.Admin,
            AdminRoleId = request.AdminRoleId
        };

        _context.DomainUsers.Add(domainUser);
        await _context.SaveChangesAsync();

        return (true, false, domainUser.Id, string.Empty, "Tạo tài khoản nhân sự quản trị thành công.");
    }

    public async Task<(bool Success, bool Forbidden, bool NotFound, string Code, string Message)> AssignRoleAsync(Guid actorUserId, AssignAdminRoleRequest request)
    {
        if (!await IsSuperAdminAsync(actorUserId))
            return (false, true, false, "FORBIDDEN", string.Empty);

        var user = await _context.DomainUsers.FindAsync(request.UserId);
        if (user == null || user.Role != Role.Admin)
            return (false, false, true, "NOT_FOUND", "Không tìm thấy tài khoản quản trị.");

        user.AdminRoleId = request.AdminRoleId;
        await _context.SaveChangesAsync();
        _cache?.Remove($"auth:stamp:{user.Id}");

        return (true, false, false, string.Empty, "Cập nhật phân quyền thành công.");
    }
}
