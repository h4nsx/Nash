using System.Net;
using System.Net.Mail;
using Application.Common.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Services;

public class EmailService : IEmailService
{
    private readonly ISystemSettingsService _settingsService;
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmailService> _logger;

    public EmailService(
        ISystemSettingsService settingsService,
        IConfiguration configuration,
        ILogger<EmailService> logger)
    {
        _settingsService = settingsService;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<(bool Success, string? Error)> SendEmailAsync(
        string toEmail,
        string subject,
        string htmlBody,
        IEnumerable<string>? ccEmails = null)
    {
        var settings = await _settingsService.GetRawSettingsAsync();

        string GetSetting(string key, string fallback = "") =>
            settings.TryGetValue(key, out var val) && !string.IsNullOrWhiteSpace(val)
                ? val
                : (_configuration[key.Replace(":", ":")] ?? fallback);

        var host = GetSetting("Smtp:Host");
        var portStr = GetSetting("Smtp:Port", "587");
        var enableSslStr = GetSetting("Smtp:EnableSsl", "true");
        var username = GetSetting("Smtp:Username");
        var password = GetSetting("Smtp:Password");
        var fromEmail = GetSetting("Smtp:FromEmail", username);
        var fromName = GetSetting("Smtp:FromName", "NASH Platform");

        if (string.IsNullOrWhiteSpace(host) || string.IsNullOrWhiteSpace(fromEmail))
        {
            return (false, "Chưa cấu hình máy chủ SMTP trong Admin Settings.");
        }

        if (!int.TryParse(portStr, out var port)) port = 587;
        bool.TryParse(enableSslStr, out var enableSsl);

        try
        {
            using var message = new MailMessage
            {
                From = new MailAddress(fromEmail, fromName),
                Subject = subject,
                Body = htmlBody,
                IsBodyHtml = true
            };
            message.To.Add(new MailAddress(toEmail.Trim()));

            if (ccEmails != null)
            {
                foreach (var cc in ccEmails
                    .Where(c => !string.IsNullOrWhiteSpace(c))
                    .Select(c => c.Trim())
                    .Distinct(StringComparer.OrdinalIgnoreCase))
                {
                    if (!cc.Equals(toEmail.Trim(), StringComparison.OrdinalIgnoreCase))
                    {
                        message.CC.Add(new MailAddress(cc));
                    }
                }
            }

            using var client = new SmtpClient(host, port)
            {
                EnableSsl = enableSsl,
                DeliveryMethod = SmtpDeliveryMethod.Network,
                UseDefaultCredentials = false
            };

            if (!string.IsNullOrWhiteSpace(username) && !string.IsNullOrWhiteSpace(password))
            {
                client.Credentials = new NetworkCredential(username, password);
            }

            await client.SendMailAsync(message);
            return (true, null);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "SMTP send failed to {ToEmail}", toEmail);
            return (false, $"Gửi email thất bại: {ex.Message}");
        }
    }
}

