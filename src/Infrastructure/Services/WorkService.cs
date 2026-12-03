using Application.Common.Interfaces;
using Application.Common.Models;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class WorkService : IWorkService
{
    private readonly AppDbContext _context;
    private readonly IRealTimeNotificationService _realTimeNotification;

    public WorkService(AppDbContext context, IRealTimeNotificationService realTimeNotification)
    {
        _context = context;
        _realTimeNotification = realTimeNotification;
    }

    public async Task<(bool Success, Guid MilestoneId, string[] Errors)> CreateMilestoneAsync(Guid contractId, CreateMilestoneDto request, string clientId)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            return (false, Guid.Empty, new[] { "Tiêu đề cột mốc không được để trống." });

        if (request.Amount <= 0)
            return (false, Guid.Empty, new[] { "Số tiền cột mốc phải lớn hơn 0 VND." });

        var contract = await _context.Contracts
            .Include(c => c.Project)
            .Include(c => c.Milestones)
            .FirstOrDefaultAsync(c => c.Id == contractId && c.Project.ClientId == Guid.Parse(clientId));

        if (contract == null) return (false, Guid.Empty, new[] { "Không tìm thấy hợp đồng hoặc bạn không có quyền thao tác." });
        if (contract.Status != ContractStatus.Active) return (false, Guid.Empty, new[] { "Chỉ có thể tạo mốc thanh toán cho hợp đồng đang hoạt động." });

        var allocatedSum = contract.Milestones.Sum(m => m.Amount);
        if (allocatedSum + request.Amount > contract.AgreedBudget)
        {
            return (false, Guid.Empty, new[] { $"Tổng giá trị các cột mốc ({allocatedSum + request.Amount:N0} VND) vượt quá ngân sách hợp đồng ({contract.AgreedBudget:N0} VND)." });
        }

        var milestone = new Milestone
        {
            ContractId = contractId,
            Title = request.Title.Trim(),
            Description = request.Description?.Trim() ?? string.Empty,
            Amount = request.Amount,
            DueDate = Domain.Common.DateTimeUtc.EnsureUtc(request.DueDate),
            Status = MilestoneStatus.Pending,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Milestones.Add(milestone);
        await _context.SaveChangesAsync();

        return (true, milestone.Id, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> UpdateMilestoneAsync(Guid milestoneId, UpdateMilestoneDto request, string clientId)
    {
        if (request.Amount <= 0)
            return (false, new[] { "Số tiền cột mốc phải lớn hơn 0 VND." });

        if (string.IsNullOrWhiteSpace(request.Title))
            return (false, new[] { "Tiêu đề cột mốc không được để trống." });

        var milestone = await _context.Milestones
            .Include(m => m.Contract)
                .ThenInclude(c => c.Project)
            .Include(m => m.Contract)
                .ThenInclude(c => c.Milestones)
            .FirstOrDefaultAsync(m => m.Id == milestoneId && m.Contract.Project.ClientId == Guid.Parse(clientId));

        if (milestone == null) return (false, new[] { "Không tìm thấy cột mốc hoặc bạn không có quyền thao tác." });
        if (milestone.Contract.Status != ContractStatus.Active)
            return (false, new[] { "Chỉ có thể chỉnh sửa cột mốc khi hợp đồng đang hoạt động." });

        if (milestone.Status == MilestoneStatus.Submitted ||
            milestone.Status == MilestoneStatus.ChangesRequested ||
            milestone.Status == MilestoneStatus.Accepted)
            return (false, new[] { "Không thể chỉnh sửa cột mốc đã nộp bài, đang yêu cầu sửa hoặc đã nghiệm thu." });

        if (milestone.Amount != request.Amount)
        {
            var hasLockedPayment = await _context.PaymentTransactions.AnyAsync(pt =>
                pt.MilestoneId == milestoneId &&
                (pt.Status == "PendingVerification" || pt.Status == "Completed"));
            if (hasLockedPayment)
                return (false, new[] { "Không thể thay đổi số tiền khi cột mốc đã có giao dịch chờ đối soát hoặc hoàn tất." });
        }

        var otherSum = milestone.Contract.Milestones.Where(m => m.Id != milestoneId).Sum(m => m.Amount);
        if (otherSum + request.Amount > milestone.Contract.AgreedBudget)
        {
            return (false, new[] { $"Tổng giá trị các cột mốc ({otherSum + request.Amount:N0} VND) vượt quá ngân sách hợp đồng ({milestone.Contract.AgreedBudget:N0} VND)." });
        }

        milestone.Title = request.Title.Trim();
        milestone.Description = request.Description?.Trim() ?? string.Empty;
        milestone.Amount = request.Amount;
        milestone.DueDate = Domain.Common.DateTimeUtc.EnsureUtc(request.DueDate);
        milestone.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> DeleteMilestoneAsync(Guid milestoneId, string clientId)
    {
        var milestone = await _context.Milestones
            .Include(m => m.Contract)
                .ThenInclude(c => c.Project)
            .Include(m => m.Contract)
                .ThenInclude(c => c.Milestones)
            .FirstOrDefaultAsync(m => m.Id == milestoneId && m.Contract.Project.ClientId == Guid.Parse(clientId));

        if (milestone == null) return (false, new[] { "Không tìm thấy cột mốc hoặc bạn không có quyền thao tác." });
        if (milestone.Contract.Status != ContractStatus.Active)
            return (false, new[] { "Chỉ có thể xóa cột mốc khi hợp đồng đang hoạt động." });

        if (milestone.Status != MilestoneStatus.Pending)
            return (false, new[] { "Chỉ có thể xóa cột mốc đang ở trạng thái Chờ thực hiện (Pending)." });

        _context.Milestones.Remove(milestone);
        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> SubmitMilestoneAsync(Guid milestoneId, string notes, string freelancerId)
    {
        var milestone = await _context.Milestones
            .Include(m => m.Contract)
            .ThenInclude(c => c.Project)
            .FirstOrDefaultAsync(m => m.Id == milestoneId && m.Contract.FreelancerId == Guid.Parse(freelancerId));

        if (milestone == null) return (false, new[] { "Không tìm thấy mốc thanh toán hoặc bạn không có quyền nộp." });
        if (milestone.Contract.Status != ContractStatus.Active)
            return (false, new[] { "Hợp đồng không ở trạng thái hoạt động." });

        if (milestone.Status != MilestoneStatus.Pending && milestone.Status != MilestoneStatus.InProgress && milestone.Status != MilestoneStatus.ChangesRequested)
        {
            return (false, new[] { "Không thể nộp mốc thanh toán ở trạng thái hiện tại." });
        }

        milestone.Status = MilestoneStatus.Submitted;
        milestone.SubmissionNotes = notes;
        milestone.UpdatedAt = DateTime.UtcNow;

        var notification = new Notification
        {
            UserId = milestone.Contract.Project.ClientId,
            Title = "Mốc thanh toán đã được nộp",
            Message = $"Freelancer đã nộp mốc thanh toán '{milestone.Title}'.",
            Type = NotificationType.MilestoneUpdate,
            CreatedAt = DateTime.UtcNow
        };
        _context.Notifications.Add(notification);

        await _context.SaveChangesAsync();
        await _realTimeNotification.SendNotificationToUserAsync(notification.UserId.ToString(), notification.Title, notification.Message);
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> RequestMilestoneChangesAsync(Guid milestoneId, string feedback, string clientId)
    {
        var milestone = await _context.Milestones
            .Include(m => m.Contract)
            .ThenInclude(c => c.Project)
            .FirstOrDefaultAsync(m => m.Id == milestoneId && m.Contract.Project.ClientId == Guid.Parse(clientId));

        if (milestone == null) return (false, new[] { "Không tìm thấy mốc thanh toán hoặc bạn không có quyền." });
        if (milestone.Contract.Status != ContractStatus.Active)
            return (false, new[] { "Hợp đồng không ở trạng thái hoạt động." });

        if (milestone.Status != MilestoneStatus.Submitted)
            return (false, new[] { "Chỉ có thể yêu cầu chỉnh sửa khi mốc thanh toán đã được nộp." });

        var hasPendingVerification = await _context.PaymentTransactions.AnyAsync(pt =>
            pt.MilestoneId == milestoneId && pt.Status == "PendingVerification");
        if (hasPendingVerification)
            return (false, new[] { "Cột mốc này đang có giao dịch chuyển khoản chờ đối soát. Vui lòng hoàn tất hoặc từ chối đối soát trước khi yêu cầu chỉnh sửa." });

        milestone.Status = MilestoneStatus.ChangesRequested;
        milestone.FeedbackNotes = feedback;
        milestone.UpdatedAt = DateTime.UtcNow;

        var notification = new Notification
        {
            UserId = milestone.Contract.FreelancerId,
            Title = "Yêu cầu chỉnh sửa mốc thanh toán",
            Message = $"Khách hàng yêu cầu chỉnh sửa cho mốc thanh toán '{milestone.Title}'.",
            Type = NotificationType.MilestoneUpdate,
            CreatedAt = DateTime.UtcNow
        };
        _context.Notifications.Add(notification);

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> AcceptMilestoneAsync(Guid milestoneId, string clientId)
    {
        var milestone = await _context.Milestones
            .Include(m => m.Contract)
            .ThenInclude(c => c.Project)
            .FirstOrDefaultAsync(m => m.Id == milestoneId && m.Contract.Project.ClientId == Guid.Parse(clientId));

        if (milestone == null) return (false, new[] { "Không tìm thấy mốc thanh toán hoặc bạn không có quyền." });
        if (milestone.Contract.Status != ContractStatus.Active)
            return (false, new[] { "Hợp đồng không ở trạng thái hoạt động." });

        if (milestone.Status != MilestoneStatus.Submitted)
            return (false, new[] { "Chỉ có thể chấp nhận khi mốc thanh toán đã được nộp." });

        milestone.Status = MilestoneStatus.Accepted;
        milestone.UpdatedAt = DateTime.UtcNow;

        var notification = new Notification
        {
            UserId = milestone.Contract.FreelancerId,
            Title = "Mốc thanh toán được chấp nhận",
            Message = $"Khách hàng đã chấp nhận mốc thanh toán '{milestone.Title}'.",
            Type = NotificationType.MilestoneUpdate,
            CreatedAt = DateTime.UtcNow
        };
        _context.Notifications.Add(notification);

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> CompleteContractAsync(Guid contractId, string clientId)
    {
        var contract = await _context.Contracts
            .Include(c => c.Project)
            .Include(c => c.Milestones)
            .FirstOrDefaultAsync(c => c.Id == contractId && c.Project.ClientId == Guid.Parse(clientId));

        if (contract == null) return (false, new[] { "Không tìm thấy hợp đồng." });

        if (contract.Status != ContractStatus.Active)
            return (false, new[] { "Hợp đồng không ở trạng thái hoạt động." });

        if (!contract.Milestones.Any())
        {
            return (false, new[] { "Hợp đồng phải có ít nhất một mốc thanh toán được nghiệm thu trước khi hoàn thành." });
        }

        if (contract.Milestones.Any(m => m.Status != MilestoneStatus.Accepted))
        {
            return (false, new[] { "Tất cả các mốc thanh toán phải được chấp nhận trước khi hoàn thành hợp đồng." });
        }

        if (contract.Milestones.Sum(m => m.Amount) != contract.AgreedBudget)
        {
            return (false, new[] { $"Tổng giá trị các mốc đã nghiệm thu ({contract.Milestones.Sum(m => m.Amount):N0} VND) chưa khớp với ngân sách hợp đồng ({contract.AgreedBudget:N0} VND)." });
        }

        contract.Status = ContractStatus.Completed;
        contract.UpdatedAt = DateTime.UtcNow;

        // Mark project as completed too
        contract.Project.Status = ProjectStatus.Completed;
        contract.Project.UpdatedAt = DateTime.UtcNow;

        var notification = new Notification
        {
            UserId = contract.FreelancerId,
            Title = "Hợp đồng hoàn thành",
            Message = $"Hợp đồng cho dự án '{contract.Project.Title}' đã được hoàn thành thành công.",
            Type = NotificationType.ContractUpdate,
            CreatedAt = DateTime.UtcNow
        };
        _context.Notifications.Add(notification);

        await _context.SaveChangesAsync();
        await RecalculateJobSuccessScoreAsync(contract.FreelancerId);
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> CancelContractAsync(Guid contractId, string reason, string userId)
    {
        var contract = await _context.Contracts
            .Include(c => c.Project)
            .FirstOrDefaultAsync(c => c.Id == contractId);

        if (contract == null) return (false, new[] { "Không tìm thấy hợp đồng." });

        var uId = Guid.Parse(userId);
        if (contract.Project.ClientId != uId && contract.FreelancerId != uId)
        {
            return (false, new[] { "Bạn không có quyền hủy hợp đồng này." });
        }

        if (contract.Status != ContractStatus.Active)
        {
            return (false, new[] { "Chỉ có thể hủy hợp đồng đang hoạt động." });
        }

        var hasPendingPayment = await _context.PaymentTransactions.AnyAsync(pt =>
            pt.ContractId == contractId && pt.Status == "PendingVerification");
        if (hasPendingPayment)
        {
            return (false, new[] { "Hợp đồng đang có giao dịch chuyển khoản chờ đối soát. Vui lòng xử lý giao dịch trước khi hủy hợp đồng." });
        }

        contract.Status = ContractStatus.Cancelled;
        contract.UpdatedAt = DateTime.UtcNow;

        if (contract.Project != null)
        {
            contract.Project.Status = ProjectStatus.Cancelled;
            contract.Project.UpdatedAt = DateTime.UtcNow;
        }

        var notificationRecipient = (contract.Project != null && contract.Project.ClientId == uId) ? contract.FreelancerId : (contract.Project?.ClientId ?? contract.FreelancerId);
        var projectTitle = contract.Project?.Title ?? "NASH";
        var notification = new Notification
        {
            UserId = notificationRecipient,
            Title = "Hợp đồng đã bị hủy",
            Message = $"Hợp đồng cho dự án '{projectTitle}' đã bị dừng. Lý do: {reason}",
            Type = NotificationType.ContractUpdate,
            CreatedAt = DateTime.UtcNow
        };
        _context.Notifications.Add(notification);

        await _context.SaveChangesAsync();
        await RecalculateJobSuccessScoreAsync(contract.FreelancerId);
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> SubmitReviewAsync(Guid contractId, ReviewDto request, string reviewerId)
    {
        if (request.Rating < 1 || request.Rating > 5)
            return (false, new[] { "Điểm đánh giá phải từ 1 đến 5 sao." });

        var contract = await _context.Contracts
            .Include(c => c.Project)
            .FirstOrDefaultAsync(c => c.Id == contractId);

        if (contract == null) return (false, new[] { "Không tìm thấy hợp đồng." });

        if (contract.Status != ContractStatus.Completed)
            return (false, new[] { "Chỉ có thể đánh giá khi hợp đồng đã hoàn thành." });

        var rId = Guid.Parse(reviewerId);
        bool isClient = contract.Project.ClientId == rId;
        bool isFreelancer = contract.FreelancerId == rId;

        if (!isClient && !isFreelancer)
            return (false, new[] { "Bạn không tham gia vào hợp đồng này." });

        var revieweeId = isClient ? contract.FreelancerId : contract.Project.ClientId;

        var existingReview = await _context.Reviews.AnyAsync(r => r.ContractId == contractId && r.ReviewerId == rId);
        if (existingReview)
            return (false, new[] { "Bạn đã đánh giá hợp đồng này rồi." });

        var review = new Review
        {
            ContractId = contractId,
            ReviewerId = rId,
            RevieweeId = revieweeId,
            Rating = request.Rating,
            Comment = request.Comment?.Trim() ?? string.Empty,
            CreatedAt = DateTime.UtcNow
        };

        _context.Reviews.Add(review);

        var notification = new Notification
        {
            UserId = revieweeId,
            Title = "Bạn có đánh giá mới",
            Message = $"Bạn vừa nhận được một đánh giá {request.Rating} sao cho hợp đồng.",
            Type = NotificationType.ReviewReceived,
            CreatedAt = DateTime.UtcNow
        };
        _context.Notifications.Add(notification);

        await _context.SaveChangesAsync();
        if (revieweeId == contract.FreelancerId)
        {
            await RecalculateJobSuccessScoreAsync(contract.FreelancerId);
        }
        return (true, Array.Empty<string>());
    }

    private async Task RecalculateJobSuccessScoreAsync(Guid freelancerId)
    {
        var profile = await _context.FreelancerProfiles.FirstOrDefaultAsync(fp => fp.UserId == freelancerId);
        if (profile == null) return;

        var finishedContracts = await _context.Contracts
            .AsNoTracking()
            .Where(c => c.FreelancerId == freelancerId &&
                        (c.Status == ContractStatus.Completed || c.Status == ContractStatus.Cancelled))
            .Select(c => c.Status)
            .ToListAsync();

        if (finishedContracts.Count == 0) return;

        var completedCount = finishedContracts.Count(s => s == ContractStatus.Completed);
        var completionRatio = (decimal)completedCount / finishedContracts.Count * 100m;

        var ratings = await _context.Reviews
            .AsNoTracking()
            .Where(r => r.RevieweeId == freelancerId)
            .Select(r => (decimal)r.Rating)
            .ToListAsync();

        if (ratings.Count > 0)
        {
            var ratingScore = ratings.Average() / 5m * 100m;
            profile.JobSuccessScore = Math.Clamp(Math.Round((completionRatio * 0.7m) + (ratingScore * 0.3m), 1), 0m, 100m);
        }
        else
        {
            profile.JobSuccessScore = Math.Clamp(Math.Round(completionRatio, 1), 0m, 100m);
        }

        await _context.SaveChangesAsync();
    }

    public async Task<List<NotificationDto>> GetUserNotificationsAsync(string userId)
    {
        return await _context.Notifications
            .Where(n => n.UserId == Guid.Parse(userId))
            .OrderByDescending(n => n.CreatedAt)
            .Select(n => new NotificationDto
            {
                Id = n.Id,
                Title = n.Title,
                Message = n.Message,
                Type = n.Type,
                IsRead = n.IsRead,
                CreatedAt = n.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<(bool Success, string[] Errors)> MarkNotificationAsReadAsync(Guid notificationId, string userId)
    {
        var notification = await _context.Notifications.FirstOrDefaultAsync(n => n.Id == notificationId && n.UserId == Guid.Parse(userId));
        if (notification == null) return (false, new[] { "Không tìm thấy thông báo." });

        notification.IsRead = true;
        await _context.SaveChangesAsync();

        return (true, Array.Empty<string>());
    }

    public async Task<List<ContractDto>> GetUserContractsAsync(string userId, string? role = null)
    {
        var userGuid = Guid.Parse(userId);
        var query = _context.Contracts
            .Include(c => c.Project)
                .ThenInclude(p => p.Client)
            .Include(c => c.Freelancer)
                .ThenInclude(u => u.FreelancerProfile)
            .Include(c => c.AcceptedDraft)
            .Include(c => c.Milestones)
            .Include(c => c.Reviews)
            .AsQueryable();

        if (string.Equals(role, "Freelancer", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(c => c.FreelancerId == userGuid);
        }
        else if (string.Equals(role, "Client", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(c => c.Project.ClientId == userGuid);
        }
        else
        {
            query = query.Where(c => c.FreelancerId == userGuid || c.Project.ClientId == userGuid);
        }

        var contracts = await query
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync();

        var milestoneIds = contracts.SelectMany(c => c.Milestones).Select(m => m.Id).ToList();
        var txByMilestone = await LoadLatestPaymentsByMilestoneAsync(milestoneIds);

        return contracts.Select(c => MapToContractDto(c, txByMilestone)).ToList();
    }

    public async Task<ContractDto?> GetContractByIdAsync(Guid contractId, string userId)
    {
        var userGuid = Guid.Parse(userId);
        var contract = await _context.Contracts
            .Include(c => c.Project)
                .ThenInclude(p => p.Client)
            .Include(c => c.Freelancer)
                .ThenInclude(u => u.FreelancerProfile)
            .Include(c => c.AcceptedDraft)
            .Include(c => c.Milestones)
            .Include(c => c.Reviews)
            .FirstOrDefaultAsync(c => c.Id == contractId && (c.FreelancerId == userGuid || c.Project.ClientId == userGuid));

        if (contract == null) return null;

        var milestoneIds = contract.Milestones.Select(m => m.Id).ToList();
        var txByMilestone = await LoadLatestPaymentsByMilestoneAsync(milestoneIds);

        return MapToContractDto(contract, txByMilestone);
    }

    public async Task<List<MilestoneDto>> GetContractMilestonesAsync(Guid contractId, string userId)
    {
        var userGuid = Guid.Parse(userId);
        var contract = await _context.Contracts
            .Include(c => c.Milestones)
            .Include(c => c.Project)
            .FirstOrDefaultAsync(c => c.Id == contractId && (c.FreelancerId == userGuid || c.Project.ClientId == userGuid));

        if (contract == null) return new List<MilestoneDto>();

        var milestoneIds = contract.Milestones.Select(m => m.Id).ToList();
        var txByMilestone = await LoadLatestPaymentsByMilestoneAsync(milestoneIds);

        return contract.Milestones
            .OrderBy(m => m.DueDate)
            .Select(m =>
            {
                txByMilestone.TryGetValue(m.Id, out var latestTx);
                return new MilestoneDto
                {
                    Id = m.Id,
                    ContractId = m.ContractId,
                    Title = m.Title,
                    Description = m.Description,
                    Amount = m.Amount,
                    DueDate = m.DueDate,
                    Status = m.Status,
                    SubmissionNotes = m.SubmissionNotes,
                    FeedbackNotes = m.FeedbackNotes,
                    LatestPaymentStatus = latestTx.Status,
                    LatestPaymentTransactionCode = latestTx.Code,
                    CreatedAt = m.CreatedAt,
                    UpdatedAt = m.UpdatedAt
                };
            })
            .ToList();
    }

    private async Task<Dictionary<Guid, (string? Status, string? Code)>> LoadLatestPaymentsByMilestoneAsync(List<Guid> milestoneIds)
    {
        if (milestoneIds.Count == 0)
            return new Dictionary<Guid, (string? Status, string? Code)>();

        var txs = await _context.PaymentTransactions
            .AsNoTracking()
            .Where(pt => milestoneIds.Contains(pt.MilestoneId))
            .OrderByDescending(pt => pt.CreatedAt)
            .Select(pt => new { pt.MilestoneId, pt.Status, pt.TransactionCode })
            .ToListAsync();

        var result = new Dictionary<Guid, (string? Status, string? Code)>();
        foreach (var tx in txs)
        {
            if (!result.ContainsKey(tx.MilestoneId))
            {
                result[tx.MilestoneId] = (tx.Status, tx.TransactionCode);
            }
        }
        return result;
    }

    public async Task<PagedItems<AdminContractSummaryDto>> GetAdminContractsAsync(string? status = null, string? search = null, int page = 1, int pageSize = 100)
    {
        var effectivePage = Math.Max(1, page);
        var effectivePageSize = Math.Clamp(pageSize, 1, 100);

        var query = _context.Contracts
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(status) && status != "All" &&
            Enum.TryParse<ContractStatus>(status, ignoreCase: true, out var statusEnum))
        {
            query = query.Where(c => c.Status == statusEnum);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var pattern = $"%{search.Trim()}%";
            query = query.Where(c =>
                (c.Project != null && EF.Functions.ILike(c.Project.Title, pattern)) ||
                (c.Project != null && c.Project.Client != null && EF.Functions.ILike(c.Project.Client.Email, pattern)) ||
                (c.Freelancer != null && EF.Functions.ILike(c.Freelancer.Email, pattern)));
        }

        var totalCount = await query.CountAsync();

        var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((effectivePage - 1) * effectivePageSize)
            .Take(effectivePageSize)
            .Select(c => new AdminContractSummaryDto
            {
                Id = c.Id,
                ProjectTitle = c.Project != null ? c.Project.Title : "N/A",
                ClientEmail = c.Project != null && c.Project.Client != null ? c.Project.Client.Email : "N/A",
                FreelancerEmail = c.Freelancer != null ? c.Freelancer.Email : "N/A",
                TotalAmount = c.AgreedBudget,
                Status = c.Status.ToString(),
                StartDate = c.StartDate,
                EndDate = c.EndDate,
                CreatedAt = c.CreatedAt
            })
            .ToListAsync();

        return new PagedItems<AdminContractSummaryDto>(items, totalCount, effectivePage, effectivePageSize);
    }

    private static ContractDto MapToContractDto(Contract c, Dictionary<Guid, (string? Status, string? Code)> txByMilestone)
    {
        var profile = c.Freelancer?.FreelancerProfile;
        var hasBank = profile != null &&
                      !string.IsNullOrWhiteSpace(profile.BankBin) &&
                      !string.IsNullOrWhiteSpace(profile.BankAccountNumber);

        return new ContractDto
        {
            Id = c.Id,
            ProjectId = c.ProjectId,
            ProjectTitle = c.Project?.Title ?? string.Empty,
            ProjectDescription = c.Project?.Description ?? string.Empty,
            ClientId = c.Project?.ClientId ?? Guid.Empty,
            ClientName = c.Project?.Client != null ? $"{c.Project.Client.LastName} {c.Project.Client.FirstName}".Trim() : string.Empty,
            FreelancerId = c.FreelancerId,
            FreelancerName = c.Freelancer != null ? $"{c.Freelancer.LastName} {c.Freelancer.FirstName}".Trim() : string.Empty,
            FreelancerHasBankAccount = hasBank,
            AgreedBudget = c.AgreedBudget,
            StartDate = c.StartDate,
            EndDate = c.EndDate,
            Status = c.Status,
            ContractContentHtml = c.AcceptedDraft?.ContractContentHtml ?? string.Empty,
            CreatedAt = c.CreatedAt,
            Milestones = c.Milestones
                .OrderBy(m => m.DueDate)
                .Select(m =>
                {
                    txByMilestone.TryGetValue(m.Id, out var latestTx);
                    return new MilestoneDto
                    {
                        Id = m.Id,
                        ContractId = m.ContractId,
                        Title = m.Title,
                        Description = m.Description,
                        Amount = m.Amount,
                        DueDate = m.DueDate,
                        Status = m.Status,
                        SubmissionNotes = m.SubmissionNotes,
                        FeedbackNotes = m.FeedbackNotes,
                        LatestPaymentStatus = latestTx.Status,
                        LatestPaymentTransactionCode = latestTx.Code,
                        CreatedAt = m.CreatedAt,
                        UpdatedAt = m.UpdatedAt
                    };
                }).ToList(),
            Reviews = c.Reviews
                .Select(r => new ReviewItemDto
                {
                    Id = r.Id,
                    ReviewerId = r.ReviewerId,
                    RevieweeId = r.RevieweeId,
                    Rating = r.Rating,
                    Comment = r.Comment,
                    CreatedAt = r.CreatedAt
                }).ToList()
        };
    }
}
