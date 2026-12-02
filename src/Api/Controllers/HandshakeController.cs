using System.Security.Claims;
using Application.Common.Interfaces;
using Application.Common.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
[Authorize]
public class HandshakeController : ControllerBase
{
    private readonly IHandshakeService _handshakeService;

    public HandshakeController(IHandshakeService handshakeService)
    {
        _handshakeService = handshakeService;
    }

    [HttpGet("invitations")]
    public async Task<ActionResult<ApiResponse<List<InvitationDto>>>> GetMyInvitations()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var role = User.FindFirstValue(ClaimTypes.Role);

        var invitations = await _handshakeService.GetMyInvitationsAsync(userId, role);
        return Ok(ApiResponse<List<InvitationDto>>.Ok(invitations));
    }

    [HttpGet("invitations/{id}")]
    public async Task<ActionResult<ApiResponse<InvitationDto>>> GetInvitationById(Guid id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var invitation = await _handshakeService.GetInvitationByIdAsync(id, userId);
        if (invitation == null)
            return NotFound(new ApiErrorResponse { StatusCode = 404, Code = "INVITATION_NOT_FOUND", Message = "Không tìm thấy lời mời." });

        return Ok(ApiResponse<InvitationDto>.Ok(invitation));
    }

    [HttpPost("invitations")]
    [Authorize(Roles = "Client")]
    public async Task<ActionResult<ApiResponse<object>>> SendInvitation([FromBody] SendInvitationDto request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var (success, invitationId, errors) = await _handshakeService.SendInvitationAsync(request, userId);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "SEND_INVITATION_FAILED", Message = errors.FirstOrDefault() ?? "Không thể gửi lời mời." });
        }

        return Ok(ApiResponse<object>.Ok(new { Id = invitationId, Message = "Gửi lời mời thành công." }));
    }

    [HttpPost("invitations/{id}/counter")]
    public async Task<ActionResult<ApiResponse<object>>> CounterOffer(Guid id, [FromBody] CounterOfferDto request)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var (success, errors) = await _handshakeService.CounterOfferAsync(id, request, userId);

        if (!success)
        {
            var msg = errors.FirstOrDefault() ?? "Không thể gửi đề nghị thương lượng.";
            if (msg.Contains("hết hạn") || msg.Contains("đã đóng"))
            {
                return Conflict(new ApiErrorResponse { StatusCode = 409, Code = "INVITATION_STATE_CONFLICT", Message = msg });
            }
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "COUNTER_OFFER_FAILED", Message = msg });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Gửi đề nghị thương lượng thành công." }));
    }

    [HttpPost("invitations/{id}/accept")]
    public async Task<ActionResult<ApiResponse<object>>> AcceptInvitation(Guid id, [FromBody] AcceptInvitationDto? request = null)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var (success, errors) = await _handshakeService.AcceptInvitationAsync(
            id,
            userId,
            request?.ExpectedDraftId,
            request?.ExpectedVersionNumber);

        if (!success)
        {
            var msg = errors.FirstOrDefault() ?? "Không thể chấp nhận lời mời.";
            if (msg.Contains("hết hạn") || msg.Contains("đã hoàn thành") || msg.Contains("hợp đồng đang hoạt động") || msg.Contains("phiên bản"))
            {
                return Conflict(new ApiErrorResponse { StatusCode = 409, Code = "INVITATION_STATE_CONFLICT", Message = msg });
            }
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "ACCEPT_INVITATION_FAILED", Message = msg });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Chấp nhận lời mời thành công. Hợp đồng đã được tạo." }));
    }

    [HttpPost("invitations/{id}/decline")]
    public async Task<ActionResult<ApiResponse<object>>> DeclineInvitation(Guid id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null) return Unauthorized();

        var (success, errors) = await _handshakeService.DeclineInvitationAsync(id, userId);

        if (!success)
        {
            return BadRequest(new ApiErrorResponse { StatusCode = 400, Code = "DECLINE_INVITATION_FAILED", Message = errors.FirstOrDefault() ?? "Không thể từ chối lời mời." });
        }

        return Ok(ApiResponse<object>.Ok(new { Message = "Đã từ chối lời mời." }));
    }
}
