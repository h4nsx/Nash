namespace Domain.Entities;

public class ContactInquiry
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public Guid? TopicId { get; set; }
    public string TopicName { get; set; } = string.Empty;

    public string SenderName { get; set; } = string.Empty;
    public string SenderEmail { get; set; } = string.Empty;
    public string Subject { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;

    /// <summary>
    /// New | InProgress | Replied | Closed
    /// </summary>
    public string Status { get; set; } = "New";

    public string AdminNotes { get; set; } = string.Empty;
    public string CcEmailsUsed { get; set; } = string.Empty;
    public string LastReplyHtml { get; set; } = string.Empty;
    public DateTime? RepliedAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public ContactTopic? Topic { get; set; }
}

