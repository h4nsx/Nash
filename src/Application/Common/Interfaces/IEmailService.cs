namespace Application.Common.Interfaces;

public interface IEmailService
{
    Task<(bool Success, string? Error)> SendEmailAsync(
        string toEmail,
        string subject,
        string htmlBody,
        IEnumerable<string>? ccEmails = null);
}

