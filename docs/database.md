# Database

PostgreSQL is the primary relational store; EF Core manages mappings and migrations.

## Core tables
`users`, `freelancer_profiles`, `client_profiles`, `skills`, `skill_categories`, `skill_tests`, `skill_test_attempts`, `verified_skills`, `projects`, `project_skill_requirements`, `matches`, `invitations`, `contract_drafts`, `contracts`, `milestones`, `reviews`, `media`, `cms_pages`, `cms_posts`, `notifications`, `audit_logs`.

## Important constraints/indexes
- Unique `Users(IdentityId)` and `Users(Email)`, plus `IsSuspended` flag.
- Partial unique `VerifiedSkills(UserId, SkillId) WHERE "Status" = 0` and unique `VerifiedSkills(SkillTestAttemptId)`.
- Partial unique `SkillTestAttempts(UserId, SkillTestId) WHERE "Status" = 1` (`InProgress`).
- Partial unique `Contracts(ProjectId) WHERE "Status" = 1` (`Active`) and unique `Contracts(AcceptedDraftId)`.
- Unique `ContractDrafts(InvitationId, VersionNumber)`, `ProjectSkillRequirements(ProjectId, SkillId)`, and `Reviews(ContractId, ReviewerId)`.
- Unique `PaymentTransactions(TransactionCode)` and partial unique `PaymentTransactions(MilestoneId) WHERE "Status" IN ('Pending', 'PendingVerification')`.
- PostgreSQL `xmin` optimistic concurrency tokens on `Project`, `Invitation`, `ContractDraft`, `Contract`, `Milestone`, `PaymentTransaction`, `SkillTestAttempt`, and `VerifiedSkill`.
- `DeleteBehavior.Restrict` on `Skill` -> `SkillTests`, `VerifiedSkills`, `ProjectSkillRequirements` to preserve historical records.

Never calculate historical match scores from current profile data. Persist score, score version, reasons and generation timestamp; retain additional snapshot data when required for reproducibility.

Use migrations, review important generated SQL, preserve data and avoid destructive startup migrations. Soft delete only when justified.
