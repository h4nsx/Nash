using System.Text.Json;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Api.Authorization;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = true)]
public class AdminPermissionAttribute : Attribute, IAsyncAuthorizationFilter
{
    private readonly string _permission;

    public AdminPermissionAttribute(string permission)
    {
        _permission = permission;
    }

    public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
    {
        var user = context.HttpContext.User;
        if (user.Identity?.IsAuthenticated != true || !user.IsInRole("Admin"))
        {
            context.Result = new ForbidResult();
            return;
        }

        var userIdStr = user.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdStr, out var userId))
        {
            context.Result = new UnauthorizedResult();
            return;
        }

        var db = context.HttpContext.RequestServices.GetRequiredService<AppDbContext>();
        var domainUser = await db.DomainUsers
            .Include(u => u.AdminRole)
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (domainUser == null)
        {
            context.Result = new ForbidResult();
            return;
        }

        // Null AdminRoleId => SuperAdmin with full access
        if (domainUser.AdminRoleId == null)
            return;

        if (domainUser.AdminRole == null || !domainUser.AdminRole.IsActive)
        {
            context.Result = new ForbidResult();
            return;
        }

        var permissions = JsonSerializer.Deserialize<List<string>>(domainUser.AdminRole.PermissionsJson) ?? new List<string>();
        if (!permissions.Contains(_permission, StringComparer.OrdinalIgnoreCase))
        {
            context.Result = new ForbidResult();
        }
    }
}

