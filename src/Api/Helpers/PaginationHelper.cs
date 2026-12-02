using Application.Common.Models;
using Microsoft.AspNetCore.Mvc;

namespace Api.Helpers;

public static class PaginationHelper
{
    public static void SetPaginationHeaders<T>(this ControllerBase controller, PagedItems<T> result)
    {
        if (controller.Response?.Headers == null) return;
        controller.Response.Headers["X-Total-Count"] = result.TotalCount.ToString();
        controller.Response.Headers["X-Page"] = result.Page.ToString();
        controller.Response.Headers["X-Page-Size"] = result.PageSize.ToString();
        controller.Response.Headers["X-Total-Pages"] = result.TotalPages.ToString();
    }
}
