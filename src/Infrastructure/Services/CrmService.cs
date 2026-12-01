using Application.Common.Interfaces;
using Domain.Entities;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class CrmService : ICrmService
{
    private readonly AppDbContext _context;
    private readonly IEmailService _emailService;

    public CrmService(AppDbContext context, IEmailService emailService)
    {
        _context = context;
        _emailService = emailService;
    }

    public async Task<List<ContactTopicDto>> GetActiveTopicsAsync()
    {
        return await _context.ContactTopics
            .Where(t => t.IsActive)
            .OrderBy(t => t.SortOrder)
            .ThenBy(t => t.Name)
            .Select(t => MapTopic(t))
            .ToListAsync();
    }

    public async Task<List<ContactTopicDto>> GetAllTopicsAsync()
    {
        return await _context.ContactTopics
            .OrderBy(t => t.SortOrder)
            .ThenBy(t => t.Name)
            .Select(t => MapTopic(t))
            .ToListAsync();
    }

    private static ContactTopicDto MapTopic(ContactTopic t) => new()
    {
        Id = t.Id,
        Name = t.Name,
        Description = t.Description,
        DefaultCcEmails = t.DefaultCcEmails,
        SortOrder = t.SortOrder,
        IsActive = t.IsActive
    };

    public async Task<(bool Success, Guid InquiryId, string[] Errors)> SubmitContactAsync(SubmitContactRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.SenderEmail) || string.IsNullOrWhiteSpace(request.Message))
            return (false, Guid.Empty, new[] { "Email và nội dung liên hệ là bắt buộc." });

        ContactTopic? topic = null;
        if (request.TopicId.HasValue)
        {
            topic = await _context.ContactTopics.FindAsync(request.TopicId.Value);
        }

        var inquiry = new ContactInquiry
        {
            TopicId = topic?.Id,
            TopicName = topic?.Name ?? "Hỗ trợ chung",
            SenderName = request.SenderName?.Trim() ?? string.Empty,
            SenderEmail = request.SenderEmail.Trim(),
            Subject = request.Subject?.Trim() ?? "Liên hệ mới từ NASH",
            Message = request.Message.Trim(),
            Status = "New",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.ContactInquiries.Add(inquiry);
        await _context.SaveChangesAsync();

        // Trigger auto-reply HTML template if active & SMTP configured (best-effort)
        await EnsureDefaultTemplatesAsync();
        var autoTpl = await _context.EmailTemplates.FirstOrDefaultAsync(t => t.Key == "contact_auto_reply" && t.IsActive);
        if (autoTpl != null)
        {
            var renderedSubject = RenderPlaceholders(autoTpl.Subject, inquiry, null);
            var renderedHtml = RenderPlaceholders(autoTpl.BodyHtml, inquiry, null);
            var ccList = ParseEmails(topic?.DefaultCcEmails);
            await _emailService.SendEmailAsync(inquiry.SenderEmail, renderedSubject, renderedHtml, ccList);
        }

        return (true, inquiry.Id, Array.Empty<string>());
    }

    public async Task<List<ContactInquiryDto>> GetInquiriesAsync(string? status = null, string? search = null)
    {
        var query = _context.ContactInquiries.Include(i => i.Topic).AsQueryable();

        if (!string.IsNullOrWhiteSpace(status) && !status.Equals("All", StringComparison.OrdinalIgnoreCase))
        {
            query = query.Where(i => i.Status == status);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLower();
            query = query.Where(i =>
                i.SenderEmail.ToLower().Contains(term) ||
                i.SenderName.ToLower().Contains(term) ||
                i.Subject.ToLower().Contains(term) ||
                i.TopicName.ToLower().Contains(term));
        }

        return await query
            .OrderByDescending(i => i.CreatedAt)
            .Select(i => new ContactInquiryDto
            {
                Id = i.Id,
                TopicId = i.TopicId,
                TopicName = i.TopicName,
                DefaultCcEmails = i.Topic != null ? i.Topic.DefaultCcEmails : string.Empty,
                SenderName = i.SenderName,
                SenderEmail = i.SenderEmail,
                Subject = i.Subject,
                Message = i.Message,
                Status = i.Status,
                AdminNotes = i.AdminNotes,
                CcEmailsUsed = i.CcEmailsUsed,
                LastReplyHtml = i.LastReplyHtml,
                RepliedAt = i.RepliedAt,
                CreatedAt = i.CreatedAt
            })
            .ToListAsync();
    }

    public async Task<(bool Success, string[] Errors)> UpdateInquiryAsync(Guid id, UpdateInquiryRequest request)
    {
        var inquiry = await _context.ContactInquiries.FindAsync(id);
        if (inquiry == null) return (false, new[] { "Không tìm thấy liên hệ." });

        inquiry.Status = request.Status;
        inquiry.AdminNotes = request.AdminNotes ?? string.Empty;
        inquiry.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> DeleteInquiryAsync(Guid id)
    {
        var inquiry = await _context.ContactInquiries.FindAsync(id);
        if (inquiry == null) return (false, new[] { "Không tìm thấy liên hệ." });

        _context.ContactInquiries.Remove(inquiry);
        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> ReplyToInquiryAsync(Guid id, ReplyInquiryRequest request)
    {
        var inquiry = await _context.ContactInquiries.FindAsync(id);
        if (inquiry == null) return (false, new[] { "Không tìm thấy liên hệ." });

        await EnsureDefaultTemplatesAsync();
        var wrapper = await _context.EmailTemplates.FirstOrDefaultAsync(t => t.Key == "crm_manual_reply" && t.IsActive);

        var subject = string.IsNullOrWhiteSpace(request.Subject)
            ? $"Re: {inquiry.Subject}"
            : request.Subject;

        var htmlBody = wrapper != null
            ? RenderPlaceholders(wrapper.BodyHtml, inquiry, request.BodyHtml)
            : request.BodyHtml;

        var (sent, error) = await _emailService.SendEmailAsync(
            inquiry.SenderEmail,
            subject,
            htmlBody,
            request.CcEmails);

        if (!sent)
        {
            return (false, new[] { error ?? "Gửi phản hồi qua SMTP thất bại." });
        }

        inquiry.Status = "Replied";
        inquiry.LastReplyHtml = request.BodyHtml;
        inquiry.CcEmailsUsed = string.Join(", ", request.CcEmails.Where(c => !string.IsNullOrWhiteSpace(c)));
        if (request.AdminNotes != null) inquiry.AdminNotes = request.AdminNotes;
        inquiry.RepliedAt = DateTime.UtcNow;
        inquiry.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, Guid Id, string[] Errors)> CreateTopicAsync(UpsertContactTopicRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            return (false, Guid.Empty, new[] { "Tên chủ đề không được để trống." });

        var topic = new ContactTopic
        {
            Name = request.Name.Trim(),
            Description = request.Description?.Trim() ?? string.Empty,
            DefaultCcEmails = request.DefaultCcEmails?.Trim() ?? string.Empty,
            SortOrder = request.SortOrder,
            IsActive = request.IsActive
        };

        _context.ContactTopics.Add(topic);
        await _context.SaveChangesAsync();
        return (true, topic.Id, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> UpdateTopicAsync(Guid id, UpsertContactTopicRequest request)
    {
        var topic = await _context.ContactTopics.FindAsync(id);
        if (topic == null) return (false, new[] { "Không tìm thấy chủ đề." });

        topic.Name = request.Name.Trim();
        topic.Description = request.Description?.Trim() ?? string.Empty;
        topic.DefaultCcEmails = request.DefaultCcEmails?.Trim() ?? string.Empty;
        topic.SortOrder = request.SortOrder;
        topic.IsActive = request.IsActive;

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> DeleteTopicAsync(Guid id)
    {
        var topic = await _context.ContactTopics.FindAsync(id);
        if (topic == null) return (false, new[] { "Không tìm thấy chủ đề." });

        _context.ContactTopics.Remove(topic);
        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<List<CcEmailContactDto>> GetCcEmailsAsync()
    {
        return await _context.CcEmailContacts
            .OrderBy(c => c.Department)
            .ThenBy(c => c.Name)
            .Select(c => new CcEmailContactDto
            {
                Id = c.Id,
                Name = c.Name,
                Email = c.Email,
                Department = c.Department,
                IsActive = c.IsActive
            })
            .ToListAsync();
    }

    public async Task<(bool Success, Guid Id, string[] Errors)> CreateCcEmailAsync(UpsertCcEmailRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Email))
            return (false, Guid.Empty, new[] { "Email CC không được để trống." });

        var entity = new CcEmailContact
        {
            Name = request.Name.Trim(),
            Email = request.Email.Trim(),
            Department = request.Department?.Trim() ?? string.Empty,
            IsActive = request.IsActive
        };

        _context.CcEmailContacts.Add(entity);
        await _context.SaveChangesAsync();
        return (true, entity.Id, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> UpdateCcEmailAsync(Guid id, UpsertCcEmailRequest request)
    {
        var entity = await _context.CcEmailContacts.FindAsync(id);
        if (entity == null) return (false, new[] { "Không tìm thấy email CC." });

        entity.Name = request.Name.Trim();
        entity.Email = request.Email.Trim();
        entity.Department = request.Department?.Trim() ?? string.Empty;
        entity.IsActive = request.IsActive;

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> DeleteCcEmailAsync(Guid id)
    {
        var entity = await _context.CcEmailContacts.FindAsync(id);
        if (entity == null) return (false, new[] { "Không tìm thấy email CC." });

        _context.CcEmailContacts.Remove(entity);
        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    public async Task<List<EmailTemplateDto>> GetEmailTemplatesAsync()
    {
        await EnsureDefaultTemplatesAsync();
        return await _context.EmailTemplates
            .OrderBy(t => t.Key)
            .Select(t => new EmailTemplateDto
            {
                Id = t.Id,
                Key = t.Key,
                Name = t.Name,
                Subject = t.Subject,
                BodyHtml = t.BodyHtml,
                IsActive = t.IsActive,
                UpdatedAt = t.UpdatedAt
            })
            .ToListAsync();
    }

    public async Task<(bool Success, string[] Errors)> UpdateEmailTemplateAsync(Guid id, UpdateEmailTemplateRequest request)
    {
        var tpl = await _context.EmailTemplates.FindAsync(id);
        if (tpl == null) return (false, new[] { "Không tìm thấy mẫu email." });

        tpl.Name = request.Name.Trim();
        tpl.Subject = request.Subject.Trim();
        tpl.BodyHtml = request.BodyHtml;
        tpl.IsActive = request.IsActive;
        tpl.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return (true, Array.Empty<string>());
    }

    private async Task EnsureDefaultTemplatesAsync()
    {
        if (await _context.EmailTemplates.AnyAsync()) return;

        _context.EmailTemplates.AddRange(
            new EmailTemplate
            {
                Key = "contact_auto_reply",
                Name = "Tự động phản hồi khi khách gửi Form Liên hệ",
                Subject = "[NASH] Đã tiếp nhận yêu cầu: {{SUBJECT}}",
                BodyHtml = "<div style=\"font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;\"><h2 style=\"color:#1d4ed8;margin-top:0;\">Xin chào {{SENDER_NAME}},</h2><p>Cảm ơn bạn đã liên hệ với <strong>NASH Platform</strong> về chủ đề <strong>{{TOPIC}}</strong>.</p><p>Chúng tôi đã tiếp nhận nội dung của bạn và đội ngũ phụ trách sẽ phản hồi trong thời gian sớm nhất.</p><blockquote style=\"background:#f9fafb;padding:12px 16px;border-left:4px solid #3b82f6;margin:16px 0;\">{{MESSAGE}}</blockquote><p style=\"color:#6b7280;font-size:12px;\">Trân trọng,<br/>Đội ngũ NASH</p></div>",
                IsActive = true
            },
            new EmailTemplate
            {
                Key = "crm_manual_reply",
                Name = "Khung HTML khi Admin trả lời Email khách hàng",
                Subject = "Re: {{SUBJECT}}",
                BodyHtml = "<div style=\"font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;\"><h2 style=\"color:#1d4ed8;margin-top:0;\">Phản hồi từ NASH Support</h2><p>Xin chào <strong>{{SENDER_NAME}}</strong>,</p><div>{{REPLY_BODY}}</div><hr style=\"border:none;border-top:1px solid #e5e7eb;margin:20px 0;\"/><p style=\"color:#6b7280;font-size:12px;\">Nội dung bạn đã gửi: <em>{{MESSAGE}}</em></p><p style=\"color:#6b7280;font-size:12px;\">Trân trọng,<br/>NASH Platform</p></div>",
                IsActive = true
            }
        );
        await _context.SaveChangesAsync();
    }

    private static string RenderPlaceholders(string template, ContactInquiry inquiry, string? replyBody)
    {
        var senderName = System.Net.WebUtility.HtmlEncode(
            string.IsNullOrWhiteSpace(inquiry.SenderName) ? inquiry.SenderEmail : inquiry.SenderName);
        var senderEmail = System.Net.WebUtility.HtmlEncode(inquiry.SenderEmail);
        var topic = System.Net.WebUtility.HtmlEncode(inquiry.TopicName);
        var subject = System.Net.WebUtility.HtmlEncode(inquiry.Subject);
        var message = System.Net.WebUtility.HtmlEncode(inquiry.Message).Replace("\n", "<br />");

        return template
            .Replace("{{SENDER_NAME}}", senderName)
            .Replace("{{SENDER_EMAIL}}", senderEmail)
            .Replace("{{TOPIC}}", topic)
            .Replace("{{SUBJECT}}", subject)
            .Replace("{{MESSAGE}}", message)
            .Replace("{{REPLY_BODY}}", replyBody ?? string.Empty);
    }

    private static IEnumerable<string> ParseEmails(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw)) return Enumerable.Empty<string>();
        return raw.Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries)
                  .Select(e => e.Trim())
                  .Where(e => e.Contains('@'));
    }
}

