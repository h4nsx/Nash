using System.Text.Json;
using Domain.Entities;
using Domain.Enums;
using Infrastructure.Persistence;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure.Identity;

public static class DatabaseSeeder
{
    public static async Task SeedProductionDataAsync(IServiceProvider serviceProvider, IConfiguration configuration, bool isDevelopment = false)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetService<AppDbContext>();
        var userManager = scope.ServiceProvider.GetService<UserManager<ApplicationUser>>();
        var roleManager = scope.ServiceProvider.GetService<RoleManager<IdentityRole>>();

        if (context == null || userManager == null || roleManager == null)
            return;

        try
        {
            // Skip if database is unavailable (e.g., IntegrationTests without DB or offline)
            if (!await context.Database.CanConnectAsync())
                return;

            // Prune TrafficLogs older than 90 days to prevent unbounded table growth
            var retentionCutoff = DateTime.UtcNow.AddDays(-90);
            await context.TrafficLogs
                .Where(t => t.CreatedAt < retentionCutoff)
                .ExecuteDeleteAsync();

            // 1. Ensure Identity Roles
            foreach (var roleName in new[] { "Admin", "Freelancer", "Client" })
            {
                if (!await roleManager.RoleExistsAsync(roleName))
                    await roleManager.CreateAsync(new IdentityRole(roleName));
            }

            // 2. Seed Reference Data (safe across all environments)
            if (!await context.AdminRoles.AnyAsync())
            {
                var roles = new List<AdminRole>
                {
                    new() { Name = "Super Admin", Description = "Toàn quyền quản trị hệ thống", PermissionsJson = "[\"*\"]" },
                    new() { Name = "Operations Manager", Description = "Giám sát dự án, hợp đồng và thanh toán", PermissionsJson = "[\"cms\",\"users\",\"analytics\"]" },
                    new() { Name = "Content Editor", Description = "Quản lý bài viết, trang hướng dẫn và FAQ", PermissionsJson = "[\"cms\"]" },
                    new() { Name = "CRM Specialist", Description = "Xử lý liên hệ và chăm sóc khách hàng", PermissionsJson = "[\"crm\"]" },
                    new() { Name = "Skill Auditor", Description = "Quản lý danh mục kỹ năng và đề thi kiểm định", PermissionsJson = "[\"cms\"]" },
                    new() { Name = "Finance Reviewer", Description = "Đối soát giao dịch VietQR và hợp đồng", PermissionsJson = "[\"cms\",\"analytics\"]" },
                    new() { Name = "Support Lead", Description = "Hỗ trợ người dùng và điều phối phản hồi", PermissionsJson = "[\"crm\",\"users\"]" },
                    new() { Name = "Growth Analyst", Description = "Theo dõi lưu lượng truy cập và GeoIP", PermissionsJson = "[\"analytics\"]" },
                    new() { Name = "Compliance Officer", Description = "Kiểm duyệt nội dung và điều khoản sử dụng", PermissionsJson = "[\"cms\",\"users\"]" },
                    new() { Name = "System Configurator", Description = "Cấu hình SEO, thương hiệu và SMTP", PermissionsJson = "[\"settings\"]" },
                };
                context.AdminRoles.AddRange(roles);
                await context.SaveChangesAsync();
            }

            // 4. Seed SystemSettings (>= 10)
            if (!await context.SystemSettings.AnyAsync())
            {
                var categoriesJson = JsonSerializer.Serialize(new[]
                {
                    new { id = "it-software", name = "IT & Software", isActive = true },
                    new { id = "web-fullstack", name = "Web & Fullstack", isActive = true },
                    new { id = "mobile-app", name = "Mobile Development", isActive = true },
                    new { id = "cloud-devops", name = "Cloud & DevOps", isActive = true },
                    new { id = "ai-data", name = "AI & Data Science", isActive = true },
                    new { id = "design-creative", name = "UI/UX & Design", isActive = true },
                    new { id = "qa-testing", name = "QA & Automation", isActive = true },
                    new { id = "security", name = "Cybersecurity", isActive = true },
                    new { id = "marketing", name = "Growth & Marketing", isActive = true },
                    new { id = "general", name = "Chung (General)", isActive = true },
                });

                var settings = new List<SystemSetting>
                {
                    new() { Key = "Branding:SiteName", Value = "NASH" },
                    new() { Key = "Seo:SiteTitle", Value = "NASH - Nền tảng kết nối Freelancer đã kiểm định & Doanh nghiệp" },
                    new() { Key = "Seo:DefaultDescription", Value = "Kết nối chuyên gia công nghệ đã kiểm định năng lực với doanh nghiệp qua Smart Match minh bạch và Direct Handshake." },
                    new() { Key = "Seo:DefaultKeywords", Value = "freelancer, it outsourcing, smart match, vietqr, nash" },
                    new() { Key = "Footer:CompanyName", Value = "NASH" },
                    new() { Key = "Footer:Description", Value = "Nền tảng kết nối Freelancer đã kiểm định năng lực với Doanh nghiệp qua Smart Match minh bạch." },
                    new() { Key = "Footer:Email", Value = "support@nash.vn" },
                    new() { Key = "Footer:Phone", Value = "1900 6868" },
                    new() { Key = "Footer:Address", Value = "Tầng 12, Tòa nhà Innovation, Quận 1, TP. Hồ Chí Minh" },
                    new() { Key = "Footer:CopyrightText", Value = "© 2026 NASH Platform. All rights reserved." },
                    new() { Key = "contract_categories", Value = categoriesJson },
                };
                context.SystemSettings.AddRange(settings);
                await context.SaveChangesAsync();
            }

            // 5. Seed Skills & SkillTests (>= 10)
            List<Skill> skills;
            if (!await context.Skills.AnyAsync())
            {
                skills = new List<Skill>
                {
                    new() { Name = "C# / .NET", Description = "Phát triển backend doanh nghiệp với ASP.NET Core, EF Core và Clean Architecture.", IsActive = true },
                    new() { Name = "React / Next.js", Description = "Xây dựng ứng dụng web hiện đại với React, Next.js, SSR/SSG và TypeScript.", IsActive = true },
                    new() { Name = "TypeScript", Description = "Lập trình an toàn kiểu dữ liệu cho hệ thống Frontend và Node.js quy mô lớn.", IsActive = true },
                    new() { Name = "PostgreSQL", Description = "Thiết kế cơ sở dữ liệu quan hệ, tối ưu truy vấn và chỉ mục hiệu năng cao.", IsActive = true },
                    new() { Name = "Docker & Kubernetes", Description = "Containerization, CI/CD và vận hành cụm Kubernetes trên môi trường production.", IsActive = true },
                    new() { Name = "Node.js", Description = "Xây dựng REST API và dịch vụ thời gian thực hiệu suất cao bằng Node.js.", IsActive = true },
                    new() { Name = "Python", Description = "Phát triển backend FastAPI/Django, xử lý dữ liệu và tự động hóa.", IsActive = true },
                    new() { Name = "AWS Cloud", Description = "Kiến trúc hạ tầng đám mây AWS (EC2, RDS, S3, CloudFront, IAM).", IsActive = true },
                    new() { Name = "UI/UX Figma", Description = "Thiết kế giao diện người dùng, hệ thống Design System và prototype tương tác.", IsActive = true },
                    new() { Name = "Flutter", Description = "Phát triển ứng dụng di động đa nền tảng iOS và Android mượt mà.", IsActive = true },
                    new() { Name = "Go (Golang)", Description = "Xây dựng dịch vụ phân tán hiệu năng cao, đồng thời hóa với Goroutines.", IsActive = true },
                    new() { Name = "QA Automation", Description = "Kiểm thử tự động End-to-End với Playwright, Cypress và xUnit.", IsActive = true },
                };
                context.Skills.AddRange(skills);
                await context.SaveChangesAsync();
            }
            else
            {
                skills = await context.Skills.OrderBy(s => s.Name).ToListAsync();
            }

            List<SkillTest> skillTests;
            if (!await context.SkillTests.AnyAsync())
            {
                skillTests = skills.Select((s, idx) => new SkillTest
                {
                    SkillId = s.Id,
                    Title = $"Bài kiểm tra năng lực {s.Name}",
                    Version = "v1.0",
                    PassingScore = 80,
                    TimeLimitMinutes = 15,
                    Status = TestStatus.Active,
                    TasksJson = BuildSkillQuestionsJson(s.Name, idx),
                }).ToList();
                context.SkillTests.AddRange(skillTests);
                await context.SaveChangesAsync();
            }
            else
            {
                skillTests = await context.SkillTests.ToListAsync();
            }

            // 5b. Seed Reference ContractTemplates, Pages, Faqs, ContactTopics, CcEmailContacts & EmailTemplates (safe in all environments)
            if (!await context.ContractTemplates.AnyAsync())
            {
                var templateNames = new[]
                {
                    "Hợp đồng Phát triển Phần mềm Theo Cột mốc (Standard)",
                    "Hợp đồng Phát triển Web App & API (.NET / Next.js)",
                    "Hợp đồng Tư vấn & Tối ưu Cơ sở dữ liệu",
                    "Hợp đồng Triển khai Hạ tầng Cloud & DevOps",
                    "Hợp đồng Thiết kế Giao diện UI/UX & Design System",
                    "Hợp đồng Phát triển Ứng dụng Di động (iOS / Android)",
                    "Hợp đồng Kiểm thử Tự động & Đảm bảo Chất lượng (QA)",
                    "Hợp đồng Bảo trì & Vận hành Hệ thống Hàng tháng",
                    "Hợp đồng Nghiên cứu & Tích hợp Giải pháp AI/Data",
                    "Thỏa thuận Bảo mật Thông tin & Sở hữu Trí tuệ (NDA)",
                };
                context.ContractTemplates.AddRange(templateNames.Select(name => new ContractTemplate
                {
                    Name = name,
                    ContentHtml = $"<h3>{name}</h3><p>Dự án: <strong>{{{{PROJECT_TITLE}}}}</strong></p><p>Bên A (Client): <strong>{{{{CLIENT_NAME}}}}</strong> — Bên B (Freelancer): <strong>{{{{FREELANCER_NAME}}}}</strong></p><p>Tổng giá trị hợp đồng: <strong>{{{{BUDGET_VND}}}}</strong>. Thời gian từ {{{{START_DATE}}}} đến {{{{END_DATE}}}}.</p>",
                    ContentJson = "{}",
                    IsActive = true,
                }));
                await context.SaveChangesAsync();
            }

            if (!isDevelopment)
            {
                // Optional one-time Production SuperAdmin bootstrap from environment secrets
                var hasAnyAdmin = await context.DomainUsers.AsNoTracking().AnyAsync(u => u.Role == Role.Admin);
                if (!hasAnyAdmin)
                {
                    var bootstrapEmail = configuration["ADMIN_BOOTSTRAP_EMAIL"];
                    var bootstrapPassword = configuration["ADMIN_BOOTSTRAP_PASSWORD"];
                    if (!string.IsNullOrWhiteSpace(bootstrapEmail) &&
                        !string.IsNullOrWhiteSpace(bootstrapPassword) &&
                        bootstrapPassword.Length >= 12)
                    {
                        await EnsureAccountAsync(
                            context, userManager, bootstrapEmail.Trim(), bootstrapPassword, "Admin", "NASH", Role.Admin);
                    }
                }
                return;
            }

            var defaultPassword = configuration["AdminSeed:Password"] ?? "Admin@123456";
            var adminEmail = configuration["AdminSeed:Email"] ?? "admin@gmail.com";

            var adminUser = await EnsureAccountAsync(
                context, userManager, adminEmail, defaultPassword, "Admin", "NASH", Role.Admin);
            var freelancerUser = await EnsureAccountAsync(
                context, userManager, "freelancer@gmail.com", defaultPassword, "Tuấn Hùng", "Võ", Role.Freelancer);
            var clientUser = await EnsureAccountAsync(
                context, userManager, "client@gmail.com", defaultPassword, "Minh Anh", "Nguyễn", Role.Client);

            // Fast-path in Development if demo data already exists
            if (await context.Projects.AsNoTracking().AnyAsync())
            {
                return;
            }

            // 6. Seed FreelancerProfile & ClientProfile
            var fp = await context.FreelancerProfiles.FirstOrDefaultAsync(x => x.UserId == freelancerUser.Id);
            if (fp == null)
            {
                fp = new FreelancerProfile
                {
                    UserId = freelancerUser.Id,
                    Headline = "Senior Fullstack Engineer (.NET 8 / Next.js / PostgreSQL)",
                    HourlyRate = 450000,
                    YearsOfExperience = 6,
                    IsAvailable = true,
                    Bio = "Kỹ sư phần mềm với hơn 6 năm kinh nghiệm thiết kế và triển khai hệ thống tài chính, thương mại điện tử và SaaS B2B theo kiến trúc Clean Architecture & Modular Monolith.",
                    City = "TP. Hồ Chí Minh",
                    Country = "Việt Nam",
                    Timezone = "UTC+7",
                    HoursPerWeek = "> 30 hrs/week",
                    GithubUrl = "https://github.com/votuanhung-dev",
                    LinkedinUrl = "https://linkedin.com/in/votuanhung",
                    WebsiteUrl = "https://tuanhung.dev",
                    BankBin = "970422",
                    BankName = "MB Bank (Quân Đội)",
                    BankAccountNumber = "0987654321",
                    BankAccountName = "VO TUAN HUNG",
                    JobSuccessScore = 98m,
                };
                context.FreelancerProfiles.Add(fp);
                await context.SaveChangesAsync();
            }

            var cp = await context.ClientProfiles.FirstOrDefaultAsync(x => x.UserId == clientUser.Id);
            if (cp == null)
            {
                cp = new ClientProfile
                {
                    UserId = clientUser.Id,
                    CompanyName = "Công ty TNHH Giải pháp Công nghệ NASH",
                    Industry = "Công nghệ thông tin & Phần mềm",
                    CompanySize = "51-200 nhân sự",
                    WebsiteUrl = "https://nash.vn",
                    TaxCode = "0316889912",
                    BillingAddress = "Tầng 12, Tòa nhà Innovation, Quận 1",
                    City = "TP. Hồ Chí Minh",
                    Country = "Việt Nam",
                    ContactPhone = "0901234567",
                    Bio = "Đơn vị phát triển giải pháp chuyển đổi số doanh nghiệp, hệ thống ERP và nền tảng thương mại điện tử quy mô lớn tại Việt Nam.",
                };
                context.ClientProfiles.Add(cp);
                await context.SaveChangesAsync();
            }

            // 7. Seed Freelancer sub-collections (>= 10 each)
            if (!await context.PortfolioItems.AnyAsync())
            {
                var portfolioNames = new[]
                {
                    ("Hệ thống Thanh toán VietQR Doanh nghiệp", "Lead Backend Architect", ".NET 8,PostgreSQL,Redis"),
                    ("Cổng Thương mại Điện tử B2B VietSupply", "Senior Fullstack Developer", "Next.js,TypeScript,ASP.NET Core"),
                    ("Nền tảng Quản lý Kho vận Logistics", "Tech Lead", ".NET,Docker,PostgreSQL"),
                    ("Ứng dụng Đặt lịch Khám bệnh TeleMed", "Fullstack Engineer", "React,Node.js,AWS"),
                    ("Hệ thống CRM & Email Automation", "Backend Engineer", "C#,Hangfire,PostgreSQL"),
                    ("Dashboard Phân tích Dữ liệu Thời gian thực", "Frontend Architect", "Next.js,Tailwind,TypeScript"),
                    ("Cổng Đào tạo Trực tuyến EdTech Pro", "Fullstack Developer", "React,.NET 8,Docker"),
                    ("Hệ thống Kiểm định Kỹ năng Trực tuyến", "System Architect", "C#,xUnit,PostgreSQL"),
                    ("Ứng dụng Quản lý Tài chính Cá nhân FinTrack", "Mobile & API Developer", "Flutter,.NET,Redis"),
                    ("Nền tảng Quản trị Nhân sự HRM Cloud", "Senior Software Engineer", "Next.js,C#,Kubernetes"),
                };
                context.PortfolioItems.AddRange(portfolioNames.Select((p, i) => new PortfolioItem
                {
                    FreelancerProfileId = fp.Id,
                    Title = p.Item1,
                    Role = p.Item2,
                    Description = $"Thiết kế và triển khai hoàn chỉnh {p.Item1.ToLowerInvariant()}, đảm bảo hiệu năng cao, bảo mật phân quyền chặt chẽ và độ ổn định 99.9% trên môi trường production.",
                    TechStackJson = JsonSerializer.Serialize(p.Item3.Split(',')),
                    LiveUrl = $"https://demo.nash.vn/portfolio-{i + 1}",
                    RepoUrl = $"https://github.com/votuanhung-dev/project-{i + 1}",
                }));
                await context.SaveChangesAsync();
            }

            if (!await context.WorkExperiences.AnyAsync())
            {
                var companies = new[]
                {
                    ("VNPAY Enterprise Solutions", "Senior .NET Backend Engineer", 2024, true),
                    ("Tiki Tech Hub", "Fullstack Software Engineer", 2023, false),
                    ("Momo FinTech Lab", "Backend Developer", 2022, false),
                    ("FPT Software Global", "Software Engineer (.NET / React)", 2021, false),
                    ("KMS Technology Vietnam", "Associate Software Engineer", 2020, false),
                    ("Base.vn SaaS Platform", "Frontend Developer (TypeScript)", 2019, false),
                    ("Haravan Commerce", "Junior Web Developer", 2018, false),
                    ("Sendo Tech", "Database Optimization Intern", 2018, false),
                    ("ZaloPay Engineering", "API Integration Specialist", 2023, false),
                    ("NASH Consulting Partner", "Independent Solution Architect", 2025, true),
                };
                context.WorkExperiences.AddRange(companies.Select((c, i) => new WorkExperience
                {
                    FreelancerProfileId = fp.Id,
                    CompanyName = c.Item1,
                    Position = c.Item2,
                    StartDate = new DateTime(c.Item3, (i % 12) + 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    EndDate = c.Item4 ? null : new DateTime(c.Item3 + 1, (i % 12) + 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    IsCurrentRole = c.Item4,
                    Description = $"Tham gia phát triển kiến trúc hệ thống lõi, tối ưu hóa truy vấn PostgreSQL và xây dựng quy trình CI/CD tự động tại {c.Item1}.",
                }));
                await context.SaveChangesAsync();
            }

            if (!await context.Educations.AnyAsync())
            {
                var edus = new[]
                {
                    ("Đại học Bách Khoa TP.HCM", "Kỹ sư", "Khoa học Máy tính", 2014, 2018),
                    ("Đại học Khoa học Tự nhiên TP.HCM", "Chứng chỉ Chuyên sâu", "Kiến trúc Phần mềm Phân tán", 2019, 2019),
                    ("AWS Training & Certification", "Chuyên gia Đám mây", "Cloud Architecture on AWS", 2020, 2020),
                    ("Microsoft Learn Academy", "Chứng nhận Chuyên môn", "ASP.NET Core Enterprise Architecture", 2021, 2021),
                    ("CNCF Cloud Native Academy", "Chứng nhận Thực hành", "Kubernetes & Container Orchestration", 2022, 2022),
                    ("PostgreSQL Global Academy", "Chuyên viên Tối ưu", "Database Performance Tuning", 2022, 2022),
                    ("Frontend Masters", "Chứng nhận Nâng cao", "TypeScript & Next.js App Architecture", 2023, 2023),
                    ("Coursera DeepLearning.AI", "Chứng chỉ", "Software Engineering for AI Systems", 2024, 2024),
                    ("Scrum.org", "Chứng nhận", "Professional Scrum Developer", 2021, 2021),
                    ("Nordic Coder Academy", "Bootcamp", "React & Modern Web Engineering", 2018, 2018),
                };
                context.Educations.AddRange(edus.Select(e => new Education
                {
                    FreelancerProfileId = fp.Id,
                    School = e.Item1,
                    Degree = e.Item2,
                    FieldOfStudy = e.Item3,
                    StartYear = e.Item4,
                    EndYear = e.Item5,
                }));
                await context.SaveChangesAsync();
            }

            if (!await context.Certifications.AnyAsync())
            {
                var certs = new[]
                {
                    ("AWS Certified Solutions Architect – Associate", "Amazon Web Services", "AWS-SAA-2024-8821"),
                    ("Microsoft Certified: Azure Developer Associate", "Microsoft", "MS-AZ204-9910"),
                    ("Certified Kubernetes Application Developer (CKAD)", "Cloud Native Computing Foundation", "CNCF-CKAD-4412"),
                    ("PostgreSQL 16 Associate Certification", "PostgreSQL Global Development", "PG-16-3309"),
                    ("Meta Front-End Developer Professional", "Meta / Coursera", "META-FE-7712"),
                    ("Google UX Design Professional Certificate", "Google", "GOOG-UX-5521"),
                    ("HashiCorp Certified: Terraform Associate", "HashiCorp", "HC-TF-1182"),
                    ("Professional Scrum Master I (PSM I)", "Scrum.org", "PSM1-6642"),
                    ("Docker Certified Associate", "Mirantis / Docker", "DCA-2023-9012"),
                    ("IELTS Academic 7.5", "British Council", "IELTS-VN-8834"),
                };
                context.Certifications.AddRange(certs.Select((c, i) => new Certification
                {
                    FreelancerProfileId = fp.Id,
                    Name = c.Item1,
                    Issuer = c.Item2,
                    IssueDate = DateTime.UtcNow.AddMonths(-(i + 2)),
                    CredentialId = c.Item3,
                    CredentialUrl = $"https://verify.nash.vn/cert/{c.Item3}",
                }));
                await context.SaveChangesAsync();
            }

            if (!await context.Languages.AnyAsync())
            {
                var langs = new[]
                {
                    ("Tiếng Việt", "Native"),
                    ("Tiếng Anh (English)", "Fluent"),
                    ("Tiếng Nhật (Japanese)", "Conversational"),
                    ("Tiếng Trung (Mandarin)", "Basic"),
                    ("Tiếng Hàn (Korean)", "Basic"),
                    ("Tiếng Đức (German)", "Basic"),
                    ("Tiếng Pháp (French)", "Basic"),
                    ("Tiếng Tây Ban Nha (Spanish)", "Basic"),
                    ("Tiếng Anh Kỹ thuật (Technical English)", "Fluent"),
                    ("Tiếng Anh Thương mại (Business English)", "Fluent"),
                };
                context.Languages.AddRange(langs.Select(l => new LanguageProficiency
                {
                    FreelancerProfileId = fp.Id,
                    Language = l.Item1,
                    ProficiencyLevel = l.Item2,
                }));
                await context.SaveChangesAsync();
            }

            // 8. Seed SkillTestAttempts & VerifiedSkills (>= 10) for freelancer@gmail.com
            if (!await context.SkillTestAttempts.AnyAsync())
            {
                var attempts = new List<SkillTestAttempt>();
                var verified = new List<VerifiedSkill>();

                foreach (var test in skillTests.Take(10))
                {
                    var attempt = new SkillTestAttempt
                    {
                        UserId = freelancerUser.Id,
                        SkillTestId = test.Id,
                        Status = AttemptStatus.Passed,
                        UserAnswersJson = "{\"0\":0,\"1\":1,\"2\":0,\"3\":2,\"4\":1}",
                        Score = 92,
                        StartedAt = DateTime.UtcNow.AddDays(-20),
                        SubmittedAt = DateTime.UtcNow.AddDays(-20).AddMinutes(11),
                    };
                    attempts.Add(attempt);
                    verified.Add(new VerifiedSkill
                    {
                        UserId = freelancerUser.Id,
                        SkillId = test.SkillId,
                        SkillTestAttemptId = attempt.Id,
                        Status = VerifiedSkillStatus.Verified,
                        VerifiedAt = DateTime.UtcNow.AddDays(-20),
                        ExpiredAt = DateTime.UtcNow.AddYears(1),
                    });
                }

                context.SkillTestAttempts.AddRange(attempts);
                await context.SaveChangesAsync();

                context.VerifiedSkills.AddRange(verified);
                await context.SaveChangesAsync();
            }

            // 9. Seed Projects (>= 10, owned by client@gmail.com) & ProjectSkillRequirements (>= 20)
            List<Project> projects;
            if (!await context.Projects.AnyAsync())
            {
                var projectSpecs = new[]
                {
                    ("Xây dựng Cổng Thanh toán VietQR & Đối soát Tự động", "IT & Software", PricingType.FixedPrice, 35000000m, 55000000m, ProjectStatus.Published, 0, 1),
                    ("Phát triển Dashboard Quản trị SaaS bằng Next.js & TypeScript", "Web & Fullstack", PricingType.FixedPrice, 28000000m, 42000000m, ProjectStatus.Published, 1, 2),
                    ("Tối ưu Hiệu năng Cơ sở dữ liệu PostgreSQL cho Hệ thống ERP", "IT & Software", PricingType.Hourly, 400000m, 650000m, ProjectStatus.Published, 3, 0),
                    ("Triển khai Cụm Kubernetes & CI/CD Production trên AWS", "Cloud & DevOps", PricingType.FixedPrice, 30000000m, 48000000m, ProjectStatus.Published, 4, 7),
                    ("Xây dựng Hệ thống CRM & Tự động hóa Email Doanh nghiệp", "Web & Fullstack", PricingType.FixedPrice, 45000000m, 65000000m, ProjectStatus.InProgress, 0, 1),
                    ("Phát triển API Đặt lịch & Thông báo Thời gian thực", "IT & Software", PricingType.FixedPrice, 25000000m, 38000000m, ProjectStatus.InProgress, 0, 3),
                    ("Thiết kế Design System & Giao diện Mobile App trên Figma", "UI/UX & Design", PricingType.FixedPrice, 18000000m, 26000000m, ProjectStatus.InProgress, 8, 1),
                    ("Xây dựng Ứng dụng Theo dõi Đơn hàng Đa nền tảng Flutter", "Mobile Development", PricingType.FixedPrice, 40000000m, 60000000m, ProjectStatus.InProgress, 9, 5),
                    ("Phát triển Dịch vụ Xử lý Dữ liệu Python & FastAPI", "AI & Data Science", PricingType.FixedPrice, 22000000m, 32000000m, ProjectStatus.Completed, 6, 3),
                    ("Xây dựng Bộ Test Tự động E2E với Playwright", "QA & Automation", PricingType.FixedPrice, 15000000m, 22000000m, ProjectStatus.Completed, 11, 2),
                    ("Nâng cấp Hệ thống Microservice Thanh toán bằng Golang", "IT & Software", PricingType.FixedPrice, 50000000m, 75000000m, ProjectStatus.Completed, 10, 4),
                    ("Phác thảo Kiến trúc Cổng Khách hàng Doanh nghiệp (Draft)", "Web & Fullstack", PricingType.FixedPrice, 30000000m, 40000000m, ProjectStatus.Draft, 0, 1),
                };

                projects = new List<Project>();
                foreach (var (spec, idx) in projectSpecs.Select((s, i) => (s, i)))
                {
                    var proj = new Project
                    {
                        ClientId = clientUser.Id,
                        Title = spec.Item1,
                        Description = $"Dự án trọng điểm thuộc mảng {spec.Item2}. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.",
                        Category = spec.Item2,
                        SubCategory = spec.Item2,
                        PricingType = spec.Item3,
                        BudgetMin = spec.Item3 == PricingType.FixedPrice ? spec.Item4 : null,
                        BudgetMax = spec.Item3 == PricingType.FixedPrice ? spec.Item5 : null,
                        HourlyRateMin = spec.Item3 == PricingType.Hourly ? spec.Item4 : null,
                        HourlyRateMax = spec.Item3 == PricingType.Hourly ? spec.Item5 : null,
                        Scope = idx % 3 == 0 ? ProjectScope.Large : ProjectScope.Medium,
                        ExperienceLevel = ExperienceLevel.Expert,
                        LocationPreference = "Remote / TP.HCM",
                        PreferredLanguage = "Tiếng Việt & Tiếng Anh",
                        StartDate = DateTime.UtcNow.AddDays(-15 + idx),
                        EndDate = DateTime.UtcNow.AddDays(30 + idx * 5),
                        Status = spec.Item6,
                        CreatedAt = DateTime.UtcNow.AddDays(-20 + idx),
                    };
                    projects.Add(proj);
                }

                context.Projects.AddRange(projects);
                await context.SaveChangesAsync();

                var reqs = new List<ProjectSkillRequirement>();
                for (int i = 0; i < projects.Count; i++)
                {
                    var s1 = skills[projectSpecs[i].Item7 % skills.Count];
                    var s2 = skills[projectSpecs[i].Item8 % skills.Count];
                    reqs.Add(new ProjectSkillRequirement
                    {
                        ProjectId = projects[i].Id,
                        SkillId = s1.Id,
                        IsMandatory = true,
                        MinimumExperienceYears = 3,
                    });
                    if (s2.Id != s1.Id)
                    {
                        reqs.Add(new ProjectSkillRequirement
                        {
                            ProjectId = projects[i].Id,
                            SkillId = s2.Id,
                            IsMandatory = false,
                            MinimumExperienceYears = 2,
                        });
                    }
                }
                context.ProjectSkillRequirements.AddRange(reqs);
                await context.SaveChangesAsync();
            }
            else
            {
                projects = await context.Projects.OrderBy(p => p.CreatedAt).ToListAsync();
            }

            // 10. Seed Matches (>= 10)
            if (!await context.Matches.AnyAsync())
            {
                var matches = projects.Take(10).Select((p, i) => new Match
                {
                    ProjectId = p.Id,
                    FreelancerId = freelancerUser.Id,
                    Score = 96 - i,
                    MatchVersion = "v1.0",
                    ReasonsJson = JsonSerializer.Serialize(new[]
                    {
                        "Đạt 100% kỹ năng bắt buộc đã qua kiểm định",
                        "6 năm kinh nghiệm thực chiến phù hợp yêu cầu",
                        "Mức thù lao phù hợp ngân sách dự án",
                        "Sẵn sàng nhận việc ngay",
                    }),
                    Status = i < 4 ? MatchStatus.Recommended : MatchStatus.Viewed,
                }).ToList();
                context.Matches.AddRange(matches);
                await context.SaveChangesAsync();
            }

            // 11. Seed ContractTemplates (>= 10)
            if (!await context.ContractTemplates.AnyAsync())
            {
                var templateNames = new[]
                {
                    "Hợp đồng Phát triển Phần mềm Theo Cột mốc (Standard)",
                    "Hợp đồng Phát triển Web App & API (.NET / Next.js)",
                    "Hợp đồng Tư vấn & Tối ưu Cơ sở dữ liệu",
                    "Hợp đồng Triển khai Hạ tầng Cloud & DevOps",
                    "Hợp đồng Thiết kế Giao diện UI/UX & Design System",
                    "Hợp đồng Phát triển Ứng dụng Di động (iOS / Android)",
                    "Hợp đồng Kiểm thử Tự động & Đảm bảo Chất lượng (QA)",
                    "Hợp đồng Bảo trì & Vận hành Hệ thống Hàng tháng",
                    "Hợp đồng Nghiên cứu & Tích hợp Giải pháp AI/Data",
                    "Thỏa thuận Bảo mật Thông tin & Sở hữu Trí tuệ (NDA)",
                };
                context.ContractTemplates.AddRange(templateNames.Select(name => new ContractTemplate
                {
                    Name = name,
                    ContentHtml = $"<h3>{name}</h3><p>Dự án: <strong>{{{{PROJECT_TITLE}}}}</strong></p><p>Bên A (Client): <strong>{{{{CLIENT_NAME}}}}</strong> — Bên B (Freelancer): <strong>{{{{FREELANCER_NAME}}}}</strong></p><p>Tổng giá trị hợp đồng: <strong>{{{{BUDGET_VND}}}}</strong>. Thời gian từ {{{{START_DATE}}}} đến {{{{END_DATE}}}}.</p>",
                    ContentJson = "{}",
                    IsActive = true,
                }));
                await context.SaveChangesAsync();
            }

            // 12. Seed Invitations (>= 10), ContractDrafts (>= 12), Contracts (>= 10), Milestones (>= 20), PaymentTransactions (>= 12), Reviews (>= 10)
            if (!await context.Invitations.AnyAsync())
            {
                var invitations = new List<Invitation>();
                var drafts = new List<ContractDraft>();
                var contracts = new List<Contract>();
                var milestones = new List<Milestone>();
                var payments = new List<PaymentTransaction>();
                var reviews = new List<Review>();

                for (int i = 0; i < 10; i++)
                {
                    var proj = projects[i % projects.Count];
                    var budget = (proj.BudgetMax ?? 30000000m);
                    var start = DateTime.UtcNow.AddDays(-20 + i);
                    var end = DateTime.UtcNow.AddDays(25 + i * 3);

                    var invStatus = i switch
                    {
                        0 => InvitationStatus.Sent,
                        1 => InvitationStatus.Viewed,
                        2 => InvitationStatus.Countered,
                        3 => InvitationStatus.Declined,
                        _ => InvitationStatus.Accepted
                    };

                    var inv = new Invitation
                    {
                        ProjectId = proj.Id,
                        FreelancerId = freelancerUser.Id,
                        SenderId = clientUser.Id,
                        Status = invStatus,
                        ExpiresAt = DateTime.UtcNow.AddDays(7),
                        CreatedAt = DateTime.UtcNow.AddDays(-15 + i),
                        UpdatedAt = DateTime.UtcNow.AddDays(-14 + i),
                    };
                    invitations.Add(inv);

                    var draftV1 = new ContractDraft
                    {
                        InvitationId = inv.Id,
                        VersionNumber = 1,
                        ProposedBudget = budget - 2000000m,
                        ProposedStartDate = start,
                        ProposedEndDate = end,
                        ContractContentHtml = $"<p>Bản thảo v1 cho dự án <strong>{proj.Title}</strong> với ngân sách đề xuất {(budget - 2000000m):N0} VND.</p>",
                        ContractContentJson = "{}",
                        CreatedById = clientUser.Id,
                        Status = invStatus == InvitationStatus.Countered ? ContractDraftStatus.Countered : ContractDraftStatus.Sent,
                        CreatedAt = DateTime.UtcNow.AddDays(-15 + i),
                    };
                    drafts.Add(draftV1);

                    ContractDraft activeDraft = draftV1;
                    if (invStatus == InvitationStatus.Countered || invStatus == InvitationStatus.Accepted)
                    {
                        var draftV2 = new ContractDraft
                        {
                            InvitationId = inv.Id,
                            VersionNumber = 2,
                            ProposedBudget = budget,
                            ProposedStartDate = start,
                            ProposedEndDate = end,
                            ContractContentHtml = $"<p>Bản thảo v2 điều chỉnh phạm vi nghiệm thu và ngân sách chốt {budget:N0} VND cho dự án <strong>{proj.Title}</strong>.</p>",
                            ContractContentJson = "{}",
                            CreatedById = i == 2 ? clientUser.Id : freelancerUser.Id,
                            Status = invStatus == InvitationStatus.Accepted ? ContractDraftStatus.Accepted : ContractDraftStatus.Sent,
                            CreatedAt = DateTime.UtcNow.AddDays(-14 + i),
                        };
                        drafts.Add(draftV2);
                        activeDraft = draftV2;
                    }

                    // Create 10 Contracts (6 from Accepted invitations + 4 historical completed contracts)
                    var isCompleted = i >= 6;
                    var contract = new Contract
                    {
                        ProjectId = proj.Id,
                        FreelancerId = freelancerUser.Id,
                        AcceptedDraftId = activeDraft.Id,
                        AgreedBudget = budget,
                        StartDate = start,
                        EndDate = end,
                        Status = isCompleted ? ContractStatus.Completed : ContractStatus.Active,
                        CreatedAt = DateTime.UtcNow.AddDays(-12 + i),
                    };
                    contracts.Add(contract);

                    var half = Math.Round(budget / 2, 0);
                    var m1 = new Milestone
                    {
                        ContractId = contract.Id,
                        Title = "Giai đoạn 1: Phân tích Kiến trúc & Dựng Khung Hệ thống",
                        Description = "Hoàn thành thiết kế DB, API specification và giao diện khung.",
                        Amount = half,
                        DueDate = start.AddDays(15),
                        Status = MilestoneStatus.Accepted,
                        SubmissionNotes = "Đã bàn giao tài liệu kiến trúc và source code giai đoạn 1.",
                        FeedbackNotes = "Đạt chuẩn yêu cầu kỹ thuật.",
                    };
                    var m2 = new Milestone
                    {
                        ContractId = contract.Id,
                        Title = "Giai đoạn 2: Hoàn thiện Tính năng & Bàn giao Production",
                        Description = "Hoàn tất tích hợp, kiểm thử và triển khai vận hành.",
                        Amount = budget - half,
                        DueDate = end,
                        Status = isCompleted
                            ? MilestoneStatus.Accepted
                            : (i % 3 == 0 ? MilestoneStatus.Submitted : (i % 3 == 1 ? MilestoneStatus.InProgress : MilestoneStatus.ChangesRequested)),
                        SubmissionNotes = isCompleted || i % 3 == 0 ? "Đã hoàn thành bàn giao đầy đủ kèm unit test." : string.Empty,
                        FeedbackNotes = i % 3 == 2 ? "Vui lòng bổ sung responsive cho màn hình tablet." : string.Empty,
                    };
                    milestones.Add(m1);
                    milestones.Add(m2);

                    // Payment transactions for accepted milestones
                    var txCode1 = $"NASH-{contract.Id.ToString()[..6].ToUpperInvariant()}-{m1.Id.ToString()[..4].ToUpperInvariant()}";
                    payments.Add(new PaymentTransaction
                    {
                        ContractId = contract.Id,
                        MilestoneId = m1.Id,
                        PayerId = clientUser.Id,
                        PayeeId = freelancerUser.Id,
                        Amount = m1.Amount,
                        Currency = "VND",
                        PaymentMethod = "VietQR",
                        Status = "Completed",
                        TransactionCode = txCode1,
                        QrUrl = $"https://img.vietqr.io/image/970422-0987654321-compact2.png?amount={(long)m1.Amount}&addInfo={txCode1}&accountName=VO%20TUAN%20HUNG",
                        CreatedAt = DateTime.UtcNow.AddDays(-8 + i),
                        CompletedAt = DateTime.UtcNow.AddDays(-7 + i),
                    });

                    if (isCompleted || i < 2)
                    {
                        var txCode2 = $"NASH-{contract.Id.ToString()[..6].ToUpperInvariant()}-{m2.Id.ToString()[..4].ToUpperInvariant()}";
                        payments.Add(new PaymentTransaction
                        {
                            ContractId = contract.Id,
                            MilestoneId = m2.Id,
                            PayerId = clientUser.Id,
                            PayeeId = freelancerUser.Id,
                            Amount = m2.Amount,
                            Currency = "VND",
                            PaymentMethod = "VietQR",
                            Status = isCompleted ? "Completed" : "Pending",
                            TransactionCode = txCode2,
                            QrUrl = $"https://img.vietqr.io/image/970422-0987654321-compact2.png?amount={(long)m2.Amount}&addInfo={txCode2}&accountName=VO%20TUAN%20HUNG",
                            CreatedAt = DateTime.UtcNow.AddDays(-2 + i),
                            CompletedAt = isCompleted ? DateTime.UtcNow.AddDays(-1 + i) : null,
                        });
                    }

                    // Mutual reviews (10+ total)
                    if (i >= 5)
                    {
                        reviews.Add(new Review
                        {
                            ContractId = contract.Id,
                            ReviewerId = clientUser.Id,
                            RevieweeId = freelancerUser.Id,
                            Rating = 5,
                            Comment = "Chất lượng bàn giao xuất sắc, trao đổi rõ ràng và đúng tiến độ cam kết.",
                            CreatedAt = DateTime.UtcNow.AddDays(-3 + i),
                        });
                        reviews.Add(new Review
                        {
                            ContractId = contract.Id,
                            ReviewerId = freelancerUser.Id,
                            RevieweeId = clientUser.Id,
                            Rating = 5,
                            Comment = "Khách hàng mô tả yêu cầu chi tiết, nghiệm thu minh bạch và thanh toán VietQR nhanh chóng.",
                            CreatedAt = DateTime.UtcNow.AddDays(-2 + i),
                        });
                    }
                }

                context.Invitations.AddRange(invitations);
                await context.SaveChangesAsync();
                context.ContractDrafts.AddRange(drafts);
                await context.SaveChangesAsync();
                context.Contracts.AddRange(contracts);
                await context.SaveChangesAsync();
                context.Milestones.AddRange(milestones);
                await context.SaveChangesAsync();
                context.PaymentTransactions.AddRange(payments);
                await context.SaveChangesAsync();
                context.Reviews.AddRange(reviews);
                await context.SaveChangesAsync();
            }

            // 13. Seed Notifications (>= 10)
            if (!await context.Notifications.AnyAsync())
            {
                var notifs = new List<Notification>
                {
                    new() { UserId = freelancerUser.Id, Title = "Lời mời hợp tác mới", Message = "Bạn nhận được lời mời trực tiếp từ Công ty TNHH Giải pháp Công nghệ NASH.", Type = NotificationType.ContractUpdate, IsRead = false },
                    new() { UserId = freelancerUser.Id, Title = "Thanh toán VietQR thành công", Message = "Khách hàng đã giải ngân cột mốc Giai đoạn 1 qua VietQR.", Type = NotificationType.MilestoneUpdate, IsRead = false },
                    new() { UserId = freelancerUser.Id, Title = "Đánh giá 5 sao mới", Message = "Nguyễn Minh Anh đã để lại đánh giá 5 sao cho hợp đồng vừa hoàn thành.", Type = NotificationType.ReviewReceived, IsRead = true },
                    new() { UserId = freelancerUser.Id, Title = "Chứng nhận kỹ năng mới", Message = "Huy hiệu C# / .NET đã được kích hoạt trên hồ sơ công khai của bạn.", Type = NotificationType.System, IsRead = true },
                    new() { UserId = freelancerUser.Id, Title = "Cập nhật điều khoản thương lượng", Message = "Khách hàng đã gửi bản thảo hợp đồng phiên bản v2.", Type = NotificationType.ContractUpdate, IsRead = false },
                    new() { UserId = clientUser.Id, Title = "Smart Match Top 3 hoàn tất", Message = "Hệ thống đã tìm thấy ứng viên đạt 96% độ phù hợp cho dự án mới của bạn.", Type = NotificationType.System, IsRead = false },
                    new() { UserId = clientUser.Id, Title = "Freelancer đã nộp bàn giao", Message = "Võ Tuấn Hùng đã gửi sản phẩm bàn giao cho cột mốc Giai đoạn 2.", Type = NotificationType.MilestoneUpdate, IsRead = false },
                    new() { UserId = clientUser.Id, Title = "Hợp đồng được kích hoạt", Message = "Hợp đồng mới đã chính thức có hiệu lực sau khi hai bên xác nhận điều khoản.", Type = NotificationType.ContractUpdate, IsRead = true },
                    new() { UserId = clientUser.Id, Title = "Biên lai VietQR đã sẵn sàng", Message = "Giao dịch thanh toán cột mốc đã được đối soát thành công.", Type = NotificationType.MilestoneUpdate, IsRead = true },
                    new() { UserId = adminUser.Id, Title = "Báo cáo vận hành hệ thống", Message = "Hệ thống đã ghi nhận 10+ giao dịch giải ngân VietQR hoàn tất.", Type = NotificationType.System, IsRead = false },
                };
                context.Notifications.AddRange(notifs);
                await context.SaveChangesAsync();
            }

            // 14. Seed CMS: Articles (>= 10), Pages (>= 10), FaqItems (>= 10)
            if (!await context.Articles.AnyAsync())
            {
                var articleTitles = new[]
                {
                    ("Ra mắt Thuật toán Smart Match Giải thích được (Explainable Match v1.0)", "Sản phẩm"),
                    ("Hướng dẫn Kiểm định Kỹ năng để Tăng 40% Tỷ lệ Nhận Dự án", "Hướng dẫn"),
                    ("Thanh toán VietQR 24/7 theo Cột mốc Nghiệm thu trên NASH", "Tài chính"),
                    ("Tại sao Direct Handshake giúp Giảm 90% Spam Báo giá?", "Góc nhìn"),
                    ("5 Tiêu chí Tuyển dụng Kỹ sư .NET & React Chất lượng cao", "Tuyển dụng"),
                    ("Bí quyết Xây dựng Portfolio Ấn tượng cho Freelancer IT", "Nghề nghiệp"),
                    ("Quy trình Ký Hợp đồng Phiên bản Bất biến trên Nền tảng", "Pháp lý"),
                    ("Báo cáo Thị trường Freelance Công nghệ Việt Nam 2026", "Thị trường"),
                    ("Cập nhật Bộ Đề thi Kiểm định Cloud & Kubernetes mới", "Sản phẩm"),
                    ("Checklist Nghiệm thu Dự án Phần mềm An toàn cho Doanh nghiệp", "Hướng dẫn"),
                };
                context.Articles.AddRange(articleTitles.Select((a, i) => new Article
                {
                    Title = a.Item1,
                    Slug = $"bai-viet-nash-{i + 1}",
                    Category = a.Item2,
                    ContentHtml = $"<p><strong>{a.Item1}</strong> là một trong những nội dung trọng tâm giúp cộng đồng Freelancer và Doanh nghiệp hợp tác minh bạch, hiệu quả hơn trên nền tảng NASH.</p><p>Hệ thống kết hợp giữa bài thi kiểm định năng lực độc lập, thuật toán Smart Match giải thích được và quy trình hợp đồng nhiều phiên bản bất biến.</p>",
                    ContentJson = "{}",
                    IsPublished = true,
                    PublishedAt = DateTime.UtcNow.AddDays(-(10 - i)),
                    SeoTitle = a.Item1,
                    SeoDescription = a.Item1,
                    SeoKeywords = "nash,freelancer,smart match",
                    AuthorId = adminUser.Id,
                }));
                await context.SaveChangesAsync();
            }

            if (!await context.Pages.AnyAsync())
            {
                var pages = new[]
                {
                    ("Chính sách bảo mật", "privacy", "Legal"),
                    ("Điều khoản sử dụng", "terms", "Legal"),
                    ("Hướng dẫn dành cho Freelancer", "huong-dan-freelancer", "Docs"),
                    ("Hướng dẫn dành cho Khách hàng (Client)", "huong-dan-client", "Docs"),
                    ("Cơ chế Smart Match Top 3", "co-che-smart-match", "Docs"),
                    ("Quy trình Kiểm định Kỹ năng", "quy-trinh-kiem-dinh-ky-nang", "Docs"),
                    ("Thỏa thuận & Hợp đồng Phiên bản Bất biến", "hop-dong-phien-ban-bat-bien", "Docs"),
                    ("Hướng dẫn Thanh toán & Đối soát VietQR", "thanh-toan-vietqr", "Docs"),
                    ("Quy tắc Nghiệm thu & Giải quyết Tranh chấp", "nghiem-thu-va-tranh-chap", "Docs"),
                    ("Giới thiệu Nền tảng NASH", "gioi-thieu-nash", "Docs"),
                };
                context.Pages.AddRange(pages.Select(p => new Page
                {
                    Title = p.Item1,
                    Slug = p.Item2,
                    PageType = p.Item3,
                    ContentHtml = $"<h2>{p.Item1}</h2><p>Tài liệu chính thức quy định và hướng dẫn chi tiết về {p.Item1.ToLowerInvariant()} trên nền tảng NASH Platform.</p>",
                    ContentJson = "{}",
                    IsPublished = true,
                    SeoTitle = $"{p.Item1} | NASH",
                    SeoDescription = p.Item1,
                    SeoKeywords = "nash,docs,legal",
                }));
                await context.SaveChangesAsync();
            }

            if (!await context.FaqItems.AnyAsync())
            {
                var faqs = new[]
                {
                    ("NASH khác gì với các sàn freelance truyền thống?", "Chung", "NASH không cho phép spam báo giá tràn lan. Mọi kỹ năng đều qua bài thi kiểm định và thuật toán Smart Match chỉ đề xuất tối đa 3 ứng viên phù hợp nhất kèm lý do minh bạch."),
                    ("Làm sao để nhận huy hiệu Kỹ năng Đã Xác Thực?", "Freelancer", "Bạn vào mục Khảo thí Kỹ năng trong Dashboard, chọn bài thi 15 phút và đạt từ 80% trở lên để nhận huy hiệu."),
                    ("Smart Match tính điểm dựa trên những tiêu chí nào?", "Smart Match", "Thuật toán đánh giá dựa trên: Kỹ năng khớp yêu cầu (40%), Kỹ năng đã kiểm định (25%), Kinh nghiệm (15%), Phù hợp ngân sách (10%) và Trạng thái sẵn sàng (10%)."),
                    ("Tôi có thể thương lượng lại ngân sách và thời gian không?", "Hợp đồng", "Có. Cả hai bên có thể gửi đề xuất thương lượng (Counter Offer) để tạo phiên bản bản thảo hợp đồng mới bất biến."),
                    ("Thanh toán VietQR hoạt động như thế nào?", "Thanh toán", "Khi nghiệm thu cột mốc, hệ thống tạo mã VietQR chuẩn Napas 24/7 với nội dung chuyển khoản định danh để đối soát tức thì."),
                    ("Làm sao để xuất biên lai thanh toán?", "Thanh toán", "Client xem và in biên lai tại mục Thanh toán & Biên lai; Freelancer xem chứng từ thu nhập tại mục Thu nhập & Giao dịch."),
                    ("Nếu Freelancer chưa đạt kỹ năng bắt buộc thì sao?", "Smart Match", "Ứng viên không đạt kỹ năng bắt buộc sẽ không lọt vào danh sách đề xuất Top 3 cho tới khi vượt qua bài kiểm định."),
                    ("Hợp đồng sau khi ký có thể chỉnh sửa cột mốc không?", "Hợp đồng", "Client có thể thêm cột mốc mới trong phạm vi ngân sách còn lại hoặc sửa cột mốc đang chờ thực hiện."),
                    ("Tôi quên mật khẩu thì khôi phục bằng cách nào?", "Tài khoản", "Sử dụng tính năng Quên mật khẩu tại màn hình Đăng nhập để nhận mã xác thực đặt lại mật khẩu."),
                    ("Làm sao liên hệ đội ngũ hỗ trợ NASH?", "Chung", "Bạn có thể gửi yêu cầu qua trang Liên hệ hoặc email support@nash.vn."),
                };
                context.FaqItems.AddRange(faqs.Select((f, i) => new FaqItem
                {
                    Question = f.Item1,
                    Category = f.Item2,
                    AnswerHtml = $"<p>{f.Item3}</p>",
                    SortOrder = i + 1,
                    IsPublished = true,
                }));
                await context.SaveChangesAsync();
            }

            // 15. Seed CRM: ContactTopics (>= 10), CcEmailContacts (>= 10), ContactInquiries (>= 10), EmailTemplates (>= 10)
            List<ContactTopic> topics;
            if (!await context.ContactTopics.AnyAsync())
            {
                var topicNames = new[]
                {
                    "Hỗ trợ Tài khoản & Đăng nhập",
                    "Tư vấn Đăng dự án & Smart Match",
                    "Khảo thí & Xác thực Kỹ năng",
                    "Thanh toán & Đối soát VietQR",
                    "Thương lượng & Ký Hợp đồng",
                    "Nghiệm thu Cột mốc & Tranh chấp",
                    "Hợp tác Doanh nghiệp (Enterprise)",
                    "Báo lỗi Kỹ thuật / Bug Report",
                    "Đề xuất Tính năng Mới",
                    "Liên hệ Truyền thông & Pháp lý",
                };
                topics = topicNames.Select((name, i) => new ContactTopic
                {
                    Name = name,
                    Description = $"Tiếp nhận các yêu cầu liên quan đến {name.ToLowerInvariant()}.",
                    DefaultCcEmails = "support@nash.vn",
                    SortOrder = i + 1,
                    IsActive = true,
                }).ToList();
                context.ContactTopics.AddRange(topics);
                await context.SaveChangesAsync();
            }
            else
            {
                topics = await context.ContactTopics.ToListAsync();
            }

            if (!await context.CcEmailContacts.AnyAsync())
            {
                var ccs = new[]
                {
                    ("Bộ phận Hỗ trợ Khách hàng", "support@nash.vn", "Customer Support"),
                    ("Bộ phận Tài chính & Kế toán", "finance@nash.vn", "Finance"),
                    ("Bộ phận Pháp chế", "legal@nash.vn", "Legal"),
                    ("Bộ phận Kỹ thuật", "tech@nash.vn", "Engineering"),
                    ("Bộ phận Kiểm định Kỹ năng", "audit@nash.vn", "Skill QA"),
                    ("Bộ phận Phát triển Đối tác", "partners@nash.vn", "Business Dev"),
                    ("Bộ phận Vận hành Sàn", "ops@nash.vn", "Operations"),
                    ("Bộ phận Truyền thông", "pr@nash.vn", "Marketing"),
                    ("Bộ phận Bảo mật", "security@nash.vn", "Security"),
                    ("Ban Điều hành", "executive@nash.vn", "Management"),
                };
                context.CcEmailContacts.AddRange(ccs.Select(c => new CcEmailContact
                {
                    Name = c.Item1,
                    Email = c.Item2,
                    Department = c.Item3,
                    IsActive = true,
                }));
                await context.SaveChangesAsync();
            }

            if (!await context.ContactInquiries.AnyAsync())
            {
                var inquiries = Enumerable.Range(1, 10).Select(i =>
                {
                    var topic = topics[(i - 1) % topics.Count];
                    return new ContactInquiry
                    {
                        TopicId = topic.Id,
                        TopicName = topic.Name,
                        SenderName = $"Đối tác Doanh nghiệp #{i}",
                        SenderEmail = $"partner{i}@company.vn",
                        Subject = $"Yêu cầu hỗ trợ #{i}: {topic.Name}",
                        Message = $"Chúng tôi cần tư vấn chi tiết về quy trình {topic.Name.ToLowerInvariant()} cho dự án sắp tới.",
                        Status = i <= 4 ? "New" : (i <= 7 ? "InProgress" : "Replied"),
                        AdminNotes = i > 4 ? "Đã tiếp nhận và phân công xử lý." : string.Empty,
                        RepliedAt = i > 7 ? DateTime.UtcNow.AddDays(-i) : null,
                        CreatedAt = DateTime.UtcNow.AddDays(-i),
                    };
                }).ToList();
                context.ContactInquiries.AddRange(inquiries);
                await context.SaveChangesAsync();
            }

            if (!await context.EmailTemplates.AnyAsync())
            {
                var templates = new[]
                {
                    ("contact_auto_reply", "Tự động xác nhận đã nhận liên hệ", "[NASH] Đã tiếp nhận yêu cầu hỗ trợ của bạn"),
                    ("crm_manual_reply", "Mẫu phản hồi CRM chuẩn", "[NASH Support] Phản hồi yêu cầu hỗ trợ"),
                    ("welcome_freelancer", "Chào mừng Freelancer mới", "Chào mừng bạn gia nhập mạng lưới chuyên gia NASH"),
                    ("welcome_client", "Chào mừng Khách hàng mới", "Bắt đầu tuyển dụng nhân tài kiểm định trên NASH"),
                    ("invitation_sent", "Thông báo lời mời hợp tác mới", "[NASH] Bạn nhận được lời mời hợp tác dự án"),
                    ("counter_offer", "Thông báo thương lượng điều khoản", "[NASH] Có đề xuất thương lượng bản thảo mới"),
                    ("contract_signed", "Xác nhận kích hoạt hợp đồng", "[NASH] Hợp đồng chính thức đã được kích hoạt"),
                    ("milestone_submitted", "Thông báo nộp bàn giao cột mốc", "[NASH] Cột mốc công việc đã được nộp bàn giao"),
                    ("payment_completed", "Xác nhận thanh toán VietQR", "[NASH] Giao dịch thanh toán cột mốc hoàn tất"),
                    ("password_reset", "Khôi phục mật khẩu", "[NASH] Mã xác nhận đặt lại mật khẩu"),
                };
                context.EmailTemplates.AddRange(templates.Select(t => new EmailTemplate
                {
                    Key = t.Item1,
                    Name = t.Item2,
                    Subject = t.Item3,
                    BodyHtml = $"<p>Xin chào,</p><p>Đây là thông báo tự động từ hệ thống NASH: <strong>{t.Item3}</strong>.</p><p>Trân trọng,<br/>Đội ngũ NASH</p>",
                    IsActive = true,
                }));
                await context.SaveChangesAsync();
            }

            // 16. Seed MediaAssets (>= 10) & TrafficLogs (>= 10)
            if (!await context.MediaAssets.AnyAsync())
            {
                var assets = Enumerable.Range(1, 10).Select(i => new MediaAsset
                {
                    FileName = $"nash-spec-document-{i}.pdf",
                    ContentType = "application/pdf",
                    Url = $"/uploads/nash-spec-document-{i}.pdf",
                    SizeInBytes = 124000 + i * 15000,
                    UploadedById = adminUser.Id,
                    CreatedAt = DateTime.UtcNow.AddDays(-i),
                }).ToList();
                context.MediaAssets.AddRange(assets);
                await context.SaveChangesAsync();
            }

            if (!await context.TrafficLogs.AnyAsync())
            {
                var paths = new[] { "/", "/projects", "/freelancers", "/categories", "/docs", "/faq", "/news", "/login", "/register", "/contact" };
                var sources = new[] { "Direct", "Google Search", "Facebook", "Zalo Web", "Direct", "Google Search", "Direct", "Zalo App", "Direct", "Google Search" };
                var logs = Enumerable.Range(0, 10).Select(i => new TrafficLog
                {
                    IpAddress = $"113.161.72.{10 + i}",
                    Country = "Vietnam",
                    CountryCode = "VN",
                    City = i % 2 == 0 ? "Ho Chi Minh City" : "Hanoi",
                    Path = paths[i],
                    Method = "GET",
                    Source = sources[i],
                    UserAgent = "Mozilla/5.0 (Linux; Android 14) Chrome/126.0",
                    StatusCode = 200,
                    CreatedAt = DateTime.UtcNow.AddHours(-i * 3),
                }).ToList();
                context.TrafficLogs.AddRange(logs);
                await context.SaveChangesAsync();
            }
        }
        catch
        {
            // Ignore when database is unavailable (e.g., IntegrationTests with Testcontainers or offline)
        }
    }

    private static async Task<User> EnsureAccountAsync(
        AppDbContext context,
        UserManager<ApplicationUser> userManager,
        string email,
        string password,
        string firstName,
        string lastName,
        Role role)
    {
        var roleName = role.ToString();
        var appUser = await userManager.FindByEmailAsync(email);
        if (appUser == null)
        {
            appUser = new ApplicationUser
            {
                UserName = email,
                Email = email,
                EmailConfirmed = true,
            };
            var createResult = await userManager.CreateAsync(appUser, password);
            if (!createResult.Succeeded)
            {
                // Fallback only for dev convenience if password validator rejects a dev seed password
                appUser.PasswordHash = userManager.PasswordHasher.HashPassword(appUser, password);
                await userManager.CreateAsync(appUser);
            }
        }

        if (!await userManager.IsInRoleAsync(appUser, roleName))
        {
            await userManager.AddToRoleAsync(appUser, roleName);
        }

        var domainUser = await context.DomainUsers.FirstOrDefaultAsync(u => u.IdentityId == appUser.Id || u.Email == email);
        if (domainUser == null)
        {
            domainUser = new User
            {
                IdentityId = appUser.Id,
                Email = email,
                FirstName = firstName,
                LastName = lastName,
                Role = role,
                AdminRoleId = null
            };
            context.DomainUsers.Add(domainUser);
            await context.SaveChangesAsync();
        }

        return domainUser;
    }

    private static string BuildSkillQuestionsJson(string skillName, int seed)
    {
        var questions = new[]
        {
            new
            {
                question = $"Trong dự án thực tế với {skillName}, yếu tố nào quan trọng nhất để đảm bảo khả năng bảo trì lâu dài?",
                options = new[]
                {
                    "Phân tách trách nhiệm rõ ràng, có kiểm thử tự động và tài liệu chuẩn",
                    "Viết toàn bộ logic vào một file duy nhất để dễ tìm",
                    "Bỏ qua kiểm tra lỗi đầu vào để tăng tốc độ code",
                    "Không sử dụng quản lý phiên bản Git",
                },
                answer = 0,
            },
            new
            {
                question = $"Khi tối ưu hiệu năng hệ thống sử dụng {skillName}, bước đầu tiên nên làm là gì?",
                options = new[]
                {
                    "Đo đạc, profiling để xác định đúng điểm nghẽn (bottleneck)",
                    "Nâng cấp phần cứng tối đa ngay lập tức",
                    "Xóa bỏ toàn bộ log hệ thống",
                    "Tắt xác thực người dùng",
                },
                answer = 0,
            },
            new
            {
                question = $"Trong quy trình bảo mật ứng dụng {skillName}, nguyên tắc nào là bắt buộc?",
                options = new[]
                {
                    "Luôn xác thực, phân quyền phía server và validate dữ liệu đầu vào",
                    "Tin tưởng hoàn toàn dữ liệu gửi từ trình duyệt",
                    "Lưu mật khẩu dạng plain-text để dễ hỗ trợ",
                    "Hardcode khóa bí mật lên repository công khai",
                },
                answer = 0,
            },
            new
            {
                question = $"Khi làm việc nhóm theo chuẩn Clean Architecture với {skillName}, tầng Domain nên phụ thuộc vào gì?",
                options = new[]
                {
                    "Không phụ thuộc vào tầng Infrastructure hay chi tiết framework ngoài",
                    "Phụ thuộc trực tiếp vào UI component",
                    "Phụ thuộc trực tiếp vào driver cơ sở dữ liệu",
                    "Phụ thuộc vào cấu hình trình duyệt",
                },
                answer = 0,
            },
            new
            {
                question = $"Trước khi bàn giao cột mốc {skillName} cho khách hàng trên NASH, bạn cần kiểm tra gì?",
                options = new[]
                {
                    "Build sạch, chạy pass toàn bộ test và đối chiếu đủ tiêu chí nghiệm thu",
                    "Chỉ gửi ảnh chụp màn hình mà không kiểm tra chức năng",
                    "Bỏ qua kiểm thử trên dữ liệu biên",
                    "Không cần ghi chú bàn giao",
                },
                answer = 0,
            },
        };

        return JsonSerializer.Serialize(questions);
    }
}
