using System.Net;
using System.Text.Json;
using Application.Common.Models;
using Domain.Common;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Api.Middleware;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var requestId = context.TraceIdentifier;
        var statusCode = (int)HttpStatusCode.InternalServerError;
        var code = "INTERNAL_SERVER_ERROR";
        var message = "An unexpected error occurred.";

        if (exception is DomainException domainEx)
        {
            statusCode = (int)HttpStatusCode.BadRequest;
            code = domainEx.Code;
            message = domainEx.Message;
            _logger.LogWarning(domainEx, "Domain exception occurred. RequestId: {RequestId}, Code: {Code}", requestId, code);
        }
        else if (exception is DbUpdateConcurrencyException concurrencyEx)
        {
            statusCode = (int)HttpStatusCode.Conflict;
            code = "CONCURRENCY_CONFLICT";
            message = "Dữ liệu đã được cập nhật bởi thao tác khác. Vui lòng tải lại trang và thử lại.";
            _logger.LogWarning(concurrencyEx, "Concurrency conflict occurred. RequestId: {RequestId}", requestId);
        }
        else if (exception is DbUpdateException dbEx && dbEx.InnerException is PostgresException pgEx && pgEx.SqlState == "23505")
        {
            statusCode = (int)HttpStatusCode.Conflict;
            code = "DUPLICATE_CONFLICT";
            message = "Dữ liệu đã tồn tại hoặc xung đột với bản ghi hiện có.";
            _logger.LogWarning(dbEx, "Unique constraint violation occurred. RequestId: {RequestId}, Constraint: {Constraint}", requestId, pgEx.ConstraintName);
        }
        else
        {
            _logger.LogError(exception, "Unhandled exception occurred. RequestId: {RequestId}", requestId);
        }

        var response = new ApiErrorResponse
        {
            StatusCode = statusCode,
            Code = code,
            Message = message,
            RequestId = requestId
        };

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = statusCode;

        var options = new JsonSerializerOptions { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
        await context.Response.WriteAsync(JsonSerializer.Serialize(response, options));
    }
}
