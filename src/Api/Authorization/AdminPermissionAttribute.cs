using Application.Common.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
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

        var adminRoleService = context.HttpContext.RequestServices.GetRequiredService<IAdminRoleService>();
        if (!await adminRoleService.HasPermissionAsync(userId, _permission))
        {
            context.Result = new ForbidResult();
        }
    }
}

