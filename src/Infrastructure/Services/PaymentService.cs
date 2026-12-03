using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using Application.Common.Interfaces;
using Application.Common.Models;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Infrastructure.Services;

public class PaymentService : IPaymentService
{
    private readonly AppDbContext _context;
    private readonly IWorkService _workService;
    private readonly IConfiguration? _configuration;

    private static readonly Regex BankBinRegex = new(@"^\d{6}$", RegexOptions.Compiled);
    private static readonly Regex BankAccountRegex = new(@"^[A-Za-z0-9]{6,25}$", RegexOptions.Compiled);

    public PaymentService(AppDbContext context, IWorkService workService, IConfiguration? configuration = null)
    {
        _context = context;
        _workService = workService;
        _configuration = configuration;
    }

    public async Task<(bool Success, PaymentQrDto? QrData, string[] Errors)> GenerateMilestonePaymentQrAsync(Guid milestoneId, string clientId)
    {
        var clientGuid = Guid.Parse(clientId);
        var milestone = await _context.Milestones
            .Include(m => m.Contract)
                .ThenInclude(c => c.Project)
            .Include(m => m.Contract)
                .ThenInclude(c => c.Freelancer)
                    .ThenInclude(f => f.FreelancerProfile)
            .FirstOrDefaultAsync(m => m.Id == milestoneId && m.Contract.Project.ClientId == clientGuid);

        if (milestone == null)
        {
            return (false, null, new[] { "Không tìm thấy mốc thanh toán hoặc bạn không có quyền truy cập." });
        }

        if (milestone.Contract.Status != ContractStatus.Active)
        {
            return (false, null, new[] { "Chỉ có thể thanh toán cho hợp đồng đang hoạt động." });
        }

        if (milestone.Status != MilestoneStatus.Submitted)
        {
            return (false, null, new[] { "Chỉ có thể tạo mã thanh toán sau khi Freelancer đã nộp bài (Submitted)." });
        }

        var profile = milestone.Contract.Freelancer.FreelancerProfile;
        if (profile == null ||
            string.IsNullOrWhiteSpace(profile.BankBin) ||
            string.IsNullOrWhiteSpace(profile.BankAccountNumber))
        {
            var cutoff = DateTime.UtcNow.AddHours(-12);
            var alreadyReminded = await _context.Notifications.AnyAsync(n =>
                n.UserId == milestone.Contract.FreelancerId &&
                n.CreatedAt >= cutoff &&
                n.Title.Contains("ngân hàng"));

            if (!alreadyReminded)
            {
                _context.Notifications.Add(new Notification
                {
                    UserId = milestone.Contract.FreelancerId,
                    Title = "Cần cập nhật tài khoản ngân hàng nhận tiền",
                    Message = $"Khách hàng đang chuẩn bị thanh toán cột mốc '{milestone.Title}' nhưng bạn chưa cấu hình tài khoản ngân hàng VietQR tại mục Cài đặt.",
                    Type = NotificationType.MilestoneUpdate,
                    CreatedAt = DateTime.UtcNow
                });
                await _context.SaveChangesAsync();
            }

            return (false, null, new[] { "Chuyên gia (Freelancer) chưa cấu hình tài khoản ngân hàng nhận thanh toán. Hệ thống đã gửi thông báo nhắc chuyên gia cập nhật." });
        }

        var bankBin = profile.BankBin.Trim();
        var accountNumber = profile.BankAccountNumber.Trim();
        if (!BankBinRegex.IsMatch(bankBin) || !BankAccountRegex.IsMatch(accountNumber))
        {
            return (false, null, new[] { "Thông tin tài khoản ngân hàng của chuyên gia không hợp lệ." });
        }

        var bankName = !string.IsNullOrWhiteSpace(profile.BankName) ? profile.BankName.Trim() : bankBin;
        var accountName = !string.IsNullOrWhiteSpace(profile.BankAccountName)
            ? profile.BankAccountName.Trim().ToUpperInvariant()
            : $"{milestone.Contract.Freelancer.LastName} {milestone.Contract.Freelancer.FirstName}".Trim().ToUpperInvariant();

        var amountVnd = (long)Math.Round(milestone.Amount);
        if (amountVnd <= 0)
        {
            return (false, null, new[] { "Số tiền cột mốc phải lớn hơn 0 VND." });
        }

        var existingTx = await _context.PaymentTransactions
            .FirstOrDefaultAsync(pt => pt.MilestoneId == milestoneId &&
                                       (pt.Status == "Pending" || pt.Status == "PendingVerification"));

        var transactionCode = existingTx != null
            ? existingTx.TransactionCode
            : $"NASH-{RandomNumberGenerator.GetHexString(10)}";
        var memo = transactionCode;

        var encodedAccountName = Uri.EscapeDataString(accountName);
        var encodedMemo = Uri.EscapeDataString(memo);
        var qrUrl = $"https://img.vietqr.io/image/{Uri.EscapeDataString(bankBin)}-{Uri.EscapeDataString(accountNumber)}-compact2.png?amount={amountVnd}&addInfo={encodedMemo}&accountName={encodedAccountName}";

        if (existingTx == null)
        {
            var tx = new PaymentTransaction
            {
                ContractId = milestone.ContractId,
                MilestoneId = milestone.Id,
                PayerId = clientGuid,
                PayeeId = milestone.Contract.FreelancerId,
                Amount = amountVnd,
                Currency = "VND",
                PaymentMethod = "VietQR",
                Status = "Pending",
                TransactionCode = transactionCode,
                QrUrl = qrUrl,
                CreatedAt = DateTime.UtcNow
            };
            _context.PaymentTransactions.Add(tx);
            await _context.SaveChangesAsync();
        }
        else if (existingTx.Status == "Pending" && (existingTx.Amount != amountVnd || existingTx.QrUrl != qrUrl))
        {
            existingTx.Amount = amountVnd;
            existingTx.QrUrl = qrUrl;
            await _context.SaveChangesAsync();
        }

        var dto = new PaymentQrDto
        {
            MilestoneId = milestone.Id,
            ContractId = milestone.ContractId,
            ProjectTitle = milestone.Contract.Project.Title,
            MilestoneTitle = milestone.Title,
            Amount = amountVnd,
            Currency = "VND",
            BankBin = bankBin,
            BankName = bankName,
            BankAccountNumber = accountNumber,
            BankAccountName = accountName,
            Memo = memo,
            VietQrUrl = qrUrl,
            TransactionCode = transactionCode
        };

        return (true, dto, Array.Empty<string>());
    }

    private static bool VerifyPayOsSignature(PayOsWebhookPayload payload, string checksumKey)
    {
        if (payload.Data == null || string.IsNullOrWhiteSpace(payload.Signature) || string.IsNullOrWhiteSpace(checksumKey))
            return false;

        var d = payload.Data;
        var fields = new SortedDictionary<string, string>(StringComparer.Ordinal)
        {
            ["accountNumber"] = d.AccountNumber ?? string.Empty,
            ["amount"] = d.Amount.ToString(),
            ["code"] = d.Code ?? string.Empty,
            ["counterAccountBankId"] = d.CounterAccountBankId ?? string.Empty,
            ["counterAccountBankName"] = d.CounterAccountBankName ?? string.Empty,
            ["counterAccountName"] = d.CounterAccountName ?? string.Empty,
            ["counterAccountNumber"] = d.CounterAccountNumber ?? string.Empty,
            ["currency"] = d.Currency ?? "VND",
            ["desc"] = d.Desc ?? string.Empty,
            ["description"] = d.Description ?? string.Empty,
            ["orderCode"] = d.OrderCode.ToString(),
            ["paymentLinkId"] = d.PaymentLinkId ?? string.Empty,
            ["reference"] = d.Reference ?? string.Empty,
            ["transactionDateTime"] = d.TransactionDateTime ?? string.Empty,
            ["virtualAccountName"] = d.VirtualAccountName ?? string.Empty,
            ["virtualAccountNumber"] = d.VirtualAccountNumber ?? string.Empty
        };

        var canonical = string.Join("&", fields.Select(kv => $"{kv.Key}={kv.Value}"));
        var keyBytes = Encoding.UTF8.GetBytes(checksumKey);
        var dataBytes = Encoding.UTF8.GetBytes(canonical);
        var hash = HMACSHA256.HashData(keyBytes, dataBytes);
        var computedHex = Convert.ToHexString(hash).ToLowerInvariant();
        var providedHex = payload.Signature.Trim().ToLowerInvariant();

        return computedHex.Length == providedHex.Length &&
               CryptographicOperations.FixedTimeEquals(
                   Encoding.ASCII.GetBytes(computedHex),
                   Encoding.ASCII.GetBytes(providedHex));
    }

    public async Task<(bool Success, string[] Errors)> ProcessPayOsWebhookAsync(PayOsWebhookPayload payload)
    {
        var checksumKey = _configuration?["PayOs:ChecksumKey"];
        if (string.IsNullOrWhiteSpace(checksumKey))
        {
            return (false, new[] { "Chưa cấu hình PayOs:ChecksumKey để xác thực chữ ký webhook." });
        }

        if (!VerifyPayOsSignature(payload, checksumKey))
        {
            return (false, new[] { "Chữ ký webhook PayOS không hợp lệ." });
        }

        if (payload?.Data == null ||
            !string.Equals(payload.Code, "00", StringComparison.Ordinal) ||
            string.IsNullOrWhiteSpace(payload.Data.Description))
        {
            return (false, new[] { "Dữ liệu webhook không hợp lệ hoặc giao dịch chưa thành công." });
        }

        var match = Regex.Match(payload.Data.Description, @"NASH-(?:[A-F0-9]{10}|[A-Z0-9]{6}-[A-Z0-9]{4})", RegexOptions.IgnoreCase);
        if (!match.Success)
        {
            return (false, new[] { "Không tìm thấy mã giao dịch NASH trong nội dung chuyển khoản." });
        }

        var code = match.Value.ToUpperInvariant();
        var strategy = _context.Database.CreateExecutionStrategy();
        return await strategy.ExecuteAsync<(bool Success, string[] Errors)>(async () =>
        {
            await using var transaction = await _context.Database.BeginTransactionAsync();
            var tx = await _context.PaymentTransactions
                .Include(t => t.Milestone)
                .Include(t => t.Contract)
                .FirstOrDefaultAsync(t => t.TransactionCode == code &&
                                          (t.Status == "Pending" || t.Status == "PendingVerification"));

            if (tx == null)
            {
                return (false, new[] { "Không tìm thấy giao dịch chờ tương ứng." });
            }

            if (payload.Data.Amount < (long)tx.Amount)
            {
                return (false, new[] { "Số tiền thanh toán từ webhook nhỏ hơn số tiền yêu cầu." });
            }

            var acceptResult = await _workService.AcceptMilestoneAsync(tx.MilestoneId, tx.PayerId.ToString());
            if (!acceptResult.Success)
            {
                await transaction.RollbackAsync();
                return acceptResult;
            }

            tx.Status = "Completed";
            tx.CompletedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return (true, Array.Empty<string>());
        });
    }

    public async Task<(bool Success, string[] Errors)> ConfirmPaymentManuallyAsync(Guid milestoneId, string clientId)
    {
        var clientGuid = Guid.Parse(clientId);
        var tx = await _context.PaymentTransactions
            .Include(t => t.Milestone)
                .ThenInclude(m => m.Contract)
                    .ThenInclude(c => c.Project)
            .FirstOrDefaultAsync(t => t.MilestoneId == milestoneId &&
                                      t.PayerId == clientGuid &&
                                      (t.Status == "Pending" || t.Status == "PendingVerification"));

        if (tx == null)
        {
            return (false, new[] { "Vui lòng mở mã VietQR thanh toán trước khi xác nhận đã chuyển khoản." });
        }

        if (tx.Milestone.Contract.Status != ContractStatus.Active || tx.Milestone.Status != MilestoneStatus.Submitted)
        {
            return (false, new[] { "Cột mốc không ở trạng thái Chờ duyệt hoặc hợp đồng không hoạt động." });
        }

        if (tx.Status == "PendingVerification")
        {
            return (true, Array.Empty<string>());
        }

        tx.Status = "PendingVerification";
        _context.Notifications.Add(new Notification
        {
            UserId = tx.PayeeId,
            Title = "Khách hàng đã báo chuyển khoản VietQR",
            Message = $"Khách hàng đã xác nhận chuyển khoản {tx.Amount:N0} VND (mã {tx.TransactionCode}) cho '{tx.Milestone.Title}'. Vui lòng kiểm tra tài khoản và bấm Xác nhận đã nhận tiền.",
            Type = NotificationType.MilestoneUpdate,
            CreatedAt = DateTime.UtcNow
        });

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> ConfirmReceiptAsync(Guid milestoneId, string actorUserId, bool isAdmin)
    {
        if (!Guid.TryParse(actorUserId, out var actorGuid))
            return (false, new[] { "Người dùng không hợp lệ." });

        var strategy = _context.Database.CreateExecutionStrategy();
        return await strategy.ExecuteAsync<(bool Success, string[] Errors)>(async () =>
        {
            await using var transaction = await _context.Database.BeginTransactionAsync();
            var tx = await _context.PaymentTransactions
                .Include(t => t.Milestone)
                .Include(t => t.Contract)
                .FirstOrDefaultAsync(t => t.MilestoneId == milestoneId &&
                                          (t.Status == "PendingVerification" || t.Status == "Pending"));

            if (tx == null)
            {
                return (false, new[] { "Không tìm thấy giao dịch đang chờ xác nhận nhận tiền." });
            }

            if (!isAdmin && tx.PayeeId != actorGuid)
            {
                return (false, new[] { "Chỉ chuyên gia nhận tiền hoặc Quản trị viên mới có quyền xác nhận." });
            }

            if (tx.Status != "PendingVerification")
            {
                return (false, new[] { "Khách hàng chưa báo đã chuyển khoản cho cột mốc này (trạng thái chưa sang chờ đối soát)." });
            }

            var acceptResult = await _workService.AcceptMilestoneAsync(tx.MilestoneId, tx.PayerId.ToString());
            if (!acceptResult.Success)
            {
                await transaction.RollbackAsync();
                return acceptResult;
            }

            tx.Status = "Completed";
            tx.CompletedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            await transaction.CommitAsync();

            return (true, Array.Empty<string>());
        });
    }

    public async Task<(bool Success, string[] Errors)> RejectReceiptAsync(Guid milestoneId, string actorUserId, string? reason, bool isAdmin)
    {
        if (!Guid.TryParse(actorUserId, out var actorGuid))
            return (false, new[] { "Người dùng không hợp lệ." });

        var tx = await _context.PaymentTransactions
            .Include(t => t.Milestone)
            .FirstOrDefaultAsync(t => t.MilestoneId == milestoneId && t.Status == "PendingVerification");

        if (tx == null)
        {
            return (false, new[] { "Không tìm thấy giao dịch đang chờ đối soát để từ chối." });
        }

        if (!isAdmin && tx.PayeeId != actorGuid)
        {
            return (false, new[] { "Chỉ chuyên gia nhận tiền hoặc Quản trị viên mới có quyền từ chối đối soát." });
        }

        tx.Status = "Pending";
        _context.Notifications.Add(new Notification
        {
            UserId = tx.PayerId,
            Title = "Chưa xác nhận được giao dịch chuyển khoản",
            Message = string.IsNullOrWhiteSpace(reason)
                ? $"Giao dịch {tx.TransactionCode} cho '{tx.Milestone.Title}' chưa được ghi có. Vui lòng kiểm tra lại và chuyển khoản đúng nội dung."
                : $"Giao dịch {tx.TransactionCode} cho '{tx.Milestone.Title}' bị từ chối đối soát: {reason.Trim()}",
            Type = NotificationType.MilestoneUpdate,
            CreatedAt = DateTime.UtcNow
        });

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<PagedItems<PaymentTransactionDto>> GetUserTransactionsAsync(string userId, string? role = null, int page = 1, int pageSize = 100)
    {
        var effectivePage = Math.Max(1, page);
        var effectivePageSize = Math.Clamp(pageSize, 1, 100);
        if (!Guid.TryParse(userId, out var userGuid))
            return new PagedItems<PaymentTransactionDto>(new List<PaymentTransactionDto>(), 0, effectivePage, effectivePageSize);

        var query = _context.PaymentTransactions
            .AsNoTracking()
            .AsQueryable();

        if (string.Equals(role, "Client", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(t => t.PayerId == userGuid);
        }
        else if (string.Equals(role, "Freelancer", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(t => t.PayeeId == userGuid);
        }
        else
        {
            query = query.Where(t => t.PayerId == userGuid || t.PayeeId == userGuid);
        }

        var totalCount = await query.CountAsync();

        var transactions = await query
            .Include(t => t.Contract)
                .ThenInclude(c => c.Project)
            .Include(t => t.Milestone)
            .Include(t => t.Payer)
            .Include(t => t.Payee)
            .OrderByDescending(t => t.CreatedAt)
            .Skip((effectivePage - 1) * effectivePageSize)
            .Take(effectivePageSize)
            .ToListAsync();

        var items = transactions.Select(t =>
        {
            var isPayer = t.PayerId == userGuid;
            var counterparty = isPayer ? t.Payee : t.Payer;
            return new PaymentTransactionDto
            {
                Id = t.Id,
                ContractId = t.ContractId,
                MilestoneId = t.MilestoneId,
                ProjectTitle = t.Contract?.Project?.Title ?? string.Empty,
                MilestoneTitle = t.Milestone?.Title ?? string.Empty,
                CounterpartyName = counterparty != null ? $"{counterparty.LastName} {counterparty.FirstName}".Trim() : string.Empty,
                Amount = t.Amount,
                Currency = t.Currency,
                PaymentMethod = t.PaymentMethod,
                Status = t.Status,
                TransactionCode = t.TransactionCode,
                QrUrl = t.QrUrl,
                CreatedAt = t.CreatedAt,
                CompletedAt = t.CompletedAt
            };
        }).ToList();

        return new PagedItems<PaymentTransactionDto>(items, totalCount, effectivePage, effectivePageSize);
    }

    public async Task<PagedItems<AdminPaymentTransactionDto>> GetAllTransactionsForAdminAsync(int page = 1, int pageSize = 100)
    {
        var effectivePage = Math.Max(1, page);
        var effectivePageSize = Math.Clamp(pageSize, 1, 100);

        var query = _context.PaymentTransactions.AsNoTracking();
        var totalCount = await query.CountAsync();

        var transactions = await query
            .Include(t => t.Contract)
                .ThenInclude(c => c.Project)
            .Include(t => t.Milestone)
            .Include(t => t.Payer)
            .Include(t => t.Payee)
            .OrderByDescending(t => t.CreatedAt)
            .Skip((effectivePage - 1) * effectivePageSize)
            .Take(effectivePageSize)
            .ToListAsync();

        var items = transactions.Select(t => new AdminPaymentTransactionDto
        {
            Id = t.Id,
            ContractId = t.ContractId,
            MilestoneId = t.MilestoneId,
            ProjectTitle = t.Contract?.Project?.Title ?? string.Empty,
            MilestoneTitle = t.Milestone?.Title ?? string.Empty,
            PayerName = t.Payer != null ? $"{t.Payer.LastName} {t.Payer.FirstName}".Trim() : string.Empty,
            PayeeName = t.Payee != null ? $"{t.Payee.LastName} {t.Payee.FirstName}".Trim() : string.Empty,
            Amount = t.Amount,
            Currency = t.Currency,
            PaymentMethod = t.PaymentMethod,
            Status = t.Status,
            TransactionCode = t.TransactionCode,
            CreatedAt = t.CreatedAt,
            CompletedAt = t.CompletedAt
        }).ToList();

        return new PagedItems<AdminPaymentTransactionDto>(items, totalCount, effectivePage, effectivePageSize);
    }
}

