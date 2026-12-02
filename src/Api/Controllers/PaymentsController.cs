using System.Security.Claims;
using Api.Authorization;
using Api.Helpers;
using Application.Common.Interfaces;
using Application.Common.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly IPaymentService _paymentService;

    public PaymentsController(IPaymentService paymentService)
    {
        _paymentService = paymentService;
    }

    [Authorize(Roles = "Client")]
    [HttpGet("milestones/{milestoneId}/qr")]
    public async Task<ActionResult<ApiResponse<PaymentQrDto>>> GetMilestonePaymentQr(Guid milestoneId)
    {
        var clientId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (clientId == null) return Unauthorized();

        var (success, qrData, errors) = await _paymentService.GenerateMilestonePaymentQrAsync(milestoneId, clientId);

        if (!success || qrData == null)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "GENERATE_QR_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể tạo mã VietQR thanh toán."
            });
        }

        return Ok(ApiResponse<PaymentQrDto>.Ok(qrData));
    }

    [AllowAnonymous]
    [HttpPost("webhook")]
    public async Task<ActionResult<ApiResponse<object>>> HandlePayOsWebhook([FromBody] PayOsWebhookPayload payload)
    {
        var (success, errors) = await _paymentService.ProcessPayOsWebhookAsync(payload);

        if (!success)
        {
            var errMsg = errors.FirstOrDefault() ?? "Xử lý webhook thất bại.";
            if (errMsg.Contains("Chữ ký", StringComparison.OrdinalIgnoreCase) || errMsg.Contains("ChecksumKey", StringComparison.OrdinalIgnoreCase))
            {
                return Unauthorized(new ApiErrorResponse
                {
                    StatusCode = 401,
                    Code = "INVALID_WEBHOOK_SIGNATURE",
                    Message = errMsg
                });
            }

            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "WEBHOOK_FAILED",
                Message = errMsg
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Xử lý webhook thanh toán thành công." }));
    }

    [Authorize(Roles = "Client")]
    [HttpPost("milestones/{milestoneId}/confirm-transfer")]
    public async Task<ActionResult<ApiResponse<object>>> ConfirmTransfer(Guid milestoneId)
    {
        var clientId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (clientId == null) return Unauthorized();

        var (success, errors) = await _paymentService.ConfirmPaymentManuallyAsync(milestoneId, clientId);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "CONFIRM_PAYMENT_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể ghi nhận thông báo chuyển khoản."
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã gửi thông báo chuyển khoản. Đang chờ Freelancer hoặc Admin xác nhận nhận tiền." }));
    }

    [Authorize(Roles = "Freelancer,Admin")]
    [HttpPost("milestones/{milestoneId}/confirm-receipt")]
    public async Task<ActionResult<ApiResponse<object>>> ConfirmReceipt(Guid milestoneId)
    {
        var actorId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (actorId == null) return Unauthorized();
        var isAdmin = User.IsInRole("Admin");

        var (success, errors) = await _paymentService.ConfirmReceiptAsync(milestoneId, actorId, isAdmin);
        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "CONFIRM_RECEIPT_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể xác nhận đã nhận tiền."
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã xác nhận nhận tiền và nghiệm thu cột mốc thành công." }));
    }

    [Authorize(Roles = "Freelancer,Admin")]
    [HttpPost("milestones/{milestoneId}/reject-receipt")]
    public async Task<ActionResult<ApiResponse<object>>> RejectReceipt(Guid milestoneId, [FromBody] RejectReceiptRequest? request = null)
    {
        var actorId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (actorId == null) return Unauthorized();
        var isAdmin = User.IsInRole("Admin");

        var (success, errors) = await _paymentService.RejectReceiptAsync(milestoneId, actorId, request?.Reason, isAdmin);
        if (!success)
        {
            return BadRequest(new ApiErrorResponse
            {
                StatusCode = 400,
                Code = "REJECT_RECEIPT_FAILED",
                Message = errors.FirstOrDefault() ?? "Không thể từ chối đối soát."
            });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã cập nhật trạng thái chưa nhận được tiền." }));
    }

    [Authorize]
    [HttpGet("my-transactions")]
    public async Task<ActionResult<ApiResponse<List<PaymentTransactionDto>>>> GetMyTransactions([FromQuery] int page = 1, [FromQuery] int pageSize = 100)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();
        var role = User.FindFirstValue(ClaimTypes.Role);

        var result = await _paymentService.GetUserTransactionsAsync(userId, role, page, pageSize);
        this.SetPaginationHeaders(result);
        return Ok(ApiResponse<List<PaymentTransactionDto>>.Ok(result.Items));
    }

    [Authorize(Roles = "Admin")]
    [AdminPermission("cms")]
    [HttpGet("admin/transactions")]
    public async Task<ActionResult<ApiResponse<List<AdminPaymentTransactionDto>>>> GetAllTransactionsForAdmin([FromQuery] int page = 1, [FromQuery] int pageSize = 100)
    {
        var result = await _paymentService.GetAllTransactionsForAdminAsync(page, pageSize);
        this.SetPaginationHeaders(result);
        return Ok(ApiResponse<List<AdminPaymentTransactionDto>>.Ok(result.Items));
    }
}

public class RejectReceiptRequest
{
    public string? Reason { get; set; }
}

