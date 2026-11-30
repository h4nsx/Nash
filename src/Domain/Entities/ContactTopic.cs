namespace Domain.Entities;

public class ContactTopic
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    /// <summary>
    /// Comma-separated default CC emails auto-notified or pre-filled when replying
    /// </summary>
    public string DefaultCcEmails { get; set; } = string.Empty;

    public int SortOrder { get; set; } = 0;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<ContactInquiry> Inquiries { get; set; } = new List<ContactInquiry>();
}

