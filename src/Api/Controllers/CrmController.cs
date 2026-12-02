using Api.Authorization;
using Application.Common.Interfaces;
using Application.Common.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class CrmController : ControllerBase
{
    private readonly ICrmService _crmService;

    public CrmController(ICrmService crmService)
    {
        _crmService = crmService;
    }

    // -- PUBLIC CONTACT FORM --

    [HttpGet("topics")]
    public async Task<ActionResult<ApiResponse<List<ContactTopicDto>>>> GetPublicTopics()
    {
        var topics = await _crmService.GetActiveTopicsAsync();
        return Ok(ApiResponse<List<ContactTopicDto>>.Ok(topics));
    }

    [EnableRateLimiting("PublicWrite")]
    [HttpPost("contact")]
    public async Task<ActionResult<ApiResponse<object>>> SubmitContact([FromBody] SubmitContactRequest request)
    {
        var (success, id, errors) = await _crmService.SubmitContactAsync(request);
        if (!success)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "SUBMIT_FAILED", Message = errors.FirstOrDefault() ?? "Gửi liên hệ thất bại." });

        return Ok(ApiResponse<object>.Ok(new { Id = id, Message = "Đã gửi thông tin liên hệ thành công." }));
    }

    // -- ADMIN INQUIRIES --

    [HttpGet("inquiries")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<List<ContactInquiryDto>>>> GetInquiries([FromQuery] string? status, [FromQuery] string? search)
    {
        var items = await _crmService.GetInquiriesAsync(status, search);
        return Ok(ApiResponse<List<ContactInquiryDto>>.Ok(items));
    }

    [HttpPut("inquiries/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateInquiry(Guid id, [FromBody] UpdateInquiryRequest request)
    {
        var (success, errors) = await _crmService.UpdateInquiryAsync(id, request);
        if (!success)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "UPDATE_FAILED", Message = errors.FirstOrDefault() ?? "Cập nhật thất bại." });

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã cập nhật trạng thái và ghi chú." }));
    }

    [HttpDelete("inquiries/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteInquiry(Guid id)
    {
        var (success, errors) = await _crmService.DeleteInquiryAsync(id);
        if (!success)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "DELETE_FAILED", Message = errors.FirstOrDefault() ?? "Xóa thất bại." });

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã xóa liên hệ." }));
    }

    [HttpPost("inquiries/{id}/reply")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<object>>> ReplyInquiry(Guid id, [FromBody] ReplyInquiryRequest request)
    {
        var (success, errors) = await _crmService.ReplyToInquiryAsync(id, request);
        if (!success)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "REPLY_FAILED", Message = errors.FirstOrDefault() ?? "Gửi email phản hồi thất bại." });

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã gửi email phản hồi thành công." }));
    }

    // -- ADMIN CONTACT TOPICS CRUD --

    [HttpGet("admin/topics")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<List<ContactTopicDto>>>> GetAdminTopics()
    {
        var topics = await _crmService.GetAllTopicsAsync();
        return Ok(ApiResponse<List<ContactTopicDto>>.Ok(topics));
    }

    [HttpPost("topics")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<object>>> CreateTopic([FromBody] UpsertContactTopicRequest request)
    {
        var (success, id, errors) = await _crmService.CreateTopicAsync(request);
        if (!success)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "CREATE_FAILED", Message = errors.FirstOrDefault() ?? "Tạo chủ đề thất bại." });

        return Ok(ApiResponse<object>.Ok(new { Id = id, Message = "Tạo chủ đề thành công." }));
    }

    [HttpPut("topics/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateTopic(Guid id, [FromBody] UpsertContactTopicRequest request)
    {
        var (success, errors) = await _crmService.UpdateTopicAsync(id, request);
        if (!success)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "UPDATE_FAILED", Message = errors.FirstOrDefault() ?? "Cập nhật thất bại." });

        return Ok(ApiResponse<object>.Ok(new { Message = "Cập nhật chủ đề thành công." }));
    }

    [HttpDelete("topics/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteTopic(Guid id)
    {
        var (success, errors) = await _crmService.DeleteTopicAsync(id);
        if (!success)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "DELETE_FAILED", Message = errors.FirstOrDefault() ?? "Xóa thất bại." });

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã xóa chủ đề." }));
    }

    // -- ADMIN CC EMAIL DIRECTORY CRUD --

    [HttpGet("cc-emails")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<List<CcEmailContactDto>>>> GetCcEmails()
    {
        var list = await _crmService.GetCcEmailsAsync();
        return Ok(ApiResponse<List<CcEmailContactDto>>.Ok(list));
    }

    [HttpPost("cc-emails")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<object>>> CreateCcEmail([FromBody] UpsertCcEmailRequest request)
    {
        var (success, id, errors) = await _crmService.CreateCcEmailAsync(request);
        if (!success)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "CREATE_FAILED", Message = errors.FirstOrDefault() ?? "Thêm CC thất bại." });

        return Ok(ApiResponse<object>.Ok(new { Id = id, Message = "Đã thêm email CC." }));
    }

    [HttpPut("cc-emails/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateCcEmail(Guid id, [FromBody] UpsertCcEmailRequest request)
    {
        var (success, errors) = await _crmService.UpdateCcEmailAsync(id, request);
        if (!success)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "UPDATE_FAILED", Message = errors.FirstOrDefault() ?? "Cập nhật CC thất bại." });

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã cập nhật email CC." }));
    }

    [HttpDelete("cc-emails/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<object>>> DeleteCcEmail(Guid id)
    {
        var (success, errors) = await _crmService.DeleteCcEmailAsync(id);
        if (!success)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "DELETE_FAILED", Message = errors.FirstOrDefault() ?? "Xóa CC thất bại." });

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã xóa email CC." }));
    }

    // -- EMAIL TEMPLATES --

    [HttpGet("templates")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<List<EmailTemplateDto>>>> GetTemplates()
    {
        var list = await _crmService.GetEmailTemplatesAsync();
        return Ok(ApiResponse<List<EmailTemplateDto>>.Ok(list));
    }

    [HttpPut("templates/{id}")]
    [Authorize(Roles = "Admin")]
    [AdminPermission("crm")]
    public async Task<ActionResult<ApiResponse<object>>> UpdateTemplate(Guid id, [FromBody] UpdateEmailTemplateRequest request)
    {
        var (success, errors) = await _crmService.UpdateEmailTemplateAsync(id, request);
        if (!success)
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "UPDATE_FAILED", Message = errors.FirstOrDefault() ?? "Cập nhật mẫu thất bại." });

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã cập nhật mẫu email HTML." }));
    }
}

