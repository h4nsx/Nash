namespace Application.Common.Interfaces;

public interface ICrmService
{
    // Public Contact Submission
    Task<List<ContactTopicDto>> GetActiveTopicsAsync();
    Task<(bool Success, Guid InquiryId, string[] Errors)> SubmitContactAsync(SubmitContactRequest request);

    // Admin Inquiry Management
    Task<List<ContactInquiryDto>> GetInquiriesAsync(string? status = null, string? search = null);
    Task<(bool Success, string[] Errors)> UpdateInquiryAsync(Guid id, UpdateInquiryRequest request);
    Task<(bool Success, string[] Errors)> DeleteInquiryAsync(Guid id);
    Task<(bool Success, string[] Errors)> ReplyToInquiryAsync(Guid id, ReplyInquiryRequest request);

    // Contact Topics CRUD
    Task<List<ContactTopicDto>> GetAllTopicsAsync();
    Task<(bool Success, Guid Id, string[] Errors)> CreateTopicAsync(UpsertContactTopicRequest request);
    Task<(bool Success, string[] Errors)> UpdateTopicAsync(Guid id, UpsertContactTopicRequest request);
    Task<(bool Success, string[] Errors)> DeleteTopicAsync(Guid id);

    // CC Email Directory CRUD
    Task<List<CcEmailContactDto>> GetCcEmailsAsync();
    Task<(bool Success, Guid Id, string[] Errors)> CreateCcEmailAsync(UpsertCcEmailRequest request);
    Task<(bool Success, string[] Errors)> UpdateCcEmailAsync(Guid id, UpsertCcEmailRequest request);
    Task<(bool Success, string[] Errors)> DeleteCcEmailAsync(Guid id);

    // Email Templates CRUD
    Task<List<EmailTemplateDto>> GetEmailTemplatesAsync();
    Task<(bool Success, string[] Errors)> UpdateEmailTemplateAsync(Guid id, UpdateEmailTemplateRequest request);
}

public class ContactTopicDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string DefaultCcEmails { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsActive { get; set; }
}

public class UpsertContactTopicRequest
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string DefaultCcEmails { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsActive { get; set; } = true;
}

public class CcEmailContactDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}

public class UpsertCcEmailRequest
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}

public class SubmitContactRequest
{
    public Guid? TopicId { get; set; }
    public string SenderName { get; set; } = string.Empty;
    public string SenderEmail { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
}

public class ContactInquiryDto
{
    public Guid Id { get; set; }
    public Guid? TopicId { get; set; }
    public string TopicName { get; set; } = string.Empty;
    public string DefaultCcEmails { get; set; } = string.Empty;
    public string SenderName { get; set; } = string.Empty;
    public string SenderEmail { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public string AdminNotes { get; set; } = string.Empty;
    public string CcEmailsUsed { get; set; } = string.Empty;
    public string LastReplyHtml { get; set; } = string.Empty;
    public DateTime? RepliedAt { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class UpdateInquiryRequest
{
    public string Status { get; set; } = "New";
    public string AdminNotes { get; set; } = string.Empty;
}

public class ReplyInquiryRequest
{
    public string Subject { get; set; } = string.Empty;
    public string BodyHtml { get; set; } = string.Empty;
    public List<string> CcEmails { get; set; } = new();
    public string? AdminNotes { get; set; }
}

public class EmailTemplateDto
{
    public Guid Id { get; set; }
    public string Key { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string BodyHtml { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class UpdateEmailTemplateRequest
{
    public string Name { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string BodyHtml { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}

