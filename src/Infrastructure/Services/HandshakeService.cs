using Application.Common.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class HandshakeService : IHandshakeService
{
    private readonly AppDbContext _context;
    private readonly IHtmlSanitizerService? _sanitizer;

    public HandshakeService(AppDbContext context, IHtmlSanitizerService? sanitizer = null)
    {
        _context = context;
        _sanitizer = sanitizer;
    }

    public async Task<(bool Success, Guid InvitationId, string[] Errors)> SendInvitationAsync(SendInvitationDto request, string senderId)
    {
        var senderGuid = Guid.Parse(senderId);
        var project = await _context.Projects.FindAsync(request.ProjectId);
        if (project == null || project.ClientId != senderGuid)
        {
            return (false, Guid.Empty, new[] { "Không tìm thấy dự án hoặc bạn không có quyền gửi lời mời." });
        }

        if (project.Status != ProjectStatus.Published)
        {
            return (false, Guid.Empty, new[] { "Chỉ có thể gửi lời mời khi dự án đang ở trạng thái Đang tuyển (Published)." });
        }

        if (request.ProposedBudget <= 0)
        {
            return (false, Guid.Empty, new[] { "Ngân sách đề xuất phải lớn hơn 0 VND." });
        }

        var startUtc = Domain.Common.DateTimeUtc.EnsureUtc(request.ProposedStartDate);
        var endUtc = Domain.Common.DateTimeUtc.EnsureUtc(request.ProposedEndDate);
        if (endUtc < startUtc)
        {
            return (false, Guid.Empty, new[] { "Ngày kết thúc dự kiến phải sau hoặc bằng ngày bắt đầu." });
        }

        var freelancer = await _context.DomainUsers.FindAsync(request.FreelancerId);
        if (freelancer == null || freelancer.Role != Role.Freelancer || freelancer.IsSuspended)
        {
            return (false, Guid.Empty, new[] { "Freelancer không tồn tại hoặc đang bị tạm khóa." });
        }

        // Check if there's already an active contract
        var hasActiveContract = await _context.Contracts.AnyAsync(c => c.ProjectId == request.ProjectId && c.Status == ContractStatus.Active);
        if (hasActiveContract)
        {
            return (false, Guid.Empty, new[] { "Dự án này đã có hợp đồng đang hoạt động." });
        }

        var hasOpenInvitation = await _context.Invitations.AnyAsync(i =>
            i.ProjectId == request.ProjectId &&
            i.FreelancerId == request.FreelancerId &&
            (i.Status == InvitationStatus.Draft ||
             i.Status == InvitationStatus.Sent ||
             i.Status == InvitationStatus.Viewed ||
             i.Status == InvitationStatus.Countered));
        if (hasOpenInvitation)
        {
            return (false, Guid.Empty, new[] { "Bạn đã gửi lời mời đang chờ phản hồi tới ứng viên này cho dự án này." });
        }

        var safeHtml = _sanitizer != null ? _sanitizer.SanitizeRichHtml(request.ContractContentHtml) : request.ContractContentHtml;
        var utcNow = DateTime.UtcNow;

        var invitation = new Invitation
        {
            ProjectId = request.ProjectId,
            FreelancerId = request.FreelancerId,
            SenderId = senderGuid,
            Status = InvitationStatus.Sent,
            ExpiresAt = utcNow.AddDays(7),
            CreatedAt = utcNow,
            UpdatedAt = utcNow
        };

        var draft = new ContractDraft
        {
            VersionNumber = 1,
            ProposedBudget = request.ProposedBudget,
            ProposedStartDate = startUtc,
            ProposedEndDate = endUtc,
            ContractContentHtml = safeHtml,
            ContractContentJson = request.ContractContentJson,
            CreatedById = senderGuid,
            Status = ContractDraftStatus.Sent,
            CreatedAt = utcNow
        };

        invitation.ContractDrafts.Add(draft);
        _context.Invitations.Add(invitation);
        _context.Notifications.Add(new Notification
        {
            UserId = request.FreelancerId,
            Title = "Lời mời hợp tác mới",
            Message = $"Bạn nhận được lời mời tham gia dự án '{project.Title}'.",
            Type = NotificationType.ContractUpdate,
            CreatedAt = utcNow
        });

        await _context.SaveChangesAsync();

        return (true, invitation.Id, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> CounterOfferAsync(Guid invitationId, CounterOfferDto request, string userId)
    {
        var invitation = await _context.Invitations
            .Include(i => i.Project)
            .Include(i => i.ContractDrafts)
            .FirstOrDefaultAsync(i => i.Id == invitationId);

        if (invitation == null) return (false, new[] { "Không tìm thấy lời mời." });
        if (invitation.Status == InvitationStatus.Accepted || invitation.Status == InvitationStatus.Declined || invitation.Status == InvitationStatus.Expired)
        {
            return (false, new[] { "Không thể thương lượng lời mời đã đóng." });
        }

        if (invitation.Project == null || invitation.Project.Status != ProjectStatus.Published)
        {
            return (false, new[] { "Dự án không còn mở để thương lượng." });
        }

        if (invitation.IsExpired(DateTime.UtcNow))
        {
            invitation.Status = InvitationStatus.Expired;
            invitation.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return (false, new[] { "Lời mời này đã hết hạn phản hồi." });
        }

        var userGuid = Guid.Parse(userId);
        if (invitation.FreelancerId != userGuid && invitation.SenderId != userGuid)
        {
            return (false, new[] { "Bạn không có quyền thương lượng lời mời này." });
        }

        if (request.ProposedBudget <= 0)
        {
            return (false, new[] { "Ngân sách đề xuất phải lớn hơn 0 VND." });
        }

        var startUtc = Domain.Common.DateTimeUtc.EnsureUtc(request.ProposedStartDate);
        var endUtc = Domain.Common.DateTimeUtc.EnsureUtc(request.ProposedEndDate);
        if (endUtc < startUtc)
        {
            return (false, new[] { "Ngày kết thúc dự kiến phải sau hoặc bằng ngày bắt đầu." });
        }

        var latestDraft = invitation.ContractDrafts.OrderByDescending(d => d.VersionNumber).First();
        if (latestDraft.CreatedById == userGuid)
        {
            return (false, new[] { "Bạn đã gửi đề nghị mới nhất. Vui lòng chờ đối tác phản hồi." });
        }

        latestDraft.Status = ContractDraftStatus.Countered;
        var safeHtml = _sanitizer != null ? _sanitizer.SanitizeRichHtml(request.ContractContentHtml) : request.ContractContentHtml;
        var utcNow = DateTime.UtcNow;

        var newDraft = new ContractDraft
        {
            InvitationId = invitation.Id,
            VersionNumber = latestDraft.VersionNumber + 1,
            ProposedBudget = request.ProposedBudget,
            ProposedStartDate = startUtc,
            ProposedEndDate = endUtc,
            ContractContentHtml = safeHtml,
            ContractContentJson = request.ContractContentJson,
            CreatedById = userGuid,
            Status = ContractDraftStatus.Sent,
            CreatedAt = utcNow
        };

        _context.ContractDrafts.Add(newDraft);
        invitation.Status = InvitationStatus.Countered;
        invitation.ExpiresAt = utcNow.AddDays(7);
        invitation.UpdatedAt = utcNow;

        var notifyTarget = userGuid == invitation.FreelancerId ? invitation.SenderId : invitation.FreelancerId;
        _context.Notifications.Add(new Notification
        {
            UserId = notifyTarget,
            Title = "Có đề xuất thương lượng mới",
            Message = $"Đối tác đã gửi bản thảo v{newDraft.VersionNumber} cho dự án '{invitation.Project.Title}'.",
            Type = NotificationType.ContractUpdate,
            CreatedAt = utcNow
        });

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> AcceptInvitationAsync(
        Guid invitationId,
        string userId,
        Guid? expectedDraftId = null,
        int? expectedVersionNumber = null)
    {
        var strategy = _context.Database.CreateExecutionStrategy();
        return await strategy.ExecuteAsync<(bool Success, string[] Errors)>(async () =>
        {
            await using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var invitation = await _context.Invitations
                    .Include(i => i.ContractDrafts)
                    .Include(i => i.Project)
                    .FirstOrDefaultAsync(i => i.Id == invitationId);

                if (invitation == null) return (false, new[] { "Không tìm thấy lời mời." });
                if (invitation.Status == InvitationStatus.Accepted || invitation.Status == InvitationStatus.Declined || invitation.Status == InvitationStatus.Expired)
                {
                    return (false, new[] { "Lời mời này đã hoàn thành hoặc đã hết hạn." });
                }

                if (invitation.Project == null || invitation.Project.Status != ProjectStatus.Published)
                {
                    return (false, new[] { "Dự án không ở trạng thái sẵn sàng ký hợp đồng." });
                }

                var utcNow = DateTime.UtcNow;
                if (invitation.IsExpired(utcNow))
                {
                    invitation.Status = InvitationStatus.Expired;
                    invitation.UpdatedAt = utcNow;
                    await _context.SaveChangesAsync();
                    await transaction.CommitAsync();
                    return (false, new[] { "Lời mời này đã hết hạn phản hồi." });
                }

                var userGuid = Guid.Parse(userId);
                if (invitation.FreelancerId != userGuid && invitation.SenderId != userGuid)
                {
                    return (false, new[] { "Bạn không có quyền thao tác trên lời mời này." });
                }

                var hasActiveContract = await _context.Contracts.AnyAsync(c => c.ProjectId == invitation.ProjectId && c.Status == ContractStatus.Active);
                if (hasActiveContract)
                {
                    return (false, new[] { "Dự án này đã có hợp đồng đang hoạt động. Không thể kích hoạt thêm hợp đồng." });
                }

                var latestDraft = invitation.ContractDrafts.OrderByDescending(d => d.VersionNumber).First();
                if (latestDraft.CreatedById == userGuid)
                {
                    return (false, new[] { "Bạn không thể tự chấp nhận đề nghị của chính mình. Đang chờ đối tác xác nhận." });
                }

                if ((expectedDraftId.HasValue && latestDraft.Id != expectedDraftId.Value) ||
                    (expectedVersionNumber.HasValue && latestDraft.VersionNumber != expectedVersionNumber.Value))
                {
                    return (false, new[] { "Bản thảo hợp đồng vừa có phiên bản mới hơn. Vui lòng tải lại để xem điều khoản mới nhất." });
                }

                if (latestDraft.ProposedBudget <= 0)
                {
                    return (false, new[] { "Ngân sách đề xuất trong bản thảo không hợp lệ." });
                }

                latestDraft.Status = ContractDraftStatus.Accepted;
                invitation.Status = InvitationStatus.Accepted;
                invitation.UpdatedAt = utcNow;

                var startUtc = Domain.Common.DateTimeUtc.EnsureUtc(latestDraft.ProposedStartDate);
                var endUtc = Domain.Common.DateTimeUtc.EnsureUtc(latestDraft.ProposedEndDate);

                var contract = new Contract
                {
                    ProjectId = invitation.ProjectId,
                    FreelancerId = invitation.FreelancerId,
                    AcceptedDraftId = latestDraft.Id,
                    AgreedBudget = latestDraft.ProposedBudget,
                    StartDate = startUtc,
                    EndDate = endUtc,
                    Status = ContractStatus.Active,
                    CreatedAt = utcNow,
                    UpdatedAt = utcNow
                };

                var initialMilestone = new Milestone
                {
                    ContractId = contract.Id,
                    Title = "Giai đoạn 1: Triển khai & Nghiệm thu toàn bộ phạm vi dự án",
                    Description = $"Bàn giao sản phẩm theo đúng điều khoản cam kết trong hợp đồng dự án '{invitation.Project.Title}'.",
                    Amount = latestDraft.ProposedBudget,
                    DueDate = endUtc,
                    Status = MilestoneStatus.InProgress,
                    CreatedAt = utcNow,
                    UpdatedAt = utcNow
                };

                contract.Milestones.Add(initialMilestone);
                _context.Contracts.Add(contract);

                invitation.Project.Status = ProjectStatus.InProgress;
                invitation.Project.UpdatedAt = utcNow;

                var otherInvitations = await _context.Invitations
                    .Where(i => i.ProjectId == invitation.ProjectId && i.Id != invitationId && i.Status != InvitationStatus.Accepted && i.Status != InvitationStatus.Declined)
                    .ToListAsync();

                foreach (var oi in otherInvitations)
                {
                    oi.Status = InvitationStatus.Expired;
                    oi.UpdatedAt = utcNow;
                    _context.Notifications.Add(new Notification
                    {
                        UserId = oi.FreelancerId,
                        Title = "Dự án đã chốt ứng viên khác",
                        Message = $"Dự án '{invitation.Project.Title}' đã ký hợp đồng với ứng viên khác nên lời mời đã đóng.",
                        Type = NotificationType.ContractUpdate,
                        CreatedAt = utcNow
                    });
                }

                var remainingMatches = await _context.Matches
                    .Where(m => m.ProjectId == invitation.ProjectId &&
                                (m.Status == MatchStatus.Generated ||
                                 m.Status == MatchStatus.Recommended ||
                                 m.Status == MatchStatus.Viewed))
                    .ToListAsync();
                foreach (var rm in remainingMatches)
                {
                    rm.Status = MatchStatus.Expired;
                }

                var notifyOther = userGuid == invitation.FreelancerId ? invitation.SenderId : invitation.FreelancerId;
                _context.Notifications.Add(new Notification
                {
                    UserId = notifyOther,
                    Title = "Hợp đồng đã được kích hoạt",
                    Message = $"Đối tác đã chấp nhận điều khoản và kích hoạt hợp đồng cho dự án '{invitation.Project.Title}'.",
                    Type = NotificationType.ContractUpdate,
                    CreatedAt = utcNow
                });

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return (true, Array.Empty<string>());
            }
            catch (DbUpdateConcurrencyException)
            {
                await transaction.RollbackAsync();
                return (false, new[] { "Lời mời hoặc dự án vừa được cập nhật bởi thao tác khác. Vui lòng tải lại trang." });
            }
            catch (DbUpdateException)
            {
                await transaction.RollbackAsync();
                return (false, new[] { "Dự án này đã có hợp đồng đang hoạt động hoặc dữ liệu xung đột." });
            }
        });
    }

    public async Task<(bool Success, string[] Errors)> DeclineInvitationAsync(Guid invitationId, string userId)
    {
        var invitation = await _context.Invitations
            .Include(i => i.Project)
            .Include(i => i.ContractDrafts)
            .FirstOrDefaultAsync(i => i.Id == invitationId);
        if (invitation == null) return (false, new[] { "Không tìm thấy lời mời." });

        var userGuid = Guid.Parse(userId);
        if (invitation.FreelancerId != userGuid && invitation.SenderId != userGuid)
        {
            return (false, new[] { "Bạn không có quyền thao tác trên lời mời này." });
        }

        if (invitation.Status == InvitationStatus.Accepted ||
            invitation.Status == InvitationStatus.Declined ||
            invitation.Status == InvitationStatus.Expired)
        {
            return (false, new[] { "Không thể từ chối lời mời đã chấp nhận, đã từ chối hoặc đã hết hạn." });
        }

        var utcNow = DateTime.UtcNow;
        invitation.Status = InvitationStatus.Declined;
        invitation.UpdatedAt = utcNow;

        var latestDraft = invitation.ContractDrafts.OrderByDescending(d => d.VersionNumber).FirstOrDefault();
        if (latestDraft != null && latestDraft.Status == ContractDraftStatus.Sent)
        {
            latestDraft.Status = ContractDraftStatus.Rejected;
        }

        var notifyTarget = userGuid == invitation.FreelancerId ? invitation.SenderId : invitation.FreelancerId;
        _context.Notifications.Add(new Notification
        {
            UserId = notifyTarget,
            Title = "Lời mời hợp tác đã bị từ chối",
            Message = $"Đối tác đã từ chối lời mời cho dự án '{invitation.Project?.Title ?? "NASH"}'.",
            Type = NotificationType.ContractUpdate,
            CreatedAt = utcNow
        });

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<List<InvitationDto>> GetMyInvitationsAsync(string userId, string? role = null)
    {
        var query = _context.Invitations
            .Include(i => i.Project).ThenInclude(p => p.Client)
            .Include(i => i.Freelancer)
            .Include(i => i.Sender)
            .Include(i => i.ContractDrafts).ThenInclude(d => d.CreatedBy)
            .AsQueryable();

        var parsedUserId = Guid.Parse(userId);

        if (role == "Client")
        {
            query = query.Where(i => i.Project.ClientId == parsedUserId);
        }
        else if (role == "Freelancer")
        {
            query = query.Where(i => i.FreelancerId == parsedUserId);
        }
        else
        {
            query = query.Where(i => i.Project.ClientId == parsedUserId || i.FreelancerId == parsedUserId);
        }

        var invitations = await query
            .OrderByDescending(i => i.CreatedAt)
            .ToListAsync();

        var utcNow = DateTime.UtcNow;
        var hasExpiredChanges = false;
        foreach (var inv in invitations)
        {
            if ((inv.Status == InvitationStatus.Draft ||
                 inv.Status == InvitationStatus.Sent ||
                 inv.Status == InvitationStatus.Viewed ||
                 inv.Status == InvitationStatus.Countered) && inv.IsExpired(utcNow))
            {
                inv.Status = InvitationStatus.Expired;
                inv.UpdatedAt = utcNow;
                hasExpiredChanges = true;
            }
        }
        if (hasExpiredChanges)
        {
            await _context.SaveChangesAsync();
        }

        return invitations.Select(MapToDto).ToList();
    }

    public async Task<InvitationDto?> GetInvitationByIdAsync(Guid invitationId, string userId)
    {
        var parsedUserId = Guid.Parse(userId);

        var invitation = await _context.Invitations
            .Include(i => i.Project).ThenInclude(p => p.Client)
            .Include(i => i.Freelancer)
            .Include(i => i.Sender)
            .Include(i => i.ContractDrafts).ThenInclude(d => d.CreatedBy)
            .FirstOrDefaultAsync(i => i.Id == invitationId);

        if (invitation == null)
            return null;

        if (invitation.Project.ClientId != parsedUserId && invitation.FreelancerId != parsedUserId)
            return null;

        if (invitation.FreelancerId == parsedUserId && invitation.Status == InvitationStatus.Sent)
        {
            invitation.Status = InvitationStatus.Viewed;
            invitation.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        return MapToDto(invitation);
    }

    private static InvitationDto MapToDto(Invitation invitation)
    {
        var clientName = invitation.Project?.Client != null
            ? $"{invitation.Project.Client.LastName} {invitation.Project.Client.FirstName}".Trim()
            : (invitation.Project?.ClientId == invitation.SenderId
                ? $"{invitation.Sender.LastName} {invitation.Sender.FirstName}".Trim()
                : "Client");

        return new InvitationDto
        {
            Id = invitation.Id,
            ProjectId = invitation.ProjectId,
            ProjectTitle = invitation.Project!.Title,
            ProjectDescription = invitation.Project.Description,
            ClientId = invitation.Project.ClientId,
            ClientName = clientName,
            FreelancerId = invitation.FreelancerId,
            FreelancerName = $"{invitation.Freelancer.LastName} {invitation.Freelancer.FirstName}".Trim(),
            SenderId = invitation.SenderId,
            Status = invitation.Status,
            ExpiresAt = invitation.ExpiresAt,
            CreatedAt = invitation.CreatedAt,
            UpdatedAt = invitation.UpdatedAt,
            ContractDrafts = invitation.ContractDrafts.Select(d => new ContractDraftDto
            {
                Id = d.Id,
                VersionNumber = d.VersionNumber,
                ProposedBudget = d.ProposedBudget,
                ProposedStartDate = d.ProposedStartDate,
                ProposedEndDate = d.ProposedEndDate,
                ContractContentHtml = d.ContractContentHtml,
                CreatedById = d.CreatedById,
                CreatedByName = $"{d.CreatedBy.LastName} {d.CreatedBy.FirstName}".Trim(),
                Status = d.Status,
                CreatedAt = d.CreatedAt
            }).OrderByDescending(d => d.VersionNumber).ToList()
        };
    }
}
