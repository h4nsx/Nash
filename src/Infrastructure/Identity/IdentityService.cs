using System.Net;
using System.Text.Json;
using Application.Common.Interfaces;
using Application.Common.Models;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Infrastructure.Identity;

public class IdentityService : IIdentityService
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;
    private readonly AppDbContext _context;
    private readonly IJwtService _jwtService;
    private readonly IEmailService _emailService;
    private readonly IConfiguration _configuration;
    private readonly ICacheService _cache;

    public IdentityService(
        UserManager<ApplicationUser> userManager,
        RoleManager<IdentityRole> roleManager,
        AppDbContext context,
        IJwtService jwtService,
        IEmailService emailService,
        IConfiguration configuration,
        ICacheService cache)
    {
        _userManager = userManager;
        _roleManager = roleManager;
        _context = context;
        _jwtService = jwtService;
        _emailService = emailService;
        _configuration = configuration;
        _cache = cache;
    }

    public async Task<(bool Success, string[] Errors)> RegisterUserAsync(string email, string password, string firstName, string lastName, Role role)
    {
        var applicationUser = new ApplicationUser
        {
            UserName = email,
            Email = email
        };

        var result = await _userManager.CreateAsync(applicationUser, password);

        if (!result.Succeeded)
        {
            var filteredErrors = result.Errors
                .Select(e => e.Code.Contains("Duplicate", StringComparison.OrdinalIgnoreCase)
                    ? "Không thể hoàn tất đăng ký với thông tin này."
                    : e.Description)
                .Distinct()
                .ToArray();
            return (false, filteredErrors);
        }

        try
        {
            var roleString = role.ToString();
            if (!await _roleManager.RoleExistsAsync(roleString))
            {
                await _roleManager.CreateAsync(new IdentityRole(roleString));
            }

            await _userManager.AddToRoleAsync(applicationUser, roleString);

            var domainUser = new User
            {
                IdentityId = applicationUser.Id,
                Email = email,
                FirstName = firstName,
                LastName = lastName,
                Role = role,
                FreelancerProfile = role == Role.Freelancer
                    ? new FreelancerProfile { IsAvailable = true }
                    : null,
                ClientProfile = role == Role.Client
                    ? new ClientProfile()
                    : null
            };

            _context.DomainUsers.Add(domainUser);
            await _context.SaveChangesAsync();

            return (true, Array.Empty<string>());
        }
        catch
        {
            await _userManager.DeleteAsync(applicationUser);
            return (false, new[] { "Không thể hoàn tất đăng ký tài khoản. Vui lòng thử lại." });
        }
    }

    public async Task<(bool Success, AuthResponse? AuthResponse, string[] Errors)> LoginAsync(string email, string password)
    {
        var applicationUser = await _userManager.FindByEmailAsync(email);
        if (applicationUser == null)
        {
            return (false, null, new[] { "Email hoặc mật khẩu không chính xác." });
        }

        if (await _userManager.IsLockedOutAsync(applicationUser))
        {
            return (false, null, new[] { "Tài khoản tạm thời bị khóa. Vui lòng thử lại sau." });
        }

        if (await _userManager.CheckPasswordAsync(applicationUser, password))
        {
            await _userManager.ResetAccessFailedCountAsync(applicationUser);

            var domainUser = await _context.DomainUsers
                .Include(u => u.AdminRole)
                .FirstOrDefaultAsync(u => u.IdentityId == applicationUser.Id);
            if (domainUser == null)
            {
                return (false, null, new[] { "Không tìm thấy hồ sơ người dùng." });
            }

            if (domainUser.IsSuspended)
            {
                return (false, null, new[] { "Tài khoản đã bị tạm khóa bởi quản trị viên." });
            }

            var adminPermissions = new List<string>();
            string? adminRoleName = null;
            if (domainUser.Role == Role.Admin)
            {
                if (domainUser.AdminRoleId == null || (domainUser.AdminRole != null && domainUser.AdminRole.IsActive && domainUser.AdminRole.PermissionsJson.Contains("\"*\"")))
                {
                    adminRoleName = domainUser.AdminRole?.Name ?? "SuperAdmin";
                    adminPermissions = new List<string> { "cms", "crm", "analytics", "users", "settings" };
                }
                else if (domainUser.AdminRole != null && domainUser.AdminRole.IsActive)
                {
                    adminRoleName = domainUser.AdminRole.Name;
                    adminPermissions = JsonSerializer.Deserialize<List<string>>(domainUser.AdminRole.PermissionsJson) ?? new List<string>();
                }
            }

            var authResponse = new AuthResponse
            {
                UserId = domainUser.Id,
                Email = domainUser.Email,
                Role = domainUser.Role.ToString(),
                FirstName = domainUser.FirstName,
                LastName = domainUser.LastName,
                AdminRoleName = adminRoleName,
                AdminPermissions = adminPermissions,
                Token = _jwtService.GenerateToken(
                    domainUser.Id.ToString(),
                    domainUser.Email,
                    domainUser.FirstName,
                    domainUser.LastName,
                    domainUser.Role,
                    applicationUser.SecurityStamp)
            };

            return (true, authResponse, Array.Empty<string>());
        }

        await _userManager.AccessFailedAsync(applicationUser);
        return (false, null, new[] { "Email hoặc mật khẩu không chính xác." });
    }

    public async Task<(bool Success, string? ResetToken, string[] Errors)> ForgotPasswordAsync(string email)
    {
        var user = await _userManager.FindByEmailAsync(email);
        if (user == null)
        {
            return (true, null, Array.Empty<string>());
        }

        var domainUser = await _context.DomainUsers.AsNoTracking().FirstOrDefaultAsync(u => u.IdentityId == user.Id);
        if (domainUser?.IsSuspended == true)
        {
            return (true, null, Array.Empty<string>());
        }

        var token = await _userManager.GeneratePasswordResetTokenAsync(user);
        var baseUrl = (_configuration["Frontend:BaseUrl"] ?? "https://nash.norva.id.vn").TrimEnd('/');
        var resetUrl = $"{baseUrl}/reset-password?email={Uri.EscapeDataString(email)}&token={Uri.EscapeDataString(token)}";
        var encodedUrl = WebUtility.HtmlEncode(resetUrl);

        await _emailService.SendEmailAsync(
            email,
            "[NASH] Đặt lại mật khẩu tài khoản",
            $"<p>Xin chào,</p><p>Bạn vừa yêu cầu đặt lại mật khẩu trên NASH. Nhấn vào liên kết bên dưới để tạo mật khẩu mới (hiệu lực 30 phút):</p><p><a href=\"{encodedUrl}\">Đặt lại mật khẩu</a></p><p>Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.</p>");

        return (true, null, Array.Empty<string>());
    }

    public async Task<(bool Success, string[] Errors)> ResetPasswordAsync(string email, string token, string newPassword)
    {
        var user = await _userManager.FindByEmailAsync(email);
        if (user == null)
        {
            return (false, new[] { "Mã xác thực hoặc email không hợp lệ." });
        }

        var result = await _userManager.ResetPasswordAsync(user, token, newPassword);
        if (result.Succeeded)
        {
            await _userManager.UpdateSecurityStampAsync(user);
            var domainUser = await _context.DomainUsers.AsNoTracking().FirstOrDefaultAsync(u => u.IdentityId == user.Id);
            if (domainUser != null)
            {
                _cache.Remove($"auth:stamp:{domainUser.Id}");
            }
            return (true, Array.Empty<string>());
        }

        return (false, result.Errors.Select(e => e.Description).ToArray());
    }

    public async Task<(bool Success, string[] Errors)> ChangePasswordAsync(Guid userId, string currentPassword, string newPassword)
    {
        var domainUser = await _context.DomainUsers.FindAsync(userId);
        if (domainUser == null)
        {
            return (false, new[] { "Không tìm thấy hồ sơ người dùng." });
        }

        var appUser = await _userManager.FindByIdAsync(domainUser.IdentityId);
        if (appUser == null)
        {
            return (false, new[] { "Không tìm thấy tài khoản người dùng." });
        }

        var result = await _userManager.ChangePasswordAsync(appUser, currentPassword, newPassword);
        if (result.Succeeded)
        {
            await _userManager.UpdateSecurityStampAsync(appUser);
            _cache.Remove($"auth:stamp:{domainUser.Id}");
            return (true, Array.Empty<string>());
        }

        return (false, result.Errors.Select(e => e.Description).ToArray());
    }
}
