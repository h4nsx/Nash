namespace Application.Common.Interfaces;

public interface IAdminRoleService
{
    Task<bool> HasPermissionAsync(Guid userId, string permission);
    Task<AdminMePermissionsDto?> GetMyAdminPermissionsAsync(Guid userId);
    Task<List<AdminRoleDto>> GetRolesAsync();
    Task<(bool Success, bool Forbidden, Guid Id, string Code, string Message)> CreateRoleAsync(Guid actorUserId, UpsertAdminRoleRequest request);
    Task<(bool Success, bool Forbidden, bool NotFound, string Code, string Message)> UpdateRoleAsync(Guid actorUserId, Guid id, UpsertAdminRoleRequest request);
    Task<(bool Success, bool Forbidden, bool NotFound, string Code, string Message)> DeleteRoleAsync(Guid actorUserId, Guid id);
    Task<List<AdminStaffDto>> GetStaffAccountsAsync();
    Task<(bool Success, bool Forbidden, Guid Id, string Code, string Message)> CreateStaffAccountAsync(Guid actorUserId, CreateAdminStaffRequest request);
    Task<(bool Success, bool Forbidden, bool NotFound, string Code, string Message)> AssignRoleAsync(Guid actorUserId, AssignAdminRoleRequest request);
}

public class AdminMePermissionsDto
{
    public string RoleName { get; set; } = string.Empty;
    public bool IsSuperAdmin { get; set; }
    public string[] Permissions { get; set; } = Array.Empty<string>();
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
