namespace Application.Common.Interfaces;

public interface IHtmlSanitizerService
{
    string SanitizeRichHtml(string? html);
    bool TryNormalizeHttpUrl(string? url, out string? normalized);
}
