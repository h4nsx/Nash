using System.Net;
using System.Text.RegularExpressions;
using Application.Common.Interfaces;

namespace Infrastructure.Services;

public partial class HtmlSanitizerService : IHtmlSanitizerService
{
    private static readonly Regex DangerousContainerRegex = new(
        @"<\s*(script|style|iframe|object|embed|svg|math|form|meta|link|base)\b[^>]*>[\s\S]*?<\s*/\s*\1\s*>",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex DangerousVoidOrOpenRegex = new(
        @"<\s*/?\s*(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select|meta|link|base)\b[^>]*>",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex HtmlCommentRegex = new(
        @"<!--[\s\S]*?-->",
        RegexOptions.Compiled);

    private static readonly Regex EventHandlerAttrRegex = new(
        @"\s+on[a-z0-9_-]+\s*=\s*(?:""[^""]*""|'[^']*'|[^\s>]+)",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex StyleAttrExpressionRegex = new(
        @"\s+style\s*=\s*(?:""([^""]*)""|'([^']*)'|([^\s>]+))",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Regex UrlAttrRegex = new(
        @"\b(href|src|action|formaction|xlink:href)\s*=\s*(?:""([^""]*)""|'([^']*)'|([^\s>]+))",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    public string SanitizeRichHtml(string? html)
    {
        if (string.IsNullOrWhiteSpace(html)) return string.Empty;

        var clean = HtmlCommentRegex.Replace(html, string.Empty);

        // Iteratively strip dangerous tags to defeat nested patterns like <scr<script>ipt>
        string previous;
        do
        {
            previous = clean;
            clean = DangerousContainerRegex.Replace(clean, string.Empty);
            clean = DangerousVoidOrOpenRegex.Replace(clean, string.Empty);
        }
        while (!string.Equals(clean, previous, StringComparison.Ordinal));

        clean = EventHandlerAttrRegex.Replace(clean, string.Empty);

        clean = StyleAttrExpressionRegex.Replace(clean, match =>
        {
            var rawVal = match.Groups[1].Success ? match.Groups[1].Value
                       : match.Groups[2].Success ? match.Groups[2].Value
                       : match.Groups[3].Value;
            var decoded = WebUtility.HtmlDecode(rawVal);
            if (decoded.Contains("expression", StringComparison.OrdinalIgnoreCase) ||
                decoded.Contains("javascript:", StringComparison.OrdinalIgnoreCase) ||
                decoded.Contains("vbscript:", StringComparison.OrdinalIgnoreCase) ||
                decoded.Contains("url(", StringComparison.OrdinalIgnoreCase))
            {
                return string.Empty;
            }
            return match.Value;
        });

        clean = UrlAttrRegex.Replace(clean, match =>
        {
            var attrName = match.Groups[1].Value;
            var rawVal = match.Groups[2].Success ? match.Groups[2].Value
                       : match.Groups[3].Success ? match.Groups[3].Value
                       : match.Groups[4].Value;

            if (!IsSafeRichAttrUrl(rawVal))
            {
                return $"{attrName}=\"#blocked\"";
            }
            return match.Value;
        });

        return clean.Trim();
    }

    public bool TryNormalizeHttpUrl(string? url, out string? normalized)
    {
        if (string.IsNullOrWhiteSpace(url))
        {
            normalized = null;
            return true;
        }

        var trimmed = url.Trim();
        if (trimmed.StartsWith("/uploads/", StringComparison.Ordinal))
        {
            normalized = trimmed;
            return true;
        }

        if (Uri.TryCreate(trimmed, UriKind.Absolute, out var uri) &&
            (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps))
        {
            normalized = uri.AbsoluteUri;
            return true;
        }

        normalized = null;
        return false;
    }

    private static bool IsSafeRichAttrUrl(string raw)
    {
        var decoded = WebUtility.HtmlDecode(raw ?? string.Empty);
        var normalized = new string(decoded.Where(c => !char.IsControl(c) && !char.IsWhiteSpace(c)).ToArray());

        if (string.IsNullOrEmpty(normalized) || normalized.StartsWith('#'))
            return true;

        if (normalized.StartsWith("/uploads/", StringComparison.OrdinalIgnoreCase))
            return true;

        if (normalized.StartsWith("//", StringComparison.Ordinal) ||
            normalized.StartsWith("/\\", StringComparison.Ordinal))
            return false;

        if (Uri.TryCreate(normalized, UriKind.Absolute, out var uri))
        {
            return uri.Scheme == Uri.UriSchemeHttp ||
                   uri.Scheme == Uri.UriSchemeHttps ||
                   uri.Scheme == Uri.UriSchemeMailto;
        }

        return false;
    }
}
