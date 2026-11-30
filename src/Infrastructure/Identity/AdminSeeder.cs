using Domain.Entities;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure.Identity;

public static class AdminSeeder
{
    public static async Task SeedAdminAsync(IServiceProvider serviceProvider, IConfiguration configuration)
    {
        var email = configuration["AdminSeed:Email"];
        var password = configuration["AdminSeed:Password"];

        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrWhiteSpace(password))
            return;

        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetService<AppDbContext>();
        var userManager = scope.ServiceProvider.GetService<UserManager<ApplicationUser>>();
        var roleManager = scope.ServiceProvider.GetService<RoleManager<IdentityRole>>();

        if (context == null || userManager == null || roleManager == null)
            return;

        try
        {
            var adminExists = await context.DomainUsers.AnyAsync(u => u.Role == Role.Admin);
            if (adminExists)
                return;

            var existingAppUser = await userManager.FindByEmailAsync(email);
            if (existingAppUser == null)
            {
                existingAppUser = new ApplicationUser
                {
                    UserName = email,
                    Email = email,
                    EmailConfirmed = true
                };
                existingAppUser.PasswordHash = userManager.PasswordHasher.HashPassword(existingAppUser, password);

                var createResult = await userManager.CreateAsync(existingAppUser);
                if (!createResult.Succeeded)
                    return;
            }

            if (!await roleManager.RoleExistsAsync("Admin"))
            {
                await roleManager.CreateAsync(new IdentityRole("Admin"));
            }

            if (!await userManager.IsInRoleAsync(existingAppUser, "Admin"))
            {
                await userManager.AddToRoleAsync(existingAppUser, "Admin");
            }

            var domainAdmin = new User
            {
                IdentityId = existingAppUser.Id,
                Email = email,
                FirstName = "Admin",
                LastName = "NASH",
                Role = Role.Admin
            };

            context.DomainUsers.Add(domainAdmin);
            await context.SaveChangesAsync();
        }
        catch
        {
            // Ignore when database is unavailable (e.g. WebApplicationFactory health checks in CI/sandbox)
        }
    }
}

