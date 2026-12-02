using Application.Common.Interfaces;
using Domain.Entities;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class LocalFileStorageService : IStorageService
{
    private const long MaxFileSizeBytes = 10 * 1024 * 1024; // 10 MB

    private static readonly Dictionary<string, string> CanonicalContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        [".pdf"] = "application/pdf",
        [".doc"] = "application/msword",
        [".docx"] = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        [".xls"] = "application/vnd.ms-excel",
        [".xlsx"] = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        [".png"] = "image/png",
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".webp"] = "image/webp",
        [".ico"] = "image/x-icon",
        [".zip"] = "application/zip",
        [".txt"] = "text/plain; charset=utf-8"
    };

    private static bool MatchesMagicBytes(string extension, ReadOnlySpan<byte> data)
    {
        if (data.Length == 0) return false;
        return extension.ToLowerInvariant() switch
        {
            ".png" => data.Length >= 8 && data[0] == 0x89 && data[1] == 0x50 && data[2] == 0x4E && data[3] == 0x47,
            ".jpg" or ".jpeg" => data.Length >= 3 && data[0] == 0xFF && data[1] == 0xD8 && data[2] == 0xFF,
            ".webp" => data.Length >= 12 && data[0] == (byte)'R' && data[1] == (byte)'I' && data[2] == (byte)'F' && data[3] == (byte)'F' &&
                       data[8] == (byte)'W' && data[9] == (byte)'E' && data[10] == (byte)'B' && data[11] == (byte)'P',
            ".ico" => data.Length >= 4 && data[0] == 0x00 && data[1] == 0x00 && data[2] == 0x01 && data[3] == 0x00,
            ".pdf" => data.Length >= 5 && data[0] == (byte)'%' && data[1] == (byte)'P' && data[2] == (byte)'D' && data[3] == (byte)'F' && data[4] == (byte)'-',
            ".zip" or ".docx" or ".xlsx" => data.Length >= 4 && data[0] == 0x50 && data[1] == 0x4B && (data[2] == 0x03 || data[2] == 0x05) && (data[3] == 0x04 || data[3] == 0x06),
            ".doc" or ".xls" => data.Length >= 8 && data[0] == 0xD0 && data[1] == 0xCF && data[2] == 0x11 && data[3] == 0xE0,
            ".txt" => IsSafePlainText(data),
            _ => false
        };
    }

    private static bool IsSafePlainText(ReadOnlySpan<byte> data)
    {
        for (var i = 0; i < data.Length && i < 4096; i++)
        {
            if (data[i] == 0) return false;
        }
        var sample = System.Text.Encoding.UTF8.GetString(data[..Math.Min(data.Length, 2048)]);
        return !sample.Contains("<script", StringComparison.OrdinalIgnoreCase) &&
               !sample.Contains("<html", StringComparison.OrdinalIgnoreCase);
    }

    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _environment;

    public LocalFileStorageService(AppDbContext context, IWebHostEnvironment environment)
    {
        _context = context;
        _environment = environment;
    }

    public async Task<(bool Success, MediaUploadResultDto? Asset, string[] Errors)> UploadFileAsync(
        Stream fileStream,
        string fileName,
        string contentType,
        long sizeInBytes,
        string uploadedByUserId)
    {
        if (sizeInBytes <= 0)
            return (false, null, new[] { "Tệp tải lên không có nội dung." });

        if (sizeInBytes > MaxFileSizeBytes)
            return (false, null, new[] { "Kích thước tệp tối đa là 10 MB." });

        var extension = Path.GetExtension(fileName);
        if (string.IsNullOrWhiteSpace(extension) || !CanonicalContentTypes.TryGetValue(extension, out var canonicalType))
        {
            return (false, null, new[] { "Định dạng tệp không được hỗ trợ. Chỉ chấp nhận PDF, Word, Excel, Ảnh (.png, .jpg, .webp, .ico), TXT hoặc ZIP." });
        }

        if (!Guid.TryParse(uploadedByUserId, out var uploaderId))
            return (false, null, new[] { "Người dùng không hợp lệ." });

        // Enforce real byte ceiling during stream read and inspect magic bytes
        using var buffer = new MemoryStream();
        var chunk = new byte[81920];
        long totalRead = 0;
        int read;
        while ((read = await fileStream.ReadAsync(chunk.AsMemory(0, chunk.Length))) > 0)
        {
            totalRead += read;
            if (totalRead > MaxFileSizeBytes)
                return (false, null, new[] { "Kích thước tệp thực tế vượt quá giới hạn 10 MB." });
            buffer.Write(chunk, 0, read);
        }

        if (totalRead == 0)
            return (false, null, new[] { "Tệp tải lên không có nội dung." });

        var bytes = buffer.ToArray();
        if (!MatchesMagicBytes(extension, bytes))
        {
            return (false, null, new[] { "Nội dung tệp không khớp với định dạng mở rộng khai báo." });
        }

        var webRoot = _environment.WebRootPath;
        if (string.IsNullOrWhiteSpace(webRoot))
        {
            webRoot = Path.Combine(_environment.ContentRootPath, "wwwroot");
        }

        var uploadsDir = Path.Combine(webRoot, "uploads");
        Directory.CreateDirectory(uploadsDir);

        var rawName = Path.GetFileNameWithoutExtension(fileName);
        var safeName = System.Text.RegularExpressions.Regex.Replace(rawName, @"[^a-zA-Z0-9_-]+", "_").Trim('_');
        if (string.IsNullOrWhiteSpace(safeName)) safeName = "file";
        if (safeName.Length > 60) safeName = safeName[..60];
        var storedFileName = $"{Guid.NewGuid():N}_{safeName}{extension.ToLowerInvariant()}";
        var fullPath = Path.Combine(uploadsDir, storedFileName);

        await File.WriteAllBytesAsync(fullPath, bytes);

        var relativeUrl = $"/uploads/{storedFileName}";

        var mediaAsset = new MediaAsset
        {
            FileName = Path.GetFileName(fileName),
            ContentType = canonicalType,
            Url = relativeUrl,
            SizeInBytes = totalRead,
            UploadedById = uploaderId,
            CreatedAt = DateTime.UtcNow
        };

        _context.MediaAssets.Add(mediaAsset);
        await _context.SaveChangesAsync();

        return (true, new MediaUploadResultDto
        {
            Id = mediaAsset.Id,
            FileName = mediaAsset.FileName,
            Url = mediaAsset.Url,
            ContentType = mediaAsset.ContentType,
            SizeInBytes = mediaAsset.SizeInBytes
        }, Array.Empty<string>());
    }

    public async Task<bool> DeleteFileAsync(Guid assetId, string requesterUserId)
    {
        if (!Guid.TryParse(requesterUserId, out var userGuid)) return false;

        var asset = await _context.MediaAssets
            .FirstOrDefaultAsync(a => a.Id == assetId && a.UploadedById == userGuid);
        if (asset == null) return false;

        var webRoot = _environment.WebRootPath;
        if (string.IsNullOrWhiteSpace(webRoot))
        {
            webRoot = Path.Combine(_environment.ContentRootPath, "wwwroot");
        }

        var relativePath = asset.Url.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
        var fullPath = Path.Combine(webRoot, relativePath);
        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
        }

        _context.MediaAssets.Remove(asset);
        await _context.SaveChangesAsync();
        return true;
    }
}
