using System;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Infrastructure.Migrations
{
    [DbContext(typeof(AppDbContext))]
    [Migration("20261201150000_AddConcurrencyAndDomainIntegrityConstraints")]
    public partial class AddConcurrencyAndDomainIntegrityConstraints : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsSuspended",
                table: "Users",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            // Deduplicate any historical seed collisions before enforcing unique/partial constraints
            migrationBuilder.Sql(@"
                -- Ensure at most one InProgress attempt per (UserId, SkillTestId)
                WITH ranked_attempts AS (
                    SELECT ""Id"", ROW_NUMBER() OVER (PARTITION BY ""UserId"", ""SkillTestId"" ORDER BY ""StartedAt"" DESC) AS rn
                    FROM ""SkillTestAttempts""
                    WHERE ""Status"" = 1
                )
                UPDATE ""SkillTestAttempts""
                SET ""Status"" = 3
                WHERE ""Id"" IN (SELECT ""Id"" FROM ranked_attempts WHERE rn > 1);

                -- Ensure at most one active Verified badge per (UserId, SkillId)
                WITH ranked_verified AS (
                    SELECT ""Id"", ROW_NUMBER() OVER (PARTITION BY ""UserId"", ""SkillId"" ORDER BY ""VerifiedAt"" DESC) AS rn
                    FROM ""VerifiedSkills""
                    WHERE ""Status"" = 0
                )
                UPDATE ""VerifiedSkills""
                SET ""Status"" = 1
                WHERE ""Id"" IN (SELECT ""Id"" FROM ranked_verified WHERE rn > 1);

                -- Ensure at most one Pending / PendingVerification PaymentTransaction per MilestoneId
                WITH ranked_tx AS (
                    SELECT ""Id"", ROW_NUMBER() OVER (PARTITION BY ""MilestoneId"" ORDER BY ""CreatedAt"" DESC) AS rn
                    FROM ""PaymentTransactions""
                    WHERE ""Status"" IN ('Pending', 'PendingVerification')
                )
                UPDATE ""PaymentTransactions""
                SET ""Status"" = 'Superseded'
                WHERE ""Id"" IN (SELECT ""Id"" FROM ranked_tx WHERE rn > 1);

                DROP INDEX IF EXISTS ""IX_Contracts_AcceptedDraftId"";
                DROP INDEX IF EXISTS ""IX_VerifiedSkills_SkillTestAttemptId"";

                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_Users_IdentityId"" ON ""Users"" (""IdentityId"");
                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_Users_Email"" ON ""Users"" (""Email"");
                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_Contracts_ProjectId_Active"" ON ""Contracts"" (""ProjectId"") WHERE ""Status"" = 1;
                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_Contracts_AcceptedDraftId"" ON ""Contracts"" (""AcceptedDraftId"");
                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_ContractDrafts_InvitationId_VersionNumber"" ON ""ContractDrafts"" (""InvitationId"", ""VersionNumber"");
                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_ProjectSkillRequirements_ProjectId_SkillId"" ON ""ProjectSkillRequirements"" (""ProjectId"", ""SkillId"");
                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_Reviews_ContractId_ReviewerId"" ON ""Reviews"" (""ContractId"", ""ReviewerId"");
                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_SkillTestAttempts_UserId_SkillTestId_InProgress"" ON ""SkillTestAttempts"" (""UserId"", ""SkillTestId"") WHERE ""Status"" = 1;
                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_VerifiedSkills_UserId_SkillId_Verified"" ON ""VerifiedSkills"" (""UserId"", ""SkillId"") WHERE ""Status"" = 0;
                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_VerifiedSkills_SkillTestAttemptId"" ON ""VerifiedSkills"" (""SkillTestAttemptId"");
                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_PaymentTransactions_TransactionCode"" ON ""PaymentTransactions"" (""TransactionCode"");
                CREATE UNIQUE INDEX IF NOT EXISTS ""IX_PaymentTransactions_MilestoneId_Active"" ON ""PaymentTransactions"" (""MilestoneId"") WHERE ""Status"" IN ('Pending', 'PendingVerification');
            ");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                DROP INDEX IF EXISTS ""IX_Users_IdentityId"";
                DROP INDEX IF EXISTS ""IX_Users_Email"";
                DROP INDEX IF EXISTS ""IX_Contracts_ProjectId_Active"";
                DROP INDEX IF EXISTS ""IX_ContractDrafts_InvitationId_VersionNumber"";
                DROP INDEX IF EXISTS ""IX_ProjectSkillRequirements_ProjectId_SkillId"";
                DROP INDEX IF EXISTS ""IX_Reviews_ContractId_ReviewerId"";
                DROP INDEX IF EXISTS ""IX_SkillTestAttempts_UserId_SkillTestId_InProgress"";
                DROP INDEX IF EXISTS ""IX_VerifiedSkills_UserId_SkillId_Verified"";
                DROP INDEX IF EXISTS ""IX_PaymentTransactions_TransactionCode"";
                DROP INDEX IF EXISTS ""IX_PaymentTransactions_MilestoneId_Active"";
            ");

            migrationBuilder.DropColumn(
                name: "IsSuspended",
                table: "Users");
        }
    }
}
