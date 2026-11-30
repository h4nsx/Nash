namespace Application.Common.Interfaces;

public interface ISystemSettingsService
{
    Task<Dictionary<string, string>> GetSettingsAsync();
    Task<Dictionary<string, string>> GetPublicSettingsAsync();
    Task<Dictionary<string, string>> GetAdminSettingsAsync();
    Task<Dictionary<string, string>> GetRawSettingsAsync();
    Task<(bool Success, string[] Errors)> UpdateSettingAsync(string key, string value);
    Task<(bool Success, string[] Errors)> UpdateSettingsBatchAsync(Dictionary<string, string> settings);
}
