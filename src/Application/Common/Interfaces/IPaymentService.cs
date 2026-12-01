using Application.Common.Models;

namespace Application.Common.Interfaces;

public interface IPaymentService
{
    Task<(bool Success, PaymentQrDto? QrData, string[] Errors)> GenerateMilestonePaymentQrAsync(Guid milestoneId, string clientId);
    Task<(bool Success, string[] Errors)> ProcessPayOsWebhookAsync(PayOsWebhookPayload payload);
    Task<(bool Success, string[] Errors)> ConfirmPaymentManuallyAsync(Guid milestoneId, string clientId);
    Task<(bool Success, string[] Errors)> ConfirmReceiptAsync(Guid milestoneId, string actorUserId, bool isAdmin);
    Task<(bool Success, string[] Errors)> RejectReceiptAsync(Guid milestoneId, string actorUserId, string? reason, bool isAdmin);
    Task<PagedItems<PaymentTransactionDto>> GetUserTransactionsAsync(string userId, string? role = null, int page = 1, int pageSize = 100);
    Task<PagedItems<AdminPaymentTransactionDto>> GetAllTransactionsForAdminAsync(int page = 1, int pageSize = 100);
}

public class AdminPaymentTransactionDto
{
    public Guid Id { get; set; }
    public Guid ContractId { get; set; }
    public Guid MilestoneId { get; set; }
    public string ProjectTitle { get; set; } = string.Empty;
    public string MilestoneTitle { get; set; } = string.Empty;
    public string PayerName { get; set; } = string.Empty;
    public string PayeeName { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "VND";
    public string PaymentMethod { get; set; } = "VietQR";
    public string Status { get; set; } = "Pending";
    public string TransactionCode { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}

public class PaymentTransactionDto
{
    public Guid Id { get; set; }
    public Guid ContractId { get; set; }
    public Guid MilestoneId { get; set; }
    public string ProjectTitle { get; set; } = string.Empty;
    public string MilestoneTitle { get; set; } = string.Empty;
    public string CounterpartyName { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "VND";
    public string PaymentMethod { get; set; } = "VietQR";
    public string Status { get; set; } = "Pending";
    public string TransactionCode { get; set; } = string.Empty;
    public string QrUrl { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}

public class PaymentQrDto
{
    public Guid MilestoneId { get; set; }
    public Guid ContractId { get; set; }
    public string ProjectTitle { get; set; } = string.Empty;
    public string MilestoneTitle { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "VND";
    
    // Freelancer Banking details
    public string BankBin { get; set; } = string.Empty;
    public string BankName { get; set; } = string.Empty;
    public string BankAccountNumber { get; set; } = string.Empty;
    public string BankAccountName { get; set; } = string.Empty;
    
    // Deterministic Payment details
    public string Memo { get; set; } = string.Empty;
    public string VietQrUrl { get; set; } = string.Empty;
    public string TransactionCode { get; set; } = string.Empty;
}

public class PayOsWebhookPayload
{
    public string Code { get; set; } = string.Empty;
    public string Desc { get; set; } = string.Empty;
    public bool Success { get; set; }
    public string? Signature { get; set; }
    public PayOsWebhookData? Data { get; set; }
}

public class PayOsWebhookData
{
    public long OrderCode { get; set; }
    public long Amount { get; set; }
    public string Description { get; set; } = string.Empty;
    public string AccountNumber { get; set; } = string.Empty;
    public string Reference { get; set; } = string.Empty;
    public string TransactionDateTime { get; set; } = string.Empty;
    public string Currency { get; set; } = "VND";
    public string PaymentLinkId { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public string Desc { get; set; } = string.Empty;
    public string? CounterAccountBankId { get; set; }
    public string? CounterAccountBankName { get; set; }
    public string? CounterAccountName { get; set; }
    public string? CounterAccountNumber { get; set; }
    public string? VirtualAccountName { get; set; }
    public string? VirtualAccountNumber { get; set; }
}

