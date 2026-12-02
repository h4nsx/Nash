using System.Text.RegularExpressions;
using Application.Common.Interfaces;
using Domain.Entities;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Infrastructure.Services;

public class SystemSettingsService : ISystemSettingsService
{
    private readonly AppDbContext _context;
    private readonly IMemoryCache _cache;
    private const string CacheKey = "SystemSettings";
    private const string MaskedPassword = "********";
    private static readonly Regex GaIdRegex = new(@"^$|^G-[A-Z0-9]{6,16}$", RegexOptions.Compiled);

    public SystemSettingsService(AppDbContext context, IMemoryCache cache)
    {
        _context = context;
        _cache = cache;
    }

    public async Task<Dictionary<string, string>> GetRawSettingsAsync()
    {
        if (!_cache.TryGetValue(CacheKey, out Dictionary<string, string>? cachedSettings) || cachedSettings == null)
        {
            var settings = await _context.SystemSettings.AsNoTracking().ToListAsync();
            cachedSettings = settings.ToDictionary(s => s.Key, s => s.Value);
            _cache.Set(CacheKey, cachedSettings, new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(30),
                Size = 2
            });
        }
        return cachedSettings;
    }

    public async Task<Dictionary<string, string>> GetPublicSettingsAsync()
    {
        var raw = await GetRawSettingsAsync();
        return raw
            .Where(kv => kv.Key.StartsWith("Seo:", StringComparison.OrdinalIgnoreCase)
                      || kv.Key.StartsWith("Footer:", StringComparison.OrdinalIgnoreCase)
                      || kv.Key.StartsWith("Branding:", StringComparison.OrdinalIgnoreCase))
            .ToDictionary(kv => kv.Key, kv => kv.Value);
    }

    public Task<Dictionary<string, string>> GetSettingsAsync() => GetPublicSettingsAsync();

    public async Task<Dictionary<string, string>> GetAdminSettingsAsync()
    {
        var raw = await GetRawSettingsAsync();
        var copy = new Dictionary<string, string>(raw);
        if (copy.TryGetValue("Smtp:Password", out var pwd) && !string.IsNullOrEmpty(pwd))
        {
            copy["Smtp:Password"] = MaskedPassword;
        }
        return copy;
    }

    public async Task<(bool Success, string[] Errors)> UpdateSettingAsync(string key, string value)
    {
        if (string.IsNullOrWhiteSpace(key))
            return (false, new[] { "Khóa cài đặt không được để trống." });

        if (key == "Smtp:Password" && value == MaskedPassword)
            return (true, Array.Empty<string>());

        if (key == "Seo:GoogleAnalyticsId" && !GaIdRegex.IsMatch((value ?? string.Empty).Trim()))
            return (false, new[] { "Mã Google Analytics phải có định dạng hợp lệ (ví dụ: G-XXXXXXXXXX)." });

        if (key is "Smtp:Host" or "Smtp:Port")
        {
            var existing = await _context.SystemSettings.FirstOrDefaultAsync(s => s.Key == key);
            if (existing != null && !string.Equals(existing.Value, value, StringComparison.Ordinal))
            {
                var pwdSetting = await _context.SystemSettings.FirstOrDefaultAsync(s => s.Key == "Smtp:Password");
                if (pwdSetting != null) pwdSetting.Value = string.Empty;
            }
        }

        await UpsertSettingAsync(key, value ?? string.Empty);
        await _context.SaveChangesAsync();
        _cache.Remove(CacheKey);
        return (true, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> UpdateSettingsBatchAsync(Dictionary<string, string> settings)
    {
        if (settings == null || settings.Count == 0)
            return (false, new[] { "Không có dữ liệu cài đặt." });

        if (settings.TryGetValue("Seo:GoogleAnalyticsId", out var gaId) &&
            !GaIdRegex.IsMatch((gaId ?? string.Empty).Trim()))
        {
            return (false, new[] { "Mã Google Analytics phải có định dạng hợp lệ (ví dụ: G-XXXXXXXXXX)." });
        }

        var existingHost = await _context.SystemSettings.AsNoTracking().FirstOrDefaultAsync(s => s.Key == "Smtp:Host");
        var existingPort = await _context.SystemSettings.AsNoTracking().FirstOrDefaultAsync(s => s.Key == "Smtp:Port");
        var hostChanged = settings.TryGetValue("Smtp:Host", out var newHost) &&
                          existingHost != null &&
                          !string.Equals(existingHost.Value, newHost ?? string.Empty, StringComparison.Ordinal);
        var portChanged = settings.TryGetValue("Smtp:Port", out var newPort) &&
                          existingPort != null &&
                          !string.Equals(existingPort.Value, newPort ?? string.Empty, StringComparison.Ordinal);

        if ((hostChanged || portChanged) &&
            (!settings.TryGetValue("Smtp:Password", out var newPwd) || string.IsNullOrWhiteSpace(newPwd) || newPwd == MaskedPassword))
        {
            return (false, new[] { "Vui lòng nhập lại mật khẩu SMTP khi thay đổi máy chủ hoặc cổng SMTP." });
        }

        foreach (var kv in settings)
        {
            if (string.IsNullOrWhiteSpace(kv.Key)) continue;
            if (kv.Key == "Smtp:Password" && kv.Value == MaskedPassword) continue;
            await UpsertSettingAsync(kv.Key, kv.Value ?? string.Empty);
        }

        await _context.SaveChangesAsync();
        _cache.Remove(CacheKey);
        return (true, Array.Empty<string>());
    }

    private async Task UpsertSettingAsync(string key, string value)
    {
        var setting = await _context.SystemSettings.FirstOrDefaultAsync(s => s.Key == key);
        if (setting == null)
        {
            _context.SystemSettings.Add(new SystemSetting
            {
                Key = key,
                Value = value,
                UpdatedAt = DateTime.UtcNow
            });
        }
        else
        {
            setting.Value = value;
            setting.UpdatedAt = DateTime.UtcNow;
        }
    }
}
