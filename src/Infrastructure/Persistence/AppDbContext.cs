using Application.Common.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Infrastructure.Identity;
using Domain.Entities;

namespace Infrastructure.Persistence;

public class AppDbContext : IdentityDbContext<ApplicationUser>, IAppDbContext
{
    public DbSet<User> DomainUsers { get; set; } = null!;
    public DbSet<Skill> Skills { get; set; } = null!;
    public DbSet<SkillTest> SkillTests { get; set; } = null!;
    public DbSet<SkillTestAttempt> SkillTestAttempts { get; set; } = null!;
    public DbSet<VerifiedSkill> VerifiedSkills { get; set; } = null!;
    public DbSet<Project> Projects { get; set; } = null!;
    public DbSet<ProjectSkillRequirement> ProjectSkillRequirements { get; set; } = null!;
    public DbSet<FreelancerProfile> FreelancerProfiles { get; set; } = null!;
    public DbSet<ClientProfile> ClientProfiles { get; set; } = null!;
    public DbSet<PortfolioItem> PortfolioItems { get; set; } = null!;
    public DbSet<WorkExperience> WorkExperiences { get; set; } = null!;
    public DbSet<Education> Educations { get; set; } = null!;
    public DbSet<Certification> Certifications { get; set; } = null!;
    public DbSet<LanguageProficiency> Languages { get; set; } = null!;
    public DbSet<Match> Matches { get; set; } = null!;
    
    // Phase 5: Handshake
    public DbSet<ContractTemplate> ContractTemplates { get; set; } = null!;
    public DbSet<Invitation> Invitations { get; set; } = null!;
    public DbSet<ContractDraft> ContractDrafts { get; set; } = null!;
    public DbSet<Contract> Contracts { get; set; } = null!;
    
    // Phase 6: Work
    public DbSet<Milestone> Milestones { get; set; } = null!;
    public DbSet<Review> Reviews { get; set; } = null!;
    public DbSet<Notification> Notifications { get; set; } = null!;
    public DbSet<PaymentTransaction> PaymentTransactions { get; set; } = null!;
    
    // Phase 7: CMS / SEO / CRM / Analytics / RBAC
    public DbSet<SystemSetting> SystemSettings { get; set; } = null!;
    public DbSet<Article> Articles { get; set; } = null!;
    public DbSet<Page> Pages { get; set; } = null!;
    public DbSet<MediaAsset> MediaAssets { get; set; } = null!;
    public DbSet<AdminRole> AdminRoles { get; set; } = null!;
    public DbSet<FaqItem> FaqItems { get; set; } = null!;
    public DbSet<ContactTopic> ContactTopics { get; set; } = null!;
    public DbSet<CcEmailContact> CcEmailContacts { get; set; } = null!;
    public DbSet<ContactInquiry> ContactInquiries { get; set; } = null!;
    public DbSet<EmailTemplate> EmailTemplates { get; set; } = null!;
    public DbSet<TrafficLog> TrafficLogs { get; set; } = null!;

    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
        
        // Map pure Domain User to the Users table
        modelBuilder.Entity<User>(entity =>
        {
            entity.ToTable("Users");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.IdentityId).IsRequired();
            entity.Property(e => e.Email).IsRequired().HasMaxLength(256);
            entity.Property(e => e.IsSuspended).HasDefaultValue(false);
            entity.HasIndex(e => e.IdentityId).IsUnique();
            entity.HasIndex(e => e.Email).IsUnique();
        });

        modelBuilder.Entity<Skill>(entity =>
        {
            entity.ToTable("Skills");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
        });

        modelBuilder.Entity<SkillTest>(entity =>
        {
            entity.ToTable("SkillTests");
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.Skill)
                  .WithMany(s => s.Tests)
                  .HasForeignKey(e => e.SkillId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<SkillTestAttempt>(entity =>
        {
            entity.ToTable("SkillTestAttempts");
            entity.HasKey(e => e.Id);
            entity.UseXminAsConcurrencyToken();

            entity.HasIndex(e => new { e.UserId, e.SkillTestId })
                  .IsUnique()
                  .HasFilter("\"Status\" = 1");

            entity.HasOne(e => e.User)
                  .WithMany(u => u.Attempts)
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.SkillTest)
                  .WithMany(st => st.Attempts)
                  .HasForeignKey(e => e.SkillTestId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<VerifiedSkill>(entity =>
        {
            entity.ToTable("VerifiedSkills");
            entity.HasKey(e => e.Id);
            entity.UseXminAsConcurrencyToken();

            entity.HasIndex(e => new { e.UserId, e.SkillId })
                  .IsUnique()
                  .HasFilter("\"Status\" = 0");

            entity.HasIndex(e => e.SkillTestAttemptId)
                  .IsUnique();

            entity.HasOne(e => e.User)
                  .WithMany(u => u.VerifiedSkills)
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Skill)
                  .WithMany()
                  .HasForeignKey(e => e.SkillId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Attempt)
                  .WithMany()
                  .HasForeignKey(e => e.SkillTestAttemptId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Project>(entity =>
        {
            entity.ToTable("Projects");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            entity.UseXminAsConcurrencyToken();

            entity.HasOne(e => e.Client)
                  .WithMany(u => u.Projects)
                  .HasForeignKey(e => e.ClientId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ProjectSkillRequirement>(entity =>
        {
            entity.ToTable("ProjectSkillRequirements");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.ProjectId, e.SkillId }).IsUnique();

            entity.HasOne(e => e.Project)
                  .WithMany(p => p.SkillRequirements)
                  .HasForeignKey(e => e.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Skill)
                  .WithMany()
                  .HasForeignKey(e => e.SkillId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<FreelancerProfile>(entity =>
        {
            entity.ToTable("FreelancerProfiles");
            entity.HasKey(e => e.Id);
            
            entity.HasOne(e => e.User)
                  .WithOne(u => u.FreelancerProfile)
                  .HasForeignKey<FreelancerProfile>(e => e.UserId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(e => e.PortfolioItems)
                  .WithOne(p => p.FreelancerProfile)
                  .HasForeignKey(p => p.FreelancerProfileId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(e => e.WorkExperiences)
                  .WithOne(w => w.FreelancerProfile)
                  .HasForeignKey(w => w.FreelancerProfileId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(e => e.Educations)
                  .WithOne(ed => ed.FreelancerProfile)
                  .HasForeignKey(ed => ed.FreelancerProfileId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(e => e.Certifications)
                  .WithOne(c => c.FreelancerProfile)
                  .HasForeignKey(c => c.FreelancerProfileId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasMany(e => e.Languages)
                  .WithOne(l => l.FreelancerProfile)
                  .HasForeignKey(l => l.FreelancerProfileId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<ClientProfile>(entity =>
        {
            entity.ToTable("ClientProfiles");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.UserId).IsUnique();

            entity.HasOne(e => e.User)
                  .WithOne(u => u.ClientProfile)
                  .HasForeignKey<ClientProfile>(e => e.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Match>(entity =>
        {
            entity.ToTable("Matches");
            entity.HasKey(e => e.Id);
            
            entity.HasOne(e => e.Project)
                  .WithMany()
                  .HasForeignKey(e => e.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            entity.HasOne(e => e.Freelancer)
                  .WithMany(u => u.Matches)
                  .HasForeignKey(e => e.FreelancerId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Phase 5: Handshake
        modelBuilder.Entity<ContractTemplate>(entity =>
        {
            entity.ToTable("ContractTemplates");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
        });

        modelBuilder.Entity<Invitation>(entity =>
        {
            entity.ToTable("Invitations");
            entity.HasKey(e => e.Id);
            
            entity.HasOne(e => e.Project)
                  .WithMany(p => p.Invitations)
                  .HasForeignKey(e => e.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            entity.HasOne(e => e.Freelancer)
                  .WithMany(u => u.InvitationsReceived)
                  .HasForeignKey(e => e.FreelancerId)
                  .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(e => e.Sender)
                  .WithMany(u => u.InvitationsSent)
                  .HasForeignKey(e => e.SenderId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<ContractDraft>(entity =>
        {
            entity.ToTable("ContractDrafts");
            entity.HasKey(e => e.Id);
            
            entity.HasOne(e => e.Invitation)
                  .WithMany(i => i.ContractDrafts)
                  .HasForeignKey(e => e.InvitationId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            entity.HasOne(e => e.CreatedBy)
                  .WithMany(u => u.ContractDraftsCreated)
                  .HasForeignKey(e => e.CreatedById)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Contract>(entity =>
        {
            entity.ToTable("Contracts");
            entity.HasKey(e => e.Id);
            
            entity.HasOne(e => e.Project)
                  .WithMany(p => p.Contracts)
                  .HasForeignKey(e => e.ProjectId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            entity.HasOne(e => e.Freelancer)
                  .WithMany(u => u.ContractsAsFreelancer)
                  .HasForeignKey(e => e.FreelancerId)
                  .OnDelete(DeleteBehavior.Restrict);
                  
            entity.HasOne(e => e.AcceptedDraft)
                  .WithMany()
                  .HasForeignKey(e => e.AcceptedDraftId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        // Phase 6: Work
        modelBuilder.Entity<Milestone>(entity =>
        {
            entity.ToTable("Milestones");
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            
            entity.HasOne(e => e.Contract)
                  .WithMany(c => c.Milestones)
                  .HasForeignKey(e => e.ContractId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Review>(entity =>
        {
            entity.ToTable("Reviews");
            entity.HasKey(e => e.Id);
            
            entity.HasOne(e => e.Contract)
                  .WithMany(c => c.Reviews)
                  .HasForeignKey(e => e.ContractId)
                  .OnDelete(DeleteBehavior.Cascade);
                  
            entity.HasOne(e => e.Reviewer)
                  .WithMany(u => u.ReviewsGiven)
                  .HasForeignKey(e => e.ReviewerId)
                  .OnDelete(DeleteBehavior.Restrict);
                  
            entity.HasOne(e => e.Reviewee)
                  .WithMany(u => u.ReviewsReceived)
                  .HasForeignKey(e => e.RevieweeId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Notification>(entity =>
        {
            entity.ToTable("Notifications");
            entity.HasKey(e => e.Id);
            
            entity.HasOne(e => e.User)
                  .WithMany(u => u.Notifications)
                  .HasForeignKey(e => e.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // Phase 7: CMS / SEO
        modelBuilder.Entity<SystemSetting>(entity =>
        {
            entity.ToTable("SystemSettings");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Key).IsUnique();
        });

        modelBuilder.Entity<Article>(entity =>
        {
            entity.ToTable("Articles");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Slug).IsUnique();
            
            entity.HasOne(e => e.Author)
                  .WithMany(u => u.AuthoredArticles)
                  .HasForeignKey(e => e.AuthorId)
                  .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<Page>(entity =>
        {
            entity.ToTable("Pages");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Slug).IsUnique();
        });

        modelBuilder.Entity<MediaAsset>(entity =>
        {
            entity.ToTable("MediaAssets");
            entity.HasKey(e => e.Id);
        });

        modelBuilder.Entity<AdminRole>(entity =>
        {
            entity.ToTable("AdminRoles");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Name).IsUnique();
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasOne(u => u.AdminRole)
                  .WithMany(r => r.Users)
                  .HasForeignKey(u => u.AdminRoleId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<FaqItem>(entity =>
        {
            entity.ToTable("FaqItems");
            entity.HasKey(e => e.Id);
        });

        modelBuilder.Entity<ContactTopic>(entity =>
        {
            entity.ToTable("ContactTopics");
            entity.HasKey(e => e.Id);
        });

        modelBuilder.Entity<CcEmailContact>(entity =>
        {
            entity.ToTable("CcEmailContacts");
            entity.HasKey(e => e.Id);
        });

        modelBuilder.Entity<ContactInquiry>(entity =>
        {
            entity.ToTable("ContactInquiries");
            entity.HasKey(e => e.Id);
            entity.HasOne(e => e.Topic)
                  .WithMany(t => t.Inquiries)
                  .HasForeignKey(e => e.TopicId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.Entity<EmailTemplate>(entity =>
        {
            entity.ToTable("EmailTemplates");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Key).IsUnique();
        });

        modelBuilder.Entity<TrafficLog>(entity =>
        {
            entity.ToTable("TrafficLogs");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.CreatedAt);
        });

        // Seed Vietnamese Data
        var reactSkillId = Guid.Parse("11111111-1111-1111-1111-111111111111");
        var dotnetSkillId = Guid.Parse("22222222-2222-2222-2222-222222222222");

        modelBuilder.Entity<Skill>().HasData(
            new Skill { Id = reactSkillId, Name = "Phát triển ReactJS", Description = "Kỹ năng lập trình front-end với thư viện ReactJS.", IsActive = true, CreatedAt = DateTime.UtcNow },
            new Skill { Id = dotnetSkillId, Name = "Lập trình C# .NET", Description = "Kỹ năng xây dựng ứng dụng với ngôn ngữ C# và nền tảng .NET.", IsActive = true, CreatedAt = DateTime.UtcNow }
        );

        modelBuilder.Entity<SkillTest>().HasData(
            new SkillTest 
            { 
                Id = Guid.Parse("33333333-3333-3333-3333-333333333333"), 
                SkillId = reactSkillId, 
                Title = "Bài kiểm tra ReactJS cơ bản", 
                Version = "1.0", 
                PassingScore = 70, 
                TimeLimitMinutes = 30, 
                TasksJson = "[{\"question\":\"Hooks trong React là gì?\",\"options\":[\"Một tính năng mới trong React 16.8\",\"Một loại component\",\"Một phương thức của class\"],\"answer\":0}]", 
                Status = Domain.Enums.TestStatus.Active, 
                CreatedAt = DateTime.UtcNow 
            },
            new SkillTest 
            { 
                Id = Guid.Parse("44444444-4444-4444-4444-444444444444"), 
                SkillId = dotnetSkillId, 
                Title = "Bài kiểm tra C# .NET", 
                Version = "1.0", 
                PassingScore = 80, 
                TimeLimitMinutes = 45, 
                TasksJson = "[{\"question\":\"Interface trong C# khác abstract class như thế nào?\",\"options\":[\"Interface không thể có field\",\"Interface không thể khai báo method\",\"Cả hai đều giống nhau\"],\"answer\":0}]", 
                Status = Domain.Enums.TestStatus.Active, 
                CreatedAt = DateTime.UtcNow 
            }
        );
        // Performance Indexes & pg_trgm
        modelBuilder.HasPostgresExtension("pg_trgm");

        modelBuilder.Entity<ApplicationUser>(entity =>
        {
            entity.HasIndex(e => e.Email)
                  .HasMethod("gin")
                  .HasOperators("gin_trgm_ops");
        });

        modelBuilder.Entity<Project>(entity =>
        {
            entity.HasIndex(e => new { e.Status, e.CreatedAt })
                  .IsDescending(false, true);
            entity.HasIndex(e => new { e.ClientId, e.Status });
            entity.HasIndex(e => e.Title)
                  .HasMethod("gin")
                  .HasOperators("gin_trgm_ops");
        });

        modelBuilder.Entity<Match>(entity =>
        {
            entity.HasIndex(e => new { e.ProjectId, e.Score })
                  .IsDescending(false, true);
            entity.HasIndex(e => new { e.FreelancerId, e.Score })
                  .IsDescending(false, true);
        });

        modelBuilder.Entity<Invitation>(entity =>
        {
            entity.ToTable("Invitations");
            entity.HasKey(e => e.Id);
            entity.UseXminAsConcurrencyToken();
            entity.HasIndex(e => new { e.FreelancerId, e.Status, e.CreatedAt })
                  .IsDescending(false, false, true);
            entity.HasIndex(e => new { e.ProjectId, e.Status });
        });

        modelBuilder.Entity<ContractDraft>(entity =>
        {
            entity.ToTable("ContractDrafts");
            entity.HasKey(e => e.Id);
            entity.UseXminAsConcurrencyToken();
            entity.HasIndex(e => new { e.InvitationId, e.VersionNumber }).IsUnique();
        });

        modelBuilder.Entity<Contract>(entity =>
        {
            entity.ToTable("Contracts");
            entity.HasKey(e => e.Id);
            entity.UseXminAsConcurrencyToken();
            entity.HasIndex(e => new { e.ProjectId, e.Status });
            entity.HasIndex(e => e.ProjectId)
                  .IsUnique()
                  .HasFilter("\"Status\" = 1");
            entity.HasIndex(e => e.AcceptedDraftId).IsUnique();
            entity.HasIndex(e => new { e.FreelancerId, e.Status });
        });

        modelBuilder.Entity<Milestone>(entity =>
        {
            entity.ToTable("Milestones");
            entity.HasKey(e => e.Id);
            entity.UseXminAsConcurrencyToken();
        });

        modelBuilder.Entity<Review>(entity =>
        {
            entity.ToTable("Reviews");
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.ContractId, e.ReviewerId }).IsUnique();
        });

        modelBuilder.Entity<Notification>(entity =>
        {
            entity.HasIndex(e => new { e.UserId, e.IsRead, e.CreatedAt })
                  .IsDescending(false, false, true);
        });

        modelBuilder.Entity<PaymentTransaction>(entity =>
        {
            entity.ToTable("PaymentTransactions");
            entity.HasKey(e => e.Id);
            entity.UseXminAsConcurrencyToken();
            entity.HasIndex(e => new { e.ContractId, e.Status, e.CreatedAt })
                  .IsDescending(false, false, true);
            entity.HasIndex(e => e.TransactionCode).IsUnique();
            entity.HasIndex(e => e.MilestoneId)
                  .IsUnique()
                  .HasFilter("\"Status\" IN ('Pending', 'PendingVerification')");
        });

        modelBuilder.Entity<Article>(entity =>
        {
            entity.HasIndex(e => new { e.IsPublished, e.PublishedAt })
                  .IsDescending(false, true);
        });

        modelBuilder.Entity<Page>(entity =>
        {
            entity.HasIndex(e => new { e.IsPublished, e.Slug });
        });
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return base.SaveChangesAsync(cancellationToken);
    }
}
