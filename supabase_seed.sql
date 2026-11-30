--
-- PostgreSQL database dump
--


-- Dumped from database version 16.15
-- Dumped by pg_dump version 18.6

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public."WorkExperiences" DROP CONSTRAINT IF EXISTS "FK_WorkExperiences_FreelancerProfiles_FreelancerProfileId";
ALTER TABLE IF EXISTS ONLY public."VerifiedSkills" DROP CONSTRAINT IF EXISTS "FK_VerifiedSkills_Users_UserId";
ALTER TABLE IF EXISTS ONLY public."VerifiedSkills" DROP CONSTRAINT IF EXISTS "FK_VerifiedSkills_Skills_SkillId";
ALTER TABLE IF EXISTS ONLY public."VerifiedSkills" DROP CONSTRAINT IF EXISTS "FK_VerifiedSkills_SkillTestAttempts_SkillTestAttemptId";
ALTER TABLE IF EXISTS ONLY public."Users" DROP CONSTRAINT IF EXISTS "FK_Users_AdminRoles_AdminRoleId";
ALTER TABLE IF EXISTS ONLY public."SkillTests" DROP CONSTRAINT IF EXISTS "FK_SkillTests_Skills_SkillId";
ALTER TABLE IF EXISTS ONLY public."SkillTestAttempts" DROP CONSTRAINT IF EXISTS "FK_SkillTestAttempts_Users_UserId";
ALTER TABLE IF EXISTS ONLY public."SkillTestAttempts" DROP CONSTRAINT IF EXISTS "FK_SkillTestAttempts_SkillTests_SkillTestId";
ALTER TABLE IF EXISTS ONLY public."Reviews" DROP CONSTRAINT IF EXISTS "FK_Reviews_Users_ReviewerId";
ALTER TABLE IF EXISTS ONLY public."Reviews" DROP CONSTRAINT IF EXISTS "FK_Reviews_Users_RevieweeId";
ALTER TABLE IF EXISTS ONLY public."Reviews" DROP CONSTRAINT IF EXISTS "FK_Reviews_Contracts_ContractId";
ALTER TABLE IF EXISTS ONLY public."Projects" DROP CONSTRAINT IF EXISTS "FK_Projects_Users_ClientId";
ALTER TABLE IF EXISTS ONLY public."ProjectSkillRequirements" DROP CONSTRAINT IF EXISTS "FK_ProjectSkillRequirements_Skills_SkillId";
ALTER TABLE IF EXISTS ONLY public."ProjectSkillRequirements" DROP CONSTRAINT IF EXISTS "FK_ProjectSkillRequirements_Projects_ProjectId";
ALTER TABLE IF EXISTS ONLY public."PortfolioItems" DROP CONSTRAINT IF EXISTS "FK_PortfolioItems_FreelancerProfiles_FreelancerProfileId";
ALTER TABLE IF EXISTS ONLY public."PaymentTransactions" DROP CONSTRAINT IF EXISTS "FK_PaymentTransactions_Users_PayerId";
ALTER TABLE IF EXISTS ONLY public."PaymentTransactions" DROP CONSTRAINT IF EXISTS "FK_PaymentTransactions_Users_PayeeId";
ALTER TABLE IF EXISTS ONLY public."PaymentTransactions" DROP CONSTRAINT IF EXISTS "FK_PaymentTransactions_Milestones_MilestoneId";
ALTER TABLE IF EXISTS ONLY public."PaymentTransactions" DROP CONSTRAINT IF EXISTS "FK_PaymentTransactions_Contracts_ContractId";
ALTER TABLE IF EXISTS ONLY public."Notifications" DROP CONSTRAINT IF EXISTS "FK_Notifications_Users_UserId";
ALTER TABLE IF EXISTS ONLY public."Milestones" DROP CONSTRAINT IF EXISTS "FK_Milestones_Contracts_ContractId";
ALTER TABLE IF EXISTS ONLY public."Matches" DROP CONSTRAINT IF EXISTS "FK_Matches_Users_FreelancerId";
ALTER TABLE IF EXISTS ONLY public."Matches" DROP CONSTRAINT IF EXISTS "FK_Matches_Projects_ProjectId";
ALTER TABLE IF EXISTS ONLY public."Languages" DROP CONSTRAINT IF EXISTS "FK_Languages_FreelancerProfiles_FreelancerProfileId";
ALTER TABLE IF EXISTS ONLY public."Invitations" DROP CONSTRAINT IF EXISTS "FK_Invitations_Users_SenderId";
ALTER TABLE IF EXISTS ONLY public."Invitations" DROP CONSTRAINT IF EXISTS "FK_Invitations_Users_FreelancerId";
ALTER TABLE IF EXISTS ONLY public."Invitations" DROP CONSTRAINT IF EXISTS "FK_Invitations_Projects_ProjectId";
ALTER TABLE IF EXISTS ONLY public."FreelancerProfiles" DROP CONSTRAINT IF EXISTS "FK_FreelancerProfiles_Users_UserId";
ALTER TABLE IF EXISTS ONLY public."Educations" DROP CONSTRAINT IF EXISTS "FK_Educations_FreelancerProfiles_FreelancerProfileId";
ALTER TABLE IF EXISTS ONLY public."Contracts" DROP CONSTRAINT IF EXISTS "FK_Contracts_Users_FreelancerId";
ALTER TABLE IF EXISTS ONLY public."Contracts" DROP CONSTRAINT IF EXISTS "FK_Contracts_Projects_ProjectId";
ALTER TABLE IF EXISTS ONLY public."Contracts" DROP CONSTRAINT IF EXISTS "FK_Contracts_ContractDrafts_AcceptedDraftId";
ALTER TABLE IF EXISTS ONLY public."ContractDrafts" DROP CONSTRAINT IF EXISTS "FK_ContractDrafts_Users_CreatedById";
ALTER TABLE IF EXISTS ONLY public."ContractDrafts" DROP CONSTRAINT IF EXISTS "FK_ContractDrafts_Invitations_InvitationId";
ALTER TABLE IF EXISTS ONLY public."ContactInquiries" DROP CONSTRAINT IF EXISTS "FK_ContactInquiries_ContactTopics_TopicId";
ALTER TABLE IF EXISTS ONLY public."ClientProfiles" DROP CONSTRAINT IF EXISTS "FK_ClientProfiles_Users_UserId";
ALTER TABLE IF EXISTS ONLY public."Certifications" DROP CONSTRAINT IF EXISTS "FK_Certifications_FreelancerProfiles_FreelancerProfileId";
ALTER TABLE IF EXISTS ONLY public."AspNetUserTokens" DROP CONSTRAINT IF EXISTS "FK_AspNetUserTokens_AspNetUsers_UserId";
ALTER TABLE IF EXISTS ONLY public."AspNetUserRoles" DROP CONSTRAINT IF EXISTS "FK_AspNetUserRoles_AspNetUsers_UserId";
ALTER TABLE IF EXISTS ONLY public."AspNetUserRoles" DROP CONSTRAINT IF EXISTS "FK_AspNetUserRoles_AspNetRoles_RoleId";
ALTER TABLE IF EXISTS ONLY public."AspNetUserLogins" DROP CONSTRAINT IF EXISTS "FK_AspNetUserLogins_AspNetUsers_UserId";
ALTER TABLE IF EXISTS ONLY public."AspNetUserClaims" DROP CONSTRAINT IF EXISTS "FK_AspNetUserClaims_AspNetUsers_UserId";
ALTER TABLE IF EXISTS ONLY public."AspNetRoleClaims" DROP CONSTRAINT IF EXISTS "FK_AspNetRoleClaims_AspNetRoles_RoleId";
ALTER TABLE IF EXISTS ONLY public."Articles" DROP CONSTRAINT IF EXISTS "FK_Articles_Users_AuthorId";
DROP INDEX IF EXISTS public."UserNameIndex";
DROP INDEX IF EXISTS public."RoleNameIndex";
DROP INDEX IF EXISTS public."IX_WorkExperiences_FreelancerProfileId";
DROP INDEX IF EXISTS public."IX_VerifiedSkills_UserId";
DROP INDEX IF EXISTS public."IX_VerifiedSkills_SkillTestAttemptId";
DROP INDEX IF EXISTS public."IX_VerifiedSkills_SkillId";
DROP INDEX IF EXISTS public."IX_Users_AdminRoleId";
DROP INDEX IF EXISTS public."IX_TrafficLogs_CreatedAt";
DROP INDEX IF EXISTS public."IX_SystemSettings_Key";
DROP INDEX IF EXISTS public."IX_SkillTests_SkillId";
DROP INDEX IF EXISTS public."IX_SkillTestAttempts_UserId";
DROP INDEX IF EXISTS public."IX_SkillTestAttempts_SkillTestId";
DROP INDEX IF EXISTS public."IX_Reviews_ReviewerId";
DROP INDEX IF EXISTS public."IX_Reviews_RevieweeId";
DROP INDEX IF EXISTS public."IX_Reviews_ContractId";
DROP INDEX IF EXISTS public."IX_Projects_ClientId";
DROP INDEX IF EXISTS public."IX_ProjectSkillRequirements_SkillId";
DROP INDEX IF EXISTS public."IX_ProjectSkillRequirements_ProjectId";
DROP INDEX IF EXISTS public."IX_PortfolioItems_FreelancerProfileId";
DROP INDEX IF EXISTS public."IX_PaymentTransactions_PayerId";
DROP INDEX IF EXISTS public."IX_PaymentTransactions_PayeeId";
DROP INDEX IF EXISTS public."IX_PaymentTransactions_MilestoneId";
DROP INDEX IF EXISTS public."IX_PaymentTransactions_ContractId";
DROP INDEX IF EXISTS public."IX_Pages_Slug";
DROP INDEX IF EXISTS public."IX_Notifications_UserId";
DROP INDEX IF EXISTS public."IX_Milestones_ContractId";
DROP INDEX IF EXISTS public."IX_Matches_ProjectId";
DROP INDEX IF EXISTS public."IX_Matches_FreelancerId";
DROP INDEX IF EXISTS public."IX_Languages_FreelancerProfileId";
DROP INDEX IF EXISTS public."IX_Invitations_SenderId";
DROP INDEX IF EXISTS public."IX_Invitations_ProjectId";
DROP INDEX IF EXISTS public."IX_Invitations_FreelancerId";
DROP INDEX IF EXISTS public."IX_FreelancerProfiles_UserId";
DROP INDEX IF EXISTS public."IX_EmailTemplates_Key";
DROP INDEX IF EXISTS public."IX_Educations_FreelancerProfileId";
DROP INDEX IF EXISTS public."IX_Contracts_ProjectId";
DROP INDEX IF EXISTS public."IX_Contracts_FreelancerId";
DROP INDEX IF EXISTS public."IX_Contracts_AcceptedDraftId";
DROP INDEX IF EXISTS public."IX_ContractDrafts_InvitationId";
DROP INDEX IF EXISTS public."IX_ContractDrafts_CreatedById";
DROP INDEX IF EXISTS public."IX_ContactInquiries_TopicId";
DROP INDEX IF EXISTS public."IX_ClientProfiles_UserId";
DROP INDEX IF EXISTS public."IX_Certifications_FreelancerProfileId";
DROP INDEX IF EXISTS public."IX_AspNetUserRoles_RoleId";
DROP INDEX IF EXISTS public."IX_AspNetUserLogins_UserId";
DROP INDEX IF EXISTS public."IX_AspNetUserClaims_UserId";
DROP INDEX IF EXISTS public."IX_AspNetRoleClaims_RoleId";
DROP INDEX IF EXISTS public."IX_Articles_Slug";
DROP INDEX IF EXISTS public."IX_Articles_AuthorId";
DROP INDEX IF EXISTS public."IX_AdminRoles_Name";
DROP INDEX IF EXISTS public."EmailIndex";
ALTER TABLE IF EXISTS ONLY public."__EFMigrationsHistory" DROP CONSTRAINT IF EXISTS "PK___EFMigrationsHistory";
ALTER TABLE IF EXISTS ONLY public."WorkExperiences" DROP CONSTRAINT IF EXISTS "PK_WorkExperiences";
ALTER TABLE IF EXISTS ONLY public."VerifiedSkills" DROP CONSTRAINT IF EXISTS "PK_VerifiedSkills";
ALTER TABLE IF EXISTS ONLY public."Users" DROP CONSTRAINT IF EXISTS "PK_Users";
ALTER TABLE IF EXISTS ONLY public."TrafficLogs" DROP CONSTRAINT IF EXISTS "PK_TrafficLogs";
ALTER TABLE IF EXISTS ONLY public."SystemSettings" DROP CONSTRAINT IF EXISTS "PK_SystemSettings";
ALTER TABLE IF EXISTS ONLY public."Skills" DROP CONSTRAINT IF EXISTS "PK_Skills";
ALTER TABLE IF EXISTS ONLY public."SkillTests" DROP CONSTRAINT IF EXISTS "PK_SkillTests";
ALTER TABLE IF EXISTS ONLY public."SkillTestAttempts" DROP CONSTRAINT IF EXISTS "PK_SkillTestAttempts";
ALTER TABLE IF EXISTS ONLY public."Reviews" DROP CONSTRAINT IF EXISTS "PK_Reviews";
ALTER TABLE IF EXISTS ONLY public."Projects" DROP CONSTRAINT IF EXISTS "PK_Projects";
ALTER TABLE IF EXISTS ONLY public."ProjectSkillRequirements" DROP CONSTRAINT IF EXISTS "PK_ProjectSkillRequirements";
ALTER TABLE IF EXISTS ONLY public."PortfolioItems" DROP CONSTRAINT IF EXISTS "PK_PortfolioItems";
ALTER TABLE IF EXISTS ONLY public."PaymentTransactions" DROP CONSTRAINT IF EXISTS "PK_PaymentTransactions";
ALTER TABLE IF EXISTS ONLY public."Pages" DROP CONSTRAINT IF EXISTS "PK_Pages";
ALTER TABLE IF EXISTS ONLY public."Notifications" DROP CONSTRAINT IF EXISTS "PK_Notifications";
ALTER TABLE IF EXISTS ONLY public."Milestones" DROP CONSTRAINT IF EXISTS "PK_Milestones";
ALTER TABLE IF EXISTS ONLY public."MediaAssets" DROP CONSTRAINT IF EXISTS "PK_MediaAssets";
ALTER TABLE IF EXISTS ONLY public."Matches" DROP CONSTRAINT IF EXISTS "PK_Matches";
ALTER TABLE IF EXISTS ONLY public."Languages" DROP CONSTRAINT IF EXISTS "PK_Languages";
ALTER TABLE IF EXISTS ONLY public."Invitations" DROP CONSTRAINT IF EXISTS "PK_Invitations";
ALTER TABLE IF EXISTS ONLY public."FreelancerProfiles" DROP CONSTRAINT IF EXISTS "PK_FreelancerProfiles";
ALTER TABLE IF EXISTS ONLY public."FaqItems" DROP CONSTRAINT IF EXISTS "PK_FaqItems";
ALTER TABLE IF EXISTS ONLY public."EmailTemplates" DROP CONSTRAINT IF EXISTS "PK_EmailTemplates";
ALTER TABLE IF EXISTS ONLY public."Educations" DROP CONSTRAINT IF EXISTS "PK_Educations";
ALTER TABLE IF EXISTS ONLY public."Contracts" DROP CONSTRAINT IF EXISTS "PK_Contracts";
ALTER TABLE IF EXISTS ONLY public."ContractTemplates" DROP CONSTRAINT IF EXISTS "PK_ContractTemplates";
ALTER TABLE IF EXISTS ONLY public."ContractDrafts" DROP CONSTRAINT IF EXISTS "PK_ContractDrafts";
ALTER TABLE IF EXISTS ONLY public."ContactTopics" DROP CONSTRAINT IF EXISTS "PK_ContactTopics";
ALTER TABLE IF EXISTS ONLY public."ContactInquiries" DROP CONSTRAINT IF EXISTS "PK_ContactInquiries";
ALTER TABLE IF EXISTS ONLY public."ClientProfiles" DROP CONSTRAINT IF EXISTS "PK_ClientProfiles";
ALTER TABLE IF EXISTS ONLY public."Certifications" DROP CONSTRAINT IF EXISTS "PK_Certifications";
ALTER TABLE IF EXISTS ONLY public."CcEmailContacts" DROP CONSTRAINT IF EXISTS "PK_CcEmailContacts";
ALTER TABLE IF EXISTS ONLY public."AspNetUsers" DROP CONSTRAINT IF EXISTS "PK_AspNetUsers";
ALTER TABLE IF EXISTS ONLY public."AspNetUserTokens" DROP CONSTRAINT IF EXISTS "PK_AspNetUserTokens";
ALTER TABLE IF EXISTS ONLY public."AspNetUserRoles" DROP CONSTRAINT IF EXISTS "PK_AspNetUserRoles";
ALTER TABLE IF EXISTS ONLY public."AspNetUserLogins" DROP CONSTRAINT IF EXISTS "PK_AspNetUserLogins";
ALTER TABLE IF EXISTS ONLY public."AspNetUserClaims" DROP CONSTRAINT IF EXISTS "PK_AspNetUserClaims";
ALTER TABLE IF EXISTS ONLY public."AspNetRoles" DROP CONSTRAINT IF EXISTS "PK_AspNetRoles";
ALTER TABLE IF EXISTS ONLY public."AspNetRoleClaims" DROP CONSTRAINT IF EXISTS "PK_AspNetRoleClaims";
ALTER TABLE IF EXISTS ONLY public."Articles" DROP CONSTRAINT IF EXISTS "PK_Articles";
ALTER TABLE IF EXISTS ONLY public."AdminRoles" DROP CONSTRAINT IF EXISTS "PK_AdminRoles";
DROP TABLE IF EXISTS public."__EFMigrationsHistory";
DROP TABLE IF EXISTS public."WorkExperiences";
DROP TABLE IF EXISTS public."VerifiedSkills";
DROP TABLE IF EXISTS public."Users";
DROP TABLE IF EXISTS public."TrafficLogs";
DROP TABLE IF EXISTS public."SystemSettings";
DROP TABLE IF EXISTS public."Skills";
DROP TABLE IF EXISTS public."SkillTests";
DROP TABLE IF EXISTS public."SkillTestAttempts";
DROP TABLE IF EXISTS public."Reviews";
DROP TABLE IF EXISTS public."Projects";
DROP TABLE IF EXISTS public."ProjectSkillRequirements";
DROP TABLE IF EXISTS public."PortfolioItems";
DROP TABLE IF EXISTS public."PaymentTransactions";
DROP TABLE IF EXISTS public."Pages";
DROP TABLE IF EXISTS public."Notifications";
DROP TABLE IF EXISTS public."Milestones";
DROP TABLE IF EXISTS public."MediaAssets";
DROP TABLE IF EXISTS public."Matches";
DROP TABLE IF EXISTS public."Languages";
DROP TABLE IF EXISTS public."Invitations";
DROP TABLE IF EXISTS public."FreelancerProfiles";
DROP TABLE IF EXISTS public."FaqItems";
DROP TABLE IF EXISTS public."EmailTemplates";
DROP TABLE IF EXISTS public."Educations";
DROP TABLE IF EXISTS public."Contracts";
DROP TABLE IF EXISTS public."ContractTemplates";
DROP TABLE IF EXISTS public."ContractDrafts";
DROP TABLE IF EXISTS public."ContactTopics";
DROP TABLE IF EXISTS public."ContactInquiries";
DROP TABLE IF EXISTS public."ClientProfiles";
DROP TABLE IF EXISTS public."Certifications";
DROP TABLE IF EXISTS public."CcEmailContacts";
DROP TABLE IF EXISTS public."AspNetUsers";
DROP TABLE IF EXISTS public."AspNetUserTokens";
DROP TABLE IF EXISTS public."AspNetUserRoles";
DROP TABLE IF EXISTS public."AspNetUserLogins";
DROP TABLE IF EXISTS public."AspNetUserClaims";
DROP TABLE IF EXISTS public."AspNetRoles";
DROP TABLE IF EXISTS public."AspNetRoleClaims";
DROP TABLE IF EXISTS public."Articles";
DROP TABLE IF EXISTS public."AdminRoles";
SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: AdminRoles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."AdminRoles" (
    "Id" uuid NOT NULL,
    "Name" text NOT NULL,
    "Description" text NOT NULL,
    "PermissionsJson" text NOT NULL,
    "IsActive" boolean NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL
);


--
-- Name: Articles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Articles" (
    "Id" uuid NOT NULL,
    "Title" text NOT NULL,
    "Slug" text NOT NULL,
    "ContentHtml" text NOT NULL,
    "ContentJson" text NOT NULL,
    "ThumbnailUrl" text NOT NULL,
    "IsPublished" boolean NOT NULL,
    "PublishedAt" timestamp with time zone,
    "SeoTitle" text NOT NULL,
    "SeoDescription" text NOT NULL,
    "SeoKeywords" text NOT NULL,
    "AuthorId" uuid NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL,
    "Category" text DEFAULT ''::text NOT NULL
);


--
-- Name: AspNetRoleClaims; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."AspNetRoleClaims" (
    "Id" integer NOT NULL,
    "RoleId" text NOT NULL,
    "ClaimType" text,
    "ClaimValue" text
);


--
-- Name: AspNetRoleClaims_Id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."AspNetRoleClaims" ALTER COLUMN "Id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."AspNetRoleClaims_Id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: AspNetRoles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."AspNetRoles" (
    "Id" text NOT NULL,
    "Name" character varying(256),
    "NormalizedName" character varying(256),
    "ConcurrencyStamp" text
);


--
-- Name: AspNetUserClaims; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."AspNetUserClaims" (
    "Id" integer NOT NULL,
    "UserId" text NOT NULL,
    "ClaimType" text,
    "ClaimValue" text
);


--
-- Name: AspNetUserClaims_Id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

ALTER TABLE public."AspNetUserClaims" ALTER COLUMN "Id" ADD GENERATED BY DEFAULT AS IDENTITY (
    SEQUENCE NAME public."AspNetUserClaims_Id_seq"
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: AspNetUserLogins; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."AspNetUserLogins" (
    "LoginProvider" text NOT NULL,
    "ProviderKey" text NOT NULL,
    "ProviderDisplayName" text,
    "UserId" text NOT NULL
);


--
-- Name: AspNetUserRoles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."AspNetUserRoles" (
    "UserId" text NOT NULL,
    "RoleId" text NOT NULL
);


--
-- Name: AspNetUserTokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."AspNetUserTokens" (
    "UserId" text NOT NULL,
    "LoginProvider" text NOT NULL,
    "Name" text NOT NULL,
    "Value" text
);


--
-- Name: AspNetUsers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."AspNetUsers" (
    "Id" text NOT NULL,
    "UserName" character varying(256),
    "NormalizedUserName" character varying(256),
    "Email" character varying(256),
    "NormalizedEmail" character varying(256),
    "EmailConfirmed" boolean NOT NULL,
    "PasswordHash" text,
    "SecurityStamp" text,
    "ConcurrencyStamp" text,
    "PhoneNumber" text,
    "PhoneNumberConfirmed" boolean NOT NULL,
    "TwoFactorEnabled" boolean NOT NULL,
    "LockoutEnd" timestamp with time zone,
    "LockoutEnabled" boolean NOT NULL,
    "AccessFailedCount" integer NOT NULL
);


--
-- Name: CcEmailContacts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."CcEmailContacts" (
    "Id" uuid NOT NULL,
    "Name" text NOT NULL,
    "Email" text NOT NULL,
    "Department" text NOT NULL,
    "IsActive" boolean NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: Certifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Certifications" (
    "Id" uuid NOT NULL,
    "FreelancerProfileId" uuid NOT NULL,
    "Name" text NOT NULL,
    "Issuer" text NOT NULL,
    "IssueDate" timestamp with time zone,
    "CredentialId" text,
    "CredentialUrl" text,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: ClientProfiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."ClientProfiles" (
    "Id" uuid NOT NULL,
    "UserId" uuid NOT NULL,
    "CompanyName" text DEFAULT ''::text NOT NULL,
    "Industry" text DEFAULT ''::text NOT NULL,
    "CompanySize" text DEFAULT ''::text NOT NULL,
    "WebsiteUrl" text DEFAULT ''::text NOT NULL,
    "TaxCode" text DEFAULT ''::text NOT NULL,
    "BillingAddress" text DEFAULT ''::text NOT NULL,
    "City" text DEFAULT ''::text NOT NULL,
    "Country" text DEFAULT 'Việt Nam'::text NOT NULL,
    "ContactPhone" text DEFAULT ''::text NOT NULL,
    "Bio" text DEFAULT ''::text NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL
);


--
-- Name: ContactInquiries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."ContactInquiries" (
    "Id" uuid NOT NULL,
    "TopicId" uuid,
    "TopicName" text NOT NULL,
    "SenderName" text NOT NULL,
    "SenderEmail" text NOT NULL,
    "Subject" text NOT NULL,
    "Message" text NOT NULL,
    "Status" text NOT NULL,
    "AdminNotes" text NOT NULL,
    "CcEmailsUsed" text NOT NULL,
    "LastReplyHtml" text NOT NULL,
    "RepliedAt" timestamp with time zone,
    "CreatedAt" timestamp with time zone NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL
);


--
-- Name: ContactTopics; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."ContactTopics" (
    "Id" uuid NOT NULL,
    "Name" text NOT NULL,
    "Description" text NOT NULL,
    "DefaultCcEmails" text NOT NULL,
    "SortOrder" integer NOT NULL,
    "IsActive" boolean NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: ContractDrafts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."ContractDrafts" (
    "Id" uuid NOT NULL,
    "InvitationId" uuid NOT NULL,
    "VersionNumber" integer NOT NULL,
    "ProposedBudget" numeric NOT NULL,
    "ProposedStartDate" timestamp with time zone NOT NULL,
    "ProposedEndDate" timestamp with time zone NOT NULL,
    "ContractContentHtml" text NOT NULL,
    "ContractContentJson" text NOT NULL,
    "CreatedById" uuid NOT NULL,
    "Status" integer NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: ContractTemplates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."ContractTemplates" (
    "Id" uuid NOT NULL,
    "Name" character varying(200) NOT NULL,
    "ContentHtml" text NOT NULL,
    "ContentJson" text NOT NULL,
    "IsActive" boolean NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL
);


--
-- Name: Contracts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Contracts" (
    "Id" uuid NOT NULL,
    "ProjectId" uuid NOT NULL,
    "FreelancerId" uuid NOT NULL,
    "AcceptedDraftId" uuid NOT NULL,
    "AgreedBudget" numeric NOT NULL,
    "StartDate" timestamp with time zone NOT NULL,
    "EndDate" timestamp with time zone NOT NULL,
    "Status" integer NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL
);


--
-- Name: Educations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Educations" (
    "Id" uuid NOT NULL,
    "FreelancerProfileId" uuid NOT NULL,
    "School" text NOT NULL,
    "Degree" text NOT NULL,
    "FieldOfStudy" text NOT NULL,
    "StartYear" integer NOT NULL,
    "EndYear" integer,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: EmailTemplates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."EmailTemplates" (
    "Id" uuid NOT NULL,
    "Key" text NOT NULL,
    "Name" text NOT NULL,
    "Subject" text NOT NULL,
    "BodyHtml" text NOT NULL,
    "IsActive" boolean NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL
);


--
-- Name: FaqItems; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."FaqItems" (
    "Id" uuid NOT NULL,
    "Question" text NOT NULL,
    "AnswerHtml" text NOT NULL,
    "Category" text NOT NULL,
    "SortOrder" integer NOT NULL,
    "IsPublished" boolean NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL
);


--
-- Name: FreelancerProfiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."FreelancerProfiles" (
    "Id" uuid NOT NULL,
    "UserId" uuid NOT NULL,
    "HourlyRate" numeric,
    "YearsOfExperience" integer,
    "IsAvailable" boolean NOT NULL,
    "Bio" text NOT NULL,
    "City" text DEFAULT ''::text NOT NULL,
    "Country" text DEFAULT ''::text NOT NULL,
    "GithubUrl" text,
    "Headline" text DEFAULT ''::text NOT NULL,
    "HoursPerWeek" text DEFAULT ''::text NOT NULL,
    "JobSuccessScore" numeric DEFAULT 0.0 NOT NULL,
    "LinkedinUrl" text,
    "Timezone" text DEFAULT ''::text NOT NULL,
    "WebsiteUrl" text,
    "BankAccountName" text,
    "BankAccountNumber" text,
    "BankBin" text,
    "BankName" text
);


--
-- Name: Invitations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Invitations" (
    "Id" uuid NOT NULL,
    "ProjectId" uuid NOT NULL,
    "FreelancerId" uuid NOT NULL,
    "SenderId" uuid NOT NULL,
    "Status" integer NOT NULL,
    "ExpiresAt" timestamp with time zone NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL
);


--
-- Name: Languages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Languages" (
    "Id" uuid NOT NULL,
    "FreelancerProfileId" uuid NOT NULL,
    "Language" text NOT NULL,
    "ProficiencyLevel" text NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: Matches; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Matches" (
    "Id" uuid NOT NULL,
    "ProjectId" uuid NOT NULL,
    "FreelancerId" uuid NOT NULL,
    "Score" numeric NOT NULL,
    "MatchVersion" text NOT NULL,
    "ReasonsJson" text NOT NULL,
    "Status" integer NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: MediaAssets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."MediaAssets" (
    "Id" uuid NOT NULL,
    "FileName" text NOT NULL,
    "ContentType" text NOT NULL,
    "Url" text NOT NULL,
    "SizeInBytes" bigint NOT NULL,
    "UploadedById" uuid NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: Milestones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Milestones" (
    "Id" uuid NOT NULL,
    "ContractId" uuid NOT NULL,
    "Title" character varying(200) NOT NULL,
    "Description" text NOT NULL,
    "Amount" numeric NOT NULL,
    "DueDate" timestamp with time zone NOT NULL,
    "Status" integer NOT NULL,
    "SubmissionNotes" text NOT NULL,
    "FeedbackNotes" text NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL
);


--
-- Name: Notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Notifications" (
    "Id" uuid NOT NULL,
    "UserId" uuid NOT NULL,
    "Title" text NOT NULL,
    "Message" text NOT NULL,
    "Type" integer NOT NULL,
    "IsRead" boolean NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: Pages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Pages" (
    "Id" uuid NOT NULL,
    "Title" text NOT NULL,
    "Slug" text NOT NULL,
    "ContentHtml" text NOT NULL,
    "ContentJson" text NOT NULL,
    "IsPublished" boolean NOT NULL,
    "SeoTitle" text NOT NULL,
    "SeoDescription" text NOT NULL,
    "SeoKeywords" text NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL,
    "PageType" text DEFAULT ''::text NOT NULL
);


--
-- Name: PaymentTransactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."PaymentTransactions" (
    "Id" uuid NOT NULL,
    "ContractId" uuid NOT NULL,
    "MilestoneId" uuid NOT NULL,
    "PayerId" uuid NOT NULL,
    "PayeeId" uuid NOT NULL,
    "Amount" numeric NOT NULL,
    "Currency" text NOT NULL,
    "PaymentMethod" text NOT NULL,
    "Status" text NOT NULL,
    "TransactionCode" text NOT NULL,
    "QrUrl" text NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "CompletedAt" timestamp with time zone
);


--
-- Name: PortfolioItems; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."PortfolioItems" (
    "Id" uuid NOT NULL,
    "FreelancerProfileId" uuid NOT NULL,
    "Title" text NOT NULL,
    "Role" text NOT NULL,
    "Description" text NOT NULL,
    "LiveUrl" text,
    "RepoUrl" text,
    "TechStackJson" text NOT NULL,
    "ImageUrlsJson" text NOT NULL,
    "CompletedAt" timestamp with time zone,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: ProjectSkillRequirements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."ProjectSkillRequirements" (
    "Id" uuid NOT NULL,
    "ProjectId" uuid NOT NULL,
    "SkillId" uuid NOT NULL,
    "IsMandatory" boolean NOT NULL,
    "MinimumExperienceYears" integer
);


--
-- Name: Projects; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Projects" (
    "Id" uuid NOT NULL,
    "ClientId" uuid NOT NULL,
    "Title" character varying(200) NOT NULL,
    "Description" text NOT NULL,
    "BudgetMin" numeric,
    "BudgetMax" numeric,
    "StartDate" timestamp with time zone,
    "EndDate" timestamp with time zone,
    "Status" integer NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL,
    "Category" text DEFAULT ''::text NOT NULL,
    "ExperienceLevel" integer DEFAULT 0 NOT NULL,
    "FileAttachmentsJson" text DEFAULT ''::text NOT NULL,
    "HourlyRateMax" numeric,
    "HourlyRateMin" numeric,
    "LocationPreference" text DEFAULT ''::text NOT NULL,
    "PreferredLanguage" text DEFAULT ''::text NOT NULL,
    "PricingType" integer DEFAULT 0 NOT NULL,
    "Scope" integer DEFAULT 0 NOT NULL,
    "SubCategory" text DEFAULT ''::text NOT NULL
);


--
-- Name: Reviews; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Reviews" (
    "Id" uuid NOT NULL,
    "ContractId" uuid NOT NULL,
    "ReviewerId" uuid NOT NULL,
    "RevieweeId" uuid NOT NULL,
    "Rating" integer NOT NULL,
    "Comment" text NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: SkillTestAttempts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."SkillTestAttempts" (
    "Id" uuid NOT NULL,
    "UserId" uuid NOT NULL,
    "SkillTestId" uuid NOT NULL,
    "Status" integer NOT NULL,
    "UserAnswersJson" text NOT NULL,
    "Score" integer NOT NULL,
    "StartedAt" timestamp with time zone,
    "SubmittedAt" timestamp with time zone
);


--
-- Name: SkillTests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."SkillTests" (
    "Id" uuid NOT NULL,
    "SkillId" uuid NOT NULL,
    "Title" text NOT NULL,
    "Version" text NOT NULL,
    "PassingScore" integer NOT NULL,
    "TimeLimitMinutes" integer NOT NULL,
    "TasksJson" text NOT NULL,
    "Status" integer NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: Skills; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Skills" (
    "Id" uuid NOT NULL,
    "Name" character varying(200) NOT NULL,
    "Description" text NOT NULL,
    "IsActive" boolean NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: SystemSettings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."SystemSettings" (
    "Id" uuid NOT NULL,
    "Key" text NOT NULL,
    "Value" text NOT NULL,
    "UpdatedAt" timestamp with time zone NOT NULL
);


--
-- Name: TrafficLogs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."TrafficLogs" (
    "Id" uuid NOT NULL,
    "IpAddress" text NOT NULL,
    "Country" text NOT NULL,
    "CountryCode" text NOT NULL,
    "City" text NOT NULL,
    "Path" text NOT NULL,
    "Method" text NOT NULL,
    "Source" text NOT NULL,
    "UserAgent" text NOT NULL,
    "StatusCode" integer NOT NULL,
    "Notes" text NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: Users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."Users" (
    "Id" uuid NOT NULL,
    "IdentityId" text NOT NULL,
    "Email" character varying(256) NOT NULL,
    "FirstName" text NOT NULL,
    "LastName" text NOT NULL,
    "Role" integer NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL,
    "UpdatedAt" timestamp with time zone,
    "AdminRoleId" uuid
);


--
-- Name: VerifiedSkills; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."VerifiedSkills" (
    "Id" uuid NOT NULL,
    "UserId" uuid NOT NULL,
    "SkillId" uuid NOT NULL,
    "SkillTestAttemptId" uuid NOT NULL,
    "Status" integer NOT NULL,
    "VerifiedAt" timestamp with time zone NOT NULL,
    "ExpiredAt" timestamp with time zone
);


--
-- Name: WorkExperiences; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."WorkExperiences" (
    "Id" uuid NOT NULL,
    "FreelancerProfileId" uuid NOT NULL,
    "CompanyName" text NOT NULL,
    "Position" text NOT NULL,
    "StartDate" timestamp with time zone NOT NULL,
    "EndDate" timestamp with time zone,
    "IsCurrentRole" boolean NOT NULL,
    "Description" text NOT NULL,
    "CreatedAt" timestamp with time zone NOT NULL
);


--
-- Name: __EFMigrationsHistory; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."__EFMigrationsHistory" (
    "MigrationId" character varying(150) NOT NULL,
    "ProductVersion" character varying(32) NOT NULL
);


--
-- Data for Name: AdminRoles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."AdminRoles" ("Id", "Name", "Description", "PermissionsJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('1a2c1708-33e3-4903-93c4-f720f316ac7a', 'Skill Auditor', 'Quản lý danh mục kỹ năng và đề thi kiểm định', '["cms"]', true, '2026-11-29 09:54:26.518339+00', '2026-11-29 09:54:26.518339+00');
INSERT INTO public."AdminRoles" ("Id", "Name", "Description", "PermissionsJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('1ef1446f-db22-4f02-b0e4-8533d161e3c4', 'Finance Reviewer', 'Đối soát giao dịch VietQR và hợp đồng', '["cms","analytics"]', true, '2026-11-29 09:54:26.518342+00', '2026-11-29 09:54:26.518342+00');
INSERT INTO public."AdminRoles" ("Id", "Name", "Description", "PermissionsJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('3a51644e-9ebe-4167-9c6e-5d78b1363774', 'Super Admin', 'Toàn quyền quản trị hệ thống', '["cms","crm","analytics","users","settings"]', true, '2026-11-29 09:54:26.51804+00', '2026-11-29 09:54:26.518041+00');
INSERT INTO public."AdminRoles" ("Id", "Name", "Description", "PermissionsJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('45903353-7f70-4596-8218-c07681f5f6f5', 'Content Editor', 'Quản lý bài viết, trang hướng dẫn và FAQ', '["cms"]', true, '2026-11-29 09:54:26.51832+00', '2026-11-29 09:54:26.51832+00');
INSERT INTO public."AdminRoles" ("Id", "Name", "Description", "PermissionsJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('4ff50da7-2825-4980-a6b7-65aecfdbd359', 'System Configurator', 'Cấu hình SEO, thương hiệu và SMTP', '["settings"]', true, '2026-11-29 09:54:26.518349+00', '2026-11-29 09:54:26.518349+00');
INSERT INTO public."AdminRoles" ("Id", "Name", "Description", "PermissionsJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('57d72e29-05b5-49f4-aeab-1cd013e93d84', 'Support Lead', 'Hỗ trợ người dùng và điều phối phản hồi', '["crm","users"]', true, '2026-11-29 09:54:26.518344+00', '2026-11-29 09:54:26.518344+00');
INSERT INTO public."AdminRoles" ("Id", "Name", "Description", "PermissionsJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('be875166-8c7c-4f1e-a8a1-b3428aa94716', 'Growth Analyst', 'Theo dõi lưu lượng truy cập và GeoIP', '["analytics"]', true, '2026-11-29 09:54:26.518345+00', '2026-11-29 09:54:26.518345+00');
INSERT INTO public."AdminRoles" ("Id", "Name", "Description", "PermissionsJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('c139bca1-8897-4233-afee-c04e4ed3193c', 'CRM Specialist', 'Xử lý liên hệ và chăm sóc khách hàng', '["crm"]', true, '2026-11-29 09:54:26.518337+00', '2026-11-29 09:54:26.518337+00');
INSERT INTO public."AdminRoles" ("Id", "Name", "Description", "PermissionsJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('d023d5ed-d58b-4c7c-808d-3bcb7f42dd61', 'Compliance Officer', 'Kiểm duyệt nội dung và điều khoản sử dụng', '["cms","users"]', true, '2026-11-29 09:54:26.518347+00', '2026-11-29 09:54:26.518347+00');
INSERT INTO public."AdminRoles" ("Id", "Name", "Description", "PermissionsJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('ef56b36b-4c2d-4ab2-bbf1-76b834debede', 'Operations Manager', 'Giám sát dự án, hợp đồng và thanh toán', '["cms","users","analytics"]', true, '2026-11-29 09:54:26.518317+00', '2026-11-29 09:54:26.518317+00');


--
-- Data for Name: Articles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Articles" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "ThumbnailUrl", "IsPublished", "PublishedAt", "SeoTitle", "SeoDescription", "SeoKeywords", "AuthorId", "CreatedAt", "UpdatedAt", "Category") VALUES ('0082154b-7440-4ba3-8c34-0cff339f3579', 'Checklist Nghiệm thu Dự án Phần mềm An toàn cho Doanh nghiệp', 'bai-viet-nash-10', '<p><strong>Checklist Nghiệm thu Dự án Phần mềm An toàn cho Doanh nghiệp</strong> là một trong những nội dung trọng tâm giúp cộng đồng Freelancer và Doanh nghiệp hợp tác minh bạch, hiệu quả hơn trên nền tảng NASH.</p><p>Hệ thống kết hợp giữa bài thi kiểm định năng lực độc lập, thuật toán Smart Match giải thích được và quy trình hợp đồng nhiều phiên bản bất biến.</p>', '{}', '', true, '2026-11-28 09:54:28.334684+00', 'Checklist Nghiệm thu Dự án Phần mềm An toàn cho Doanh nghiệp', 'Checklist Nghiệm thu Dự án Phần mềm An toàn cho Doanh nghiệp', 'nash,freelancer,smart match', 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-29 09:54:28.334679+00', '2026-11-29 09:54:28.334679+00', 'Hướng dẫn');
INSERT INTO public."Articles" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "ThumbnailUrl", "IsPublished", "PublishedAt", "SeoTitle", "SeoDescription", "SeoKeywords", "AuthorId", "CreatedAt", "UpdatedAt", "Category") VALUES ('0e79e02f-285b-435b-b7e2-f97be78370f2', 'Tại sao Direct Handshake giúp Giảm 90% Spam Báo giá?', 'bai-viet-nash-4', '<p><strong>Tại sao Direct Handshake giúp Giảm 90% Spam Báo giá?</strong> là một trong những nội dung trọng tâm giúp cộng đồng Freelancer và Doanh nghiệp hợp tác minh bạch, hiệu quả hơn trên nền tảng NASH.</p><p>Hệ thống kết hợp giữa bài thi kiểm định năng lực độc lập, thuật toán Smart Match giải thích được và quy trình hợp đồng nhiều phiên bản bất biến.</p>', '{}', '', true, '2026-11-22 09:54:28.334199+00', 'Tại sao Direct Handshake giúp Giảm 90% Spam Báo giá?', 'Tại sao Direct Handshake giúp Giảm 90% Spam Báo giá?', 'nash,freelancer,smart match', 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-29 09:54:28.334196+00', '2026-11-29 09:54:28.334196+00', 'Góc nhìn');
INSERT INTO public."Articles" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "ThumbnailUrl", "IsPublished", "PublishedAt", "SeoTitle", "SeoDescription", "SeoKeywords", "AuthorId", "CreatedAt", "UpdatedAt", "Category") VALUES ('6b6e405e-379f-4b0d-b6d7-aa2c0713b1e4', 'Bí quyết Xây dựng Portfolio Ấn tượng cho Freelancer IT', 'bai-viet-nash-6', '<p><strong>Bí quyết Xây dựng Portfolio Ấn tượng cho Freelancer IT</strong> là một trong những nội dung trọng tâm giúp cộng đồng Freelancer và Doanh nghiệp hợp tác minh bạch, hiệu quả hơn trên nền tảng NASH.</p><p>Hệ thống kết hợp giữa bài thi kiểm định năng lực độc lập, thuật toán Smart Match giải thích được và quy trình hợp đồng nhiều phiên bản bất biến.</p>', '{}', '', true, '2026-11-24 09:54:28.334338+00', 'Bí quyết Xây dựng Portfolio Ấn tượng cho Freelancer IT', 'Bí quyết Xây dựng Portfolio Ấn tượng cho Freelancer IT', 'nash,freelancer,smart match', 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-29 09:54:28.334337+00', '2026-11-29 09:54:28.334337+00', 'Nghề nghiệp');
INSERT INTO public."Articles" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "ThumbnailUrl", "IsPublished", "PublishedAt", "SeoTitle", "SeoDescription", "SeoKeywords", "AuthorId", "CreatedAt", "UpdatedAt", "Category") VALUES ('8535aa64-1614-4eb6-b4c4-e0d08e95ad9e', '5 Tiêu chí Tuyển dụng Kỹ sư .NET & React Chất lượng cao', 'bai-viet-nash-5', '<p><strong>5 Tiêu chí Tuyển dụng Kỹ sư .NET & React Chất lượng cao</strong> là một trong những nội dung trọng tâm giúp cộng đồng Freelancer và Doanh nghiệp hợp tác minh bạch, hiệu quả hơn trên nền tảng NASH.</p><p>Hệ thống kết hợp giữa bài thi kiểm định năng lực độc lập, thuật toán Smart Match giải thích được và quy trình hợp đồng nhiều phiên bản bất biến.</p>', '{}', '', true, '2026-11-23 09:54:28.334272+00', '5 Tiêu chí Tuyển dụng Kỹ sư .NET & React Chất lượng cao', '5 Tiêu chí Tuyển dụng Kỹ sư .NET & React Chất lượng cao', 'nash,freelancer,smart match', 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-29 09:54:28.334271+00', '2026-11-29 09:54:28.334271+00', 'Tuyển dụng');
INSERT INTO public."Articles" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "ThumbnailUrl", "IsPublished", "PublishedAt", "SeoTitle", "SeoDescription", "SeoKeywords", "AuthorId", "CreatedAt", "UpdatedAt", "Category") VALUES ('8658065b-f6ea-4a5d-a544-6abcc30a78de', 'Hướng dẫn Kiểm định Kỹ năng để Tăng 40% Tỷ lệ Nhận Dự án', 'bai-viet-nash-2', '<p><strong>Hướng dẫn Kiểm định Kỹ năng để Tăng 40% Tỷ lệ Nhận Dự án</strong> là một trong những nội dung trọng tâm giúp cộng đồng Freelancer và Doanh nghiệp hợp tác minh bạch, hiệu quả hơn trên nền tảng NASH.</p><p>Hệ thống kết hợp giữa bài thi kiểm định năng lực độc lập, thuật toán Smart Match giải thích được và quy trình hợp đồng nhiều phiên bản bất biến.</p>', '{}', '', true, '2026-11-20 09:54:28.333937+00', 'Hướng dẫn Kiểm định Kỹ năng để Tăng 40% Tỷ lệ Nhận Dự án', 'Hướng dẫn Kiểm định Kỹ năng để Tăng 40% Tỷ lệ Nhận Dự án', 'nash,freelancer,smart match', 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-29 09:54:28.333928+00', '2026-11-29 09:54:28.333928+00', 'Hướng dẫn');
INSERT INTO public."Articles" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "ThumbnailUrl", "IsPublished", "PublishedAt", "SeoTitle", "SeoDescription", "SeoKeywords", "AuthorId", "CreatedAt", "UpdatedAt", "Category") VALUES ('b17b4168-0179-45d3-9f17-f780f56728f5', 'Ra mắt Thuật toán Smart Match Giải thích được (Explainable Match v1.0)', 'bai-viet-nash-1', '<p><strong>Ra mắt Thuật toán Smart Match Giải thích được (Explainable Match v1.0)</strong> là một trong những nội dung trọng tâm giúp cộng đồng Freelancer và Doanh nghiệp hợp tác minh bạch, hiệu quả hơn trên nền tảng NASH.</p><p>Hệ thống kết hợp giữa bài thi kiểm định năng lực độc lập, thuật toán Smart Match giải thích được và quy trình hợp đồng nhiều phiên bản bất biến.</p>', '{}', '', true, '2026-11-19 09:54:28.295131+00', 'Ra mắt Thuật toán Smart Match Giải thích được (Explainable Match v1.0)', 'Ra mắt Thuật toán Smart Match Giải thích được (Explainable Match v1.0)', 'nash,freelancer,smart match', 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-29 09:54:28.294899+00', '2026-11-29 09:54:28.294899+00', 'Sản phẩm');
INSERT INTO public."Articles" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "ThumbnailUrl", "IsPublished", "PublishedAt", "SeoTitle", "SeoDescription", "SeoKeywords", "AuthorId", "CreatedAt", "UpdatedAt", "Category") VALUES ('bed68a6e-0eb3-4df8-8a4b-c2044efcd4dc', 'Quy trình Ký Hợp đồng Phiên bản Bất biến trên Nền tảng', 'bai-viet-nash-7', '<p><strong>Quy trình Ký Hợp đồng Phiên bản Bất biến trên Nền tảng</strong> là một trong những nội dung trọng tâm giúp cộng đồng Freelancer và Doanh nghiệp hợp tác minh bạch, hiệu quả hơn trên nền tảng NASH.</p><p>Hệ thống kết hợp giữa bài thi kiểm định năng lực độc lập, thuật toán Smart Match giải thích được và quy trình hợp đồng nhiều phiên bản bất biến.</p>', '{}', '', true, '2026-11-25 09:54:28.334441+00', 'Quy trình Ký Hợp đồng Phiên bản Bất biến trên Nền tảng', 'Quy trình Ký Hợp đồng Phiên bản Bất biến trên Nền tảng', 'nash,freelancer,smart match', 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-29 09:54:28.334438+00', '2026-11-29 09:54:28.334439+00', 'Pháp lý');
INSERT INTO public."Articles" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "ThumbnailUrl", "IsPublished", "PublishedAt", "SeoTitle", "SeoDescription", "SeoKeywords", "AuthorId", "CreatedAt", "UpdatedAt", "Category") VALUES ('d0cec131-57fe-44b5-b7bc-35fb1960abf8', 'Thanh toán VietQR 24/7 theo Cột mốc Nghiệm thu trên NASH', 'bai-viet-nash-3', '<p><strong>Thanh toán VietQR 24/7 theo Cột mốc Nghiệm thu trên NASH</strong> là một trong những nội dung trọng tâm giúp cộng đồng Freelancer và Doanh nghiệp hợp tác minh bạch, hiệu quả hơn trên nền tảng NASH.</p><p>Hệ thống kết hợp giữa bài thi kiểm định năng lực độc lập, thuật toán Smart Match giải thích được và quy trình hợp đồng nhiều phiên bản bất biến.</p>', '{}', '', true, '2026-11-21 09:54:28.334121+00', 'Thanh toán VietQR 24/7 theo Cột mốc Nghiệm thu trên NASH', 'Thanh toán VietQR 24/7 theo Cột mốc Nghiệm thu trên NASH', 'nash,freelancer,smart match', 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-29 09:54:28.334108+00', '2026-11-29 09:54:28.334108+00', 'Tài chính');
INSERT INTO public."Articles" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "ThumbnailUrl", "IsPublished", "PublishedAt", "SeoTitle", "SeoDescription", "SeoKeywords", "AuthorId", "CreatedAt", "UpdatedAt", "Category") VALUES ('d98b59a5-a38b-4646-bc30-28f608e2eb04', 'Cập nhật Bộ Đề thi Kiểm định Cloud & Kubernetes mới', 'bai-viet-nash-9', '<p><strong>Cập nhật Bộ Đề thi Kiểm định Cloud & Kubernetes mới</strong> là một trong những nội dung trọng tâm giúp cộng đồng Freelancer và Doanh nghiệp hợp tác minh bạch, hiệu quả hơn trên nền tảng NASH.</p><p>Hệ thống kết hợp giữa bài thi kiểm định năng lực độc lập, thuật toán Smart Match giải thích được và quy trình hợp đồng nhiều phiên bản bất biến.</p>', '{}', '', true, '2026-11-27 09:54:28.33457+00', 'Cập nhật Bộ Đề thi Kiểm định Cloud & Kubernetes mới', 'Cập nhật Bộ Đề thi Kiểm định Cloud & Kubernetes mới', 'nash,freelancer,smart match', 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-29 09:54:28.334567+00', '2026-11-29 09:54:28.334568+00', 'Sản phẩm');
INSERT INTO public."Articles" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "ThumbnailUrl", "IsPublished", "PublishedAt", "SeoTitle", "SeoDescription", "SeoKeywords", "AuthorId", "CreatedAt", "UpdatedAt", "Category") VALUES ('ed15b9de-49cd-4020-9a5c-22ee3c036da2', 'Báo cáo Thị trường Freelance Công nghệ Việt Nam 2026', 'bai-viet-nash-8', '<p><strong>Báo cáo Thị trường Freelance Công nghệ Việt Nam 2026</strong> là một trong những nội dung trọng tâm giúp cộng đồng Freelancer và Doanh nghiệp hợp tác minh bạch, hiệu quả hơn trên nền tảng NASH.</p><p>Hệ thống kết hợp giữa bài thi kiểm định năng lực độc lập, thuật toán Smart Match giải thích được và quy trình hợp đồng nhiều phiên bản bất biến.</p>', '{}', '', true, '2026-11-26 09:54:28.334502+00', 'Báo cáo Thị trường Freelance Công nghệ Việt Nam 2026', 'Báo cáo Thị trường Freelance Công nghệ Việt Nam 2026', 'nash,freelancer,smart match', 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-29 09:54:28.3345+00', '2026-11-29 09:54:28.3345+00', 'Thị trường');


--
-- Data for Name: AspNetRoleClaims; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: AspNetRoles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."AspNetRoles" ("Id", "Name", "NormalizedName", "ConcurrencyStamp") VALUES ('fbcefa83-9db2-447a-90a0-3174660859d8', 'Admin', 'ADMIN', NULL);
INSERT INTO public."AspNetRoles" ("Id", "Name", "NormalizedName", "ConcurrencyStamp") VALUES ('5c959c78-d6dc-4c27-bd4d-631db3cd8aec', 'Freelancer', 'FREELANCER', NULL);
INSERT INTO public."AspNetRoles" ("Id", "Name", "NormalizedName", "ConcurrencyStamp") VALUES ('a38fb7c8-2aa4-4363-9876-d0d178321df8', 'Client', 'CLIENT', NULL);


--
-- Data for Name: AspNetUserClaims; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: AspNetUserLogins; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: AspNetUserRoles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."AspNetUserRoles" ("UserId", "RoleId") VALUES ('76cd5895-5d44-4a65-a696-e1cd097fd1c1', 'fbcefa83-9db2-447a-90a0-3174660859d8');
INSERT INTO public."AspNetUserRoles" ("UserId", "RoleId") VALUES ('6d1f1b8d-73ed-477a-9bc1-20eed1b2c3f3', '5c959c78-d6dc-4c27-bd4d-631db3cd8aec');
INSERT INTO public."AspNetUserRoles" ("UserId", "RoleId") VALUES ('e6fbcd64-1602-46c7-a9d7-14fde07ed03b', 'a38fb7c8-2aa4-4363-9876-d0d178321df8');


--
-- Data for Name: AspNetUserTokens; Type: TABLE DATA; Schema: public; Owner: -
--



--
-- Data for Name: AspNetUsers; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."AspNetUsers" ("Id", "UserName", "NormalizedUserName", "Email", "NormalizedEmail", "EmailConfirmed", "PasswordHash", "SecurityStamp", "ConcurrencyStamp", "PhoneNumber", "PhoneNumberConfirmed", "TwoFactorEnabled", "LockoutEnd", "LockoutEnabled", "AccessFailedCount") VALUES ('76cd5895-5d44-4a65-a696-e1cd097fd1c1', 'admin@gmail.com', 'ADMIN@GMAIL.COM', 'admin@gmail.com', 'ADMIN@GMAIL.COM', true, 'AQAAAAIAAYagAAAAEJXqUfkojK0M2m9VAmlLL7v4OGKYLYxBgxP79VKocIWKETWgfx/FLwEENF8cDQZTJQ==', 'SKH2MVXMEXYO3VC3N5HTBPBKKJ4II2OW', '098ee727-0480-4764-b053-622f40055bca', NULL, false, false, NULL, true, 0);
INSERT INTO public."AspNetUsers" ("Id", "UserName", "NormalizedUserName", "Email", "NormalizedEmail", "EmailConfirmed", "PasswordHash", "SecurityStamp", "ConcurrencyStamp", "PhoneNumber", "PhoneNumberConfirmed", "TwoFactorEnabled", "LockoutEnd", "LockoutEnabled", "AccessFailedCount") VALUES ('e6fbcd64-1602-46c7-a9d7-14fde07ed03b', 'client@gmail.com', 'CLIENT@GMAIL.COM', 'client@gmail.com', 'CLIENT@GMAIL.COM', true, 'AQAAAAIAAYagAAAAEDYa0xFDv+3NKfS5g3lavzAIARIgqnUJgG/7R2y9V2kzvn8wodMSaWTU0ghspGvk8Q==', 'JMTF3FM2BRIJTSQ7I2G3AX2VQACYK2TK', 'e722bfcf-7ed2-497b-81f3-0fcd6e9acf5f', NULL, false, false, NULL, true, 0);
INSERT INTO public."AspNetUsers" ("Id", "UserName", "NormalizedUserName", "Email", "NormalizedEmail", "EmailConfirmed", "PasswordHash", "SecurityStamp", "ConcurrencyStamp", "PhoneNumber", "PhoneNumberConfirmed", "TwoFactorEnabled", "LockoutEnd", "LockoutEnabled", "AccessFailedCount") VALUES ('6d1f1b8d-73ed-477a-9bc1-20eed1b2c3f3', 'freelancer@gmail.com', 'FREELANCER@GMAIL.COM', 'freelancer@gmail.com', 'FREELANCER@GMAIL.COM', true, 'AQAAAAIAAYagAAAAECn1+u1alRSbgCBumNfU6X/JykMd7h61ZwZ2Fr0TRttakgJoq0nS4N7yORSTXwrFKA==', 'JSMJ4T2G4LAWCYWNMDP6SSU6IYQIQFZ4', '391d1239-3beb-4a48-bf4c-6b07791151a7', NULL, false, false, NULL, true, 0);


--
-- Data for Name: CcEmailContacts; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."CcEmailContacts" ("Id", "Name", "Email", "Department", "IsActive", "CreatedAt") VALUES ('1c231e7a-4e76-4bfa-b8bc-70c673982790', 'Ban Điều hành', 'executive@nash.vn', 'Management', true, '2026-11-29 09:54:28.629706+00');
INSERT INTO public."CcEmailContacts" ("Id", "Name", "Email", "Department", "IsActive", "CreatedAt") VALUES ('6a306eaf-4ada-42e2-ac1e-fe6f42a4c2a3', 'Bộ phận Kiểm định Kỹ năng', 'audit@nash.vn', 'Skill QA', true, '2026-11-29 09:54:28.629537+00');
INSERT INTO public."CcEmailContacts" ("Id", "Name", "Email", "Department", "IsActive", "CreatedAt") VALUES ('72096ef1-cea7-4d78-97dd-28023218bc92', 'Bộ phận Bảo mật', 'security@nash.vn', 'Security', true, '2026-11-29 09:54:28.629674+00');
INSERT INTO public."CcEmailContacts" ("Id", "Name", "Email", "Department", "IsActive", "CreatedAt") VALUES ('86d51be3-6744-42f3-b335-3c1e745be234', 'Bộ phận Pháp chế', 'legal@nash.vn', 'Legal', true, '2026-11-29 09:54:28.629461+00');
INSERT INTO public."CcEmailContacts" ("Id", "Name", "Email", "Department", "IsActive", "CreatedAt") VALUES ('96b0ca71-6436-434a-8ad7-886578515405', 'Bộ phận Kỹ thuật', 'tech@nash.vn', 'Engineering', true, '2026-11-29 09:54:28.629499+00');
INSERT INTO public."CcEmailContacts" ("Id", "Name", "Email", "Department", "IsActive", "CreatedAt") VALUES ('aec3c304-350e-4cdd-b795-abd02df7b648', 'Bộ phận Tài chính & Kế toán', 'finance@nash.vn', 'Finance', true, '2026-11-29 09:54:28.62934+00');
INSERT INTO public."CcEmailContacts" ("Id", "Name", "Email", "Department", "IsActive", "CreatedAt") VALUES ('af05c088-cc52-4344-b805-58a0e2cd71ae', 'Bộ phận Vận hành Sàn', 'ops@nash.vn', 'Operations', true, '2026-11-29 09:54:28.629602+00');
INSERT INTO public."CcEmailContacts" ("Id", "Name", "Email", "Department", "IsActive", "CreatedAt") VALUES ('e13b4100-c499-4648-8f6d-aa0bb38171a4', 'Bộ phận Phát triển Đối tác', 'partners@nash.vn', 'Business Dev', true, '2026-11-29 09:54:28.62957+00');
INSERT INTO public."CcEmailContacts" ("Id", "Name", "Email", "Department", "IsActive", "CreatedAt") VALUES ('fb778200-e3c3-4851-9ea5-6b87a8b9da29', 'Bộ phận Truyền thông', 'pr@nash.vn', 'Marketing', true, '2026-11-29 09:54:28.629641+00');
INSERT INTO public."CcEmailContacts" ("Id", "Name", "Email", "Department", "IsActive", "CreatedAt") VALUES ('fee0eca6-f506-4ece-adf6-3a45a52c5d70', 'Bộ phận Hỗ trợ Khách hàng', 'support@nash.vn', 'Customer Support', true, '2026-11-29 09:54:28.605418+00');


--
-- Data for Name: Certifications; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Certifications" ("Id", "FreelancerProfileId", "Name", "Issuer", "IssueDate", "CredentialId", "CredentialUrl", "CreatedAt") VALUES ('5aa5e1a2-4a1d-4326-a2a0-688852cd7bea', '275723df-a948-4737-a14b-1fc303fb9e50', 'Docker Certified Associate', 'Mirantis / Docker', '2026-01-29 09:54:27.417762+00', 'DCA-2023-9012', 'https://verify.nash.vn/cert/DCA-2023-9012', '2026-11-29 09:54:27.417762+00');
INSERT INTO public."Certifications" ("Id", "FreelancerProfileId", "Name", "Issuer", "IssueDate", "CredentialId", "CredentialUrl", "CreatedAt") VALUES ('7cf452ac-a3db-4d24-b429-e0f5acb04bd7', '275723df-a948-4737-a14b-1fc303fb9e50', 'Professional Scrum Master I (PSM I)', 'Scrum.org', '2026-02-28 09:54:27.417731+00', 'PSM1-6642', 'https://verify.nash.vn/cert/PSM1-6642', '2026-11-29 09:54:27.417731+00');
INSERT INTO public."Certifications" ("Id", "FreelancerProfileId", "Name", "Issuer", "IssueDate", "CredentialId", "CredentialUrl", "CreatedAt") VALUES ('7f0c1939-c92c-4186-aa82-2d7b0030a44e', '275723df-a948-4737-a14b-1fc303fb9e50', 'AWS Certified Solutions Architect – Associate', 'Amazon Web Services', '2026-09-29 09:54:27.392219+00', 'AWS-SAA-2024-8821', 'https://verify.nash.vn/cert/AWS-SAA-2024-8821', '2026-11-29 09:54:27.392096+00');
INSERT INTO public."Certifications" ("Id", "FreelancerProfileId", "Name", "Issuer", "IssueDate", "CredentialId", "CredentialUrl", "CreatedAt") VALUES ('a84fd26f-7437-4c60-a50e-f2304b9f4c19', '275723df-a948-4737-a14b-1fc303fb9e50', 'Google UX Design Professional Certificate', 'Google', '2026-04-29 09:54:27.417665+00', 'GOOG-UX-5521', 'https://verify.nash.vn/cert/GOOG-UX-5521', '2026-11-29 09:54:27.417665+00');
INSERT INTO public."Certifications" ("Id", "FreelancerProfileId", "Name", "Issuer", "IssueDate", "CredentialId", "CredentialUrl", "CreatedAt") VALUES ('affc8574-f7fd-407e-9e8f-55d1d68dbfc6', '275723df-a948-4737-a14b-1fc303fb9e50', 'IELTS Academic 7.5', 'British Council', '2025-12-29 09:54:27.417792+00', 'IELTS-VN-8834', 'https://verify.nash.vn/cert/IELTS-VN-8834', '2026-11-29 09:54:27.417791+00');
INSERT INTO public."Certifications" ("Id", "FreelancerProfileId", "Name", "Issuer", "IssueDate", "CredentialId", "CredentialUrl", "CreatedAt") VALUES ('b1b5f6c1-2dee-4b46-a48e-4235c1ea21b9', '275723df-a948-4737-a14b-1fc303fb9e50', 'PostgreSQL 16 Associate Certification', 'PostgreSQL Global Development', '2026-06-29 09:54:27.417602+00', 'PG-16-3309', 'https://verify.nash.vn/cert/PG-16-3309', '2026-11-29 09:54:27.417602+00');
INSERT INTO public."Certifications" ("Id", "FreelancerProfileId", "Name", "Issuer", "IssueDate", "CredentialId", "CredentialUrl", "CreatedAt") VALUES ('bb2ce932-f127-470c-98e7-506e746d9d2b', '275723df-a948-4737-a14b-1fc303fb9e50', 'Meta Front-End Developer Professional', 'Meta / Coursera', '2026-05-29 09:54:27.417636+00', 'META-FE-7712', 'https://verify.nash.vn/cert/META-FE-7712', '2026-11-29 09:54:27.417636+00');
INSERT INTO public."Certifications" ("Id", "FreelancerProfileId", "Name", "Issuer", "IssueDate", "CredentialId", "CredentialUrl", "CreatedAt") VALUES ('c4da9830-6be6-4565-9bb9-01ba88659f07', '275723df-a948-4737-a14b-1fc303fb9e50', 'Certified Kubernetes Application Developer (CKAD)', 'Cloud Native Computing Foundation', '2026-07-29 09:54:27.417569+00', 'CNCF-CKAD-4412', 'https://verify.nash.vn/cert/CNCF-CKAD-4412', '2026-11-29 09:54:27.417569+00');
INSERT INTO public."Certifications" ("Id", "FreelancerProfileId", "Name", "Issuer", "IssueDate", "CredentialId", "CredentialUrl", "CreatedAt") VALUES ('cd5419f0-0987-4f7e-9d45-fbce2b261241', '275723df-a948-4737-a14b-1fc303fb9e50', 'Microsoft Certified: Azure Developer Associate', 'Microsoft', '2026-08-29 09:54:27.41747+00', 'MS-AZ204-9910', 'https://verify.nash.vn/cert/MS-AZ204-9910', '2026-11-29 09:54:27.41747+00');
INSERT INTO public."Certifications" ("Id", "FreelancerProfileId", "Name", "Issuer", "IssueDate", "CredentialId", "CredentialUrl", "CreatedAt") VALUES ('fdecae1e-b7ee-400e-b6f3-d84edcf0da2a', '275723df-a948-4737-a14b-1fc303fb9e50', 'HashiCorp Certified: Terraform Associate', 'HashiCorp', '2026-03-29 09:54:27.417693+00', 'HC-TF-1182', 'https://verify.nash.vn/cert/HC-TF-1182', '2026-11-29 09:54:27.417693+00');


--
-- Data for Name: ClientProfiles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."ClientProfiles" ("Id", "UserId", "CompanyName", "Industry", "CompanySize", "WebsiteUrl", "TaxCode", "BillingAddress", "City", "Country", "ContactPhone", "Bio", "CreatedAt", "UpdatedAt") VALUES ('8041db42-8b1b-4f26-847c-dd3bcfc525d9', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Công ty TNHH Giải pháp Công nghệ NASH', 'Công nghệ thông tin & Phần mềm', '51-200 nhân sự', 'https://nash.vn', '0316889912', 'Tầng 12, Tòa nhà Innovation, Quận 1', 'TP. Hồ Chí Minh', 'Việt Nam', '0901234567', 'Đơn vị phát triển giải pháp chuyển đổi số doanh nghiệp, hệ thống ERP và nền tảng thương mại điện tử quy mô lớn tại Việt Nam.', '2026-11-29 09:54:27.178567+00', '2026-11-29 09:54:27.178567+00');


--
-- Data for Name: ContactInquiries; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."ContactInquiries" ("Id", "TopicId", "TopicName", "SenderName", "SenderEmail", "Subject", "Message", "Status", "AdminNotes", "CcEmailsUsed", "LastReplyHtml", "RepliedAt", "CreatedAt", "UpdatedAt") VALUES ('006c16ed-a734-4782-a3b5-4d13724c52ce', 'dd48eb69-a21e-47d9-b3e9-fbeb7b73eb14', 'Đề xuất Tính năng Mới', 'Đối tác Doanh nghiệp #9', 'partner9@company.vn', 'Yêu cầu hỗ trợ #9: Đề xuất Tính năng Mới', 'Chúng tôi cần tư vấn chi tiết về quy trình đề xuất tính năng mới cho dự án sắp tới.', 'Replied', 'Đã tiếp nhận và phân công xử lý.', '', '', '2026-11-20 09:54:28.654843+00', '2026-11-20 09:54:28.654843+00', '2026-11-29 09:54:28.654842+00');
INSERT INTO public."ContactInquiries" ("Id", "TopicId", "TopicName", "SenderName", "SenderEmail", "Subject", "Message", "Status", "AdminNotes", "CcEmailsUsed", "LastReplyHtml", "RepliedAt", "CreatedAt", "UpdatedAt") VALUES ('0605fef5-12cd-4e86-8a73-c337f271f1bb', 'aed20f94-5848-40f3-a033-3cabfc2fbab7', 'Khảo thí & Xác thực Kỹ năng', 'Đối tác Doanh nghiệp #3', 'partner3@company.vn', 'Yêu cầu hỗ trợ #3: Khảo thí & Xác thực Kỹ năng', 'Chúng tôi cần tư vấn chi tiết về quy trình khảo thí & xác thực kỹ năng cho dự án sắp tới.', 'New', '', '', '', NULL, '2026-11-26 09:54:28.654819+00', '2026-11-29 09:54:28.654817+00');
INSERT INTO public."ContactInquiries" ("Id", "TopicId", "TopicName", "SenderName", "SenderEmail", "Subject", "Message", "Status", "AdminNotes", "CcEmailsUsed", "LastReplyHtml", "RepliedAt", "CreatedAt", "UpdatedAt") VALUES ('5172e848-973c-40de-8f2e-bf61b0684dbd', 'eb0b7182-a161-4b97-baa4-f019c4afb562', 'Nghiệm thu Cột mốc & Tranh chấp', 'Đối tác Doanh nghiệp #6', 'partner6@company.vn', 'Yêu cầu hỗ trợ #6: Nghiệm thu Cột mốc & Tranh chấp', 'Chúng tôi cần tư vấn chi tiết về quy trình nghiệm thu cột mốc & tranh chấp cho dự án sắp tới.', 'InProgress', 'Đã tiếp nhận và phân công xử lý.', '', '', NULL, '2026-11-23 09:54:28.654825+00', '2026-11-29 09:54:28.654824+00');
INSERT INTO public."ContactInquiries" ("Id", "TopicId", "TopicName", "SenderName", "SenderEmail", "Subject", "Message", "Status", "AdminNotes", "CcEmailsUsed", "LastReplyHtml", "RepliedAt", "CreatedAt", "UpdatedAt") VALUES ('5b5dd065-fe8d-4541-98cb-17590c253e2b', 'a231e3e2-8f30-4350-87e7-1bd56fbab67c', 'Thương lượng & Ký Hợp đồng', 'Đối tác Doanh nghiệp #5', 'partner5@company.vn', 'Yêu cầu hỗ trợ #5: Thương lượng & Ký Hợp đồng', 'Chúng tôi cần tư vấn chi tiết về quy trình thương lượng & ký hợp đồng cho dự án sắp tới.', 'InProgress', 'Đã tiếp nhận và phân công xử lý.', '', '', NULL, '2026-11-24 09:54:28.654823+00', '2026-11-29 09:54:28.654822+00');
INSERT INTO public."ContactInquiries" ("Id", "TopicId", "TopicName", "SenderName", "SenderEmail", "Subject", "Message", "Status", "AdminNotes", "CcEmailsUsed", "LastReplyHtml", "RepliedAt", "CreatedAt", "UpdatedAt") VALUES ('713be4d8-8495-416a-ba8c-2383d18fbf0d', 'fdc181a6-d052-437c-a544-b66dd1af0937', 'Tư vấn Đăng dự án & Smart Match', 'Đối tác Doanh nghiệp #2', 'partner2@company.vn', 'Yêu cầu hỗ trợ #2: Tư vấn Đăng dự án & Smart Match', 'Chúng tôi cần tư vấn chi tiết về quy trình tư vấn đăng dự án & smart match cho dự án sắp tới.', 'New', '', '', '', NULL, '2026-11-27 09:54:28.654816+00', '2026-11-29 09:54:28.654811+00');
INSERT INTO public."ContactInquiries" ("Id", "TopicId", "TopicName", "SenderName", "SenderEmail", "Subject", "Message", "Status", "AdminNotes", "CcEmailsUsed", "LastReplyHtml", "RepliedAt", "CreatedAt", "UpdatedAt") VALUES ('8c7c1fab-ae65-4d3f-a8fc-f06f322f91ec', '134bc5b7-013b-4d36-b394-e487bf65ff92', 'Thanh toán & Đối soát VietQR', 'Đối tác Doanh nghiệp #4', 'partner4@company.vn', 'Yêu cầu hỗ trợ #4: Thanh toán & Đối soát VietQR', 'Chúng tôi cần tư vấn chi tiết về quy trình thanh toán & đối soát vietqr cho dự án sắp tới.', 'New', '', '', '', NULL, '2026-11-25 09:54:28.654821+00', '2026-11-29 09:54:28.65482+00');
INSERT INTO public."ContactInquiries" ("Id", "TopicId", "TopicName", "SenderName", "SenderEmail", "Subject", "Message", "Status", "AdminNotes", "CcEmailsUsed", "LastReplyHtml", "RepliedAt", "CreatedAt", "UpdatedAt") VALUES ('bcf464cd-1256-452a-b202-c8db76fb7828', 'd1bc231d-38e2-4d41-97f4-0dcbf5530341', 'Hợp tác Doanh nghiệp (Enterprise)', 'Đối tác Doanh nghiệp #7', 'partner7@company.vn', 'Yêu cầu hỗ trợ #7: Hợp tác Doanh nghiệp (Enterprise)', 'Chúng tôi cần tư vấn chi tiết về quy trình hợp tác doanh nghiệp (enterprise) cho dự án sắp tới.', 'InProgress', 'Đã tiếp nhận và phân công xử lý.', '', '', NULL, '2026-11-22 09:54:28.654826+00', '2026-11-29 09:54:28.654826+00');
INSERT INTO public."ContactInquiries" ("Id", "TopicId", "TopicName", "SenderName", "SenderEmail", "Subject", "Message", "Status", "AdminNotes", "CcEmailsUsed", "LastReplyHtml", "RepliedAt", "CreatedAt", "UpdatedAt") VALUES ('c2c895d1-8048-4885-b6eb-73dd6e912fca', '0b665d48-c4fd-4fce-a626-a46260d2f9df', 'Liên hệ Truyền thông & Pháp lý', 'Đối tác Doanh nghiệp #10', 'partner10@company.vn', 'Yêu cầu hỗ trợ #10: Liên hệ Truyền thông & Pháp lý', 'Chúng tôi cần tư vấn chi tiết về quy trình liên hệ truyền thông & pháp lý cho dự án sắp tới.', 'Replied', 'Đã tiếp nhận và phân công xử lý.', '', '', '2026-11-19 09:54:28.654845+00', '2026-11-19 09:54:28.654845+00', '2026-11-29 09:54:28.654844+00');
INSERT INTO public."ContactInquiries" ("Id", "TopicId", "TopicName", "SenderName", "SenderEmail", "Subject", "Message", "Status", "AdminNotes", "CcEmailsUsed", "LastReplyHtml", "RepliedAt", "CreatedAt", "UpdatedAt") VALUES ('e4243c13-32ca-4136-b218-8358f5092135', '0f96c8fa-36aa-406c-85d3-030feb18a461', 'Hỗ trợ Tài khoản & Đăng nhập', 'Đối tác Doanh nghiệp #1', 'partner1@company.vn', 'Yêu cầu hỗ trợ #1: Hỗ trợ Tài khoản & Đăng nhập', 'Chúng tôi cần tư vấn chi tiết về quy trình hỗ trợ tài khoản & đăng nhập cho dự án sắp tới.', 'New', '', '', '', NULL, '2026-11-28 09:54:28.654366+00', '2026-11-29 09:54:28.65394+00');
INSERT INTO public."ContactInquiries" ("Id", "TopicId", "TopicName", "SenderName", "SenderEmail", "Subject", "Message", "Status", "AdminNotes", "CcEmailsUsed", "LastReplyHtml", "RepliedAt", "CreatedAt", "UpdatedAt") VALUES ('e8a34f80-8faf-4010-b28c-5835693d8a7f', '7529c098-ab89-41e7-bbbf-989d07a3fa24', 'Báo lỗi Kỹ thuật / Bug Report', 'Đối tác Doanh nghiệp #8', 'partner8@company.vn', 'Yêu cầu hỗ trợ #8: Báo lỗi Kỹ thuật / Bug Report', 'Chúng tôi cần tư vấn chi tiết về quy trình báo lỗi kỹ thuật / bug report cho dự án sắp tới.', 'Replied', 'Đã tiếp nhận và phân công xử lý.', '', '', '2026-11-21 09:54:28.654841+00', '2026-11-21 09:54:28.654841+00', '2026-11-29 09:54:28.654827+00');


--
-- Data for Name: ContactTopics; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."ContactTopics" ("Id", "Name", "Description", "DefaultCcEmails", "SortOrder", "IsActive", "CreatedAt") VALUES ('0b665d48-c4fd-4fce-a626-a46260d2f9df', 'Liên hệ Truyền thông & Pháp lý', 'Tiếp nhận các yêu cầu liên quan đến liên hệ truyền thông & pháp lý.', 'support@nash.vn', 10, true, '2026-11-29 09:54:28.530516+00');
INSERT INTO public."ContactTopics" ("Id", "Name", "Description", "DefaultCcEmails", "SortOrder", "IsActive", "CreatedAt") VALUES ('0f96c8fa-36aa-406c-85d3-030feb18a461', 'Hỗ trợ Tài khoản & Đăng nhập', 'Tiếp nhận các yêu cầu liên quan đến hỗ trợ tài khoản & đăng nhập.', 'support@nash.vn', 1, true, '2026-11-29 09:54:28.529919+00');
INSERT INTO public."ContactTopics" ("Id", "Name", "Description", "DefaultCcEmails", "SortOrder", "IsActive", "CreatedAt") VALUES ('134bc5b7-013b-4d36-b394-e487bf65ff92', 'Thanh toán & Đối soát VietQR', 'Tiếp nhận các yêu cầu liên quan đến thanh toán & đối soát vietqr.', 'support@nash.vn', 4, true, '2026-11-29 09:54:28.530499+00');
INSERT INTO public."ContactTopics" ("Id", "Name", "Description", "DefaultCcEmails", "SortOrder", "IsActive", "CreatedAt") VALUES ('7529c098-ab89-41e7-bbbf-989d07a3fa24', 'Báo lỗi Kỹ thuật / Bug Report', 'Tiếp nhận các yêu cầu liên quan đến báo lỗi kỹ thuật / bug report.', 'support@nash.vn', 8, true, '2026-11-29 09:54:28.530511+00');
INSERT INTO public."ContactTopics" ("Id", "Name", "Description", "DefaultCcEmails", "SortOrder", "IsActive", "CreatedAt") VALUES ('a231e3e2-8f30-4350-87e7-1bd56fbab67c', 'Thương lượng & Ký Hợp đồng', 'Tiếp nhận các yêu cầu liên quan đến thương lượng & ký hợp đồng.', 'support@nash.vn', 5, true, '2026-11-29 09:54:28.530501+00');
INSERT INTO public."ContactTopics" ("Id", "Name", "Description", "DefaultCcEmails", "SortOrder", "IsActive", "CreatedAt") VALUES ('aed20f94-5848-40f3-a033-3cabfc2fbab7', 'Khảo thí & Xác thực Kỹ năng', 'Tiếp nhận các yêu cầu liên quan đến khảo thí & xác thực kỹ năng.', 'support@nash.vn', 3, true, '2026-11-29 09:54:28.530496+00');
INSERT INTO public."ContactTopics" ("Id", "Name", "Description", "DefaultCcEmails", "SortOrder", "IsActive", "CreatedAt") VALUES ('d1bc231d-38e2-4d41-97f4-0dcbf5530341', 'Hợp tác Doanh nghiệp (Enterprise)', 'Tiếp nhận các yêu cầu liên quan đến hợp tác doanh nghiệp (enterprise).', 'support@nash.vn', 7, true, '2026-11-29 09:54:28.530508+00');
INSERT INTO public."ContactTopics" ("Id", "Name", "Description", "DefaultCcEmails", "SortOrder", "IsActive", "CreatedAt") VALUES ('dd48eb69-a21e-47d9-b3e9-fbeb7b73eb14', 'Đề xuất Tính năng Mới', 'Tiếp nhận các yêu cầu liên quan đến đề xuất tính năng mới.', 'support@nash.vn', 9, true, '2026-11-29 09:54:28.530514+00');
INSERT INTO public."ContactTopics" ("Id", "Name", "Description", "DefaultCcEmails", "SortOrder", "IsActive", "CreatedAt") VALUES ('eb0b7182-a161-4b97-baa4-f019c4afb562', 'Nghiệm thu Cột mốc & Tranh chấp', 'Tiếp nhận các yêu cầu liên quan đến nghiệm thu cột mốc & tranh chấp.', 'support@nash.vn', 6, true, '2026-11-29 09:54:28.530505+00');
INSERT INTO public."ContactTopics" ("Id", "Name", "Description", "DefaultCcEmails", "SortOrder", "IsActive", "CreatedAt") VALUES ('fdc181a6-d052-437c-a544-b66dd1af0937', 'Tư vấn Đăng dự án & Smart Match', 'Tiếp nhận các yêu cầu liên quan đến tư vấn đăng dự án & smart match.', 'support@nash.vn', 2, true, '2026-11-29 09:54:28.530489+00');


--
-- Data for Name: ContractDrafts; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('1916a329-367c-4975-b360-546034dab18a', 'c5baf68a-10a5-4b16-b045-aa3716624f55', 1, 46000000, '2026-11-12 09:54:27.882121+00', '2027-01-02 09:54:27.882121+00', '<p>Bản thảo v1 cho dự án <strong>Triển khai Cụm Kubernetes & CI/CD Production trên AWS</strong> với ngân sách đề xuất 46,000,000 VND.</p>', '{}', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 1, '2026-11-17 09:54:27.882126+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('1eff7032-389b-4068-baf5-ab47f92b0f27', '57d9f5df-15cb-43d1-953b-0822b9a39876', 2, 30000000, '2026-11-11 09:54:27.882102+00', '2026-12-30 09:54:27.882102+00', '<p>Bản thảo v2 điều chỉnh phạm vi nghiệm thu và ngân sách chốt 30,000,000 VND cho dự án <strong>Tối ưu Hiệu năng Cơ sở dữ liệu PostgreSQL cho Hệ thống ERP</strong>.</p>', '{}', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 1, '2026-11-17 09:54:27.882111+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('2b640429-6b64-4cfc-95cf-bd1035730fda', '03d937f5-1879-4838-b646-d58fa429da5c', 2, 22000000, '2026-11-18 09:54:27.882719+00', '2027-01-20 09:54:27.882719+00', '<p>Bản thảo v2 điều chỉnh phạm vi nghiệm thu và ngân sách chốt 22,000,000 VND cho dự án <strong>Xây dựng Bộ Test Tự động E2E với Playwright</strong>.</p>', '{}', 'ee38487e-382e-4f04-a348-de05df68056e', 3, '2026-11-24 09:54:27.882727+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('40b4cf82-fa7f-448d-a970-63a97cc475f9', '7ca9fc07-02da-48f0-b0db-e4e6e795f904', 1, 36000000, '2026-11-14 09:54:27.882152+00', '2027-01-08 09:54:27.882152+00', '<p>Bản thảo v1 cho dự án <strong>Phát triển API Đặt lịch & Thông báo Thời gian thực</strong> với ngân sách đề xuất 36,000,000 VND.</p>', '{}', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 1, '2026-11-19 09:54:27.882156+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('40cf8cf1-2ef0-41a5-a596-1bd324908650', '5b2738b7-143d-498b-8e02-925973a9851c', 1, 30000000, '2026-11-17 09:54:27.882687+00', '2027-01-17 09:54:27.882688+00', '<p>Bản thảo v1 cho dự án <strong>Phát triển Dịch vụ Xử lý Dữ liệu Python & FastAPI</strong> với ngân sách đề xuất 30,000,000 VND.</p>', '{}', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 1, '2026-11-22 09:54:27.882704+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('4e236b4f-ac32-4788-b1ad-89ebe6483641', '5b2738b7-143d-498b-8e02-925973a9851c', 2, 32000000, '2026-11-17 09:54:27.882687+00', '2027-01-17 09:54:27.882688+00', '<p>Bản thảo v2 điều chỉnh phạm vi nghiệm thu và ngân sách chốt 32,000,000 VND cho dự án <strong>Phát triển Dịch vụ Xử lý Dữ liệu Python & FastAPI</strong>.</p>', '{}', 'ee38487e-382e-4f04-a348-de05df68056e', 3, '2026-11-23 09:54:27.882706+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('6614139e-6cfc-4d91-942d-3bd5a009df73', '8968c94b-1485-4ea8-956e-a5b98dc44dd0', 2, 26000000, '2026-11-15 09:54:27.88264+00', '2027-01-11 09:54:27.88264+00', '<p>Bản thảo v2 điều chỉnh phạm vi nghiệm thu và ngân sách chốt 26,000,000 VND cho dự án <strong>Thiết kế Design System & Giao diện Mobile App trên Figma</strong>.</p>', '{}', 'ee38487e-382e-4f04-a348-de05df68056e', 3, '2026-11-21 09:54:27.882652+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('66d7289b-fd04-4874-b756-a3403f717344', '0fe92d2a-4483-4776-b96f-4b290e1421f9', 1, 58000000, '2026-11-16 09:54:27.88267+00', '2027-01-14 09:54:27.88267+00', '<p>Bản thảo v1 cho dự án <strong>Xây dựng Ứng dụng Theo dõi Đơn hàng Đa nền tảng Flutter</strong> với ngân sách đề xuất 58,000,000 VND.</p>', '{}', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 1, '2026-11-21 09:54:27.882674+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('7ea9be63-0ea7-4aef-82d9-1a901280b549', 'cfaa4701-f215-49a7-a5b2-87a469110b28', 1, 63000000, '2026-11-13 09:54:27.882133+00', '2027-01-05 09:54:27.882133+00', '<p>Bản thảo v1 cho dự án <strong>Xây dựng Hệ thống CRM & Tự động hóa Email Doanh nghiệp</strong> với ngân sách đề xuất 63,000,000 VND.</p>', '{}', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 1, '2026-11-18 09:54:27.882137+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('81a338af-509d-4370-9c96-aafc3b5b8776', 'cfaa4701-f215-49a7-a5b2-87a469110b28', 2, 65000000, '2026-11-13 09:54:27.882133+00', '2027-01-05 09:54:27.882133+00', '<p>Bản thảo v2 điều chỉnh phạm vi nghiệm thu và ngân sách chốt 65,000,000 VND cho dự án <strong>Xây dựng Hệ thống CRM & Tự động hóa Email Doanh nghiệp</strong>.</p>', '{}', 'ee38487e-382e-4f04-a348-de05df68056e', 3, '2026-11-19 09:54:27.882144+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('afc01d48-20bd-4e4b-80b9-c57020a20902', '57d9f5df-15cb-43d1-953b-0822b9a39876', 1, 28000000, '2026-11-11 09:54:27.882102+00', '2026-12-30 09:54:27.882102+00', '<p>Bản thảo v1 cho dự án <strong>Tối ưu Hiệu năng Cơ sở dữ liệu PostgreSQL cho Hệ thống ERP</strong> với ngân sách đề xuất 28,000,000 VND.</p>', '{}', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 2, '2026-11-16 09:54:27.882108+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('b20bd04e-8e8a-4b35-8a60-d732dd943b02', '03d937f5-1879-4838-b646-d58fa429da5c', 1, 20000000, '2026-11-18 09:54:27.882719+00', '2027-01-20 09:54:27.882719+00', '<p>Bản thảo v1 cho dự án <strong>Xây dựng Bộ Test Tự động E2E với Playwright</strong> với ngân sách đề xuất 20,000,000 VND.</p>', '{}', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 1, '2026-11-23 09:54:27.882725+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('cd7c7e76-623d-4b32-9534-0842c242b681', '981eb01f-a16b-484b-a15d-e89935b7c225', 1, 40000000, '2026-11-10 09:54:27.881996+00', '2026-12-27 09:54:27.881996+00', '<p>Bản thảo v1 cho dự án <strong>Phát triển Dashboard Quản trị SaaS bằng Next.js & TypeScript</strong> với ngân sách đề xuất 40,000,000 VND.</p>', '{}', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 1, '2026-11-15 09:54:27.882074+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('da5c1a69-60c3-4627-834c-731a27b5c804', '0fe92d2a-4483-4776-b96f-4b290e1421f9', 2, 60000000, '2026-11-16 09:54:27.88267+00', '2027-01-14 09:54:27.88267+00', '<p>Bản thảo v2 điều chỉnh phạm vi nghiệm thu và ngân sách chốt 60,000,000 VND cho dự án <strong>Xây dựng Ứng dụng Theo dõi Đơn hàng Đa nền tảng Flutter</strong>.</p>', '{}', 'ee38487e-382e-4f04-a348-de05df68056e', 3, '2026-11-22 09:54:27.882676+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('eba0160e-44b6-4445-b538-300d352fd0a4', '7ca9fc07-02da-48f0-b0db-e4e6e795f904', 2, 38000000, '2026-11-14 09:54:27.882152+00', '2027-01-08 09:54:27.882152+00', '<p>Bản thảo v2 điều chỉnh phạm vi nghiệm thu và ngân sách chốt 38,000,000 VND cho dự án <strong>Phát triển API Đặt lịch & Thông báo Thời gian thực</strong>.</p>', '{}', 'ee38487e-382e-4f04-a348-de05df68056e', 3, '2026-11-20 09:54:27.882158+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('fba56e38-a050-4682-9407-58f1e4457f1f', '8968c94b-1485-4ea8-956e-a5b98dc44dd0', 1, 24000000, '2026-11-15 09:54:27.88264+00', '2027-01-11 09:54:27.88264+00', '<p>Bản thảo v1 cho dự án <strong>Thiết kế Design System & Giao diện Mobile App trên Figma</strong> với ngân sách đề xuất 24,000,000 VND.</p>', '{}', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 1, '2026-11-20 09:54:27.882649+00');
INSERT INTO public."ContractDrafts" ("Id", "InvitationId", "VersionNumber", "ProposedBudget", "ProposedStartDate", "ProposedEndDate", "ContractContentHtml", "ContractContentJson", "CreatedById", "Status", "CreatedAt") VALUES ('fcd1ecb2-135d-4d84-8c41-b810a5abe4a3', '0168fd0d-2bd6-4eab-a63e-907ecd79b12e', 1, 53000000, '2026-11-09 09:54:27.878243+00', '2026-12-24 09:54:27.878244+00', '<p>Bản thảo v1 cho dự án <strong>Xây dựng Cổng Thanh toán VietQR & Đối soát Tự động</strong> với ngân sách đề xuất 53,000,000 VND.</p>', '{}', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 1, '2026-11-14 09:54:27.879981+00');


--
-- Data for Name: ContractTemplates; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."ContractTemplates" ("Id", "Name", "ContentHtml", "ContentJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('51008622-8b4b-4e95-9e0b-06a10f55595f', 'Hợp đồng Thiết kế Giao diện UI/UX & Design System', '<h3>Hợp đồng Thiết kế Giao diện UI/UX & Design System</h3><p>Dự án: <strong>{{PROJECT_TITLE}}</strong></p><p>Bên A (Client): <strong>{{CLIENT_NAME}}</strong> — Bên B (Freelancer): <strong>{{FREELANCER_NAME}}</strong></p><p>Tổng giá trị hợp đồng: <strong>{{BUDGET_VND}}</strong>. Thời gian từ {{START_DATE}} đến {{END_DATE}}.</p>', '{}', true, '2026-11-29 09:54:27.860165+00', '2026-11-29 09:54:27.860165+00');
INSERT INTO public."ContractTemplates" ("Id", "Name", "ContentHtml", "ContentJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('59cdde0a-3f39-4dcd-8fef-0254e6770c0a', 'Hợp đồng Nghiên cứu & Tích hợp Giải pháp AI/Data', '<h3>Hợp đồng Nghiên cứu & Tích hợp Giải pháp AI/Data</h3><p>Dự án: <strong>{{PROJECT_TITLE}}</strong></p><p>Bên A (Client): <strong>{{CLIENT_NAME}}</strong> — Bên B (Freelancer): <strong>{{FREELANCER_NAME}}</strong></p><p>Tổng giá trị hợp đồng: <strong>{{BUDGET_VND}}</strong>. Thời gian từ {{START_DATE}} đến {{END_DATE}}.</p>', '{}', true, '2026-11-29 09:54:27.860217+00', '2026-11-29 09:54:27.860217+00');
INSERT INTO public."ContractTemplates" ("Id", "Name", "ContentHtml", "ContentJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('62456fa8-5820-4750-8217-1c9eca70086f', 'Hợp đồng Kiểm thử Tự động & Đảm bảo Chất lượng (QA)', '<h3>Hợp đồng Kiểm thử Tự động & Đảm bảo Chất lượng (QA)</h3><p>Dự án: <strong>{{PROJECT_TITLE}}</strong></p><p>Bên A (Client): <strong>{{CLIENT_NAME}}</strong> — Bên B (Freelancer): <strong>{{FREELANCER_NAME}}</strong></p><p>Tổng giá trị hợp đồng: <strong>{{BUDGET_VND}}</strong>. Thời gian từ {{START_DATE}} đến {{END_DATE}}.</p>', '{}', true, '2026-11-29 09:54:27.860192+00', '2026-11-29 09:54:27.860192+00');
INSERT INTO public."ContractTemplates" ("Id", "Name", "ContentHtml", "ContentJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('652fb2b1-8201-4093-a04b-3e8ca0176c91', 'Thỏa thuận Bảo mật Thông tin & Sở hữu Trí tuệ (NDA)', '<h3>Thỏa thuận Bảo mật Thông tin & Sở hữu Trí tuệ (NDA)</h3><p>Dự án: <strong>{{PROJECT_TITLE}}</strong></p><p>Bên A (Client): <strong>{{CLIENT_NAME}}</strong> — Bên B (Freelancer): <strong>{{FREELANCER_NAME}}</strong></p><p>Tổng giá trị hợp đồng: <strong>{{BUDGET_VND}}</strong>. Thời gian từ {{START_DATE}} đến {{END_DATE}}.</p>', '{}', true, '2026-11-29 09:54:27.860254+00', '2026-11-29 09:54:27.860254+00');
INSERT INTO public."ContractTemplates" ("Id", "Name", "ContentHtml", "ContentJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('7149fd11-d475-4706-82f5-31bb41f9b887', 'Hợp đồng Tư vấn & Tối ưu Cơ sở dữ liệu', '<h3>Hợp đồng Tư vấn & Tối ưu Cơ sở dữ liệu</h3><p>Dự án: <strong>{{PROJECT_TITLE}}</strong></p><p>Bên A (Client): <strong>{{CLIENT_NAME}}</strong> — Bên B (Freelancer): <strong>{{FREELANCER_NAME}}</strong></p><p>Tổng giá trị hợp đồng: <strong>{{BUDGET_VND}}</strong>. Thời gian từ {{START_DATE}} đến {{END_DATE}}.</p>', '{}', true, '2026-11-29 09:54:27.86012+00', '2026-11-29 09:54:27.86012+00');
INSERT INTO public."ContractTemplates" ("Id", "Name", "ContentHtml", "ContentJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('b2bab2dc-f492-4ce5-85ab-a5a2aa862f92', 'Hợp đồng Bảo trì & Vận hành Hệ thống Hàng tháng', '<h3>Hợp đồng Bảo trì & Vận hành Hệ thống Hàng tháng</h3><p>Dự án: <strong>{{PROJECT_TITLE}}</strong></p><p>Bên A (Client): <strong>{{CLIENT_NAME}}</strong> — Bên B (Freelancer): <strong>{{FREELANCER_NAME}}</strong></p><p>Tổng giá trị hợp đồng: <strong>{{BUDGET_VND}}</strong>. Thời gian từ {{START_DATE}} đến {{END_DATE}}.</p>', '{}', true, '2026-11-29 09:54:27.860204+00', '2026-11-29 09:54:27.860204+00');
INSERT INTO public."ContractTemplates" ("Id", "Name", "ContentHtml", "ContentJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('d34cf9c1-ca18-434f-885e-e08d5b3539a0', 'Hợp đồng Phát triển Phần mềm Theo Cột mốc (Standard)', '<h3>Hợp đồng Phát triển Phần mềm Theo Cột mốc (Standard)</h3><p>Dự án: <strong>{{PROJECT_TITLE}}</strong></p><p>Bên A (Client): <strong>{{CLIENT_NAME}}</strong> — Bên B (Freelancer): <strong>{{FREELANCER_NAME}}</strong></p><p>Tổng giá trị hợp đồng: <strong>{{BUDGET_VND}}</strong>. Thời gian từ {{START_DATE}} đến {{END_DATE}}.</p>', '{}', true, '2026-11-29 09:54:27.844405+00', '2026-11-29 09:54:27.844405+00');
INSERT INTO public."ContractTemplates" ("Id", "Name", "ContentHtml", "ContentJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('dec165d5-6b3f-435d-a86c-4084719bfaf2', 'Hợp đồng Triển khai Hạ tầng Cloud & DevOps', '<h3>Hợp đồng Triển khai Hạ tầng Cloud & DevOps</h3><p>Dự án: <strong>{{PROJECT_TITLE}}</strong></p><p>Bên A (Client): <strong>{{CLIENT_NAME}}</strong> — Bên B (Freelancer): <strong>{{FREELANCER_NAME}}</strong></p><p>Tổng giá trị hợp đồng: <strong>{{BUDGET_VND}}</strong>. Thời gian từ {{START_DATE}} đến {{END_DATE}}.</p>', '{}', true, '2026-11-29 09:54:27.860137+00', '2026-11-29 09:54:27.860137+00');
INSERT INTO public."ContractTemplates" ("Id", "Name", "ContentHtml", "ContentJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('eb203ac9-8609-4afd-8c18-08c489b670bf', 'Hợp đồng Phát triển Ứng dụng Di động (iOS / Android)', '<h3>Hợp đồng Phát triển Ứng dụng Di động (iOS / Android)</h3><p>Dự án: <strong>{{PROJECT_TITLE}}</strong></p><p>Bên A (Client): <strong>{{CLIENT_NAME}}</strong> — Bên B (Freelancer): <strong>{{FREELANCER_NAME}}</strong></p><p>Tổng giá trị hợp đồng: <strong>{{BUDGET_VND}}</strong>. Thời gian từ {{START_DATE}} đến {{END_DATE}}.</p>', '{}', true, '2026-11-29 09:54:27.860179+00', '2026-11-29 09:54:27.860179+00');
INSERT INTO public."ContractTemplates" ("Id", "Name", "ContentHtml", "ContentJson", "IsActive", "CreatedAt", "UpdatedAt") VALUES ('ebc08139-56b7-451b-81b3-ba659cb2dd4d', 'Hợp đồng Phát triển Web App & API (.NET / Next.js)', '<h3>Hợp đồng Phát triển Web App & API (.NET / Next.js)</h3><p>Dự án: <strong>{{PROJECT_TITLE}}</strong></p><p>Bên A (Client): <strong>{{CLIENT_NAME}}</strong> — Bên B (Freelancer): <strong>{{FREELANCER_NAME}}</strong></p><p>Tổng giá trị hợp đồng: <strong>{{BUDGET_VND}}</strong>. Thời gian từ {{START_DATE}} đến {{END_DATE}}.</p>', '{}', true, '2026-11-29 09:54:27.860058+00', '2026-11-29 09:54:27.860059+00');


--
-- Data for Name: Contracts; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Contracts" ("Id", "ProjectId", "FreelancerId", "AcceptedDraftId", "AgreedBudget", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt") VALUES ('1069f830-f8de-4ef8-bb10-09472c684c13', 'aa22e32d-bb4c-47a0-b23e-5c58f743ebcd', 'ee38487e-382e-4f04-a348-de05df68056e', 'fcd1ecb2-135d-4d84-8c41-b810a5abe4a3', 55000000, '2026-11-09 09:54:27.878243+00', '2026-12-24 09:54:27.878244+00', 1, '2026-11-17 09:54:27.880468+00', '2026-11-29 09:54:27.880155+00');
INSERT INTO public."Contracts" ("Id", "ProjectId", "FreelancerId", "AcceptedDraftId", "AgreedBudget", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt") VALUES ('2da7aa86-1a48-4e58-ad28-08cde08a6450', 'ce65af39-46fb-4b0f-991c-6be2851dd28c', 'ee38487e-382e-4f04-a348-de05df68056e', '1916a329-367c-4975-b360-546034dab18a', 48000000, '2026-11-12 09:54:27.882121+00', '2027-01-02 09:54:27.882121+00', 1, '2026-11-20 09:54:27.882127+00', '2026-11-29 09:54:27.882127+00');
INSERT INTO public."Contracts" ("Id", "ProjectId", "FreelancerId", "AcceptedDraftId", "AgreedBudget", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt") VALUES ('3d0cac36-7a25-4dd4-abf8-020590655c3f', '6995ae93-b1cb-4063-9800-0bcc71559949', 'ee38487e-382e-4f04-a348-de05df68056e', '4e236b4f-ac32-4788-b1ad-89ebe6483641', 32000000, '2026-11-17 09:54:27.882687+00', '2027-01-17 09:54:27.882688+00', 2, '2026-11-25 09:54:27.882708+00', '2026-11-29 09:54:27.882707+00');
INSERT INTO public."Contracts" ("Id", "ProjectId", "FreelancerId", "AcceptedDraftId", "AgreedBudget", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt") VALUES ('4d9fd88c-619e-4469-8fe0-565bc1b9c500', 'fba827d7-135a-4dd2-8f3c-f1b2e663004c', 'ee38487e-382e-4f04-a348-de05df68056e', '6614139e-6cfc-4d91-942d-3bd5a009df73', 26000000, '2026-11-15 09:54:27.88264+00', '2027-01-11 09:54:27.88264+00', 2, '2026-11-23 09:54:27.882653+00', '2026-11-29 09:54:27.882653+00');
INSERT INTO public."Contracts" ("Id", "ProjectId", "FreelancerId", "AcceptedDraftId", "AgreedBudget", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt") VALUES ('56c87093-fd2b-490b-8e19-4b3db79a4e47', 'acc9250e-b639-4302-abef-9137261b8991', 'ee38487e-382e-4f04-a348-de05df68056e', '81a338af-509d-4370-9c96-aafc3b5b8776', 65000000, '2026-11-13 09:54:27.882133+00', '2027-01-05 09:54:27.882133+00', 1, '2026-11-21 09:54:27.882146+00', '2026-11-29 09:54:27.882145+00');
INSERT INTO public."Contracts" ("Id", "ProjectId", "FreelancerId", "AcceptedDraftId", "AgreedBudget", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt") VALUES ('926b899c-816c-4fef-8132-3396dfd9b6f6', '9135869e-edbd-41e6-b3b0-dfebd28e5c4b', 'ee38487e-382e-4f04-a348-de05df68056e', 'eba0160e-44b6-4445-b538-300d352fd0a4', 38000000, '2026-11-14 09:54:27.882152+00', '2027-01-08 09:54:27.882152+00', 1, '2026-11-22 09:54:27.882159+00', '2026-11-29 09:54:27.882159+00');
INSERT INTO public."Contracts" ("Id", "ProjectId", "FreelancerId", "AcceptedDraftId", "AgreedBudget", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt") VALUES ('cb884ae2-4950-4ba4-8b60-acc076dc51a7', '02f87caa-7940-487b-8742-b27d3372b79b', 'ee38487e-382e-4f04-a348-de05df68056e', 'da5c1a69-60c3-4627-834c-731a27b5c804', 60000000, '2026-11-16 09:54:27.88267+00', '2027-01-14 09:54:27.88267+00', 2, '2026-11-24 09:54:27.882677+00', '2026-11-29 09:54:27.882677+00');
INSERT INTO public."Contracts" ("Id", "ProjectId", "FreelancerId", "AcceptedDraftId", "AgreedBudget", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt") VALUES ('e2e4a87d-ed3e-45e8-892e-60b25fe4b697', 'c8f5b05d-807a-463b-9f49-4faf38b5df52', 'ee38487e-382e-4f04-a348-de05df68056e', 'cd7c7e76-623d-4b32-9534-0842c242b681', 42000000, '2026-11-10 09:54:27.881996+00', '2026-12-27 09:54:27.881996+00', 1, '2026-11-18 09:54:27.882089+00', '2026-11-29 09:54:27.882087+00');
INSERT INTO public."Contracts" ("Id", "ProjectId", "FreelancerId", "AcceptedDraftId", "AgreedBudget", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt") VALUES ('e63d235d-5e10-4ee5-90fd-6cb25c066c5d', '7c7fb108-ef59-487a-87a1-333123fa0091', 'ee38487e-382e-4f04-a348-de05df68056e', '1eff7032-389b-4068-baf5-ab47f92b0f27', 30000000, '2026-11-11 09:54:27.882102+00', '2026-12-30 09:54:27.882102+00', 1, '2026-11-19 09:54:27.882113+00', '2026-11-29 09:54:27.882112+00');
INSERT INTO public."Contracts" ("Id", "ProjectId", "FreelancerId", "AcceptedDraftId", "AgreedBudget", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt") VALUES ('f30f6a33-48d7-4b05-8560-89d77cfb5828', '7314cf85-e5a9-4172-990a-e5afcbb7819d', 'ee38487e-382e-4f04-a348-de05df68056e', '2b640429-6b64-4cfc-95cf-bd1035730fda', 22000000, '2026-11-18 09:54:27.882719+00', '2027-01-20 09:54:27.882719+00', 2, '2026-11-26 09:54:27.882729+00', '2026-11-29 09:54:27.882729+00');


--
-- Data for Name: Educations; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Educations" ("Id", "FreelancerProfileId", "School", "Degree", "FieldOfStudy", "StartYear", "EndYear", "CreatedAt") VALUES ('4922eda2-04e8-4791-8d3c-7c78319e9c30', '275723df-a948-4737-a14b-1fc303fb9e50', 'AWS Training & Certification', 'Chuyên gia Đám mây', 'Cloud Architecture on AWS', 2020, 2020, '2026-11-29 09:54:27.373124+00');
INSERT INTO public."Educations" ("Id", "FreelancerProfileId", "School", "Degree", "FieldOfStudy", "StartYear", "EndYear", "CreatedAt") VALUES ('5b36e959-68bd-4ace-8bc5-1814a43b5fee', '275723df-a948-4737-a14b-1fc303fb9e50', 'Đại học Bách Khoa TP.HCM', 'Kỹ sư', 'Khoa học Máy tính', 2014, 2018, '2026-11-29 09:54:27.351143+00');
INSERT INTO public."Educations" ("Id", "FreelancerProfileId", "School", "Degree", "FieldOfStudy", "StartYear", "EndYear", "CreatedAt") VALUES ('73a09502-475e-497f-a9b1-e55ce191df0d', '275723df-a948-4737-a14b-1fc303fb9e50', 'PostgreSQL Global Academy', 'Chuyên viên Tối ưu', 'Database Performance Tuning', 2022, 2022, '2026-11-29 09:54:27.373241+00');
INSERT INTO public."Educations" ("Id", "FreelancerProfileId", "School", "Degree", "FieldOfStudy", "StartYear", "EndYear", "CreatedAt") VALUES ('7ac3ac5e-712a-4236-a5d4-1d60f7d44932', '275723df-a948-4737-a14b-1fc303fb9e50', 'Microsoft Learn Academy', 'Chứng nhận Chuyên môn', 'ASP.NET Core Enterprise Architecture', 2021, 2021, '2026-11-29 09:54:27.373156+00');
INSERT INTO public."Educations" ("Id", "FreelancerProfileId", "School", "Degree", "FieldOfStudy", "StartYear", "EndYear", "CreatedAt") VALUES ('b0fd2b6b-4437-4f95-8c70-31923b444aeb', '275723df-a948-4737-a14b-1fc303fb9e50', 'Frontend Masters', 'Chứng nhận Nâng cao', 'TypeScript & Next.js App Architecture', 2023, 2023, '2026-11-29 09:54:27.373267+00');
INSERT INTO public."Educations" ("Id", "FreelancerProfileId", "School", "Degree", "FieldOfStudy", "StartYear", "EndYear", "CreatedAt") VALUES ('b463b1a0-0c2a-41aa-a065-a7b2a5cb2480', '275723df-a948-4737-a14b-1fc303fb9e50', 'Coursera DeepLearning.AI', 'Chứng chỉ', 'Software Engineering for AI Systems', 2024, 2024, '2026-11-29 09:54:27.373307+00');
INSERT INTO public."Educations" ("Id", "FreelancerProfileId", "School", "Degree", "FieldOfStudy", "StartYear", "EndYear", "CreatedAt") VALUES ('b72c5897-91f5-4f0a-bf8f-08c0190b2602', '275723df-a948-4737-a14b-1fc303fb9e50', 'Nordic Coder Academy', 'Bootcamp', 'React & Modern Web Engineering', 2018, 2018, '2026-11-29 09:54:27.373372+00');
INSERT INTO public."Educations" ("Id", "FreelancerProfileId", "School", "Degree", "FieldOfStudy", "StartYear", "EndYear", "CreatedAt") VALUES ('d0100129-ff79-47da-9dbe-f674e0550b11', '275723df-a948-4737-a14b-1fc303fb9e50', 'Scrum.org', 'Chứng nhận', 'Professional Scrum Developer', 2021, 2021, '2026-11-29 09:54:27.373338+00');
INSERT INTO public."Educations" ("Id", "FreelancerProfileId", "School", "Degree", "FieldOfStudy", "StartYear", "EndYear", "CreatedAt") VALUES ('d1c0f1af-95d7-4843-8731-50e504b11035', '275723df-a948-4737-a14b-1fc303fb9e50', 'CNCF Cloud Native Academy', 'Chứng nhận Thực hành', 'Kubernetes & Container Orchestration', 2022, 2022, '2026-11-29 09:54:27.373201+00');
INSERT INTO public."Educations" ("Id", "FreelancerProfileId", "School", "Degree", "FieldOfStudy", "StartYear", "EndYear", "CreatedAt") VALUES ('f909e8f9-660e-4e43-a6d5-36fa7cada204', '275723df-a948-4737-a14b-1fc303fb9e50', 'Đại học Khoa học Tự nhiên TP.HCM', 'Chứng chỉ Chuyên sâu', 'Kiến trúc Phần mềm Phân tán', 2019, 2019, '2026-11-29 09:54:27.373031+00');


--
-- Data for Name: EmailTemplates; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."EmailTemplates" ("Id", "Key", "Name", "Subject", "BodyHtml", "IsActive", "UpdatedAt") VALUES ('0f714e5b-a492-4597-b9d6-bc8821eee54c', 'contact_auto_reply', 'Tự động xác nhận đã nhận liên hệ', '[NASH] Đã tiếp nhận yêu cầu hỗ trợ của bạn', '<p>Xin chào,</p><p>Đây là thông báo tự động từ hệ thống NASH: <strong>[NASH] Đã tiếp nhận yêu cầu hỗ trợ của bạn</strong>.</p><p>Trân trọng,<br/>Đội ngũ NASH</p>', true, '2026-11-29 09:54:28.714609+00');
INSERT INTO public."EmailTemplates" ("Id", "Key", "Name", "Subject", "BodyHtml", "IsActive", "UpdatedAt") VALUES ('1170a2c9-73c8-4dd6-86cd-f02d7c9dd12e', 'milestone_submitted', 'Thông báo nộp bàn giao cột mốc', '[NASH] Cột mốc công việc đã được nộp bàn giao', '<p>Xin chào,</p><p>Đây là thông báo tự động từ hệ thống NASH: <strong>[NASH] Cột mốc công việc đã được nộp bàn giao</strong>.</p><p>Trân trọng,<br/>Đội ngũ NASH</p>', true, '2026-11-29 09:54:28.732993+00');
INSERT INTO public."EmailTemplates" ("Id", "Key", "Name", "Subject", "BodyHtml", "IsActive", "UpdatedAt") VALUES ('40ebe484-c39d-4f8f-a99c-a39dded27835', 'payment_completed', 'Xác nhận thanh toán VietQR', '[NASH] Giao dịch thanh toán cột mốc hoàn tất', '<p>Xin chào,</p><p>Đây là thông báo tự động từ hệ thống NASH: <strong>[NASH] Giao dịch thanh toán cột mốc hoàn tất</strong>.</p><p>Trân trọng,<br/>Đội ngũ NASH</p>', true, '2026-11-29 09:54:28.733049+00');
INSERT INTO public."EmailTemplates" ("Id", "Key", "Name", "Subject", "BodyHtml", "IsActive", "UpdatedAt") VALUES ('4ad1eac9-2036-486e-ad3e-ac3d0493de96', 'crm_manual_reply', 'Mẫu phản hồi CRM chuẩn', '[NASH Support] Phản hồi yêu cầu hỗ trợ', '<p>Xin chào,</p><p>Đây là thông báo tự động từ hệ thống NASH: <strong>[NASH Support] Phản hồi yêu cầu hỗ trợ</strong>.</p><p>Trân trọng,<br/>Đội ngũ NASH</p>', true, '2026-11-29 09:54:28.732707+00');
INSERT INTO public."EmailTemplates" ("Id", "Key", "Name", "Subject", "BodyHtml", "IsActive", "UpdatedAt") VALUES ('4cb9e652-c3de-4ba5-8fed-9fc29241fefe', 'contract_signed', 'Xác nhận kích hoạt hợp đồng', '[NASH] Hợp đồng chính thức đã được kích hoạt', '<p>Xin chào,</p><p>Đây là thông báo tự động từ hệ thống NASH: <strong>[NASH] Hợp đồng chính thức đã được kích hoạt</strong>.</p><p>Trân trọng,<br/>Đội ngũ NASH</p>', true, '2026-11-29 09:54:28.732959+00');
INSERT INTO public."EmailTemplates" ("Id", "Key", "Name", "Subject", "BodyHtml", "IsActive", "UpdatedAt") VALUES ('72a60503-ebf8-4150-b897-ff5832ecb4a2', 'password_reset', 'Khôi phục mật khẩu', '[NASH] Mã xác nhận đặt lại mật khẩu', '<p>Xin chào,</p><p>Đây là thông báo tự động từ hệ thống NASH: <strong>[NASH] Mã xác nhận đặt lại mật khẩu</strong>.</p><p>Trân trọng,<br/>Đội ngũ NASH</p>', true, '2026-11-29 09:54:28.733082+00');
INSERT INTO public."EmailTemplates" ("Id", "Key", "Name", "Subject", "BodyHtml", "IsActive", "UpdatedAt") VALUES ('8fd41151-903f-4076-b918-5ac20f269c52', 'invitation_sent', 'Thông báo lời mời hợp tác mới', '[NASH] Bạn nhận được lời mời hợp tác dự án', '<p>Xin chào,</p><p>Đây là thông báo tự động từ hệ thống NASH: <strong>[NASH] Bạn nhận được lời mời hợp tác dự án</strong>.</p><p>Trân trọng,<br/>Đội ngũ NASH</p>', true, '2026-11-29 09:54:28.732911+00');
INSERT INTO public."EmailTemplates" ("Id", "Key", "Name", "Subject", "BodyHtml", "IsActive", "UpdatedAt") VALUES ('9c53895e-efca-4395-a0ff-66f3bfa4bb38', 'welcome_freelancer', 'Chào mừng Freelancer mới', 'Chào mừng bạn gia nhập mạng lưới chuyên gia NASH', '<p>Xin chào,</p><p>Đây là thông báo tự động từ hệ thống NASH: <strong>Chào mừng bạn gia nhập mạng lưới chuyên gia NASH</strong>.</p><p>Trân trọng,<br/>Đội ngũ NASH</p>', true, '2026-11-29 09:54:28.732829+00');
INSERT INTO public."EmailTemplates" ("Id", "Key", "Name", "Subject", "BodyHtml", "IsActive", "UpdatedAt") VALUES ('e2e0a2f9-5e6e-4a0c-bd8c-db02f24cee1c', 'welcome_client', 'Chào mừng Khách hàng mới', 'Bắt đầu tuyển dụng nhân tài kiểm định trên NASH', '<p>Xin chào,</p><p>Đây là thông báo tự động từ hệ thống NASH: <strong>Bắt đầu tuyển dụng nhân tài kiểm định trên NASH</strong>.</p><p>Trân trọng,<br/>Đội ngũ NASH</p>', true, '2026-11-29 09:54:28.732877+00');
INSERT INTO public."EmailTemplates" ("Id", "Key", "Name", "Subject", "BodyHtml", "IsActive", "UpdatedAt") VALUES ('e36767c0-bbf8-40d9-891b-3a3a13d2a5e5', 'counter_offer', 'Thông báo thương lượng điều khoản', '[NASH] Có đề xuất thương lượng bản thảo mới', '<p>Xin chào,</p><p>Đây là thông báo tự động từ hệ thống NASH: <strong>[NASH] Có đề xuất thương lượng bản thảo mới</strong>.</p><p>Trân trọng,<br/>Đội ngũ NASH</p>', true, '2026-11-29 09:54:28.732933+00');


--
-- Data for Name: FaqItems; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."FaqItems" ("Id", "Question", "AnswerHtml", "Category", "SortOrder", "IsPublished", "CreatedAt", "UpdatedAt") VALUES ('0af6bfb2-daba-4ad2-808f-6779907d3c76', 'Tôi có thể thương lượng lại ngân sách và thời gian không?', '<p>Có. Cả hai bên có thể gửi đề xuất thương lượng (Counter Offer) để tạo phiên bản bản thảo hợp đồng mới bất biến.</p>', 'Hợp đồng', 4, true, '2026-11-29 09:54:28.477485+00', '2026-11-29 09:54:28.477485+00');
INSERT INTO public."FaqItems" ("Id", "Question", "AnswerHtml", "Category", "SortOrder", "IsPublished", "CreatedAt", "UpdatedAt") VALUES ('143557d3-f88a-42f4-b876-c17fb186018e', 'Làm sao liên hệ đội ngũ hỗ trợ NASH?', '<p>Bạn có thể gửi yêu cầu qua trang Liên hệ hoặc email support@nash.vn.</p>', 'Chung', 10, true, '2026-11-29 09:54:28.477656+00', '2026-11-29 09:54:28.477656+00');
INSERT INTO public."FaqItems" ("Id", "Question", "AnswerHtml", "Category", "SortOrder", "IsPublished", "CreatedAt", "UpdatedAt") VALUES ('1520d6db-827d-4843-a573-69eb75b55c11', 'Hợp đồng sau khi ký có thể chỉnh sửa cột mốc không?', '<p>Client có thể thêm cột mốc mới trong phạm vi ngân sách còn lại hoặc sửa cột mốc đang chờ thực hiện.</p>', 'Hợp đồng', 8, true, '2026-11-29 09:54:28.477603+00', '2026-11-29 09:54:28.477603+00');
INSERT INTO public."FaqItems" ("Id", "Question", "AnswerHtml", "Category", "SortOrder", "IsPublished", "CreatedAt", "UpdatedAt") VALUES ('3556f76c-2312-46f6-b57f-fa52d0d09ff8', 'Smart Match tính điểm dựa trên những tiêu chí nào?', '<p>Thuật toán đánh giá dựa trên: Kỹ năng khớp yêu cầu (40%), Kỹ năng đã kiểm định (25%), Kinh nghiệm (15%), Phù hợp ngân sách (10%) và Trạng thái sẵn sàng (10%).</p>', 'Smart Match', 3, true, '2026-11-29 09:54:28.477457+00', '2026-11-29 09:54:28.477457+00');
INSERT INTO public."FaqItems" ("Id", "Question", "AnswerHtml", "Category", "SortOrder", "IsPublished", "CreatedAt", "UpdatedAt") VALUES ('7f77aeb8-77cc-4303-b894-d1a12cbff9e4', 'Thanh toán VietQR hoạt động như thế nào?', '<p>Khi nghiệm thu cột mốc, hệ thống tạo mã VietQR chuẩn Napas 24/7 với nội dung chuyển khoản định danh để đối soát tức thì.</p>', 'Thanh toán', 5, true, '2026-11-29 09:54:28.477527+00', '2026-11-29 09:54:28.477527+00');
INSERT INTO public."FaqItems" ("Id", "Question", "AnswerHtml", "Category", "SortOrder", "IsPublished", "CreatedAt", "UpdatedAt") VALUES ('9c974cf4-0933-43eb-9535-18a914c82b37', 'NASH khác gì với các sàn freelance truyền thống?', '<p>NASH không cho phép spam báo giá tràn lan. Mọi kỹ năng đều qua bài thi kiểm định và thuật toán Smart Match chỉ đề xuất tối đa 3 ứng viên phù hợp nhất kèm lý do minh bạch.</p>', 'Chung', 1, true, '2026-11-29 09:54:28.440287+00', '2026-11-29 09:54:28.440287+00');
INSERT INTO public."FaqItems" ("Id", "Question", "AnswerHtml", "Category", "SortOrder", "IsPublished", "CreatedAt", "UpdatedAt") VALUES ('9f1f39b2-b6ce-4e49-aaae-20c4f3f7fc6e', 'Nếu Freelancer chưa đạt kỹ năng bắt buộc thì sao?', '<p>Ứng viên không đạt kỹ năng bắt buộc sẽ không lọt vào danh sách đề xuất Top 3 cho tới khi vượt qua bài kiểm định.</p>', 'Smart Match', 7, true, '2026-11-29 09:54:28.477577+00', '2026-11-29 09:54:28.477577+00');
INSERT INTO public."FaqItems" ("Id", "Question", "AnswerHtml", "Category", "SortOrder", "IsPublished", "CreatedAt", "UpdatedAt") VALUES ('a99e25c9-16d3-4fc5-896a-79e9317627a3', 'Làm sao để nhận huy hiệu Kỹ năng Đã Xác Thực?', '<p>Bạn vào mục Khảo thí Kỹ năng trong Dashboard, chọn bài thi 15 phút và đạt từ 80% trở lên để nhận huy hiệu.</p>', 'Freelancer', 2, true, '2026-11-29 09:54:28.477367+00', '2026-11-29 09:54:28.477367+00');
INSERT INTO public."FaqItems" ("Id", "Question", "AnswerHtml", "Category", "SortOrder", "IsPublished", "CreatedAt", "UpdatedAt") VALUES ('bc27a15e-630a-4d73-8679-f1994b2436f9', 'Làm sao để xuất biên lai thanh toán?', '<p>Client xem và in biên lai tại mục Thanh toán & Biên lai; Freelancer xem chứng từ thu nhập tại mục Thu nhập & Giao dịch.</p>', 'Thanh toán', 6, true, '2026-11-29 09:54:28.477554+00', '2026-11-29 09:54:28.477554+00');
INSERT INTO public."FaqItems" ("Id", "Question", "AnswerHtml", "Category", "SortOrder", "IsPublished", "CreatedAt", "UpdatedAt") VALUES ('ce40c25f-a2ea-4d78-897f-919105531106', 'Tôi quên mật khẩu thì khôi phục bằng cách nào?', '<p>Sử dụng tính năng Quên mật khẩu tại màn hình Đăng nhập để nhận mã xác thực đặt lại mật khẩu.</p>', 'Tài khoản', 9, true, '2026-11-29 09:54:28.47763+00', '2026-11-29 09:54:28.47763+00');


--
-- Data for Name: FreelancerProfiles; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."FreelancerProfiles" ("Id", "UserId", "HourlyRate", "YearsOfExperience", "IsAvailable", "Bio", "City", "Country", "GithubUrl", "Headline", "HoursPerWeek", "JobSuccessScore", "LinkedinUrl", "Timezone", "WebsiteUrl", "BankAccountName", "BankAccountNumber", "BankBin", "BankName") VALUES ('275723df-a948-4737-a14b-1fc303fb9e50', 'ee38487e-382e-4f04-a348-de05df68056e', 450000, 6, true, 'Kỹ sư phần mềm với hơn 6 năm kinh nghiệm thiết kế và triển khai hệ thống tài chính, thương mại điện tử và SaaS B2B theo kiến trúc Clean Architecture & Modular Monolith.', 'TP. Hồ Chí Minh', 'Việt Nam', 'https://github.com/votuanhung-dev', 'Senior Fullstack Engineer (.NET 8 / Next.js / PostgreSQL)', '> 30 hrs/week', 98, 'https://linkedin.com/in/votuanhung', 'UTC+7', 'https://tuanhung.dev', 'VO TUAN HUNG', '0987654321', '970422', 'MB Bank (Quân Đội)');


--
-- Data for Name: Invitations; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Invitations" ("Id", "ProjectId", "FreelancerId", "SenderId", "Status", "ExpiresAt", "CreatedAt", "UpdatedAt") VALUES ('0168fd0d-2bd6-4eab-a63e-907ecd79b12e', 'aa22e32d-bb4c-47a0-b23e-5c58f743ebcd', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 1, '2026-12-06 09:54:27.878555+00', '2026-11-14 09:54:27.87859+00', '2026-11-15 09:54:27.878635+00');
INSERT INTO public."Invitations" ("Id", "ProjectId", "FreelancerId", "SenderId", "Status", "ExpiresAt", "CreatedAt", "UpdatedAt") VALUES ('03d937f5-1879-4838-b646-d58fa429da5c', '7314cf85-e5a9-4172-990a-e5afcbb7819d', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 3, '2026-12-06 09:54:27.882721+00', '2026-11-23 09:54:27.882721+00', '2026-11-24 09:54:27.882721+00');
INSERT INTO public."Invitations" ("Id", "ProjectId", "FreelancerId", "SenderId", "Status", "ExpiresAt", "CreatedAt", "UpdatedAt") VALUES ('0fe92d2a-4483-4776-b96f-4b290e1421f9', '02f87caa-7940-487b-8742-b27d3372b79b', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 3, '2026-12-06 09:54:27.882671+00', '2026-11-21 09:54:27.882671+00', '2026-11-22 09:54:27.882671+00');
INSERT INTO public."Invitations" ("Id", "ProjectId", "FreelancerId", "SenderId", "Status", "ExpiresAt", "CreatedAt", "UpdatedAt") VALUES ('57d9f5df-15cb-43d1-953b-0822b9a39876', '7c7fb108-ef59-487a-87a1-333123fa0091', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 4, '2026-12-06 09:54:27.882104+00', '2026-11-16 09:54:27.882104+00', '2026-11-17 09:54:27.882104+00');
INSERT INTO public."Invitations" ("Id", "ProjectId", "FreelancerId", "SenderId", "Status", "ExpiresAt", "CreatedAt", "UpdatedAt") VALUES ('5b2738b7-143d-498b-8e02-925973a9851c', '6995ae93-b1cb-4063-9800-0bcc71559949', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 3, '2026-12-06 09:54:27.882689+00', '2026-11-22 09:54:27.882689+00', '2026-11-23 09:54:27.882689+00');
INSERT INTO public."Invitations" ("Id", "ProjectId", "FreelancerId", "SenderId", "Status", "ExpiresAt", "CreatedAt", "UpdatedAt") VALUES ('7ca9fc07-02da-48f0-b0db-e4e6e795f904', '9135869e-edbd-41e6-b3b0-dfebd28e5c4b', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 3, '2026-12-06 09:54:27.882153+00', '2026-11-19 09:54:27.882153+00', '2026-11-20 09:54:27.882153+00');
INSERT INTO public."Invitations" ("Id", "ProjectId", "FreelancerId", "SenderId", "Status", "ExpiresAt", "CreatedAt", "UpdatedAt") VALUES ('8968c94b-1485-4ea8-956e-a5b98dc44dd0', 'fba827d7-135a-4dd2-8f3c-f1b2e663004c', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 3, '2026-12-06 09:54:27.882642+00', '2026-11-20 09:54:27.882643+00', '2026-11-21 09:54:27.882643+00');
INSERT INTO public."Invitations" ("Id", "ProjectId", "FreelancerId", "SenderId", "Status", "ExpiresAt", "CreatedAt", "UpdatedAt") VALUES ('981eb01f-a16b-484b-a15d-e89935b7c225', 'c8f5b05d-807a-463b-9f49-4faf38b5df52', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 2, '2026-12-06 09:54:27.882+00', '2026-11-15 09:54:27.882+00', '2026-11-16 09:54:27.882+00');
INSERT INTO public."Invitations" ("Id", "ProjectId", "FreelancerId", "SenderId", "Status", "ExpiresAt", "CreatedAt", "UpdatedAt") VALUES ('c5baf68a-10a5-4b16-b045-aa3716624f55', 'ce65af39-46fb-4b0f-991c-6be2851dd28c', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 5, '2026-12-06 09:54:27.882122+00', '2026-11-17 09:54:27.882122+00', '2026-11-18 09:54:27.882122+00');
INSERT INTO public."Invitations" ("Id", "ProjectId", "FreelancerId", "SenderId", "Status", "ExpiresAt", "CreatedAt", "UpdatedAt") VALUES ('cfaa4701-f215-49a7-a5b2-87a469110b28', 'acc9250e-b639-4302-abef-9137261b8991', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 3, '2026-12-06 09:54:27.882134+00', '2026-11-18 09:54:27.882134+00', '2026-11-19 09:54:27.882134+00');


--
-- Data for Name: Languages; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Languages" ("Id", "FreelancerProfileId", "Language", "ProficiencyLevel", "CreatedAt") VALUES ('0723a719-c6f4-4f8e-bd96-d891385f2bac', '275723df-a948-4737-a14b-1fc303fb9e50', 'Tiếng Anh Thương mại (Business English)', 'Fluent', '2026-11-29 09:54:27.460059+00');
INSERT INTO public."Languages" ("Id", "FreelancerProfileId", "Language", "ProficiencyLevel", "CreatedAt") VALUES ('107211bf-7cd6-4cd0-b37a-1044eae05d0f', '275723df-a948-4737-a14b-1fc303fb9e50', 'Tiếng Anh (English)', 'Fluent', '2026-11-29 09:54:27.459707+00');
INSERT INTO public."Languages" ("Id", "FreelancerProfileId", "Language", "ProficiencyLevel", "CreatedAt") VALUES ('196406c8-e687-4966-9f83-5c137eb4a526', '275723df-a948-4737-a14b-1fc303fb9e50', 'Tiếng Anh Kỹ thuật (Technical English)', 'Fluent', '2026-11-29 09:54:27.460029+00');
INSERT INTO public."Languages" ("Id", "FreelancerProfileId", "Language", "ProficiencyLevel", "CreatedAt") VALUES ('5077a74d-ffeb-4273-b7fa-91f6ae0ef50d', '275723df-a948-4737-a14b-1fc303fb9e50', 'Tiếng Trung (Mandarin)', 'Basic', '2026-11-29 09:54:27.459834+00');
INSERT INTO public."Languages" ("Id", "FreelancerProfileId", "Language", "ProficiencyLevel", "CreatedAt") VALUES ('990db5e1-29c4-4e36-908b-e470fd313a0e', '275723df-a948-4737-a14b-1fc303fb9e50', 'Tiếng Nhật (Japanese)', 'Conversational', '2026-11-29 09:54:27.459795+00');
INSERT INTO public."Languages" ("Id", "FreelancerProfileId", "Language", "ProficiencyLevel", "CreatedAt") VALUES ('a3419c29-98bf-458d-80e9-6669bbdeef5c', '275723df-a948-4737-a14b-1fc303fb9e50', 'Tiếng Hàn (Korean)', 'Basic', '2026-11-29 09:54:27.459884+00');
INSERT INTO public."Languages" ("Id", "FreelancerProfileId", "Language", "ProficiencyLevel", "CreatedAt") VALUES ('caeabc78-153c-4db1-bbed-9ea1ae61713d', '275723df-a948-4737-a14b-1fc303fb9e50', 'Tiếng Việt', 'Native', '2026-11-29 09:54:27.438038+00');
INSERT INTO public."Languages" ("Id", "FreelancerProfileId", "Language", "ProficiencyLevel", "CreatedAt") VALUES ('cb2ed549-f9a5-4473-8e35-a0a3d592d103', '275723df-a948-4737-a14b-1fc303fb9e50', 'Tiếng Đức (German)', 'Basic', '2026-11-29 09:54:27.459915+00');
INSERT INTO public."Languages" ("Id", "FreelancerProfileId", "Language", "ProficiencyLevel", "CreatedAt") VALUES ('d8532f10-d2c1-41ea-9ec7-5d8250f709fd', '275723df-a948-4737-a14b-1fc303fb9e50', 'Tiếng Pháp (French)', 'Basic', '2026-11-29 09:54:27.459951+00');
INSERT INTO public."Languages" ("Id", "FreelancerProfileId", "Language", "ProficiencyLevel", "CreatedAt") VALUES ('d983415b-77ec-4437-9689-41e61dbf745f', '275723df-a948-4737-a14b-1fc303fb9e50', 'Tiếng Tây Ban Nha (Spanish)', 'Basic', '2026-11-29 09:54:27.459981+00');


--
-- Data for Name: Matches; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Matches" ("Id", "ProjectId", "FreelancerId", "Score", "MatchVersion", "ReasonsJson", "Status", "CreatedAt") VALUES ('1d2fd5f1-e06b-4c50-b153-060d7ebd30d7', '7c7fb108-ef59-487a-87a1-333123fa0091', 'ee38487e-382e-4f04-a348-de05df68056e', 94, 'v1.0', '["\u0110\u1EA1t 100% k\u1EF9 n\u0103ng b\u1EAFt bu\u1ED9c \u0111\u00E3 qua ki\u1EC3m \u0111\u1ECBnh","6 n\u0103m kinh nghi\u1EC7m th\u1EF1c chi\u1EBFn ph\u00F9 h\u1EE3p y\u00EAu c\u1EA7u","M\u1EE9c th\u00F9 lao ph\u00F9 h\u1EE3p ng\u00E2n s\u00E1ch d\u1EF1 \u00E1n","S\u1EB5n s\u00E0ng nh\u1EADn vi\u1EC7c ngay"]', 1, '2026-11-29 09:54:27.789852+00');
INSERT INTO public."Matches" ("Id", "ProjectId", "FreelancerId", "Score", "MatchVersion", "ReasonsJson", "Status", "CreatedAt") VALUES ('24dcce42-8792-4c9c-b70d-465c685cf72d', 'c8f5b05d-807a-463b-9f49-4faf38b5df52', 'ee38487e-382e-4f04-a348-de05df68056e', 95, 'v1.0', '["\u0110\u1EA1t 100% k\u1EF9 n\u0103ng b\u1EAFt bu\u1ED9c \u0111\u00E3 qua ki\u1EC3m \u0111\u1ECBnh","6 n\u0103m kinh nghi\u1EC7m th\u1EF1c chi\u1EBFn ph\u00F9 h\u1EE3p y\u00EAu c\u1EA7u","M\u1EE9c th\u00F9 lao ph\u00F9 h\u1EE3p ng\u00E2n s\u00E1ch d\u1EF1 \u00E1n","S\u1EB5n s\u00E0ng nh\u1EADn vi\u1EC7c ngay"]', 1, '2026-11-29 09:54:27.789821+00');
INSERT INTO public."Matches" ("Id", "ProjectId", "FreelancerId", "Score", "MatchVersion", "ReasonsJson", "Status", "CreatedAt") VALUES ('3c04e50c-2aa8-4e58-8b8c-2a3ba6469b74', 'aa22e32d-bb4c-47a0-b23e-5c58f743ebcd', 'ee38487e-382e-4f04-a348-de05df68056e', 96, 'v1.0', '["\u0110\u1EA1t 100% k\u1EF9 n\u0103ng b\u1EAFt bu\u1ED9c \u0111\u00E3 qua ki\u1EC3m \u0111\u1ECBnh","6 n\u0103m kinh nghi\u1EC7m th\u1EF1c chi\u1EBFn ph\u00F9 h\u1EE3p y\u00EAu c\u1EA7u","M\u1EE9c th\u00F9 lao ph\u00F9 h\u1EE3p ng\u00E2n s\u00E1ch d\u1EF1 \u00E1n","S\u1EB5n s\u00E0ng nh\u1EADn vi\u1EC7c ngay"]', 1, '2026-11-29 09:54:27.789281+00');
INSERT INTO public."Matches" ("Id", "ProjectId", "FreelancerId", "Score", "MatchVersion", "ReasonsJson", "Status", "CreatedAt") VALUES ('50a0de18-fc4e-47d6-b47c-fb7216fb9f06', 'fba827d7-135a-4dd2-8f3c-f1b2e663004c', 'ee38487e-382e-4f04-a348-de05df68056e', 90, 'v1.0', '["\u0110\u1EA1t 100% k\u1EF9 n\u0103ng b\u1EAFt bu\u1ED9c \u0111\u00E3 qua ki\u1EC3m \u0111\u1ECBnh","6 n\u0103m kinh nghi\u1EC7m th\u1EF1c chi\u1EBFn ph\u00F9 h\u1EE3p y\u00EAu c\u1EA7u","M\u1EE9c th\u00F9 lao ph\u00F9 h\u1EE3p ng\u00E2n s\u00E1ch d\u1EF1 \u00E1n","S\u1EB5n s\u00E0ng nh\u1EADn vi\u1EC7c ngay"]', 2, '2026-11-29 09:54:27.789911+00');
INSERT INTO public."Matches" ("Id", "ProjectId", "FreelancerId", "Score", "MatchVersion", "ReasonsJson", "Status", "CreatedAt") VALUES ('5d6cf557-18e0-4a30-bddc-88ba726ecb60', 'ce65af39-46fb-4b0f-991c-6be2851dd28c', 'ee38487e-382e-4f04-a348-de05df68056e', 93, 'v1.0', '["\u0110\u1EA1t 100% k\u1EF9 n\u0103ng b\u1EAFt bu\u1ED9c \u0111\u00E3 qua ki\u1EC3m \u0111\u1ECBnh","6 n\u0103m kinh nghi\u1EC7m th\u1EF1c chi\u1EBFn ph\u00F9 h\u1EE3p y\u00EAu c\u1EA7u","M\u1EE9c th\u00F9 lao ph\u00F9 h\u1EE3p ng\u00E2n s\u00E1ch d\u1EF1 \u00E1n","S\u1EB5n s\u00E0ng nh\u1EADn vi\u1EC7c ngay"]', 1, '2026-11-29 09:54:27.789875+00');
INSERT INTO public."Matches" ("Id", "ProjectId", "FreelancerId", "Score", "MatchVersion", "ReasonsJson", "Status", "CreatedAt") VALUES ('987a1a72-e8fb-4fdb-9799-ae299ed4ba45', 'acc9250e-b639-4302-abef-9137261b8991', 'ee38487e-382e-4f04-a348-de05df68056e', 92, 'v1.0', '["\u0110\u1EA1t 100% k\u1EF9 n\u0103ng b\u1EAFt bu\u1ED9c \u0111\u00E3 qua ki\u1EC3m \u0111\u1ECBnh","6 n\u0103m kinh nghi\u1EC7m th\u1EF1c chi\u1EBFn ph\u00F9 h\u1EE3p y\u00EAu c\u1EA7u","M\u1EE9c th\u00F9 lao ph\u00F9 h\u1EE3p ng\u00E2n s\u00E1ch d\u1EF1 \u00E1n","S\u1EB5n s\u00E0ng nh\u1EADn vi\u1EC7c ngay"]', 2, '2026-11-29 09:54:27.789886+00');
INSERT INTO public."Matches" ("Id", "ProjectId", "FreelancerId", "Score", "MatchVersion", "ReasonsJson", "Status", "CreatedAt") VALUES ('9fb3e312-d256-4737-8785-2504457d33c8', '02f87caa-7940-487b-8742-b27d3372b79b', 'ee38487e-382e-4f04-a348-de05df68056e', 89, 'v1.0', '["\u0110\u1EA1t 100% k\u1EF9 n\u0103ng b\u1EAFt bu\u1ED9c \u0111\u00E3 qua ki\u1EC3m \u0111\u1ECBnh","6 n\u0103m kinh nghi\u1EC7m th\u1EF1c chi\u1EBFn ph\u00F9 h\u1EE3p y\u00EAu c\u1EA7u","M\u1EE9c th\u00F9 lao ph\u00F9 h\u1EE3p ng\u00E2n s\u00E1ch d\u1EF1 \u00E1n","S\u1EB5n s\u00E0ng nh\u1EADn vi\u1EC7c ngay"]', 2, '2026-11-29 09:54:27.789924+00');
INSERT INTO public."Matches" ("Id", "ProjectId", "FreelancerId", "Score", "MatchVersion", "ReasonsJson", "Status", "CreatedAt") VALUES ('b3367f47-a3da-45ce-bab6-734a91ca17a2', '7314cf85-e5a9-4172-990a-e5afcbb7819d', 'ee38487e-382e-4f04-a348-de05df68056e', 87, 'v1.0', '["\u0110\u1EA1t 100% k\u1EF9 n\u0103ng b\u1EAFt bu\u1ED9c \u0111\u00E3 qua ki\u1EC3m \u0111\u1ECBnh","6 n\u0103m kinh nghi\u1EC7m th\u1EF1c chi\u1EBFn ph\u00F9 h\u1EE3p y\u00EAu c\u1EA7u","M\u1EE9c th\u00F9 lao ph\u00F9 h\u1EE3p ng\u00E2n s\u00E1ch d\u1EF1 \u00E1n","S\u1EB5n s\u00E0ng nh\u1EADn vi\u1EC7c ngay"]', 2, '2026-11-29 09:54:27.789946+00');
INSERT INTO public."Matches" ("Id", "ProjectId", "FreelancerId", "Score", "MatchVersion", "ReasonsJson", "Status", "CreatedAt") VALUES ('c3fe5848-ea4e-4374-910b-449332209ce5', '6995ae93-b1cb-4063-9800-0bcc71559949', 'ee38487e-382e-4f04-a348-de05df68056e', 88, 'v1.0', '["\u0110\u1EA1t 100% k\u1EF9 n\u0103ng b\u1EAFt bu\u1ED9c \u0111\u00E3 qua ki\u1EC3m \u0111\u1ECBnh","6 n\u0103m kinh nghi\u1EC7m th\u1EF1c chi\u1EBFn ph\u00F9 h\u1EE3p y\u00EAu c\u1EA7u","M\u1EE9c th\u00F9 lao ph\u00F9 h\u1EE3p ng\u00E2n s\u00E1ch d\u1EF1 \u00E1n","S\u1EB5n s\u00E0ng nh\u1EADn vi\u1EC7c ngay"]', 2, '2026-11-29 09:54:27.789935+00');
INSERT INTO public."Matches" ("Id", "ProjectId", "FreelancerId", "Score", "MatchVersion", "ReasonsJson", "Status", "CreatedAt") VALUES ('ea5207ee-3dc1-46e7-8430-b37113c62b66', '9135869e-edbd-41e6-b3b0-dfebd28e5c4b', 'ee38487e-382e-4f04-a348-de05df68056e', 91, 'v1.0', '["\u0110\u1EA1t 100% k\u1EF9 n\u0103ng b\u1EAFt bu\u1ED9c \u0111\u00E3 qua ki\u1EC3m \u0111\u1ECBnh","6 n\u0103m kinh nghi\u1EC7m th\u1EF1c chi\u1EBFn ph\u00F9 h\u1EE3p y\u00EAu c\u1EA7u","M\u1EE9c th\u00F9 lao ph\u00F9 h\u1EE3p ng\u00E2n s\u00E1ch d\u1EF1 \u00E1n","S\u1EB5n s\u00E0ng nh\u1EADn vi\u1EC7c ngay"]', 2, '2026-11-29 09:54:27.789897+00');


--
-- Data for Name: MediaAssets; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."MediaAssets" ("Id", "FileName", "ContentType", "Url", "SizeInBytes", "UploadedById", "CreatedAt") VALUES ('07b4d642-55f6-4a5b-89b5-84cde6a0f5ba', 'nash-spec-document-5.pdf', 'application/pdf', '/uploads/nash-spec-document-5.pdf', 199000, 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-24 09:54:28.753468+00');
INSERT INTO public."MediaAssets" ("Id", "FileName", "ContentType", "Url", "SizeInBytes", "UploadedById", "CreatedAt") VALUES ('196a00ce-d343-45e4-adb4-26c2969012c0', 'nash-spec-document-1.pdf', 'application/pdf', '/uploads/nash-spec-document-1.pdf', 139000, 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-28 09:54:28.753423+00');
INSERT INTO public."MediaAssets" ("Id", "FileName", "ContentType", "Url", "SizeInBytes", "UploadedById", "CreatedAt") VALUES ('5109c0d3-af64-4c9a-8908-17a5ee66b1db', 'nash-spec-document-9.pdf', 'application/pdf', '/uploads/nash-spec-document-9.pdf', 259000, 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-20 09:54:28.753472+00');
INSERT INTO public."MediaAssets" ("Id", "FileName", "ContentType", "Url", "SizeInBytes", "UploadedById", "CreatedAt") VALUES ('69b6d86c-f725-4b1a-afd4-4f11d1da45de', 'nash-spec-document-6.pdf', 'application/pdf', '/uploads/nash-spec-document-6.pdf', 214000, 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-23 09:54:28.753469+00');
INSERT INTO public."MediaAssets" ("Id", "FileName", "ContentType", "Url", "SizeInBytes", "UploadedById", "CreatedAt") VALUES ('7b425b54-2441-4690-9307-dd84da453fbf', 'nash-spec-document-7.pdf', 'application/pdf', '/uploads/nash-spec-document-7.pdf', 229000, 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-22 09:54:28.75347+00');
INSERT INTO public."MediaAssets" ("Id", "FileName", "ContentType", "Url", "SizeInBytes", "UploadedById", "CreatedAt") VALUES ('8a159b33-0404-4ff0-aeee-99d09d805b85', 'nash-spec-document-8.pdf', 'application/pdf', '/uploads/nash-spec-document-8.pdf', 244000, 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-21 09:54:28.753471+00');
INSERT INTO public."MediaAssets" ("Id", "FileName", "ContentType", "Url", "SizeInBytes", "UploadedById", "CreatedAt") VALUES ('8f5aee67-ed22-43e1-a890-e929bfbd877f', 'nash-spec-document-2.pdf', 'application/pdf', '/uploads/nash-spec-document-2.pdf', 154000, 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-27 09:54:28.753464+00');
INSERT INTO public."MediaAssets" ("Id", "FileName", "ContentType", "Url", "SizeInBytes", "UploadedById", "CreatedAt") VALUES ('b783c7f9-2e0d-4b70-9b7d-772c2ffea6b3', 'nash-spec-document-3.pdf', 'application/pdf', '/uploads/nash-spec-document-3.pdf', 169000, 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-26 09:54:28.753466+00');
INSERT INTO public."MediaAssets" ("Id", "FileName", "ContentType", "Url", "SizeInBytes", "UploadedById", "CreatedAt") VALUES ('c0dc6cf9-b197-440e-be37-24c367d4c230', 'nash-spec-document-4.pdf', 'application/pdf', '/uploads/nash-spec-document-4.pdf', 184000, 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-25 09:54:28.753467+00');
INSERT INTO public."MediaAssets" ("Id", "FileName", "ContentType", "Url", "SizeInBytes", "UploadedById", "CreatedAt") VALUES ('d2d4bb54-27c9-4de8-84c7-2c4af3cd0264', 'nash-spec-document-10.pdf', 'application/pdf', '/uploads/nash-spec-document-10.pdf', 274000, 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '2026-11-19 09:54:28.753474+00');


--
-- Data for Name: Milestones; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('01c16871-484e-4f13-8a28-6254a41044e7', 'e2e4a87d-ed3e-45e8-892e-60b25fe4b697', 'Giai đoạn 2: Hoàn thiện Tính năng & Bàn giao Production', 'Hoàn tất tích hợp, kiểm thử và triển khai vận hành.', 21000000, '2026-12-27 09:54:27.881996+00', 1, '', '', '2026-11-29 09:54:27.882093+00', '2026-11-29 09:54:27.882093+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('03e6a0cb-5a2d-4f77-a520-0f5af754cae9', 'cb884ae2-4950-4ba4-8b60-acc076dc51a7', 'Giai đoạn 2: Hoàn thiện Tính năng & Bàn giao Production', 'Hoàn tất tích hợp, kiểm thử và triển khai vận hành.', 30000000, '2027-01-14 09:54:27.88267+00', 4, 'Đã hoàn thành bàn giao đầy đủ kèm unit test.', '', '2026-11-29 09:54:27.88268+00', '2026-11-29 09:54:27.88268+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('4635e958-7433-43a2-b1a3-4b514c22340f', '2da7aa86-1a48-4e58-ad28-08cde08a6450', 'Giai đoạn 2: Hoàn thiện Tính năng & Bàn giao Production', 'Hoàn tất tích hợp, kiểm thử và triển khai vận hành.', 24000000, '2027-01-02 09:54:27.882121+00', 2, 'Đã hoàn thành bàn giao đầy đủ kèm unit test.', '', '2026-11-29 09:54:27.88213+00', '2026-11-29 09:54:27.88213+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('579ebc29-e928-4560-abc7-923a13bff7ca', 'e63d235d-5e10-4ee5-90fd-6cb25c066c5d', 'Giai đoạn 2: Hoàn thiện Tính năng & Bàn giao Production', 'Hoàn tất tích hợp, kiểm thử và triển khai vận hành.', 15000000, '2026-12-30 09:54:27.882102+00', 3, '', 'Vui lòng bổ sung responsive cho màn hình tablet.', '2026-11-29 09:54:27.882115+00', '2026-11-29 09:54:27.882115+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('587db439-6bde-4fe5-b0a4-f0972de89c75', '4d9fd88c-619e-4469-8fe0-565bc1b9c500', 'Giai đoạn 1: Phân tích Kiến trúc & Dựng Khung Hệ thống', 'Hoàn thành thiết kế DB, API specification và giao diện khung.', 13000000, '2026-11-30 09:54:27.88264+00', 4, 'Đã bàn giao tài liệu kiến trúc và source code giai đoạn 1.', 'Đạt chuẩn yêu cầu kỹ thuật.', '2026-11-29 09:54:27.882655+00', '2026-11-29 09:54:27.882655+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('66d8ccd6-b4f7-4a51-9ce6-af531bda5cf2', 'e2e4a87d-ed3e-45e8-892e-60b25fe4b697', 'Giai đoạn 1: Phân tích Kiến trúc & Dựng Khung Hệ thống', 'Hoàn thành thiết kế DB, API specification và giao diện khung.', 21000000, '2026-11-25 09:54:27.881996+00', 4, 'Đã bàn giao tài liệu kiến trúc và source code giai đoạn 1.', 'Đạt chuẩn yêu cầu kỹ thuật.', '2026-11-29 09:54:27.882092+00', '2026-11-29 09:54:27.882092+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('78682d3f-71dd-46a4-894f-efc07cf242ff', '1069f830-f8de-4ef8-bb10-09472c684c13', 'Giai đoạn 2: Hoàn thiện Tính năng & Bàn giao Production', 'Hoàn tất tích hợp, kiểm thử và triển khai vận hành.', 27500000, '2026-12-24 09:54:27.878244+00', 2, 'Đã hoàn thành bàn giao đầy đủ kèm unit test.', '', '2026-11-29 09:54:27.881012+00', '2026-11-29 09:54:27.881012+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('9226a1a9-0088-4216-8d7e-5f94e2635bb3', '3d0cac36-7a25-4dd4-abf8-020590655c3f', 'Giai đoạn 1: Phân tích Kiến trúc & Dựng Khung Hệ thống', 'Hoàn thành thiết kế DB, API specification và giao diện khung.', 16000000, '2026-12-02 09:54:27.882687+00', 4, 'Đã bàn giao tài liệu kiến trúc và source code giai đoạn 1.', 'Đạt chuẩn yêu cầu kỹ thuật.', '2026-11-29 09:54:27.882709+00', '2026-11-29 09:54:27.882709+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('a1a38577-51e9-4c3a-9bdb-4d7588dec67d', 'f30f6a33-48d7-4b05-8560-89d77cfb5828', 'Giai đoạn 1: Phân tích Kiến trúc & Dựng Khung Hệ thống', 'Hoàn thành thiết kế DB, API specification và giao diện khung.', 11000000, '2026-12-03 09:54:27.882719+00', 4, 'Đã bàn giao tài liệu kiến trúc và source code giai đoạn 1.', 'Đạt chuẩn yêu cầu kỹ thuật.', '2026-11-29 09:54:27.88273+00', '2026-11-29 09:54:27.88273+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('a56fefc0-cd37-4400-aa7d-446896d94135', 'f30f6a33-48d7-4b05-8560-89d77cfb5828', 'Giai đoạn 2: Hoàn thiện Tính năng & Bàn giao Production', 'Hoàn tất tích hợp, kiểm thử và triển khai vận hành.', 11000000, '2027-01-20 09:54:27.882719+00', 4, 'Đã hoàn thành bàn giao đầy đủ kèm unit test.', '', '2026-11-29 09:54:27.882731+00', '2026-11-29 09:54:27.882731+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('add6778b-b97c-4900-a5a0-1251d1a2aee9', '3d0cac36-7a25-4dd4-abf8-020590655c3f', 'Giai đoạn 2: Hoàn thiện Tính năng & Bàn giao Production', 'Hoàn tất tích hợp, kiểm thử và triển khai vận hành.', 16000000, '2027-01-17 09:54:27.882688+00', 4, 'Đã hoàn thành bàn giao đầy đủ kèm unit test.', 'Vui lòng bổ sung responsive cho màn hình tablet.', '2026-11-29 09:54:27.882711+00', '2026-11-29 09:54:27.882711+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('b726ae91-03f6-4fa8-94cf-63e08d0d8c69', '926b899c-816c-4fef-8132-3396dfd9b6f6', 'Giai đoạn 1: Phân tích Kiến trúc & Dựng Khung Hệ thống', 'Hoàn thành thiết kế DB, API specification và giao diện khung.', 19000000, '2026-11-29 09:54:27.882152+00', 4, 'Đã bàn giao tài liệu kiến trúc và source code giai đoạn 1.', 'Đạt chuẩn yêu cầu kỹ thuật.', '2026-11-29 09:54:27.88216+00', '2026-11-29 09:54:27.882161+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('bb8eda47-1296-4a16-aec4-0b1193ef5eaa', '56c87093-fd2b-490b-8e19-4b3db79a4e47', 'Giai đoạn 1: Phân tích Kiến trúc & Dựng Khung Hệ thống', 'Hoàn thành thiết kế DB, API specification và giao diện khung.', 32500000, '2026-11-28 09:54:27.882133+00', 4, 'Đã bàn giao tài liệu kiến trúc và source code giai đoạn 1.', 'Đạt chuẩn yêu cầu kỹ thuật.', '2026-11-29 09:54:27.882147+00', '2026-11-29 09:54:27.882147+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('bdd30180-0cb1-4797-a36f-318dea8d0ae6', 'e63d235d-5e10-4ee5-90fd-6cb25c066c5d', 'Giai đoạn 1: Phân tích Kiến trúc & Dựng Khung Hệ thống', 'Hoàn thành thiết kế DB, API specification và giao diện khung.', 15000000, '2026-11-26 09:54:27.882102+00', 4, 'Đã bàn giao tài liệu kiến trúc và source code giai đoạn 1.', 'Đạt chuẩn yêu cầu kỹ thuật.', '2026-11-29 09:54:27.882114+00', '2026-11-29 09:54:27.882114+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('dc79a426-8a00-4ae2-bb25-04bb1a324627', '926b899c-816c-4fef-8132-3396dfd9b6f6', 'Giai đoạn 2: Hoàn thiện Tính năng & Bàn giao Production', 'Hoàn tất tích hợp, kiểm thử và triển khai vận hành.', 19000000, '2027-01-08 09:54:27.882152+00', 3, '', 'Vui lòng bổ sung responsive cho màn hình tablet.', '2026-11-29 09:54:27.882162+00', '2026-11-29 09:54:27.882162+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('f09ba0c1-6a71-471d-9b49-0b920f52da13', 'cb884ae2-4950-4ba4-8b60-acc076dc51a7', 'Giai đoạn 1: Phân tích Kiến trúc & Dựng Khung Hệ thống', 'Hoàn thành thiết kế DB, API specification và giao diện khung.', 30000000, '2026-12-01 09:54:27.88267+00', 4, 'Đã bàn giao tài liệu kiến trúc và source code giai đoạn 1.', 'Đạt chuẩn yêu cầu kỹ thuật.', '2026-11-29 09:54:27.882678+00', '2026-11-29 09:54:27.882678+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('f14fbdcb-48ca-47b0-bacd-62ba984655d8', '4d9fd88c-619e-4469-8fe0-565bc1b9c500', 'Giai đoạn 2: Hoàn thiện Tính năng & Bàn giao Production', 'Hoàn tất tích hợp, kiểm thử và triển khai vận hành.', 13000000, '2027-01-11 09:54:27.88264+00', 4, 'Đã hoàn thành bàn giao đầy đủ kèm unit test.', '', '2026-11-29 09:54:27.882657+00', '2026-11-29 09:54:27.882657+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('f50ca329-15da-402f-9a81-fdc19900660e', '56c87093-fd2b-490b-8e19-4b3db79a4e47', 'Giai đoạn 2: Hoàn thiện Tính năng & Bàn giao Production', 'Hoàn tất tích hợp, kiểm thử và triển khai vận hành.', 32500000, '2027-01-05 09:54:27.882133+00', 1, '', '', '2026-11-29 09:54:27.882149+00', '2026-11-29 09:54:27.882149+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('f86adaec-7f33-4d3c-a631-6cfbccb070fa', '2da7aa86-1a48-4e58-ad28-08cde08a6450', 'Giai đoạn 1: Phân tích Kiến trúc & Dựng Khung Hệ thống', 'Hoàn thành thiết kế DB, API specification và giao diện khung.', 24000000, '2026-11-27 09:54:27.882121+00', 4, 'Đã bàn giao tài liệu kiến trúc và source code giai đoạn 1.', 'Đạt chuẩn yêu cầu kỹ thuật.', '2026-11-29 09:54:27.882129+00', '2026-11-29 09:54:27.882129+00');
INSERT INTO public."Milestones" ("Id", "ContractId", "Title", "Description", "Amount", "DueDate", "Status", "SubmissionNotes", "FeedbackNotes", "CreatedAt", "UpdatedAt") VALUES ('fd606afd-c1ff-4c0f-9cd1-ceb687cc951e', '1069f830-f8de-4ef8-bb10-09472c684c13', 'Giai đoạn 1: Phân tích Kiến trúc & Dựng Khung Hệ thống', 'Hoàn thành thiết kế DB, API specification và giao diện khung.', 27500000, '2026-11-24 09:54:27.878243+00', 4, 'Đã bàn giao tài liệu kiến trúc và source code giai đoạn 1.', 'Đạt chuẩn yêu cầu kỹ thuật.', '2026-11-29 09:54:27.880652+00', '2026-11-29 09:54:27.880652+00');


--
-- Data for Name: Notifications; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Notifications" ("Id", "UserId", "Title", "Message", "Type", "IsRead", "CreatedAt") VALUES ('0715c821-a974-4b06-a59a-05051c548d2e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Biên lai VietQR đã sẵn sàng', 'Giao dịch thanh toán cột mốc đã được đối soát thành công.', 1, true, '2026-11-29 09:54:28.234707+00');
INSERT INTO public."Notifications" ("Id", "UserId", "Title", "Message", "Type", "IsRead", "CreatedAt") VALUES ('0969b3b7-1b75-4cd9-afcd-84657b079fc9', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Smart Match Top 3 hoàn tất', 'Hệ thống đã tìm thấy ứng viên đạt 96% độ phù hợp cho dự án mới của bạn.', 0, false, '2026-11-29 09:54:28.234702+00');
INSERT INTO public."Notifications" ("Id", "UserId", "Title", "Message", "Type", "IsRead", "CreatedAt") VALUES ('54d32835-e073-4487-ad47-5fa4cbd27497', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Hợp đồng được kích hoạt', 'Hợp đồng mới đã chính thức có hiệu lực sau khi hai bên xác nhận điều khoản.', 3, true, '2026-11-29 09:54:28.234705+00');
INSERT INTO public."Notifications" ("Id", "UserId", "Title", "Message", "Type", "IsRead", "CreatedAt") VALUES ('98ed26d6-0692-4383-b13c-852ae7e67672', 'b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', 'Báo cáo vận hành hệ thống', 'Hệ thống đã ghi nhận 10+ giao dịch giải ngân VietQR hoàn tất.', 0, false, '2026-11-29 09:54:28.234721+00');
INSERT INTO public."Notifications" ("Id", "UserId", "Title", "Message", "Type", "IsRead", "CreatedAt") VALUES ('bb93fdc3-428d-4d8f-b85a-1c0f1ef22b37', 'ee38487e-382e-4f04-a348-de05df68056e', 'Đánh giá 5 sao mới', 'Nguyễn Minh Anh đã để lại đánh giá 5 sao cho hợp đồng vừa hoàn thành.', 2, true, '2026-11-29 09:54:28.234697+00');
INSERT INTO public."Notifications" ("Id", "UserId", "Title", "Message", "Type", "IsRead", "CreatedAt") VALUES ('e5fb4e44-a24d-4fbe-83d6-4c34abb13ec9', 'ee38487e-382e-4f04-a348-de05df68056e', 'Chứng nhận kỹ năng mới', 'Huy hiệu C# / .NET đã được kích hoạt trên hồ sơ công khai của bạn.', 0, true, '2026-11-29 09:54:28.234698+00');
INSERT INTO public."Notifications" ("Id", "UserId", "Title", "Message", "Type", "IsRead", "CreatedAt") VALUES ('e801d62d-21e5-4ca1-92b5-6890835cf1d6', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Freelancer đã nộp bàn giao', 'Võ Tuấn Hùng đã gửi sản phẩm bàn giao cho cột mốc Giai đoạn 2.', 1, false, '2026-11-29 09:54:28.234704+00');
INSERT INTO public."Notifications" ("Id", "UserId", "Title", "Message", "Type", "IsRead", "CreatedAt") VALUES ('b10558a7-7162-4397-821a-5bea6c5f72e4', 'ee38487e-382e-4f04-a348-de05df68056e', 'Cập nhật điều khoản thương lượng', 'Khách hàng đã gửi bản thảo hợp đồng phiên bản v2.', 3, true, '2026-11-29 09:54:28.234699+00');
INSERT INTO public."Notifications" ("Id", "UserId", "Title", "Message", "Type", "IsRead", "CreatedAt") VALUES ('9dcfee3f-9a34-4e61-bfd5-c360771168af', 'ee38487e-382e-4f04-a348-de05df68056e', 'Lời mời hợp tác mới', 'Bạn nhận được lời mời trực tiếp từ Công ty TNHH Giải pháp Công nghệ NASH.', 3, true, '2026-11-29 09:54:28.23436+00');
INSERT INTO public."Notifications" ("Id", "UserId", "Title", "Message", "Type", "IsRead", "CreatedAt") VALUES ('895bb100-fae5-4dcf-9ab0-fc175920c241', 'ee38487e-382e-4f04-a348-de05df68056e', 'Thanh toán VietQR thành công', 'Khách hàng đã giải ngân cột mốc Giai đoạn 1 qua VietQR.', 1, true, '2026-11-29 09:54:28.234695+00');


--
-- Data for Name: Pages; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Pages" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "IsPublished", "SeoTitle", "SeoDescription", "SeoKeywords", "CreatedAt", "UpdatedAt", "PageType") VALUES ('1c843a41-3fec-4d31-a7ad-1e93aefd615f', 'Hướng dẫn dành cho Khách hàng (Client)', 'huong-dan-client', '<h2>Hướng dẫn dành cho Khách hàng (Client)</h2><p>Tài liệu chính thức quy định và hướng dẫn chi tiết về hướng dẫn dành cho khách hàng (client) trên nền tảng NASH Platform.</p>', '{}', true, 'Hướng dẫn dành cho Khách hàng (Client) | NASH', 'Hướng dẫn dành cho Khách hàng (Client)', 'nash,docs,legal', '2026-11-29 09:54:28.402375+00', '2026-11-29 09:54:28.402375+00', 'Docs');
INSERT INTO public."Pages" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "IsPublished", "SeoTitle", "SeoDescription", "SeoKeywords", "CreatedAt", "UpdatedAt", "PageType") VALUES ('1d172bbf-d7b4-4d0e-b543-3bfae0008e49', 'Giới thiệu Nền tảng NASH', 'gioi-thieu-nash', '<h2>Giới thiệu Nền tảng NASH</h2><p>Tài liệu chính thức quy định và hướng dẫn chi tiết về giới thiệu nền tảng nash trên nền tảng NASH Platform.</p>', '{}', true, 'Giới thiệu Nền tảng NASH | NASH', 'Giới thiệu Nền tảng NASH', 'nash,docs,legal', '2026-11-29 09:54:28.402577+00', '2026-11-29 09:54:28.402577+00', 'Docs');
INSERT INTO public."Pages" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "IsPublished", "SeoTitle", "SeoDescription", "SeoKeywords", "CreatedAt", "UpdatedAt", "PageType") VALUES ('3682bd50-ae77-480b-b231-fd413a6e7cca', 'Chính sách bảo mật', 'privacy', '<h2>Chính sách bảo mật</h2><p>Tài liệu chính thức quy định và hướng dẫn chi tiết về chính sách bảo mật trên nền tảng NASH Platform.</p>', '{}', true, 'Chính sách bảo mật | NASH', 'Chính sách bảo mật', 'nash,docs,legal', '2026-11-29 09:54:28.363758+00', '2026-11-29 09:54:28.363758+00', 'Legal');
INSERT INTO public."Pages" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "IsPublished", "SeoTitle", "SeoDescription", "SeoKeywords", "CreatedAt", "UpdatedAt", "PageType") VALUES ('b161b26e-8ede-4efd-b8ee-429304b35c22', 'Hướng dẫn dành cho Freelancer', 'huong-dan-freelancer', '<h2>Hướng dẫn dành cho Freelancer</h2><p>Tài liệu chính thức quy định và hướng dẫn chi tiết về hướng dẫn dành cho freelancer trên nền tảng NASH Platform.</p>', '{}', true, 'Hướng dẫn dành cho Freelancer | NASH', 'Hướng dẫn dành cho Freelancer', 'nash,docs,legal', '2026-11-29 09:54:28.40234+00', '2026-11-29 09:54:28.40234+00', 'Docs');
INSERT INTO public."Pages" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "IsPublished", "SeoTitle", "SeoDescription", "SeoKeywords", "CreatedAt", "UpdatedAt", "PageType") VALUES ('b9043920-6702-45b4-9a51-e1468c5dc873', 'Thỏa thuận & Hợp đồng Phiên bản Bất biến', 'hop-dong-phien-ban-bat-bien', '<h2>Thỏa thuận & Hợp đồng Phiên bản Bất biến</h2><p>Tài liệu chính thức quy định và hướng dẫn chi tiết về thỏa thuận & hợp đồng phiên bản bất biến trên nền tảng NASH Platform.</p>', '{}', true, 'Thỏa thuận & Hợp đồng Phiên bản Bất biến | NASH', 'Thỏa thuận & Hợp đồng Phiên bản Bất biến', 'nash,docs,legal', '2026-11-29 09:54:28.402476+00', '2026-11-29 09:54:28.402477+00', 'Docs');
INSERT INTO public."Pages" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "IsPublished", "SeoTitle", "SeoDescription", "SeoKeywords", "CreatedAt", "UpdatedAt", "PageType") VALUES ('bb45989b-df95-4525-a3a1-e9817b350403', 'Quy trình Kiểm định Kỹ năng', 'quy-trinh-kiem-dinh-ky-nang', '<h2>Quy trình Kiểm định Kỹ năng</h2><p>Tài liệu chính thức quy định và hướng dẫn chi tiết về quy trình kiểm định kỹ năng trên nền tảng NASH Platform.</p>', '{}', true, 'Quy trình Kiểm định Kỹ năng | NASH', 'Quy trình Kiểm định Kỹ năng', 'nash,docs,legal', '2026-11-29 09:54:28.402449+00', '2026-11-29 09:54:28.402449+00', 'Docs');
INSERT INTO public."Pages" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "IsPublished", "SeoTitle", "SeoDescription", "SeoKeywords", "CreatedAt", "UpdatedAt", "PageType") VALUES ('bec6a039-619b-4217-b33c-d613c4199af9', 'Cơ chế Smart Match Top 3', 'co-che-smart-match', '<h2>Cơ chế Smart Match Top 3</h2><p>Tài liệu chính thức quy định và hướng dẫn chi tiết về cơ chế smart match top 3 trên nền tảng NASH Platform.</p>', '{}', true, 'Cơ chế Smart Match Top 3 | NASH', 'Cơ chế Smart Match Top 3', 'nash,docs,legal', '2026-11-29 09:54:28.402405+00', '2026-11-29 09:54:28.402405+00', 'Docs');
INSERT INTO public."Pages" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "IsPublished", "SeoTitle", "SeoDescription", "SeoKeywords", "CreatedAt", "UpdatedAt", "PageType") VALUES ('cd588a00-15b9-4c1f-acfa-4302a3e80297', 'Quy tắc Nghiệm thu & Giải quyết Tranh chấp', 'nghiem-thu-va-tranh-chap', '<h2>Quy tắc Nghiệm thu & Giải quyết Tranh chấp</h2><p>Tài liệu chính thức quy định và hướng dẫn chi tiết về quy tắc nghiệm thu & giải quyết tranh chấp trên nền tảng NASH Platform.</p>', '{}', true, 'Quy tắc Nghiệm thu & Giải quyết Tranh chấp | NASH', 'Quy tắc Nghiệm thu & Giải quyết Tranh chấp', 'nash,docs,legal', '2026-11-29 09:54:28.402536+00', '2026-11-29 09:54:28.402536+00', 'Docs');
INSERT INTO public."Pages" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "IsPublished", "SeoTitle", "SeoDescription", "SeoKeywords", "CreatedAt", "UpdatedAt", "PageType") VALUES ('ed0344e5-f5b3-497f-bc94-94b73820aa24', 'Hướng dẫn Thanh toán & Đối soát VietQR', 'thanh-toan-vietqr', '<h2>Hướng dẫn Thanh toán & Đối soát VietQR</h2><p>Tài liệu chính thức quy định và hướng dẫn chi tiết về hướng dẫn thanh toán & đối soát vietqr trên nền tảng NASH Platform.</p>', '{}', true, 'Hướng dẫn Thanh toán & Đối soát VietQR | NASH', 'Hướng dẫn Thanh toán & Đối soát VietQR', 'nash,docs,legal', '2026-11-29 09:54:28.402509+00', '2026-11-29 09:54:28.402509+00', 'Docs');
INSERT INTO public."Pages" ("Id", "Title", "Slug", "ContentHtml", "ContentJson", "IsPublished", "SeoTitle", "SeoDescription", "SeoKeywords", "CreatedAt", "UpdatedAt", "PageType") VALUES ('fc409fc2-9539-4823-a9a6-a25172fd4d3e', 'Điều khoản sử dụng', 'terms', '<h2>Điều khoản sử dụng</h2><p>Tài liệu chính thức quy định và hướng dẫn chi tiết về điều khoản sử dụng trên nền tảng NASH Platform.</p>', '{}', true, 'Điều khoản sử dụng | NASH', 'Điều khoản sử dụng', 'nash,docs,legal', '2026-11-29 09:54:28.402131+00', '2026-11-29 09:54:28.402131+00', 'Legal');


--
-- Data for Name: PaymentTransactions; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('1a312646-6883-4c6c-a5af-6ffbd6350da4', 'cb884ae2-4950-4ba4-8b60-acc076dc51a7', 'f09ba0c1-6a71-471d-9b49-0b920f52da13', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 30000000, 'VND', 'VietQR', 'Completed', 'NASH-CB884A-F09B', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=30000000&addInfo=NASH-CB884A-F09B&accountName=VO%20TUAN%20HUNG', '2026-11-28 09:54:27.882682+00', '2026-11-29 09:54:27.882682+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('4e0c2b08-73db-4b22-a743-daaef9c2c472', 'cb884ae2-4950-4ba4-8b60-acc076dc51a7', '03e6a0cb-5a2d-4f77-a520-0f5af754cae9', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 30000000, 'VND', 'VietQR', 'Completed', 'NASH-CB884A-03E6', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=30000000&addInfo=NASH-CB884A-03E6&accountName=VO%20TUAN%20HUNG', '2026-12-04 09:54:27.882685+00', '2026-12-05 09:54:27.882685+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('5412e995-e413-41d4-98ad-7f2cb671f644', 'f30f6a33-48d7-4b05-8560-89d77cfb5828', 'a1a38577-51e9-4c3a-9bdb-4d7588dec67d', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 11000000, 'VND', 'VietQR', 'Completed', 'NASH-F30F6A-A1A3', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=11000000&addInfo=NASH-F30F6A-A1A3&accountName=VO%20TUAN%20HUNG', '2026-11-30 09:54:27.88274+00', '2026-12-01 09:54:27.88274+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('5489cbaf-9eed-41e8-acd3-f77a6c139047', '3d0cac36-7a25-4dd4-abf8-020590655c3f', '9226a1a9-0088-4216-8d7e-5f94e2635bb3', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 16000000, 'VND', 'VietQR', 'Completed', 'NASH-3D0CAC-9226', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=16000000&addInfo=NASH-3D0CAC-9226&accountName=VO%20TUAN%20HUNG', '2026-11-29 09:54:27.882713+00', '2026-11-30 09:54:27.882714+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('575509e6-0e20-454d-97c9-76a05657b310', '56c87093-fd2b-490b-8e19-4b3db79a4e47', 'bb8eda47-1296-4a16-aec4-0b1193ef5eaa', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 32500000, 'VND', 'VietQR', 'Completed', 'NASH-56C870-BB8E', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=32500000&addInfo=NASH-56C870-BB8E&accountName=VO%20TUAN%20HUNG', '2026-11-25 09:54:27.882151+00', '2026-11-26 09:54:27.882151+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('6bbdb596-93b4-4d79-8657-ecf1569fb936', '4d9fd88c-619e-4469-8fe0-565bc1b9c500', 'f14fbdcb-48ca-47b0-bacd-62ba984655d8', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 13000000, 'VND', 'VietQR', 'Completed', 'NASH-4D9FD8-F14F', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=13000000&addInfo=NASH-4D9FD8-F14F&accountName=VO%20TUAN%20HUNG', '2026-12-03 09:54:27.882666+00', '2026-12-04 09:54:27.882666+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('7eb9589b-a44e-44a9-abea-dffbfe0ba1bf', 'e63d235d-5e10-4ee5-90fd-6cb25c066c5d', 'bdd30180-0cb1-4797-a36f-318dea8d0ae6', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 15000000, 'VND', 'VietQR', 'Completed', 'NASH-E63D23-BDD3', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=15000000&addInfo=NASH-E63D23-BDD3&accountName=VO%20TUAN%20HUNG', '2026-11-23 09:54:27.88212+00', '2026-11-24 09:54:27.88212+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('8500d97e-6615-43ba-b097-ac215efc6ddd', '1069f830-f8de-4ef8-bb10-09472c684c13', 'fd606afd-c1ff-4c0f-9cd1-ceb687cc951e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 27500000, 'VND', 'VietQR', 'Completed', 'NASH-1069F8-FD60', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=27500000&addInfo=NASH-1069F8-FD60&accountName=VO%20TUAN%20HUNG', '2026-11-21 09:54:27.881843+00', '2026-11-22 09:54:27.88191+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('9538c09a-923b-42d5-963e-3a8330116e49', 'e2e4a87d-ed3e-45e8-892e-60b25fe4b697', '66d8ccd6-b4f7-4a51-9ce6-af531bda5cf2', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 21000000, 'VND', 'VietQR', 'Completed', 'NASH-E2E4A8-66D8', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=21000000&addInfo=NASH-E2E4A8-66D8&accountName=VO%20TUAN%20HUNG', '2026-11-22 09:54:27.882099+00', '2026-11-23 09:54:27.882099+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('a66a90be-f97e-46b3-8552-1661045de733', '926b899c-816c-4fef-8132-3396dfd9b6f6', 'b726ae91-03f6-4fa8-94cf-63e08d0d8c69', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 19000000, 'VND', 'VietQR', 'Completed', 'NASH-926B89-B726', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=19000000&addInfo=NASH-926B89-B726&accountName=VO%20TUAN%20HUNG', '2026-11-26 09:54:27.882164+00', '2026-11-27 09:54:27.882164+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('b14482cb-5c37-4728-93e3-9e2cddb0f47d', 'e2e4a87d-ed3e-45e8-892e-60b25fe4b697', '01c16871-484e-4f13-8a28-6254a41044e7', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 21000000, 'VND', 'VietQR', 'Pending', 'NASH-E2E4A8-01C1', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=21000000&addInfo=NASH-E2E4A8-01C1&accountName=VO%20TUAN%20HUNG', '2026-11-28 09:54:27.882102+00', NULL);
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('c4986706-92ab-467a-8417-0f4b21cb4d18', 'f30f6a33-48d7-4b05-8560-89d77cfb5828', 'a56fefc0-cd37-4400-aa7d-446896d94135', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 11000000, 'VND', 'VietQR', 'Completed', 'NASH-F30F6A-A56F', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=11000000&addInfo=NASH-F30F6A-A56F&accountName=VO%20TUAN%20HUNG', '2026-12-06 09:54:27.882743+00', '2026-12-07 09:54:27.882743+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('e9a66e20-4f48-4877-b3a0-1e4a1abd0d37', '4d9fd88c-619e-4469-8fe0-565bc1b9c500', '587db439-6bde-4fe5-b0a4-f0972de89c75', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 13000000, 'VND', 'VietQR', 'Completed', 'NASH-4D9FD8-587D', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=13000000&addInfo=NASH-4D9FD8-587D&accountName=VO%20TUAN%20HUNG', '2026-11-27 09:54:27.882663+00', '2026-11-28 09:54:27.882663+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('f1c2c490-ae05-4efe-84c8-d49016381c38', '2da7aa86-1a48-4e58-ad28-08cde08a6450', 'f86adaec-7f33-4d3c-a631-6cfbccb070fa', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 24000000, 'VND', 'VietQR', 'Completed', 'NASH-2DA7AA-F86A', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=24000000&addInfo=NASH-2DA7AA-F86A&accountName=VO%20TUAN%20HUNG', '2026-11-24 09:54:27.882132+00', '2026-11-25 09:54:27.882132+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('f417ab67-6a88-42c1-b37e-c21011d41f70', '3d0cac36-7a25-4dd4-abf8-020590655c3f', 'add6778b-b97c-4900-a5a0-1251d1a2aee9', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 16000000, 'VND', 'VietQR', 'Completed', 'NASH-3D0CAC-ADD6', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=16000000&addInfo=NASH-3D0CAC-ADD6&accountName=VO%20TUAN%20HUNG', '2026-12-05 09:54:27.882716+00', '2026-12-06 09:54:27.882716+00');
INSERT INTO public."PaymentTransactions" ("Id", "ContractId", "MilestoneId", "PayerId", "PayeeId", "Amount", "Currency", "PaymentMethod", "Status", "TransactionCode", "QrUrl", "CreatedAt", "CompletedAt") VALUES ('fb97d502-f58e-448b-bcc7-90d3b8771007', '1069f830-f8de-4ef8-bb10-09472c684c13', '78682d3f-71dd-46a4-894f-efc07cf242ff', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 27500000, 'VND', 'VietQR', 'Pending', 'NASH-1069F8-7868', 'https://img.vietqr.io/image/970422-0987654321-compact2.png?amount=27500000&addInfo=NASH-1069F8-7868&accountName=VO%20TUAN%20HUNG', '2026-11-27 09:54:27.881995+00', NULL);


--
-- Data for Name: PortfolioItems; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."PortfolioItems" ("Id", "FreelancerProfileId", "Title", "Role", "Description", "LiveUrl", "RepoUrl", "TechStackJson", "ImageUrlsJson", "CompletedAt", "CreatedAt") VALUES ('0092c42e-5bc9-4b08-9d4c-7bcef53a9625', '275723df-a948-4737-a14b-1fc303fb9e50', 'Dashboard Phân tích Dữ liệu Thời gian thực', 'Frontend Architect', 'Thiết kế và triển khai hoàn chỉnh dashboard phân tích dữ liệu thời gian thực, đảm bảo hiệu năng cao, bảo mật phân quyền chặt chẽ và độ ổn định 99.9% trên môi trường production.', 'https://demo.nash.vn/portfolio-6', 'https://github.com/votuanhung-dev/project-6', '["Next.js","Tailwind","TypeScript"]', '[]', NULL, '2026-11-29 09:54:27.276335+00');
INSERT INTO public."PortfolioItems" ("Id", "FreelancerProfileId", "Title", "Role", "Description", "LiveUrl", "RepoUrl", "TechStackJson", "ImageUrlsJson", "CompletedAt", "CreatedAt") VALUES ('30cfd2d4-2da2-4d30-95f9-2aba5876e4cc', '275723df-a948-4737-a14b-1fc303fb9e50', 'Hệ thống Kiểm định Kỹ năng Trực tuyến', 'System Architect', 'Thiết kế và triển khai hoàn chỉnh hệ thống kiểm định kỹ năng trực tuyến, đảm bảo hiệu năng cao, bảo mật phân quyền chặt chẽ và độ ổn định 99.9% trên môi trường production.', 'https://demo.nash.vn/portfolio-8', 'https://github.com/votuanhung-dev/project-8', '["C#","xUnit","PostgreSQL"]', '[]', NULL, '2026-11-29 09:54:27.276416+00');
INSERT INTO public."PortfolioItems" ("Id", "FreelancerProfileId", "Title", "Role", "Description", "LiveUrl", "RepoUrl", "TechStackJson", "ImageUrlsJson", "CompletedAt", "CreatedAt") VALUES ('32413ec7-0f14-4414-9fa2-9662f5a5f2f7', '275723df-a948-4737-a14b-1fc303fb9e50', 'Ứng dụng Đặt lịch Khám bệnh TeleMed', 'Fullstack Engineer', 'Thiết kế và triển khai hoàn chỉnh ứng dụng đặt lịch khám bệnh telemed, đảm bảo hiệu năng cao, bảo mật phân quyền chặt chẽ và độ ổn định 99.9% trên môi trường production.', 'https://demo.nash.vn/portfolio-4', 'https://github.com/votuanhung-dev/project-4', '["React","Node.js","AWS"]', '[]', NULL, '2026-11-29 09:54:27.276229+00');
INSERT INTO public."PortfolioItems" ("Id", "FreelancerProfileId", "Title", "Role", "Description", "LiveUrl", "RepoUrl", "TechStackJson", "ImageUrlsJson", "CompletedAt", "CreatedAt") VALUES ('3b39b2f7-6606-4f96-9183-8e60d74ac6a1', '275723df-a948-4737-a14b-1fc303fb9e50', 'Hệ thống CRM & Email Automation', 'Backend Engineer', 'Thiết kế và triển khai hoàn chỉnh hệ thống crm & email automation, đảm bảo hiệu năng cao, bảo mật phân quyền chặt chẽ và độ ổn định 99.9% trên môi trường production.', 'https://demo.nash.vn/portfolio-5', 'https://github.com/votuanhung-dev/project-5', '["C#","Hangfire","PostgreSQL"]', '[]', NULL, '2026-11-29 09:54:27.276276+00');
INSERT INTO public."PortfolioItems" ("Id", "FreelancerProfileId", "Title", "Role", "Description", "LiveUrl", "RepoUrl", "TechStackJson", "ImageUrlsJson", "CompletedAt", "CreatedAt") VALUES ('3d6a2b3f-29e7-4b45-a410-f308d413e915', '275723df-a948-4737-a14b-1fc303fb9e50', 'Hệ thống Thanh toán VietQR Doanh nghiệp', 'Lead Backend Architect', 'Thiết kế và triển khai hoàn chỉnh hệ thống thanh toán vietqr doanh nghiệp, đảm bảo hiệu năng cao, bảo mật phân quyền chặt chẽ và độ ổn định 99.9% trên môi trường production.', 'https://demo.nash.vn/portfolio-1', 'https://github.com/votuanhung-dev/project-1', '[".NET 8","PostgreSQL","Redis"]', '[]', NULL, '2026-11-29 09:54:27.245444+00');
INSERT INTO public."PortfolioItems" ("Id", "FreelancerProfileId", "Title", "Role", "Description", "LiveUrl", "RepoUrl", "TechStackJson", "ImageUrlsJson", "CompletedAt", "CreatedAt") VALUES ('3e4a75ae-da72-421b-9087-e33e51834240', '275723df-a948-4737-a14b-1fc303fb9e50', 'Nền tảng Quản lý Kho vận Logistics', 'Tech Lead', 'Thiết kế và triển khai hoàn chỉnh nền tảng quản lý kho vận logistics, đảm bảo hiệu năng cao, bảo mật phân quyền chặt chẽ và độ ổn định 99.9% trên môi trường production.', 'https://demo.nash.vn/portfolio-3', 'https://github.com/votuanhung-dev/project-3', '[".NET","Docker","PostgreSQL"]', '[]', NULL, '2026-11-29 09:54:27.276183+00');
INSERT INTO public."PortfolioItems" ("Id", "FreelancerProfileId", "Title", "Role", "Description", "LiveUrl", "RepoUrl", "TechStackJson", "ImageUrlsJson", "CompletedAt", "CreatedAt") VALUES ('452254fa-db76-4606-a2c1-b758535bcbfc', '275723df-a948-4737-a14b-1fc303fb9e50', 'Cổng Thương mại Điện tử B2B VietSupply', 'Senior Fullstack Developer', 'Thiết kế và triển khai hoàn chỉnh cổng thương mại điện tử b2b vietsupply, đảm bảo hiệu năng cao, bảo mật phân quyền chặt chẽ và độ ổn định 99.9% trên môi trường production.', 'https://demo.nash.vn/portfolio-2', 'https://github.com/votuanhung-dev/project-2', '["Next.js","TypeScript","ASP.NET Core"]', '[]', NULL, '2026-11-29 09:54:27.276055+00');
INSERT INTO public."PortfolioItems" ("Id", "FreelancerProfileId", "Title", "Role", "Description", "LiveUrl", "RepoUrl", "TechStackJson", "ImageUrlsJson", "CompletedAt", "CreatedAt") VALUES ('8d3c4ea0-cc7f-4d48-b626-b37fb474c90e', '275723df-a948-4737-a14b-1fc303fb9e50', 'Nền tảng Quản trị Nhân sự HRM Cloud', 'Senior Software Engineer', 'Thiết kế và triển khai hoàn chỉnh nền tảng quản trị nhân sự hrm cloud, đảm bảo hiệu năng cao, bảo mật phân quyền chặt chẽ và độ ổn định 99.9% trên môi trường production.', 'https://demo.nash.vn/portfolio-10', 'https://github.com/votuanhung-dev/project-10', '["Next.js","C#","Kubernetes"]', '[]', NULL, '2026-11-29 09:54:27.276506+00');
INSERT INTO public."PortfolioItems" ("Id", "FreelancerProfileId", "Title", "Role", "Description", "LiveUrl", "RepoUrl", "TechStackJson", "ImageUrlsJson", "CompletedAt", "CreatedAt") VALUES ('ae685806-de9e-4dda-9275-c08c90740bc1', '275723df-a948-4737-a14b-1fc303fb9e50', 'Cổng Đào tạo Trực tuyến EdTech Pro', 'Fullstack Developer', 'Thiết kế và triển khai hoàn chỉnh cổng đào tạo trực tuyến edtech pro, đảm bảo hiệu năng cao, bảo mật phân quyền chặt chẽ và độ ổn định 99.9% trên môi trường production.', 'https://demo.nash.vn/portfolio-7', 'https://github.com/votuanhung-dev/project-7', '["React",".NET 8","Docker"]', '[]', NULL, '2026-11-29 09:54:27.276377+00');
INSERT INTO public."PortfolioItems" ("Id", "FreelancerProfileId", "Title", "Role", "Description", "LiveUrl", "RepoUrl", "TechStackJson", "ImageUrlsJson", "CompletedAt", "CreatedAt") VALUES ('d1aa1032-45c3-4c6a-8b0a-27ce9cb2e537', '275723df-a948-4737-a14b-1fc303fb9e50', 'Ứng dụng Quản lý Tài chính Cá nhân FinTrack', 'Mobile & API Developer', 'Thiết kế và triển khai hoàn chỉnh ứng dụng quản lý tài chính cá nhân fintrack, đảm bảo hiệu năng cao, bảo mật phân quyền chặt chẽ và độ ổn định 99.9% trên môi trường production.', 'https://demo.nash.vn/portfolio-9', 'https://github.com/votuanhung-dev/project-9', '["Flutter",".NET","Redis"]', '[]', NULL, '2026-11-29 09:54:27.276464+00');


--
-- Data for Name: ProjectSkillRequirements; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('045c195e-ccc2-4ecf-9a71-370b6de75d4c', '36bb8f4e-c9cd-4018-97e6-ad70565167d1', '543d0bd5-13b8-4406-982f-41a39360814c', false, 2);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('0b74a045-340c-44ae-8141-ad541efb544b', '7c7fb108-ef59-487a-87a1-333123fa0091', 'a7717e3e-029a-4e16-a315-80f3866cfba4', false, 2);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('0f2c0114-705d-425a-aa09-28a025636da0', 'ce65af39-46fb-4b0f-991c-6be2851dd28c', '543d0bd5-13b8-4406-982f-41a39360814c', true, 3);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('473a728e-af76-46cc-bade-468780001ca7', '02f87caa-7940-487b-8742-b27d3372b79b', '004b1062-9c8a-4103-a1d7-4a9ef40dd272', false, 2);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('54c44c3e-f2bd-41c7-9d40-c1011921c195', 'fba827d7-135a-4dd2-8f3c-f1b2e663004c', '9e26bc79-a638-4870-a50a-d6ad508c24be', true, 3);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('628dbc62-6dff-4cbe-9edb-aef019a6b3aa', 'aa22e32d-bb4c-47a0-b23e-5c58f743ebcd', '3e6b4840-41ca-4902-aa0e-d780af8e5521', false, 2);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('6be8a0b1-c165-4e1c-bd70-43d18b857028', '7314cf85-e5a9-4172-990a-e5afcbb7819d', '5fa12cf1-1a1c-473e-90df-d9d71603368d', true, 3);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('70bcd5fd-af89-4f87-99d5-ffae2734cce3', '7314cf85-e5a9-4172-990a-e5afcbb7819d', '4059abb0-3c35-44ad-85c0-6a6825f6863c', false, 2);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('8bfc6975-2eea-4f48-90fc-1b1fa56c0f43', 'c8f5b05d-807a-463b-9f49-4faf38b5df52', '4059abb0-3c35-44ad-85c0-6a6825f6863c', false, 2);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('9c9062c8-b81c-4480-8571-e234deebbce6', 'aa22e32d-bb4c-47a0-b23e-5c58f743ebcd', 'a7717e3e-029a-4e16-a315-80f3866cfba4', true, 3);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('a36e3001-7626-4f34-92bd-cfb0c63c6379', '6995ae93-b1cb-4063-9800-0bcc71559949', '7c834ecf-da08-4801-a6bb-e9422fc63227', true, 3);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('b6e936eb-1bc4-43e8-a298-a14c6dc5591e', '02f87caa-7940-487b-8742-b27d3372b79b', '9400e4df-f765-4b8f-bb88-1264cc03d86b', true, 3);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('b8a65181-2fb1-48da-99d9-16e2613ba827', 'c8f5b05d-807a-463b-9f49-4faf38b5df52', '3e6b4840-41ca-4902-aa0e-d780af8e5521', true, 3);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('ba5c93d6-3922-4b4f-83b6-a74c96fbea5e', '9135869e-edbd-41e6-b3b0-dfebd28e5c4b', 'f1d592a4-b68b-4620-932e-3083af1cd9e2', false, 2);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('bda69ee7-49e1-4bb5-9524-1ee8600da592', '7c7fb108-ef59-487a-87a1-333123fa0091', 'f1d592a4-b68b-4620-932e-3083af1cd9e2', true, 3);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('c2a9092d-ba62-4651-865d-23925bdd5992', 'acc9250e-b639-4302-abef-9137261b8991', 'a7717e3e-029a-4e16-a315-80f3866cfba4', true, 3);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('cab38b11-ce88-4f55-92fa-c9b4d234c718', 'acc9250e-b639-4302-abef-9137261b8991', '3e6b4840-41ca-4902-aa0e-d780af8e5521', false, 2);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('d75e21d8-cb5a-4946-928f-878b7229719d', 'fba827d7-135a-4dd2-8f3c-f1b2e663004c', '3e6b4840-41ca-4902-aa0e-d780af8e5521', false, 2);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('e1da6481-5614-4d6f-a1ab-2559449d8050', 'ce65af39-46fb-4b0f-991c-6be2851dd28c', 'f7abd51f-8d74-4f96-a8cd-d8af291aa7cc', false, 2);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('e243d71d-789d-40ff-8b07-d03e28871661', '36bb8f4e-c9cd-4018-97e6-ad70565167d1', '94eeb8cf-365a-4686-9c4d-4c9f9739f63d', true, 3);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('e666776d-3f3d-4096-b252-1bf2755d52da', 'aeacea35-6408-4c79-aa4c-0270f6b13c16', 'a7717e3e-029a-4e16-a315-80f3866cfba4', true, 3);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('f055b237-9749-4b8d-b65b-208de89f9276', 'aeacea35-6408-4c79-aa4c-0270f6b13c16', '3e6b4840-41ca-4902-aa0e-d780af8e5521', false, 2);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('f4cf1241-92a2-4c91-95a4-c592514bfe69', '9135869e-edbd-41e6-b3b0-dfebd28e5c4b', 'a7717e3e-029a-4e16-a315-80f3866cfba4', true, 3);
INSERT INTO public."ProjectSkillRequirements" ("Id", "ProjectId", "SkillId", "IsMandatory", "MinimumExperienceYears") VALUES ('f571479a-52dd-432a-8c4f-6d2179df496f', '6995ae93-b1cb-4063-9800-0bcc71559949', 'f1d592a4-b68b-4620-932e-3083af1cd9e2', false, 2);


--
-- Data for Name: Projects; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Projects" ("Id", "ClientId", "Title", "Description", "BudgetMin", "BudgetMax", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt", "Category", "ExperienceLevel", "FileAttachmentsJson", "HourlyRateMax", "HourlyRateMin", "LocationPreference", "PreferredLanguage", "PricingType", "Scope", "SubCategory") VALUES ('02f87caa-7940-487b-8742-b27d3372b79b', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Xây dựng Ứng dụng Theo dõi Đơn hàng Đa nền tảng Flutter', 'Dự án trọng điểm thuộc mảng Mobile Development. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.', 40000000, 60000000, '2026-11-21 09:54:27.601885+00', '2027-02-02 09:54:27.601885+00', 3, '2026-11-16 09:54:27.601885+00', '2026-11-29 09:54:27.601884+00', 'Mobile Development', 2, '[]', NULL, NULL, 'Remote / TP.HCM', 'Tiếng Việt & Tiếng Anh', 0, 1, 'Mobile Development');
INSERT INTO public."Projects" ("Id", "ClientId", "Title", "Description", "BudgetMin", "BudgetMax", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt", "Category", "ExperienceLevel", "FileAttachmentsJson", "HourlyRateMax", "HourlyRateMin", "LocationPreference", "PreferredLanguage", "PricingType", "Scope", "SubCategory") VALUES ('36bb8f4e-c9cd-4018-97e6-ad70565167d1', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Nâng cấp Hệ thống Microservice Thanh toán bằng Golang', 'Dự án trọng điểm thuộc mảng IT & Software. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.', 50000000, 75000000, '2026-11-24 09:54:27.601897+00', '2027-02-17 09:54:27.601897+00', 4, '2026-11-19 09:54:27.601897+00', '2026-11-29 09:54:27.601889+00', 'IT & Software', 2, '[]', NULL, NULL, 'Remote / TP.HCM', 'Tiếng Việt & Tiếng Anh', 0, 1, 'IT & Software');
INSERT INTO public."Projects" ("Id", "ClientId", "Title", "Description", "BudgetMin", "BudgetMax", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt", "Category", "ExperienceLevel", "FileAttachmentsJson", "HourlyRateMax", "HourlyRateMin", "LocationPreference", "PreferredLanguage", "PricingType", "Scope", "SubCategory") VALUES ('6995ae93-b1cb-4063-9800-0bcc71559949', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Phát triển Dịch vụ Xử lý Dữ liệu Python & FastAPI', 'Dự án trọng điểm thuộc mảng AI & Data Science. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.', 22000000, 32000000, '2026-11-22 09:54:27.601886+00', '2027-02-07 09:54:27.601886+00', 4, '2026-11-17 09:54:27.601886+00', '2026-11-29 09:54:27.601886+00', 'AI & Data Science', 2, '[]', NULL, NULL, 'Remote / TP.HCM', 'Tiếng Việt & Tiếng Anh', 0, 1, 'AI & Data Science');
INSERT INTO public."Projects" ("Id", "ClientId", "Title", "Description", "BudgetMin", "BudgetMax", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt", "Category", "ExperienceLevel", "FileAttachmentsJson", "HourlyRateMax", "HourlyRateMin", "LocationPreference", "PreferredLanguage", "PricingType", "Scope", "SubCategory") VALUES ('7314cf85-e5a9-4172-990a-e5afcbb7819d', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Xây dựng Bộ Test Tự động E2E với Playwright', 'Dự án trọng điểm thuộc mảng QA & Automation. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.', 15000000, 22000000, '2026-11-23 09:54:27.601888+00', '2027-02-12 09:54:27.601888+00', 4, '2026-11-18 09:54:27.601888+00', '2026-11-29 09:54:27.601887+00', 'QA & Automation', 2, '[]', NULL, NULL, 'Remote / TP.HCM', 'Tiếng Việt & Tiếng Anh', 0, 2, 'QA & Automation');
INSERT INTO public."Projects" ("Id", "ClientId", "Title", "Description", "BudgetMin", "BudgetMax", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt", "Category", "ExperienceLevel", "FileAttachmentsJson", "HourlyRateMax", "HourlyRateMin", "LocationPreference", "PreferredLanguage", "PricingType", "Scope", "SubCategory") VALUES ('7c7fb108-ef59-487a-87a1-333123fa0091', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Tối ưu Hiệu năng Cơ sở dữ liệu PostgreSQL cho Hệ thống ERP', 'Dự án trọng điểm thuộc mảng IT & Software. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.', NULL, NULL, '2026-11-16 09:54:27.601875+00', '2027-01-08 09:54:27.601875+00', 2, '2026-11-11 09:54:27.601875+00', '2026-11-29 09:54:27.601875+00', 'IT & Software', 2, '[]', 650000, 400000, 'Remote / TP.HCM', 'Tiếng Việt & Tiếng Anh', 1, 1, 'IT & Software');
INSERT INTO public."Projects" ("Id", "ClientId", "Title", "Description", "BudgetMin", "BudgetMax", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt", "Category", "ExperienceLevel", "FileAttachmentsJson", "HourlyRateMax", "HourlyRateMin", "LocationPreference", "PreferredLanguage", "PricingType", "Scope", "SubCategory") VALUES ('9135869e-edbd-41e6-b3b0-dfebd28e5c4b', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Phát triển API Đặt lịch & Thông báo Thời gian thực', 'Dự án trọng điểm thuộc mảng IT & Software. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.', 25000000, 38000000, '2026-11-19 09:54:27.601882+00', '2027-01-23 09:54:27.601882+00', 3, '2026-11-14 09:54:27.601882+00', '2026-11-29 09:54:27.601881+00', 'IT & Software', 2, '[]', NULL, NULL, 'Remote / TP.HCM', 'Tiếng Việt & Tiếng Anh', 0, 1, 'IT & Software');
INSERT INTO public."Projects" ("Id", "ClientId", "Title", "Description", "BudgetMin", "BudgetMax", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt", "Category", "ExperienceLevel", "FileAttachmentsJson", "HourlyRateMax", "HourlyRateMin", "LocationPreference", "PreferredLanguage", "PricingType", "Scope", "SubCategory") VALUES ('aa22e32d-bb4c-47a0-b23e-5c58f743ebcd', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Xây dựng Cổng Thanh toán VietQR & Đối soát Tự động', 'Dự án trọng điểm thuộc mảng IT & Software. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.', 35000000, 55000000, '2026-11-14 09:54:27.601625+00', '2026-12-29 09:54:27.601667+00', 2, '2026-11-09 09:54:27.601738+00', '2026-11-29 09:54:27.601055+00', 'IT & Software', 2, '[]', NULL, NULL, 'Remote / TP.HCM', 'Tiếng Việt & Tiếng Anh', 0, 2, 'IT & Software');
INSERT INTO public."Projects" ("Id", "ClientId", "Title", "Description", "BudgetMin", "BudgetMax", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt", "Category", "ExperienceLevel", "FileAttachmentsJson", "HourlyRateMax", "HourlyRateMin", "LocationPreference", "PreferredLanguage", "PricingType", "Scope", "SubCategory") VALUES ('acc9250e-b639-4302-abef-9137261b8991', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Xây dựng Hệ thống CRM & Tự động hóa Email Doanh nghiệp', 'Dự án trọng điểm thuộc mảng Web & Fullstack. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.', 45000000, 65000000, '2026-11-18 09:54:27.601878+00', '2027-01-18 09:54:27.601878+00', 3, '2026-11-13 09:54:27.601878+00', '2026-11-29 09:54:27.601878+00', 'Web & Fullstack', 2, '[]', NULL, NULL, 'Remote / TP.HCM', 'Tiếng Việt & Tiếng Anh', 0, 1, 'Web & Fullstack');
INSERT INTO public."Projects" ("Id", "ClientId", "Title", "Description", "BudgetMin", "BudgetMax", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt", "Category", "ExperienceLevel", "FileAttachmentsJson", "HourlyRateMax", "HourlyRateMin", "LocationPreference", "PreferredLanguage", "PricingType", "Scope", "SubCategory") VALUES ('aeacea35-6408-4c79-aa4c-0270f6b13c16', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Phác thảo Kiến trúc Cổng Khách hàng Doanh nghiệp (Draft)', 'Dự án trọng điểm thuộc mảng Web & Fullstack. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.', 30000000, 40000000, '2026-11-25 09:54:27.601898+00', '2027-02-22 09:54:27.601899+00', 1, '2026-11-20 09:54:27.601899+00', '2026-11-29 09:54:27.601898+00', 'Web & Fullstack', 2, '[]', NULL, NULL, 'Remote / TP.HCM', 'Tiếng Việt & Tiếng Anh', 0, 1, 'Web & Fullstack');
INSERT INTO public."Projects" ("Id", "ClientId", "Title", "Description", "BudgetMin", "BudgetMax", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt", "Category", "ExperienceLevel", "FileAttachmentsJson", "HourlyRateMax", "HourlyRateMin", "LocationPreference", "PreferredLanguage", "PricingType", "Scope", "SubCategory") VALUES ('c8f5b05d-807a-463b-9f49-4faf38b5df52', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Phát triển Dashboard Quản trị SaaS bằng Next.js & TypeScript', 'Dự án trọng điểm thuộc mảng Web & Fullstack. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.', 28000000, 42000000, '2026-11-15 09:54:27.601873+00', '2027-01-03 09:54:27.601873+00', 2, '2026-11-10 09:54:27.601873+00', '2026-11-29 09:54:27.601861+00', 'Web & Fullstack', 2, '[]', NULL, NULL, 'Remote / TP.HCM', 'Tiếng Việt & Tiếng Anh', 0, 1, 'Web & Fullstack');
INSERT INTO public."Projects" ("Id", "ClientId", "Title", "Description", "BudgetMin", "BudgetMax", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt", "Category", "ExperienceLevel", "FileAttachmentsJson", "HourlyRateMax", "HourlyRateMin", "LocationPreference", "PreferredLanguage", "PricingType", "Scope", "SubCategory") VALUES ('ce65af39-46fb-4b0f-991c-6be2851dd28c', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Triển khai Cụm Kubernetes & CI/CD Production trên AWS', 'Dự án trọng điểm thuộc mảng Cloud & DevOps. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.', 30000000, 48000000, '2026-11-17 09:54:27.601877+00', '2027-01-13 09:54:27.601877+00', 2, '2026-11-12 09:54:27.601877+00', '2026-11-29 09:54:27.601877+00', 'Cloud & DevOps', 2, '[]', NULL, NULL, 'Remote / TP.HCM', 'Tiếng Việt & Tiếng Anh', 0, 2, 'Cloud & DevOps');
INSERT INTO public."Projects" ("Id", "ClientId", "Title", "Description", "BudgetMin", "BudgetMax", "StartDate", "EndDate", "Status", "CreatedAt", "UpdatedAt", "Category", "ExperienceLevel", "FileAttachmentsJson", "HourlyRateMax", "HourlyRateMin", "LocationPreference", "PreferredLanguage", "PricingType", "Scope", "SubCategory") VALUES ('fba827d7-135a-4dd2-8f3c-f1b2e663004c', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'Thiết kế Design System & Giao diện Mobile App trên Figma', 'Dự án trọng điểm thuộc mảng UI/UX & Design. Yêu cầu kiến trúc rõ ràng, code sạch, có tài liệu hướng dẫn bàn giao và kiểm thử đầy đủ theo từng cột mốc nghiệm thu.', 18000000, 26000000, '2026-11-20 09:54:27.601883+00', '2027-01-28 09:54:27.601883+00', 3, '2026-11-15 09:54:27.601883+00', '2026-11-29 09:54:27.601883+00', 'UI/UX & Design', 2, '[]', NULL, NULL, 'Remote / TP.HCM', 'Tiếng Việt & Tiếng Anh', 0, 2, 'UI/UX & Design');


--
-- Data for Name: Reviews; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Reviews" ("Id", "ContractId", "ReviewerId", "RevieweeId", "Rating", "Comment", "CreatedAt") VALUES ('1ef5e3bc-0360-4af5-be6a-1b73972da0a1', 'cb884ae2-4950-4ba4-8b60-acc076dc51a7', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 5, 'Khách hàng mô tả yêu cầu chi tiết, nghiệm thu minh bạch và thanh toán VietQR nhanh chóng.', '2026-12-04 09:54:27.882687+00');
INSERT INTO public."Reviews" ("Id", "ContractId", "ReviewerId", "RevieweeId", "Rating", "Comment", "CreatedAt") VALUES ('31e2181a-8751-4110-a938-a6adeb2681dd', '926b899c-816c-4fef-8132-3396dfd9b6f6', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 5, 'Khách hàng mô tả yêu cầu chi tiết, nghiệm thu minh bạch và thanh toán VietQR nhanh chóng.', '2026-12-02 09:54:27.88264+00');
INSERT INTO public."Reviews" ("Id", "ContractId", "ReviewerId", "RevieweeId", "Rating", "Comment", "CreatedAt") VALUES ('3f980b59-c667-4491-b503-5cb359c85beb', 'f30f6a33-48d7-4b05-8560-89d77cfb5828', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 5, 'Khách hàng mô tả yêu cầu chi tiết, nghiệm thu minh bạch và thanh toán VietQR nhanh chóng.', '2026-12-06 09:54:27.882745+00');
INSERT INTO public."Reviews" ("Id", "ContractId", "ReviewerId", "RevieweeId", "Rating", "Comment", "CreatedAt") VALUES ('475f3b37-20f7-4644-b74e-f28088dab2bf', '3d0cac36-7a25-4dd4-abf8-020590655c3f', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 5, 'Khách hàng mô tả yêu cầu chi tiết, nghiệm thu minh bạch và thanh toán VietQR nhanh chóng.', '2026-12-05 09:54:27.882719+00');
INSERT INTO public."Reviews" ("Id", "ContractId", "ReviewerId", "RevieweeId", "Rating", "Comment", "CreatedAt") VALUES ('5c746d1d-18ea-4d9d-8677-f8a73a1ba718', 'f30f6a33-48d7-4b05-8560-89d77cfb5828', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 5, 'Chất lượng bàn giao xuất sắc, trao đổi rõ ràng và đúng tiến độ cam kết.', '2026-12-05 09:54:27.882744+00');
INSERT INTO public."Reviews" ("Id", "ContractId", "ReviewerId", "RevieweeId", "Rating", "Comment", "CreatedAt") VALUES ('6a0fa8ac-ccf8-45c9-820b-5aa7a2d3e1d3', '3d0cac36-7a25-4dd4-abf8-020590655c3f', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 5, 'Chất lượng bàn giao xuất sắc, trao đổi rõ ràng và đúng tiến độ cam kết.', '2026-12-04 09:54:27.882718+00');
INSERT INTO public."Reviews" ("Id", "ContractId", "ReviewerId", "RevieweeId", "Rating", "Comment", "CreatedAt") VALUES ('76b66319-4864-4454-b620-f7cf3b8c9164', '926b899c-816c-4fef-8132-3396dfd9b6f6', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 5, 'Chất lượng bàn giao xuất sắc, trao đổi rõ ràng và đúng tiến độ cam kết.', '2026-12-01 09:54:27.882571+00');
INSERT INTO public."Reviews" ("Id", "ContractId", "ReviewerId", "RevieweeId", "Rating", "Comment", "CreatedAt") VALUES ('97d76000-40bd-4d97-bbb8-c7eb5d2f9732', '4d9fd88c-619e-4469-8fe0-565bc1b9c500', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 5, 'Chất lượng bàn giao xuất sắc, trao đổi rõ ràng và đúng tiến độ cam kết.', '2026-12-02 09:54:27.882668+00');
INSERT INTO public."Reviews" ("Id", "ContractId", "ReviewerId", "RevieweeId", "Rating", "Comment", "CreatedAt") VALUES ('9bac7394-9539-49ef-8523-5e5bd5f5297d', '4d9fd88c-619e-4469-8fe0-565bc1b9c500', 'ee38487e-382e-4f04-a348-de05df68056e', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 5, 'Khách hàng mô tả yêu cầu chi tiết, nghiệm thu minh bạch và thanh toán VietQR nhanh chóng.', '2026-12-03 09:54:27.882669+00');
INSERT INTO public."Reviews" ("Id", "ContractId", "ReviewerId", "RevieweeId", "Rating", "Comment", "CreatedAt") VALUES ('dbb1dc9a-f4b9-4e8b-96e5-31b811b380da', 'cb884ae2-4950-4ba4-8b60-acc076dc51a7', 'e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'ee38487e-382e-4f04-a348-de05df68056e', 5, 'Chất lượng bàn giao xuất sắc, trao đổi rõ ràng và đúng tiến độ cam kết.', '2026-12-03 09:54:27.882686+00');


--
-- Data for Name: SkillTestAttempts; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."SkillTestAttempts" ("Id", "UserId", "SkillTestId", "Status", "UserAnswersJson", "Score", "StartedAt", "SubmittedAt") VALUES ('0069be3d-d55c-48a4-ae3d-964d68171fb3', 'ee38487e-382e-4f04-a348-de05df68056e', '393053ff-e225-4a12-8939-78eb91fb0f93', 3, '{"0":0,"1":1,"2":0,"3":2,"4":1}', 92, '2026-11-09 09:54:27.48255+00', '2026-11-09 10:05:27.48255+00');
INSERT INTO public."SkillTestAttempts" ("Id", "UserId", "SkillTestId", "Status", "UserAnswersJson", "Score", "StartedAt", "SubmittedAt") VALUES ('2b08533c-087b-4f33-ba34-c2b960101293', 'ee38487e-382e-4f04-a348-de05df68056e', '87fb6e52-4bc7-42e6-bdcc-99f034f54b81', 3, '{"0":0,"1":1,"2":0,"3":2,"4":1}', 92, '2026-11-09 09:54:27.482556+00', '2026-11-09 10:05:27.482556+00');
INSERT INTO public."SkillTestAttempts" ("Id", "UserId", "SkillTestId", "Status", "UserAnswersJson", "Score", "StartedAt", "SubmittedAt") VALUES ('3907aeaf-770f-40b6-ba2f-0f6a87de0473', 'ee38487e-382e-4f04-a348-de05df68056e', 'bc650b89-4ca1-40b8-b8a5-ba2d4f97e17c', 3, '{"0":0,"1":1,"2":0,"3":2,"4":1}', 92, '2026-11-09 09:54:27.481473+00', '2026-11-09 10:05:27.481562+00');
INSERT INTO public."SkillTestAttempts" ("Id", "UserId", "SkillTestId", "Status", "UserAnswersJson", "Score", "StartedAt", "SubmittedAt") VALUES ('48cb9a94-b046-4f76-b2e8-50fa1a682821', 'ee38487e-382e-4f04-a348-de05df68056e', 'cab29189-c0e1-43b8-84b3-efe45fe1cde7', 3, '{"0":0,"1":1,"2":0,"3":2,"4":1}', 92, '2026-11-09 09:54:27.482526+00', '2026-11-09 10:05:27.482526+00');
INSERT INTO public."SkillTestAttempts" ("Id", "UserId", "SkillTestId", "Status", "UserAnswersJson", "Score", "StartedAt", "SubmittedAt") VALUES ('518f1fc8-f740-4e18-8206-02874af5a11b', 'ee38487e-382e-4f04-a348-de05df68056e', 'c5dd7c1d-e4a0-4722-b8f1-ae4c4bbac640', 3, '{"0":0,"1":1,"2":0,"3":2,"4":1}', 92, '2026-11-09 09:54:27.482553+00', '2026-11-09 10:05:27.482553+00');
INSERT INTO public."SkillTestAttempts" ("Id", "UserId", "SkillTestId", "Status", "UserAnswersJson", "Score", "StartedAt", "SubmittedAt") VALUES ('5d828e35-2a8f-4231-b1c9-46139ecbb1fb', 'ee38487e-382e-4f04-a348-de05df68056e', 'e0981fc0-ba87-427b-8241-dd4952a09dda', 3, '{"0":0,"1":1,"2":0,"3":2,"4":1}', 92, '2026-11-09 09:54:27.482537+00', '2026-11-09 10:05:27.482538+00');
INSERT INTO public."SkillTestAttempts" ("Id", "UserId", "SkillTestId", "Status", "UserAnswersJson", "Score", "StartedAt", "SubmittedAt") VALUES ('6bb404b1-b4d3-4c54-becb-295bf02ff7f4', 'ee38487e-382e-4f04-a348-de05df68056e', 'f4dc2ba4-2458-49dd-8349-ca7f71620e7b', 3, '{"0":0,"1":1,"2":0,"3":2,"4":1}', 92, '2026-11-09 09:54:27.482535+00', '2026-11-09 10:05:27.482535+00');
INSERT INTO public."SkillTestAttempts" ("Id", "UserId", "SkillTestId", "Status", "UserAnswersJson", "Score", "StartedAt", "SubmittedAt") VALUES ('a3d56157-dc01-49e6-819a-59f58302d847', 'ee38487e-382e-4f04-a348-de05df68056e', '443b8704-e5ba-471b-904c-e7e462de3d4c', 3, '{"0":0,"1":1,"2":0,"3":2,"4":1}', 92, '2026-11-09 09:54:27.482544+00', '2026-11-09 10:05:27.482544+00');
INSERT INTO public."SkillTestAttempts" ("Id", "UserId", "SkillTestId", "Status", "UserAnswersJson", "Score", "StartedAt", "SubmittedAt") VALUES ('c9ad92c2-0500-4fec-9bad-cbba8f033b81', 'ee38487e-382e-4f04-a348-de05df68056e', 'b8974bd2-1ed2-48ce-8935-6b5a7e0d0201', 3, '{"0":0,"1":1,"2":0,"3":2,"4":1}', 92, '2026-11-09 09:54:27.482532+00', '2026-11-09 10:05:27.482532+00');
INSERT INTO public."SkillTestAttempts" ("Id", "UserId", "SkillTestId", "Status", "UserAnswersJson", "Score", "StartedAt", "SubmittedAt") VALUES ('e5690d02-bb6e-417d-a0c1-57667e4ec229', 'ee38487e-382e-4f04-a348-de05df68056e', '4e864d1e-a88c-4d58-b998-db40b7d9c665', 3, '{"0":0,"1":1,"2":0,"3":2,"4":1}', 92, '2026-11-09 09:54:27.482547+00', '2026-11-09 10:05:27.482547+00');


--
-- Data for Name: SkillTests; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."SkillTests" ("Id", "SkillId", "Title", "Version", "PassingScore", "TimeLimitMinutes", "TasksJson", "Status", "CreatedAt") VALUES ('1a73b51b-cef4-4bf9-8662-fb4ddc36a270', '94eeb8cf-365a-4686-9c4d-4c9f9739f63d', 'Bài kiểm tra năng lực Go (Golang)', 'v1.0', 80, 15, '[{"question":"Trong d\u1EF1 \u00E1n th\u1EF1c t\u1EBF v\u1EDBi Go (Golang), y\u1EBFu t\u1ED1 n\u00E0o quan tr\u1ECDng nh\u1EA5t \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o kh\u1EA3 n\u0103ng b\u1EA3o tr\u00EC l\u00E2u d\u00E0i?","options":["Ph\u00E2n t\u00E1ch tr\u00E1ch nhi\u1EC7m r\u00F5 r\u00E0ng, c\u00F3 ki\u1EC3m th\u1EED t\u1EF1 \u0111\u1ED9ng v\u00E0 t\u00E0i li\u1EC7u chu\u1EA9n","Vi\u1EBFt to\u00E0n b\u1ED9 logic v\u00E0o m\u1ED9t file duy nh\u1EA5t \u0111\u1EC3 d\u1EC5 t\u00ECm","B\u1ECF qua ki\u1EC3m tra l\u1ED7i \u0111\u1EA7u v\u00E0o \u0111\u1EC3 t\u0103ng t\u1ED1c \u0111\u1ED9 code","Kh\u00F4ng s\u1EED d\u1EE5ng qu\u1EA3n l\u00FD phi\u00EAn b\u1EA3n Git"],"answer":0},{"question":"Khi t\u1ED1i \u01B0u hi\u1EC7u n\u0103ng h\u1EC7 th\u1ED1ng s\u1EED d\u1EE5ng Go (Golang), b\u01B0\u1EDBc \u0111\u1EA7u ti\u00EAn n\u00EAn l\u00E0m l\u00E0 g\u00EC?","options":["\u0110o \u0111\u1EA1c, profiling \u0111\u1EC3 x\u00E1c \u0111\u1ECBnh \u0111\u00FAng \u0111i\u1EC3m ngh\u1EBDn (bottleneck)","N\u00E2ng c\u1EA5p ph\u1EA7n c\u1EE9ng t\u1ED1i \u0111a ngay l\u1EADp t\u1EE9c","X\u00F3a b\u1ECF to\u00E0n b\u1ED9 log h\u1EC7 th\u1ED1ng","T\u1EAFt x\u00E1c th\u1EF1c ng\u01B0\u1EDDi d\u00F9ng"],"answer":0},{"question":"Trong quy tr\u00ECnh b\u1EA3o m\u1EADt \u1EE9ng d\u1EE5ng Go (Golang), nguy\u00EAn t\u1EAFc n\u00E0o l\u00E0 b\u1EAFt bu\u1ED9c?","options":["Lu\u00F4n x\u00E1c th\u1EF1c, ph\u00E2n quy\u1EC1n ph\u00EDa server v\u00E0 validate d\u1EEF li\u1EC7u \u0111\u1EA7u v\u00E0o","Tin t\u01B0\u1EDFng ho\u00E0n to\u00E0n d\u1EEF li\u1EC7u g\u1EEDi t\u1EEB tr\u00ECnh duy\u1EC7t","L\u01B0u m\u1EADt kh\u1EA9u d\u1EA1ng plain-text \u0111\u1EC3 d\u1EC5 h\u1ED7 tr\u1EE3","Hardcode kh\u00F3a b\u00ED m\u1EADt l\u00EAn repository c\u00F4ng khai"],"answer":0},{"question":"Khi l\u00E0m vi\u1EC7c nh\u00F3m theo chu\u1EA9n Clean Architecture v\u1EDBi Go (Golang), t\u1EA7ng Domain n\u00EAn ph\u1EE5 thu\u1ED9c v\u00E0o g\u00EC?","options":["Kh\u00F4ng ph\u1EE5 thu\u1ED9c v\u00E0o t\u1EA7ng Infrastructure hay chi ti\u1EBFt framework ngo\u00E0i","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o UI component","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o driver c\u01A1 s\u1EDF d\u1EEF li\u1EC7u","Ph\u1EE5 thu\u1ED9c v\u00E0o c\u1EA5u h\u00ECnh tr\u00ECnh duy\u1EC7t"],"answer":0},{"question":"Tr\u01B0\u1EDBc khi b\u00E0n giao c\u1ED9t m\u1ED1c Go (Golang) cho kh\u00E1ch h\u00E0ng tr\u00EAn NASH, b\u1EA1n c\u1EA7n ki\u1EC3m tra g\u00EC?","options":["Build s\u1EA1ch, ch\u1EA1y pass to\u00E0n b\u1ED9 test v\u00E0 \u0111\u1ED1i chi\u1EBFu \u0111\u1EE7 ti\u00EAu ch\u00ED nghi\u1EC7m thu","Ch\u1EC9 g\u1EEDi \u1EA3nh ch\u1EE5p m\u00E0n h\u00ECnh m\u00E0 kh\u00F4ng ki\u1EC3m tra ch\u1EE9c n\u0103ng","B\u1ECF qua ki\u1EC3m th\u1EED tr\u00EAn d\u1EEF li\u1EC7u bi\u00EAn","Kh\u00F4ng c\u1EA7n ghi ch\u00FA b\u00E0n giao"],"answer":0}]', 1, '2026-11-29 09:54:26.80396+00');
INSERT INTO public."SkillTests" ("Id", "SkillId", "Title", "Version", "PassingScore", "TimeLimitMinutes", "TasksJson", "Status", "CreatedAt") VALUES ('393053ff-e225-4a12-8939-78eb91fb0f93', 'f7abd51f-8d74-4f96-a8cd-d8af291aa7cc', 'Bài kiểm tra năng lực AWS Cloud', 'v1.0', 80, 15, '[{"question":"Trong d\u1EF1 \u00E1n th\u1EF1c t\u1EBF v\u1EDBi AWS Cloud, y\u1EBFu t\u1ED1 n\u00E0o quan tr\u1ECDng nh\u1EA5t \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o kh\u1EA3 n\u0103ng b\u1EA3o tr\u00EC l\u00E2u d\u00E0i?","options":["Ph\u00E2n t\u00E1ch tr\u00E1ch nhi\u1EC7m r\u00F5 r\u00E0ng, c\u00F3 ki\u1EC3m th\u1EED t\u1EF1 \u0111\u1ED9ng v\u00E0 t\u00E0i li\u1EC7u chu\u1EA9n","Vi\u1EBFt to\u00E0n b\u1ED9 logic v\u00E0o m\u1ED9t file duy nh\u1EA5t \u0111\u1EC3 d\u1EC5 t\u00ECm","B\u1ECF qua ki\u1EC3m tra l\u1ED7i \u0111\u1EA7u v\u00E0o \u0111\u1EC3 t\u0103ng t\u1ED1c \u0111\u1ED9 code","Kh\u00F4ng s\u1EED d\u1EE5ng qu\u1EA3n l\u00FD phi\u00EAn b\u1EA3n Git"],"answer":0},{"question":"Khi t\u1ED1i \u01B0u hi\u1EC7u n\u0103ng h\u1EC7 th\u1ED1ng s\u1EED d\u1EE5ng AWS Cloud, b\u01B0\u1EDBc \u0111\u1EA7u ti\u00EAn n\u00EAn l\u00E0m l\u00E0 g\u00EC?","options":["\u0110o \u0111\u1EA1c, profiling \u0111\u1EC3 x\u00E1c \u0111\u1ECBnh \u0111\u00FAng \u0111i\u1EC3m ngh\u1EBDn (bottleneck)","N\u00E2ng c\u1EA5p ph\u1EA7n c\u1EE9ng t\u1ED1i \u0111a ngay l\u1EADp t\u1EE9c","X\u00F3a b\u1ECF to\u00E0n b\u1ED9 log h\u1EC7 th\u1ED1ng","T\u1EAFt x\u00E1c th\u1EF1c ng\u01B0\u1EDDi d\u00F9ng"],"answer":0},{"question":"Trong quy tr\u00ECnh b\u1EA3o m\u1EADt \u1EE9ng d\u1EE5ng AWS Cloud, nguy\u00EAn t\u1EAFc n\u00E0o l\u00E0 b\u1EAFt bu\u1ED9c?","options":["Lu\u00F4n x\u00E1c th\u1EF1c, ph\u00E2n quy\u1EC1n ph\u00EDa server v\u00E0 validate d\u1EEF li\u1EC7u \u0111\u1EA7u v\u00E0o","Tin t\u01B0\u1EDFng ho\u00E0n to\u00E0n d\u1EEF li\u1EC7u g\u1EEDi t\u1EEB tr\u00ECnh duy\u1EC7t","L\u01B0u m\u1EADt kh\u1EA9u d\u1EA1ng plain-text \u0111\u1EC3 d\u1EC5 h\u1ED7 tr\u1EE3","Hardcode kh\u00F3a b\u00ED m\u1EADt l\u00EAn repository c\u00F4ng khai"],"answer":0},{"question":"Khi l\u00E0m vi\u1EC7c nh\u00F3m theo chu\u1EA9n Clean Architecture v\u1EDBi AWS Cloud, t\u1EA7ng Domain n\u00EAn ph\u1EE5 thu\u1ED9c v\u00E0o g\u00EC?","options":["Kh\u00F4ng ph\u1EE5 thu\u1ED9c v\u00E0o t\u1EA7ng Infrastructure hay chi ti\u1EBFt framework ngo\u00E0i","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o UI component","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o driver c\u01A1 s\u1EDF d\u1EEF li\u1EC7u","Ph\u1EE5 thu\u1ED9c v\u00E0o c\u1EA5u h\u00ECnh tr\u00ECnh duy\u1EC7t"],"answer":0},{"question":"Tr\u01B0\u1EDBc khi b\u00E0n giao c\u1ED9t m\u1ED1c AWS Cloud cho kh\u00E1ch h\u00E0ng tr\u00EAn NASH, b\u1EA1n c\u1EA7n ki\u1EC3m tra g\u00EC?","options":["Build s\u1EA1ch, ch\u1EA1y pass to\u00E0n b\u1ED9 test v\u00E0 \u0111\u1ED1i chi\u1EBFu \u0111\u1EE7 ti\u00EAu ch\u00ED nghi\u1EC7m thu","Ch\u1EC9 g\u1EEDi \u1EA3nh ch\u1EE5p m\u00E0n h\u00ECnh m\u00E0 kh\u00F4ng ki\u1EC3m tra ch\u1EE9c n\u0103ng","B\u1ECF qua ki\u1EC3m th\u1EED tr\u00EAn d\u1EEF li\u1EC7u bi\u00EAn","Kh\u00F4ng c\u1EA7n ghi ch\u00FA b\u00E0n giao"],"answer":0}]', 1, '2026-11-29 09:54:26.803726+00');
INSERT INTO public."SkillTests" ("Id", "SkillId", "Title", "Version", "PassingScore", "TimeLimitMinutes", "TasksJson", "Status", "CreatedAt") VALUES ('443b8704-e5ba-471b-904c-e7e462de3d4c', '004b1062-9c8a-4103-a1d7-4a9ef40dd272', 'Bài kiểm tra năng lực Node.js', 'v1.0', 80, 15, '[{"question":"Trong d\u1EF1 \u00E1n th\u1EF1c t\u1EBF v\u1EDBi Node.js, y\u1EBFu t\u1ED1 n\u00E0o quan tr\u1ECDng nh\u1EA5t \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o kh\u1EA3 n\u0103ng b\u1EA3o tr\u00EC l\u00E2u d\u00E0i?","options":["Ph\u00E2n t\u00E1ch tr\u00E1ch nhi\u1EC7m r\u00F5 r\u00E0ng, c\u00F3 ki\u1EC3m th\u1EED t\u1EF1 \u0111\u1ED9ng v\u00E0 t\u00E0i li\u1EC7u chu\u1EA9n","Vi\u1EBFt to\u00E0n b\u1ED9 logic v\u00E0o m\u1ED9t file duy nh\u1EA5t \u0111\u1EC3 d\u1EC5 t\u00ECm","B\u1ECF qua ki\u1EC3m tra l\u1ED7i \u0111\u1EA7u v\u00E0o \u0111\u1EC3 t\u0103ng t\u1ED1c \u0111\u1ED9 code","Kh\u00F4ng s\u1EED d\u1EE5ng qu\u1EA3n l\u00FD phi\u00EAn b\u1EA3n Git"],"answer":0},{"question":"Khi t\u1ED1i \u01B0u hi\u1EC7u n\u0103ng h\u1EC7 th\u1ED1ng s\u1EED d\u1EE5ng Node.js, b\u01B0\u1EDBc \u0111\u1EA7u ti\u00EAn n\u00EAn l\u00E0m l\u00E0 g\u00EC?","options":["\u0110o \u0111\u1EA1c, profiling \u0111\u1EC3 x\u00E1c \u0111\u1ECBnh \u0111\u00FAng \u0111i\u1EC3m ngh\u1EBDn (bottleneck)","N\u00E2ng c\u1EA5p ph\u1EA7n c\u1EE9ng t\u1ED1i \u0111a ngay l\u1EADp t\u1EE9c","X\u00F3a b\u1ECF to\u00E0n b\u1ED9 log h\u1EC7 th\u1ED1ng","T\u1EAFt x\u00E1c th\u1EF1c ng\u01B0\u1EDDi d\u00F9ng"],"answer":0},{"question":"Trong quy tr\u00ECnh b\u1EA3o m\u1EADt \u1EE9ng d\u1EE5ng Node.js, nguy\u00EAn t\u1EAFc n\u00E0o l\u00E0 b\u1EAFt bu\u1ED9c?","options":["Lu\u00F4n x\u00E1c th\u1EF1c, ph\u00E2n quy\u1EC1n ph\u00EDa server v\u00E0 validate d\u1EEF li\u1EC7u \u0111\u1EA7u v\u00E0o","Tin t\u01B0\u1EDFng ho\u00E0n to\u00E0n d\u1EEF li\u1EC7u g\u1EEDi t\u1EEB tr\u00ECnh duy\u1EC7t","L\u01B0u m\u1EADt kh\u1EA9u d\u1EA1ng plain-text \u0111\u1EC3 d\u1EC5 h\u1ED7 tr\u1EE3","Hardcode kh\u00F3a b\u00ED m\u1EADt l\u00EAn repository c\u00F4ng khai"],"answer":0},{"question":"Khi l\u00E0m vi\u1EC7c nh\u00F3m theo chu\u1EA9n Clean Architecture v\u1EDBi Node.js, t\u1EA7ng Domain n\u00EAn ph\u1EE5 thu\u1ED9c v\u00E0o g\u00EC?","options":["Kh\u00F4ng ph\u1EE5 thu\u1ED9c v\u00E0o t\u1EA7ng Infrastructure hay chi ti\u1EBFt framework ngo\u00E0i","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o UI component","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o driver c\u01A1 s\u1EDF d\u1EEF li\u1EC7u","Ph\u1EE5 thu\u1ED9c v\u00E0o c\u1EA5u h\u00ECnh tr\u00ECnh duy\u1EC7t"],"answer":0},{"question":"Tr\u01B0\u1EDBc khi b\u00E0n giao c\u1ED9t m\u1ED1c Node.js cho kh\u00E1ch h\u00E0ng tr\u00EAn NASH, b\u1EA1n c\u1EA7n ki\u1EC3m tra g\u00EC?","options":["Build s\u1EA1ch, ch\u1EA1y pass to\u00E0n b\u1ED9 test v\u00E0 \u0111\u1ED1i chi\u1EBFu \u0111\u1EE7 ti\u00EAu ch\u00ED nghi\u1EC7m thu","Ch\u1EC9 g\u1EEDi \u1EA3nh ch\u1EE5p m\u00E0n h\u00ECnh m\u00E0 kh\u00F4ng ki\u1EC3m tra ch\u1EE9c n\u0103ng","B\u1ECF qua ki\u1EC3m th\u1EED tr\u00EAn d\u1EEF li\u1EC7u bi\u00EAn","Kh\u00F4ng c\u1EA7n ghi ch\u00FA b\u00E0n giao"],"answer":0}]', 1, '2026-11-29 09:54:26.803614+00');
INSERT INTO public."SkillTests" ("Id", "SkillId", "Title", "Version", "PassingScore", "TimeLimitMinutes", "TasksJson", "Status", "CreatedAt") VALUES ('4e864d1e-a88c-4d58-b998-db40b7d9c665', '7c834ecf-da08-4801-a6bb-e9422fc63227', 'Bài kiểm tra năng lực Python', 'v1.0', 80, 15, '[{"question":"Trong d\u1EF1 \u00E1n th\u1EF1c t\u1EBF v\u1EDBi Python, y\u1EBFu t\u1ED1 n\u00E0o quan tr\u1ECDng nh\u1EA5t \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o kh\u1EA3 n\u0103ng b\u1EA3o tr\u00EC l\u00E2u d\u00E0i?","options":["Ph\u00E2n t\u00E1ch tr\u00E1ch nhi\u1EC7m r\u00F5 r\u00E0ng, c\u00F3 ki\u1EC3m th\u1EED t\u1EF1 \u0111\u1ED9ng v\u00E0 t\u00E0i li\u1EC7u chu\u1EA9n","Vi\u1EBFt to\u00E0n b\u1ED9 logic v\u00E0o m\u1ED9t file duy nh\u1EA5t \u0111\u1EC3 d\u1EC5 t\u00ECm","B\u1ECF qua ki\u1EC3m tra l\u1ED7i \u0111\u1EA7u v\u00E0o \u0111\u1EC3 t\u0103ng t\u1ED1c \u0111\u1ED9 code","Kh\u00F4ng s\u1EED d\u1EE5ng qu\u1EA3n l\u00FD phi\u00EAn b\u1EA3n Git"],"answer":0},{"question":"Khi t\u1ED1i \u01B0u hi\u1EC7u n\u0103ng h\u1EC7 th\u1ED1ng s\u1EED d\u1EE5ng Python, b\u01B0\u1EDBc \u0111\u1EA7u ti\u00EAn n\u00EAn l\u00E0m l\u00E0 g\u00EC?","options":["\u0110o \u0111\u1EA1c, profiling \u0111\u1EC3 x\u00E1c \u0111\u1ECBnh \u0111\u00FAng \u0111i\u1EC3m ngh\u1EBDn (bottleneck)","N\u00E2ng c\u1EA5p ph\u1EA7n c\u1EE9ng t\u1ED1i \u0111a ngay l\u1EADp t\u1EE9c","X\u00F3a b\u1ECF to\u00E0n b\u1ED9 log h\u1EC7 th\u1ED1ng","T\u1EAFt x\u00E1c th\u1EF1c ng\u01B0\u1EDDi d\u00F9ng"],"answer":0},{"question":"Trong quy tr\u00ECnh b\u1EA3o m\u1EADt \u1EE9ng d\u1EE5ng Python, nguy\u00EAn t\u1EAFc n\u00E0o l\u00E0 b\u1EAFt bu\u1ED9c?","options":["Lu\u00F4n x\u00E1c th\u1EF1c, ph\u00E2n quy\u1EC1n ph\u00EDa server v\u00E0 validate d\u1EEF li\u1EC7u \u0111\u1EA7u v\u00E0o","Tin t\u01B0\u1EDFng ho\u00E0n to\u00E0n d\u1EEF li\u1EC7u g\u1EEDi t\u1EEB tr\u00ECnh duy\u1EC7t","L\u01B0u m\u1EADt kh\u1EA9u d\u1EA1ng plain-text \u0111\u1EC3 d\u1EC5 h\u1ED7 tr\u1EE3","Hardcode kh\u00F3a b\u00ED m\u1EADt l\u00EAn repository c\u00F4ng khai"],"answer":0},{"question":"Khi l\u00E0m vi\u1EC7c nh\u00F3m theo chu\u1EA9n Clean Architecture v\u1EDBi Python, t\u1EA7ng Domain n\u00EAn ph\u1EE5 thu\u1ED9c v\u00E0o g\u00EC?","options":["Kh\u00F4ng ph\u1EE5 thu\u1ED9c v\u00E0o t\u1EA7ng Infrastructure hay chi ti\u1EBFt framework ngo\u00E0i","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o UI component","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o driver c\u01A1 s\u1EDF d\u1EEF li\u1EC7u","Ph\u1EE5 thu\u1ED9c v\u00E0o c\u1EA5u h\u00ECnh tr\u00ECnh duy\u1EC7t"],"answer":0},{"question":"Tr\u01B0\u1EDBc khi b\u00E0n giao c\u1ED9t m\u1ED1c Python cho kh\u00E1ch h\u00E0ng tr\u00EAn NASH, b\u1EA1n c\u1EA7n ki\u1EC3m tra g\u00EC?","options":["Build s\u1EA1ch, ch\u1EA1y pass to\u00E0n b\u1ED9 test v\u00E0 \u0111\u1ED1i chi\u1EBFu \u0111\u1EE7 ti\u00EAu ch\u00ED nghi\u1EC7m thu","Ch\u1EC9 g\u1EEDi \u1EA3nh ch\u1EE5p m\u00E0n h\u00ECnh m\u00E0 kh\u00F4ng ki\u1EC3m tra ch\u1EE9c n\u0103ng","B\u1ECF qua ki\u1EC3m th\u1EED tr\u00EAn d\u1EEF li\u1EC7u bi\u00EAn","Kh\u00F4ng c\u1EA7n ghi ch\u00FA b\u00E0n giao"],"answer":0}]', 1, '2026-11-29 09:54:26.803673+00');
INSERT INTO public."SkillTests" ("Id", "SkillId", "Title", "Version", "PassingScore", "TimeLimitMinutes", "TasksJson", "Status", "CreatedAt") VALUES ('87fb6e52-4bc7-42e6-bdcc-99f034f54b81', '9400e4df-f765-4b8f-bb88-1264cc03d86b', 'Bài kiểm tra năng lực Flutter', 'v1.0', 80, 15, '[{"question":"Trong d\u1EF1 \u00E1n th\u1EF1c t\u1EBF v\u1EDBi Flutter, y\u1EBFu t\u1ED1 n\u00E0o quan tr\u1ECDng nh\u1EA5t \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o kh\u1EA3 n\u0103ng b\u1EA3o tr\u00EC l\u00E2u d\u00E0i?","options":["Ph\u00E2n t\u00E1ch tr\u00E1ch nhi\u1EC7m r\u00F5 r\u00E0ng, c\u00F3 ki\u1EC3m th\u1EED t\u1EF1 \u0111\u1ED9ng v\u00E0 t\u00E0i li\u1EC7u chu\u1EA9n","Vi\u1EBFt to\u00E0n b\u1ED9 logic v\u00E0o m\u1ED9t file duy nh\u1EA5t \u0111\u1EC3 d\u1EC5 t\u00ECm","B\u1ECF qua ki\u1EC3m tra l\u1ED7i \u0111\u1EA7u v\u00E0o \u0111\u1EC3 t\u0103ng t\u1ED1c \u0111\u1ED9 code","Kh\u00F4ng s\u1EED d\u1EE5ng qu\u1EA3n l\u00FD phi\u00EAn b\u1EA3n Git"],"answer":0},{"question":"Khi t\u1ED1i \u01B0u hi\u1EC7u n\u0103ng h\u1EC7 th\u1ED1ng s\u1EED d\u1EE5ng Flutter, b\u01B0\u1EDBc \u0111\u1EA7u ti\u00EAn n\u00EAn l\u00E0m l\u00E0 g\u00EC?","options":["\u0110o \u0111\u1EA1c, profiling \u0111\u1EC3 x\u00E1c \u0111\u1ECBnh \u0111\u00FAng \u0111i\u1EC3m ngh\u1EBDn (bottleneck)","N\u00E2ng c\u1EA5p ph\u1EA7n c\u1EE9ng t\u1ED1i \u0111a ngay l\u1EADp t\u1EE9c","X\u00F3a b\u1ECF to\u00E0n b\u1ED9 log h\u1EC7 th\u1ED1ng","T\u1EAFt x\u00E1c th\u1EF1c ng\u01B0\u1EDDi d\u00F9ng"],"answer":0},{"question":"Trong quy tr\u00ECnh b\u1EA3o m\u1EADt \u1EE9ng d\u1EE5ng Flutter, nguy\u00EAn t\u1EAFc n\u00E0o l\u00E0 b\u1EAFt bu\u1ED9c?","options":["Lu\u00F4n x\u00E1c th\u1EF1c, ph\u00E2n quy\u1EC1n ph\u00EDa server v\u00E0 validate d\u1EEF li\u1EC7u \u0111\u1EA7u v\u00E0o","Tin t\u01B0\u1EDFng ho\u00E0n to\u00E0n d\u1EEF li\u1EC7u g\u1EEDi t\u1EEB tr\u00ECnh duy\u1EC7t","L\u01B0u m\u1EADt kh\u1EA9u d\u1EA1ng plain-text \u0111\u1EC3 d\u1EC5 h\u1ED7 tr\u1EE3","Hardcode kh\u00F3a b\u00ED m\u1EADt l\u00EAn repository c\u00F4ng khai"],"answer":0},{"question":"Khi l\u00E0m vi\u1EC7c nh\u00F3m theo chu\u1EA9n Clean Architecture v\u1EDBi Flutter, t\u1EA7ng Domain n\u00EAn ph\u1EE5 thu\u1ED9c v\u00E0o g\u00EC?","options":["Kh\u00F4ng ph\u1EE5 thu\u1ED9c v\u00E0o t\u1EA7ng Infrastructure hay chi ti\u1EBFt framework ngo\u00E0i","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o UI component","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o driver c\u01A1 s\u1EDF d\u1EEF li\u1EC7u","Ph\u1EE5 thu\u1ED9c v\u00E0o c\u1EA5u h\u00ECnh tr\u00ECnh duy\u1EC7t"],"answer":0},{"question":"Tr\u01B0\u1EDBc khi b\u00E0n giao c\u1ED9t m\u1ED1c Flutter cho kh\u00E1ch h\u00E0ng tr\u00EAn NASH, b\u1EA1n c\u1EA7n ki\u1EC3m tra g\u00EC?","options":["Build s\u1EA1ch, ch\u1EA1y pass to\u00E0n b\u1ED9 test v\u00E0 \u0111\u1ED1i chi\u1EBFu \u0111\u1EE7 ti\u00EAu ch\u00ED nghi\u1EC7m thu","Ch\u1EC9 g\u1EEDi \u1EA3nh ch\u1EE5p m\u00E0n h\u00ECnh m\u00E0 kh\u00F4ng ki\u1EC3m tra ch\u1EE9c n\u0103ng","B\u1ECF qua ki\u1EC3m th\u1EED tr\u00EAn d\u1EEF li\u1EC7u bi\u00EAn","Kh\u00F4ng c\u1EA7n ghi ch\u00FA b\u00E0n giao"],"answer":0}]', 1, '2026-11-29 09:54:26.803901+00');
INSERT INTO public."SkillTests" ("Id", "SkillId", "Title", "Version", "PassingScore", "TimeLimitMinutes", "TasksJson", "Status", "CreatedAt") VALUES ('b8974bd2-1ed2-48ce-8935-6b5a7e0d0201', '4059abb0-3c35-44ad-85c0-6a6825f6863c', 'Bài kiểm tra năng lực TypeScript', 'v1.0', 80, 15, '[{"question":"Trong d\u1EF1 \u00E1n th\u1EF1c t\u1EBF v\u1EDBi TypeScript, y\u1EBFu t\u1ED1 n\u00E0o quan tr\u1ECDng nh\u1EA5t \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o kh\u1EA3 n\u0103ng b\u1EA3o tr\u00EC l\u00E2u d\u00E0i?","options":["Ph\u00E2n t\u00E1ch tr\u00E1ch nhi\u1EC7m r\u00F5 r\u00E0ng, c\u00F3 ki\u1EC3m th\u1EED t\u1EF1 \u0111\u1ED9ng v\u00E0 t\u00E0i li\u1EC7u chu\u1EA9n","Vi\u1EBFt to\u00E0n b\u1ED9 logic v\u00E0o m\u1ED9t file duy nh\u1EA5t \u0111\u1EC3 d\u1EC5 t\u00ECm","B\u1ECF qua ki\u1EC3m tra l\u1ED7i \u0111\u1EA7u v\u00E0o \u0111\u1EC3 t\u0103ng t\u1ED1c \u0111\u1ED9 code","Kh\u00F4ng s\u1EED d\u1EE5ng qu\u1EA3n l\u00FD phi\u00EAn b\u1EA3n Git"],"answer":0},{"question":"Khi t\u1ED1i \u01B0u hi\u1EC7u n\u0103ng h\u1EC7 th\u1ED1ng s\u1EED d\u1EE5ng TypeScript, b\u01B0\u1EDBc \u0111\u1EA7u ti\u00EAn n\u00EAn l\u00E0m l\u00E0 g\u00EC?","options":["\u0110o \u0111\u1EA1c, profiling \u0111\u1EC3 x\u00E1c \u0111\u1ECBnh \u0111\u00FAng \u0111i\u1EC3m ngh\u1EBDn (bottleneck)","N\u00E2ng c\u1EA5p ph\u1EA7n c\u1EE9ng t\u1ED1i \u0111a ngay l\u1EADp t\u1EE9c","X\u00F3a b\u1ECF to\u00E0n b\u1ED9 log h\u1EC7 th\u1ED1ng","T\u1EAFt x\u00E1c th\u1EF1c ng\u01B0\u1EDDi d\u00F9ng"],"answer":0},{"question":"Trong quy tr\u00ECnh b\u1EA3o m\u1EADt \u1EE9ng d\u1EE5ng TypeScript, nguy\u00EAn t\u1EAFc n\u00E0o l\u00E0 b\u1EAFt bu\u1ED9c?","options":["Lu\u00F4n x\u00E1c th\u1EF1c, ph\u00E2n quy\u1EC1n ph\u00EDa server v\u00E0 validate d\u1EEF li\u1EC7u \u0111\u1EA7u v\u00E0o","Tin t\u01B0\u1EDFng ho\u00E0n to\u00E0n d\u1EEF li\u1EC7u g\u1EEDi t\u1EEB tr\u00ECnh duy\u1EC7t","L\u01B0u m\u1EADt kh\u1EA9u d\u1EA1ng plain-text \u0111\u1EC3 d\u1EC5 h\u1ED7 tr\u1EE3","Hardcode kh\u00F3a b\u00ED m\u1EADt l\u00EAn repository c\u00F4ng khai"],"answer":0},{"question":"Khi l\u00E0m vi\u1EC7c nh\u00F3m theo chu\u1EA9n Clean Architecture v\u1EDBi TypeScript, t\u1EA7ng Domain n\u00EAn ph\u1EE5 thu\u1ED9c v\u00E0o g\u00EC?","options":["Kh\u00F4ng ph\u1EE5 thu\u1ED9c v\u00E0o t\u1EA7ng Infrastructure hay chi ti\u1EBFt framework ngo\u00E0i","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o UI component","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o driver c\u01A1 s\u1EDF d\u1EEF li\u1EC7u","Ph\u1EE5 thu\u1ED9c v\u00E0o c\u1EA5u h\u00ECnh tr\u00ECnh duy\u1EC7t"],"answer":0},{"question":"Tr\u01B0\u1EDBc khi b\u00E0n giao c\u1ED9t m\u1ED1c TypeScript cho kh\u00E1ch h\u00E0ng tr\u00EAn NASH, b\u1EA1n c\u1EA7n ki\u1EC3m tra g\u00EC?","options":["Build s\u1EA1ch, ch\u1EA1y pass to\u00E0n b\u1ED9 test v\u00E0 \u0111\u1ED1i chi\u1EBFu \u0111\u1EE7 ti\u00EAu ch\u00ED nghi\u1EC7m thu","Ch\u1EC9 g\u1EEDi \u1EA3nh ch\u1EE5p m\u00E0n h\u00ECnh m\u00E0 kh\u00F4ng ki\u1EC3m tra ch\u1EE9c n\u0103ng","B\u1ECF qua ki\u1EC3m th\u1EED tr\u00EAn d\u1EEF li\u1EC7u bi\u00EAn","Kh\u00F4ng c\u1EA7n ghi ch\u00FA b\u00E0n giao"],"answer":0}]', 1, '2026-11-29 09:54:26.803362+00');
INSERT INTO public."SkillTests" ("Id", "SkillId", "Title", "Version", "PassingScore", "TimeLimitMinutes", "TasksJson", "Status", "CreatedAt") VALUES ('bc650b89-4ca1-40b8-b8a5-ba2d4f97e17c', 'a7717e3e-029a-4e16-a315-80f3866cfba4', 'Bài kiểm tra năng lực C# / .NET', 'v1.0', 80, 15, '[{"question":"Trong d\u1EF1 \u00E1n th\u1EF1c t\u1EBF v\u1EDBi C# / .NET, y\u1EBFu t\u1ED1 n\u00E0o quan tr\u1ECDng nh\u1EA5t \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o kh\u1EA3 n\u0103ng b\u1EA3o tr\u00EC l\u00E2u d\u00E0i?","options":["Ph\u00E2n t\u00E1ch tr\u00E1ch nhi\u1EC7m r\u00F5 r\u00E0ng, c\u00F3 ki\u1EC3m th\u1EED t\u1EF1 \u0111\u1ED9ng v\u00E0 t\u00E0i li\u1EC7u chu\u1EA9n","Vi\u1EBFt to\u00E0n b\u1ED9 logic v\u00E0o m\u1ED9t file duy nh\u1EA5t \u0111\u1EC3 d\u1EC5 t\u00ECm","B\u1ECF qua ki\u1EC3m tra l\u1ED7i \u0111\u1EA7u v\u00E0o \u0111\u1EC3 t\u0103ng t\u1ED1c \u0111\u1ED9 code","Kh\u00F4ng s\u1EED d\u1EE5ng qu\u1EA3n l\u00FD phi\u00EAn b\u1EA3n Git"],"answer":0},{"question":"Khi t\u1ED1i \u01B0u hi\u1EC7u n\u0103ng h\u1EC7 th\u1ED1ng s\u1EED d\u1EE5ng C# / .NET, b\u01B0\u1EDBc \u0111\u1EA7u ti\u00EAn n\u00EAn l\u00E0m l\u00E0 g\u00EC?","options":["\u0110o \u0111\u1EA1c, profiling \u0111\u1EC3 x\u00E1c \u0111\u1ECBnh \u0111\u00FAng \u0111i\u1EC3m ngh\u1EBDn (bottleneck)","N\u00E2ng c\u1EA5p ph\u1EA7n c\u1EE9ng t\u1ED1i \u0111a ngay l\u1EADp t\u1EE9c","X\u00F3a b\u1ECF to\u00E0n b\u1ED9 log h\u1EC7 th\u1ED1ng","T\u1EAFt x\u00E1c th\u1EF1c ng\u01B0\u1EDDi d\u00F9ng"],"answer":0},{"question":"Trong quy tr\u00ECnh b\u1EA3o m\u1EADt \u1EE9ng d\u1EE5ng C# / .NET, nguy\u00EAn t\u1EAFc n\u00E0o l\u00E0 b\u1EAFt bu\u1ED9c?","options":["Lu\u00F4n x\u00E1c th\u1EF1c, ph\u00E2n quy\u1EC1n ph\u00EDa server v\u00E0 validate d\u1EEF li\u1EC7u \u0111\u1EA7u v\u00E0o","Tin t\u01B0\u1EDFng ho\u00E0n to\u00E0n d\u1EEF li\u1EC7u g\u1EEDi t\u1EEB tr\u00ECnh duy\u1EC7t","L\u01B0u m\u1EADt kh\u1EA9u d\u1EA1ng plain-text \u0111\u1EC3 d\u1EC5 h\u1ED7 tr\u1EE3","Hardcode kh\u00F3a b\u00ED m\u1EADt l\u00EAn repository c\u00F4ng khai"],"answer":0},{"question":"Khi l\u00E0m vi\u1EC7c nh\u00F3m theo chu\u1EA9n Clean Architecture v\u1EDBi C# / .NET, t\u1EA7ng Domain n\u00EAn ph\u1EE5 thu\u1ED9c v\u00E0o g\u00EC?","options":["Kh\u00F4ng ph\u1EE5 thu\u1ED9c v\u00E0o t\u1EA7ng Infrastructure hay chi ti\u1EBFt framework ngo\u00E0i","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o UI component","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o driver c\u01A1 s\u1EDF d\u1EEF li\u1EC7u","Ph\u1EE5 thu\u1ED9c v\u00E0o c\u1EA5u h\u00ECnh tr\u00ECnh duy\u1EC7t"],"answer":0},{"question":"Tr\u01B0\u1EDBc khi b\u00E0n giao c\u1ED9t m\u1ED1c C# / .NET cho kh\u00E1ch h\u00E0ng tr\u00EAn NASH, b\u1EA1n c\u1EA7n ki\u1EC3m tra g\u00EC?","options":["Build s\u1EA1ch, ch\u1EA1y pass to\u00E0n b\u1ED9 test v\u00E0 \u0111\u1ED1i chi\u1EBFu \u0111\u1EE7 ti\u00EAu ch\u00ED nghi\u1EC7m thu","Ch\u1EC9 g\u1EEDi \u1EA3nh ch\u1EE5p m\u00E0n h\u00ECnh m\u00E0 kh\u00F4ng ki\u1EC3m tra ch\u1EE9c n\u0103ng","B\u1ECF qua ki\u1EC3m th\u1EED tr\u00EAn d\u1EEF li\u1EC7u bi\u00EAn","Kh\u00F4ng c\u1EA7n ghi ch\u00FA b\u00E0n giao"],"answer":0}]', 1, '2026-11-29 09:54:26.793008+00');
INSERT INTO public."SkillTests" ("Id", "SkillId", "Title", "Version", "PassingScore", "TimeLimitMinutes", "TasksJson", "Status", "CreatedAt") VALUES ('c5dd7c1d-e4a0-4722-b8f1-ae4c4bbac640', '9e26bc79-a638-4870-a50a-d6ad508c24be', 'Bài kiểm tra năng lực UI/UX Figma', 'v1.0', 80, 15, '[{"question":"Trong d\u1EF1 \u00E1n th\u1EF1c t\u1EBF v\u1EDBi UI/UX Figma, y\u1EBFu t\u1ED1 n\u00E0o quan tr\u1ECDng nh\u1EA5t \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o kh\u1EA3 n\u0103ng b\u1EA3o tr\u00EC l\u00E2u d\u00E0i?","options":["Ph\u00E2n t\u00E1ch tr\u00E1ch nhi\u1EC7m r\u00F5 r\u00E0ng, c\u00F3 ki\u1EC3m th\u1EED t\u1EF1 \u0111\u1ED9ng v\u00E0 t\u00E0i li\u1EC7u chu\u1EA9n","Vi\u1EBFt to\u00E0n b\u1ED9 logic v\u00E0o m\u1ED9t file duy nh\u1EA5t \u0111\u1EC3 d\u1EC5 t\u00ECm","B\u1ECF qua ki\u1EC3m tra l\u1ED7i \u0111\u1EA7u v\u00E0o \u0111\u1EC3 t\u0103ng t\u1ED1c \u0111\u1ED9 code","Kh\u00F4ng s\u1EED d\u1EE5ng qu\u1EA3n l\u00FD phi\u00EAn b\u1EA3n Git"],"answer":0},{"question":"Khi t\u1ED1i \u01B0u hi\u1EC7u n\u0103ng h\u1EC7 th\u1ED1ng s\u1EED d\u1EE5ng UI/UX Figma, b\u01B0\u1EDBc \u0111\u1EA7u ti\u00EAn n\u00EAn l\u00E0m l\u00E0 g\u00EC?","options":["\u0110o \u0111\u1EA1c, profiling \u0111\u1EC3 x\u00E1c \u0111\u1ECBnh \u0111\u00FAng \u0111i\u1EC3m ngh\u1EBDn (bottleneck)","N\u00E2ng c\u1EA5p ph\u1EA7n c\u1EE9ng t\u1ED1i \u0111a ngay l\u1EADp t\u1EE9c","X\u00F3a b\u1ECF to\u00E0n b\u1ED9 log h\u1EC7 th\u1ED1ng","T\u1EAFt x\u00E1c th\u1EF1c ng\u01B0\u1EDDi d\u00F9ng"],"answer":0},{"question":"Trong quy tr\u00ECnh b\u1EA3o m\u1EADt \u1EE9ng d\u1EE5ng UI/UX Figma, nguy\u00EAn t\u1EAFc n\u00E0o l\u00E0 b\u1EAFt bu\u1ED9c?","options":["Lu\u00F4n x\u00E1c th\u1EF1c, ph\u00E2n quy\u1EC1n ph\u00EDa server v\u00E0 validate d\u1EEF li\u1EC7u \u0111\u1EA7u v\u00E0o","Tin t\u01B0\u1EDFng ho\u00E0n to\u00E0n d\u1EEF li\u1EC7u g\u1EEDi t\u1EEB tr\u00ECnh duy\u1EC7t","L\u01B0u m\u1EADt kh\u1EA9u d\u1EA1ng plain-text \u0111\u1EC3 d\u1EC5 h\u1ED7 tr\u1EE3","Hardcode kh\u00F3a b\u00ED m\u1EADt l\u00EAn repository c\u00F4ng khai"],"answer":0},{"question":"Khi l\u00E0m vi\u1EC7c nh\u00F3m theo chu\u1EA9n Clean Architecture v\u1EDBi UI/UX Figma, t\u1EA7ng Domain n\u00EAn ph\u1EE5 thu\u1ED9c v\u00E0o g\u00EC?","options":["Kh\u00F4ng ph\u1EE5 thu\u1ED9c v\u00E0o t\u1EA7ng Infrastructure hay chi ti\u1EBFt framework ngo\u00E0i","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o UI component","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o driver c\u01A1 s\u1EDF d\u1EEF li\u1EC7u","Ph\u1EE5 thu\u1ED9c v\u00E0o c\u1EA5u h\u00ECnh tr\u00ECnh duy\u1EC7t"],"answer":0},{"question":"Tr\u01B0\u1EDBc khi b\u00E0n giao c\u1ED9t m\u1ED1c UI/UX Figma cho kh\u00E1ch h\u00E0ng tr\u00EAn NASH, b\u1EA1n c\u1EA7n ki\u1EC3m tra g\u00EC?","options":["Build s\u1EA1ch, ch\u1EA1y pass to\u00E0n b\u1ED9 test v\u00E0 \u0111\u1ED1i chi\u1EBFu \u0111\u1EE7 ti\u00EAu ch\u00ED nghi\u1EC7m thu","Ch\u1EC9 g\u1EEDi \u1EA3nh ch\u1EE5p m\u00E0n h\u00ECnh m\u00E0 kh\u00F4ng ki\u1EC3m tra ch\u1EE9c n\u0103ng","B\u1ECF qua ki\u1EC3m th\u1EED tr\u00EAn d\u1EEF li\u1EC7u bi\u00EAn","Kh\u00F4ng c\u1EA7n ghi ch\u00FA b\u00E0n giao"],"answer":0}]', 1, '2026-11-29 09:54:26.803816+00');
INSERT INTO public."SkillTests" ("Id", "SkillId", "Title", "Version", "PassingScore", "TimeLimitMinutes", "TasksJson", "Status", "CreatedAt") VALUES ('cab29189-c0e1-43b8-84b3-efe45fe1cde7', '3e6b4840-41ca-4902-aa0e-d780af8e5521', 'Bài kiểm tra năng lực React / Next.js', 'v1.0', 80, 15, '[{"question":"Trong d\u1EF1 \u00E1n th\u1EF1c t\u1EBF v\u1EDBi React / Next.js, y\u1EBFu t\u1ED1 n\u00E0o quan tr\u1ECDng nh\u1EA5t \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o kh\u1EA3 n\u0103ng b\u1EA3o tr\u00EC l\u00E2u d\u00E0i?","options":["Ph\u00E2n t\u00E1ch tr\u00E1ch nhi\u1EC7m r\u00F5 r\u00E0ng, c\u00F3 ki\u1EC3m th\u1EED t\u1EF1 \u0111\u1ED9ng v\u00E0 t\u00E0i li\u1EC7u chu\u1EA9n","Vi\u1EBFt to\u00E0n b\u1ED9 logic v\u00E0o m\u1ED9t file duy nh\u1EA5t \u0111\u1EC3 d\u1EC5 t\u00ECm","B\u1ECF qua ki\u1EC3m tra l\u1ED7i \u0111\u1EA7u v\u00E0o \u0111\u1EC3 t\u0103ng t\u1ED1c \u0111\u1ED9 code","Kh\u00F4ng s\u1EED d\u1EE5ng qu\u1EA3n l\u00FD phi\u00EAn b\u1EA3n Git"],"answer":0},{"question":"Khi t\u1ED1i \u01B0u hi\u1EC7u n\u0103ng h\u1EC7 th\u1ED1ng s\u1EED d\u1EE5ng React / Next.js, b\u01B0\u1EDBc \u0111\u1EA7u ti\u00EAn n\u00EAn l\u00E0m l\u00E0 g\u00EC?","options":["\u0110o \u0111\u1EA1c, profiling \u0111\u1EC3 x\u00E1c \u0111\u1ECBnh \u0111\u00FAng \u0111i\u1EC3m ngh\u1EBDn (bottleneck)","N\u00E2ng c\u1EA5p ph\u1EA7n c\u1EE9ng t\u1ED1i \u0111a ngay l\u1EADp t\u1EE9c","X\u00F3a b\u1ECF to\u00E0n b\u1ED9 log h\u1EC7 th\u1ED1ng","T\u1EAFt x\u00E1c th\u1EF1c ng\u01B0\u1EDDi d\u00F9ng"],"answer":0},{"question":"Trong quy tr\u00ECnh b\u1EA3o m\u1EADt \u1EE9ng d\u1EE5ng React / Next.js, nguy\u00EAn t\u1EAFc n\u00E0o l\u00E0 b\u1EAFt bu\u1ED9c?","options":["Lu\u00F4n x\u00E1c th\u1EF1c, ph\u00E2n quy\u1EC1n ph\u00EDa server v\u00E0 validate d\u1EEF li\u1EC7u \u0111\u1EA7u v\u00E0o","Tin t\u01B0\u1EDFng ho\u00E0n to\u00E0n d\u1EEF li\u1EC7u g\u1EEDi t\u1EEB tr\u00ECnh duy\u1EC7t","L\u01B0u m\u1EADt kh\u1EA9u d\u1EA1ng plain-text \u0111\u1EC3 d\u1EC5 h\u1ED7 tr\u1EE3","Hardcode kh\u00F3a b\u00ED m\u1EADt l\u00EAn repository c\u00F4ng khai"],"answer":0},{"question":"Khi l\u00E0m vi\u1EC7c nh\u00F3m theo chu\u1EA9n Clean Architecture v\u1EDBi React / Next.js, t\u1EA7ng Domain n\u00EAn ph\u1EE5 thu\u1ED9c v\u00E0o g\u00EC?","options":["Kh\u00F4ng ph\u1EE5 thu\u1ED9c v\u00E0o t\u1EA7ng Infrastructure hay chi ti\u1EBFt framework ngo\u00E0i","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o UI component","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o driver c\u01A1 s\u1EDF d\u1EEF li\u1EC7u","Ph\u1EE5 thu\u1ED9c v\u00E0o c\u1EA5u h\u00ECnh tr\u00ECnh duy\u1EC7t"],"answer":0},{"question":"Tr\u01B0\u1EDBc khi b\u00E0n giao c\u1ED9t m\u1ED1c React / Next.js cho kh\u00E1ch h\u00E0ng tr\u00EAn NASH, b\u1EA1n c\u1EA7n ki\u1EC3m tra g\u00EC?","options":["Build s\u1EA1ch, ch\u1EA1y pass to\u00E0n b\u1ED9 test v\u00E0 \u0111\u1ED1i chi\u1EBFu \u0111\u1EE7 ti\u00EAu ch\u00ED nghi\u1EC7m thu","Ch\u1EC9 g\u1EEDi \u1EA3nh ch\u1EE5p m\u00E0n h\u00ECnh m\u00E0 kh\u00F4ng ki\u1EC3m tra ch\u1EE9c n\u0103ng","B\u1ECF qua ki\u1EC3m th\u1EED tr\u00EAn d\u1EEF li\u1EC7u bi\u00EAn","Kh\u00F4ng c\u1EA7n ghi ch\u00FA b\u00E0n giao"],"answer":0}]', 1, '2026-11-29 09:54:26.803134+00');
INSERT INTO public."SkillTests" ("Id", "SkillId", "Title", "Version", "PassingScore", "TimeLimitMinutes", "TasksJson", "Status", "CreatedAt") VALUES ('cd7efd76-5dad-47e9-9705-8025d829ec55', '5fa12cf1-1a1c-473e-90df-d9d71603368d', 'Bài kiểm tra năng lực QA Automation', 'v1.0', 80, 15, '[{"question":"Trong d\u1EF1 \u00E1n th\u1EF1c t\u1EBF v\u1EDBi QA Automation, y\u1EBFu t\u1ED1 n\u00E0o quan tr\u1ECDng nh\u1EA5t \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o kh\u1EA3 n\u0103ng b\u1EA3o tr\u00EC l\u00E2u d\u00E0i?","options":["Ph\u00E2n t\u00E1ch tr\u00E1ch nhi\u1EC7m r\u00F5 r\u00E0ng, c\u00F3 ki\u1EC3m th\u1EED t\u1EF1 \u0111\u1ED9ng v\u00E0 t\u00E0i li\u1EC7u chu\u1EA9n","Vi\u1EBFt to\u00E0n b\u1ED9 logic v\u00E0o m\u1ED9t file duy nh\u1EA5t \u0111\u1EC3 d\u1EC5 t\u00ECm","B\u1ECF qua ki\u1EC3m tra l\u1ED7i \u0111\u1EA7u v\u00E0o \u0111\u1EC3 t\u0103ng t\u1ED1c \u0111\u1ED9 code","Kh\u00F4ng s\u1EED d\u1EE5ng qu\u1EA3n l\u00FD phi\u00EAn b\u1EA3n Git"],"answer":0},{"question":"Khi t\u1ED1i \u01B0u hi\u1EC7u n\u0103ng h\u1EC7 th\u1ED1ng s\u1EED d\u1EE5ng QA Automation, b\u01B0\u1EDBc \u0111\u1EA7u ti\u00EAn n\u00EAn l\u00E0m l\u00E0 g\u00EC?","options":["\u0110o \u0111\u1EA1c, profiling \u0111\u1EC3 x\u00E1c \u0111\u1ECBnh \u0111\u00FAng \u0111i\u1EC3m ngh\u1EBDn (bottleneck)","N\u00E2ng c\u1EA5p ph\u1EA7n c\u1EE9ng t\u1ED1i \u0111a ngay l\u1EADp t\u1EE9c","X\u00F3a b\u1ECF to\u00E0n b\u1ED9 log h\u1EC7 th\u1ED1ng","T\u1EAFt x\u00E1c th\u1EF1c ng\u01B0\u1EDDi d\u00F9ng"],"answer":0},{"question":"Trong quy tr\u00ECnh b\u1EA3o m\u1EADt \u1EE9ng d\u1EE5ng QA Automation, nguy\u00EAn t\u1EAFc n\u00E0o l\u00E0 b\u1EAFt bu\u1ED9c?","options":["Lu\u00F4n x\u00E1c th\u1EF1c, ph\u00E2n quy\u1EC1n ph\u00EDa server v\u00E0 validate d\u1EEF li\u1EC7u \u0111\u1EA7u v\u00E0o","Tin t\u01B0\u1EDFng ho\u00E0n to\u00E0n d\u1EEF li\u1EC7u g\u1EEDi t\u1EEB tr\u00ECnh duy\u1EC7t","L\u01B0u m\u1EADt kh\u1EA9u d\u1EA1ng plain-text \u0111\u1EC3 d\u1EC5 h\u1ED7 tr\u1EE3","Hardcode kh\u00F3a b\u00ED m\u1EADt l\u00EAn repository c\u00F4ng khai"],"answer":0},{"question":"Khi l\u00E0m vi\u1EC7c nh\u00F3m theo chu\u1EA9n Clean Architecture v\u1EDBi QA Automation, t\u1EA7ng Domain n\u00EAn ph\u1EE5 thu\u1ED9c v\u00E0o g\u00EC?","options":["Kh\u00F4ng ph\u1EE5 thu\u1ED9c v\u00E0o t\u1EA7ng Infrastructure hay chi ti\u1EBFt framework ngo\u00E0i","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o UI component","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o driver c\u01A1 s\u1EDF d\u1EEF li\u1EC7u","Ph\u1EE5 thu\u1ED9c v\u00E0o c\u1EA5u h\u00ECnh tr\u00ECnh duy\u1EC7t"],"answer":0},{"question":"Tr\u01B0\u1EDBc khi b\u00E0n giao c\u1ED9t m\u1ED1c QA Automation cho kh\u00E1ch h\u00E0ng tr\u00EAn NASH, b\u1EA1n c\u1EA7n ki\u1EC3m tra g\u00EC?","options":["Build s\u1EA1ch, ch\u1EA1y pass to\u00E0n b\u1ED9 test v\u00E0 \u0111\u1ED1i chi\u1EBFu \u0111\u1EE7 ti\u00EAu ch\u00ED nghi\u1EC7m thu","Ch\u1EC9 g\u1EEDi \u1EA3nh ch\u1EE5p m\u00E0n h\u00ECnh m\u00E0 kh\u00F4ng ki\u1EC3m tra ch\u1EE9c n\u0103ng","B\u1ECF qua ki\u1EC3m th\u1EED tr\u00EAn d\u1EEF li\u1EC7u bi\u00EAn","Kh\u00F4ng c\u1EA7n ghi ch\u00FA b\u00E0n giao"],"answer":0}]', 1, '2026-11-29 09:54:26.804011+00');
INSERT INTO public."SkillTests" ("Id", "SkillId", "Title", "Version", "PassingScore", "TimeLimitMinutes", "TasksJson", "Status", "CreatedAt") VALUES ('e0981fc0-ba87-427b-8241-dd4952a09dda', '543d0bd5-13b8-4406-982f-41a39360814c', 'Bài kiểm tra năng lực Docker & Kubernetes', 'v1.0', 80, 15, '[{"question":"Trong d\u1EF1 \u00E1n th\u1EF1c t\u1EBF v\u1EDBi Docker \u0026 Kubernetes, y\u1EBFu t\u1ED1 n\u00E0o quan tr\u1ECDng nh\u1EA5t \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o kh\u1EA3 n\u0103ng b\u1EA3o tr\u00EC l\u00E2u d\u00E0i?","options":["Ph\u00E2n t\u00E1ch tr\u00E1ch nhi\u1EC7m r\u00F5 r\u00E0ng, c\u00F3 ki\u1EC3m th\u1EED t\u1EF1 \u0111\u1ED9ng v\u00E0 t\u00E0i li\u1EC7u chu\u1EA9n","Vi\u1EBFt to\u00E0n b\u1ED9 logic v\u00E0o m\u1ED9t file duy nh\u1EA5t \u0111\u1EC3 d\u1EC5 t\u00ECm","B\u1ECF qua ki\u1EC3m tra l\u1ED7i \u0111\u1EA7u v\u00E0o \u0111\u1EC3 t\u0103ng t\u1ED1c \u0111\u1ED9 code","Kh\u00F4ng s\u1EED d\u1EE5ng qu\u1EA3n l\u00FD phi\u00EAn b\u1EA3n Git"],"answer":0},{"question":"Khi t\u1ED1i \u01B0u hi\u1EC7u n\u0103ng h\u1EC7 th\u1ED1ng s\u1EED d\u1EE5ng Docker \u0026 Kubernetes, b\u01B0\u1EDBc \u0111\u1EA7u ti\u00EAn n\u00EAn l\u00E0m l\u00E0 g\u00EC?","options":["\u0110o \u0111\u1EA1c, profiling \u0111\u1EC3 x\u00E1c \u0111\u1ECBnh \u0111\u00FAng \u0111i\u1EC3m ngh\u1EBDn (bottleneck)","N\u00E2ng c\u1EA5p ph\u1EA7n c\u1EE9ng t\u1ED1i \u0111a ngay l\u1EADp t\u1EE9c","X\u00F3a b\u1ECF to\u00E0n b\u1ED9 log h\u1EC7 th\u1ED1ng","T\u1EAFt x\u00E1c th\u1EF1c ng\u01B0\u1EDDi d\u00F9ng"],"answer":0},{"question":"Trong quy tr\u00ECnh b\u1EA3o m\u1EADt \u1EE9ng d\u1EE5ng Docker \u0026 Kubernetes, nguy\u00EAn t\u1EAFc n\u00E0o l\u00E0 b\u1EAFt bu\u1ED9c?","options":["Lu\u00F4n x\u00E1c th\u1EF1c, ph\u00E2n quy\u1EC1n ph\u00EDa server v\u00E0 validate d\u1EEF li\u1EC7u \u0111\u1EA7u v\u00E0o","Tin t\u01B0\u1EDFng ho\u00E0n to\u00E0n d\u1EEF li\u1EC7u g\u1EEDi t\u1EEB tr\u00ECnh duy\u1EC7t","L\u01B0u m\u1EADt kh\u1EA9u d\u1EA1ng plain-text \u0111\u1EC3 d\u1EC5 h\u1ED7 tr\u1EE3","Hardcode kh\u00F3a b\u00ED m\u1EADt l\u00EAn repository c\u00F4ng khai"],"answer":0},{"question":"Khi l\u00E0m vi\u1EC7c nh\u00F3m theo chu\u1EA9n Clean Architecture v\u1EDBi Docker \u0026 Kubernetes, t\u1EA7ng Domain n\u00EAn ph\u1EE5 thu\u1ED9c v\u00E0o g\u00EC?","options":["Kh\u00F4ng ph\u1EE5 thu\u1ED9c v\u00E0o t\u1EA7ng Infrastructure hay chi ti\u1EBFt framework ngo\u00E0i","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o UI component","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o driver c\u01A1 s\u1EDF d\u1EEF li\u1EC7u","Ph\u1EE5 thu\u1ED9c v\u00E0o c\u1EA5u h\u00ECnh tr\u00ECnh duy\u1EC7t"],"answer":0},{"question":"Tr\u01B0\u1EDBc khi b\u00E0n giao c\u1ED9t m\u1ED1c Docker \u0026 Kubernetes cho kh\u00E1ch h\u00E0ng tr\u00EAn NASH, b\u1EA1n c\u1EA7n ki\u1EC3m tra g\u00EC?","options":["Build s\u1EA1ch, ch\u1EA1y pass to\u00E0n b\u1ED9 test v\u00E0 \u0111\u1ED1i chi\u1EBFu \u0111\u1EE7 ti\u00EAu ch\u00ED nghi\u1EC7m thu","Ch\u1EC9 g\u1EEDi \u1EA3nh ch\u1EE5p m\u00E0n h\u00ECnh m\u00E0 kh\u00F4ng ki\u1EC3m tra ch\u1EE9c n\u0103ng","B\u1ECF qua ki\u1EC3m th\u1EED tr\u00EAn d\u1EEF li\u1EC7u bi\u00EAn","Kh\u00F4ng c\u1EA7n ghi ch\u00FA b\u00E0n giao"],"answer":0}]', 1, '2026-11-29 09:54:26.803531+00');
INSERT INTO public."SkillTests" ("Id", "SkillId", "Title", "Version", "PassingScore", "TimeLimitMinutes", "TasksJson", "Status", "CreatedAt") VALUES ('f4dc2ba4-2458-49dd-8349-ca7f71620e7b', 'f1d592a4-b68b-4620-932e-3083af1cd9e2', 'Bài kiểm tra năng lực PostgreSQL', 'v1.0', 80, 15, '[{"question":"Trong d\u1EF1 \u00E1n th\u1EF1c t\u1EBF v\u1EDBi PostgreSQL, y\u1EBFu t\u1ED1 n\u00E0o quan tr\u1ECDng nh\u1EA5t \u0111\u1EC3 \u0111\u1EA3m b\u1EA3o kh\u1EA3 n\u0103ng b\u1EA3o tr\u00EC l\u00E2u d\u00E0i?","options":["Ph\u00E2n t\u00E1ch tr\u00E1ch nhi\u1EC7m r\u00F5 r\u00E0ng, c\u00F3 ki\u1EC3m th\u1EED t\u1EF1 \u0111\u1ED9ng v\u00E0 t\u00E0i li\u1EC7u chu\u1EA9n","Vi\u1EBFt to\u00E0n b\u1ED9 logic v\u00E0o m\u1ED9t file duy nh\u1EA5t \u0111\u1EC3 d\u1EC5 t\u00ECm","B\u1ECF qua ki\u1EC3m tra l\u1ED7i \u0111\u1EA7u v\u00E0o \u0111\u1EC3 t\u0103ng t\u1ED1c \u0111\u1ED9 code","Kh\u00F4ng s\u1EED d\u1EE5ng qu\u1EA3n l\u00FD phi\u00EAn b\u1EA3n Git"],"answer":0},{"question":"Khi t\u1ED1i \u01B0u hi\u1EC7u n\u0103ng h\u1EC7 th\u1ED1ng s\u1EED d\u1EE5ng PostgreSQL, b\u01B0\u1EDBc \u0111\u1EA7u ti\u00EAn n\u00EAn l\u00E0m l\u00E0 g\u00EC?","options":["\u0110o \u0111\u1EA1c, profiling \u0111\u1EC3 x\u00E1c \u0111\u1ECBnh \u0111\u00FAng \u0111i\u1EC3m ngh\u1EBDn (bottleneck)","N\u00E2ng c\u1EA5p ph\u1EA7n c\u1EE9ng t\u1ED1i \u0111a ngay l\u1EADp t\u1EE9c","X\u00F3a b\u1ECF to\u00E0n b\u1ED9 log h\u1EC7 th\u1ED1ng","T\u1EAFt x\u00E1c th\u1EF1c ng\u01B0\u1EDDi d\u00F9ng"],"answer":0},{"question":"Trong quy tr\u00ECnh b\u1EA3o m\u1EADt \u1EE9ng d\u1EE5ng PostgreSQL, nguy\u00EAn t\u1EAFc n\u00E0o l\u00E0 b\u1EAFt bu\u1ED9c?","options":["Lu\u00F4n x\u00E1c th\u1EF1c, ph\u00E2n quy\u1EC1n ph\u00EDa server v\u00E0 validate d\u1EEF li\u1EC7u \u0111\u1EA7u v\u00E0o","Tin t\u01B0\u1EDFng ho\u00E0n to\u00E0n d\u1EEF li\u1EC7u g\u1EEDi t\u1EEB tr\u00ECnh duy\u1EC7t","L\u01B0u m\u1EADt kh\u1EA9u d\u1EA1ng plain-text \u0111\u1EC3 d\u1EC5 h\u1ED7 tr\u1EE3","Hardcode kh\u00F3a b\u00ED m\u1EADt l\u00EAn repository c\u00F4ng khai"],"answer":0},{"question":"Khi l\u00E0m vi\u1EC7c nh\u00F3m theo chu\u1EA9n Clean Architecture v\u1EDBi PostgreSQL, t\u1EA7ng Domain n\u00EAn ph\u1EE5 thu\u1ED9c v\u00E0o g\u00EC?","options":["Kh\u00F4ng ph\u1EE5 thu\u1ED9c v\u00E0o t\u1EA7ng Infrastructure hay chi ti\u1EBFt framework ngo\u00E0i","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o UI component","Ph\u1EE5 thu\u1ED9c tr\u1EF1c ti\u1EBFp v\u00E0o driver c\u01A1 s\u1EDF d\u1EEF li\u1EC7u","Ph\u1EE5 thu\u1ED9c v\u00E0o c\u1EA5u h\u00ECnh tr\u00ECnh duy\u1EC7t"],"answer":0},{"question":"Tr\u01B0\u1EDBc khi b\u00E0n giao c\u1ED9t m\u1ED1c PostgreSQL cho kh\u00E1ch h\u00E0ng tr\u00EAn NASH, b\u1EA1n c\u1EA7n ki\u1EC3m tra g\u00EC?","options":["Build s\u1EA1ch, ch\u1EA1y pass to\u00E0n b\u1ED9 test v\u00E0 \u0111\u1ED1i chi\u1EBFu \u0111\u1EE7 ti\u00EAu ch\u00ED nghi\u1EC7m thu","Ch\u1EC9 g\u1EEDi \u1EA3nh ch\u1EE5p m\u00E0n h\u00ECnh m\u00E0 kh\u00F4ng ki\u1EC3m tra ch\u1EE9c n\u0103ng","B\u1ECF qua ki\u1EC3m th\u1EED tr\u00EAn d\u1EEF li\u1EC7u bi\u00EAn","Kh\u00F4ng c\u1EA7n ghi ch\u00FA b\u00E0n giao"],"answer":0}]', 1, '2026-11-29 09:54:26.803434+00');


--
-- Data for Name: Skills; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Skills" ("Id", "Name", "Description", "IsActive", "CreatedAt") VALUES ('004b1062-9c8a-4103-a1d7-4a9ef40dd272', 'Node.js', 'Xây dựng REST API và dịch vụ thời gian thực hiệu suất cao bằng Node.js.', true, '2026-11-29 09:54:26.724672+00');
INSERT INTO public."Skills" ("Id", "Name", "Description", "IsActive", "CreatedAt") VALUES ('3e6b4840-41ca-4902-aa0e-d780af8e5521', 'React / Next.js', 'Xây dựng ứng dụng web hiện đại với React, Next.js, SSR/SSG và TypeScript.', true, '2026-11-29 09:54:26.724666+00');
INSERT INTO public."Skills" ("Id", "Name", "Description", "IsActive", "CreatedAt") VALUES ('4059abb0-3c35-44ad-85c0-6a6825f6863c', 'TypeScript', 'Lập trình an toàn kiểu dữ liệu cho hệ thống Frontend và Node.js quy mô lớn.', true, '2026-11-29 09:54:26.724667+00');
INSERT INTO public."Skills" ("Id", "Name", "Description", "IsActive", "CreatedAt") VALUES ('543d0bd5-13b8-4406-982f-41a39360814c', 'Docker & Kubernetes', 'Containerization, CI/CD và vận hành cụm Kubernetes trên môi trường production.', true, '2026-11-29 09:54:26.724669+00');
INSERT INTO public."Skills" ("Id", "Name", "Description", "IsActive", "CreatedAt") VALUES ('5fa12cf1-1a1c-473e-90df-d9d71603368d', 'QA Automation', 'Kiểm thử tự động End-to-End với Playwright, Cypress và xUnit.', true, '2026-11-29 09:54:26.724691+00');
INSERT INTO public."Skills" ("Id", "Name", "Description", "IsActive", "CreatedAt") VALUES ('7c834ecf-da08-4801-a6bb-e9422fc63227', 'Python', 'Phát triển backend FastAPI/Django, xử lý dữ liệu và tự động hóa.', true, '2026-11-29 09:54:26.724673+00');
INSERT INTO public."Skills" ("Id", "Name", "Description", "IsActive", "CreatedAt") VALUES ('9400e4df-f765-4b8f-bb88-1264cc03d86b', 'Flutter', 'Phát triển ứng dụng di động đa nền tảng iOS và Android mượt mà.', true, '2026-11-29 09:54:26.724677+00');
INSERT INTO public."Skills" ("Id", "Name", "Description", "IsActive", "CreatedAt") VALUES ('94eeb8cf-365a-4686-9c4d-4c9f9739f63d', 'Go (Golang)', 'Xây dựng dịch vụ phân tán hiệu năng cao, đồng thời hóa với Goroutines.', true, '2026-11-29 09:54:26.724678+00');
INSERT INTO public."Skills" ("Id", "Name", "Description", "IsActive", "CreatedAt") VALUES ('9e26bc79-a638-4870-a50a-d6ad508c24be', 'UI/UX Figma', 'Thiết kế giao diện người dùng, hệ thống Design System và prototype tương tác.', true, '2026-11-29 09:54:26.724676+00');
INSERT INTO public."Skills" ("Id", "Name", "Description", "IsActive", "CreatedAt") VALUES ('a7717e3e-029a-4e16-a315-80f3866cfba4', 'C# / .NET', 'Phát triển backend doanh nghiệp với ASP.NET Core, EF Core và Clean Architecture.', true, '2026-11-29 09:54:26.724661+00');
INSERT INTO public."Skills" ("Id", "Name", "Description", "IsActive", "CreatedAt") VALUES ('f1d592a4-b68b-4620-932e-3083af1cd9e2', 'PostgreSQL', 'Thiết kế cơ sở dữ liệu quan hệ, tối ưu truy vấn và chỉ mục hiệu năng cao.', true, '2026-11-29 09:54:26.724668+00');
INSERT INTO public."Skills" ("Id", "Name", "Description", "IsActive", "CreatedAt") VALUES ('f7abd51f-8d74-4f96-a8cd-d8af291aa7cc', 'AWS Cloud', 'Kiến trúc hạ tầng đám mây AWS (EC2, RDS, S3, CloudFront, IAM).', true, '2026-11-29 09:54:26.724675+00');


--
-- Data for Name: SystemSettings; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."SystemSettings" ("Id", "Key", "Value", "UpdatedAt") VALUES ('1886d510-c6a4-4782-9f34-eb8dd45966f5', 'Branding:SiteName', 'NASH', '2026-11-29 09:54:26.686062+00');
INSERT INTO public."SystemSettings" ("Id", "Key", "Value", "UpdatedAt") VALUES ('1c1c316c-e0f8-483b-b034-ffca24bad0ed', 'contract_categories', '[{"id":"it-software","name":"IT \u0026 Software","isActive":true},{"id":"web-fullstack","name":"Web \u0026 Fullstack","isActive":true},{"id":"mobile-app","name":"Mobile Development","isActive":true},{"id":"cloud-devops","name":"Cloud \u0026 DevOps","isActive":true},{"id":"ai-data","name":"AI \u0026 Data Science","isActive":true},{"id":"design-creative","name":"UI/UX \u0026 Design","isActive":true},{"id":"qa-testing","name":"QA \u0026 Automation","isActive":true},{"id":"security","name":"Cybersecurity","isActive":true},{"id":"marketing","name":"Growth \u0026 Marketing","isActive":true},{"id":"general","name":"Chung (General)","isActive":true}]', '2026-11-29 09:54:26.686202+00');
INSERT INTO public."SystemSettings" ("Id", "Key", "Value", "UpdatedAt") VALUES ('23ec89fb-6b34-4de5-bde4-52074aa471e7', 'Footer:Description', 'Nền tảng kết nối Freelancer đã kiểm định năng lực với Doanh nghiệp qua Smart Match minh bạch.', '2026-11-29 09:54:26.686195+00');
INSERT INTO public."SystemSettings" ("Id", "Key", "Value", "UpdatedAt") VALUES ('3c49ad40-55fd-42e1-83b4-51b3ad671b05', 'Seo:SiteTitle', 'NASH - Nền tảng kết nối Freelancer đã kiểm định & Doanh nghiệp', '2026-11-29 09:54:26.686188+00');
INSERT INTO public."SystemSettings" ("Id", "Key", "Value", "UpdatedAt") VALUES ('71379b0f-f183-4e06-ad58-dbab2574003a', 'Footer:CopyrightText', '© 2026 NASH Platform. All rights reserved.', '2026-11-29 09:54:26.686201+00');
INSERT INTO public."SystemSettings" ("Id", "Key", "Value", "UpdatedAt") VALUES ('821bcb59-486c-4834-967a-a659a7778f5b', 'Footer:Address', 'Tầng 12, Tòa nhà Innovation, Quận 1, TP. Hồ Chí Minh', '2026-11-29 09:54:26.686199+00');
INSERT INTO public."SystemSettings" ("Id", "Key", "Value", "UpdatedAt") VALUES ('83831310-4e17-4243-bb40-4c97eff7838f', 'Seo:DefaultKeywords', 'freelancer, it outsourcing, smart match, vietqr, nash', '2026-11-29 09:54:26.686191+00');
INSERT INTO public."SystemSettings" ("Id", "Key", "Value", "UpdatedAt") VALUES ('a47505a9-213f-46a9-9d38-fc6e02bf356e', 'Seo:DefaultDescription', 'Kết nối chuyên gia công nghệ đã kiểm định năng lực với doanh nghiệp qua Smart Match minh bạch và Direct Handshake.', '2026-11-29 09:54:26.68619+00');
INSERT INTO public."SystemSettings" ("Id", "Key", "Value", "UpdatedAt") VALUES ('bb2b1d77-a22d-49b1-b3e6-67f5e926ade1', 'Footer:CompanyName', 'NASH', '2026-11-29 09:54:26.686192+00');
INSERT INTO public."SystemSettings" ("Id", "Key", "Value", "UpdatedAt") VALUES ('bb719ad2-d3b0-4c70-bb30-f727932bb829', 'Footer:Email', 'support@nash.vn', '2026-11-29 09:54:26.686197+00');
INSERT INTO public."SystemSettings" ("Id", "Key", "Value", "UpdatedAt") VALUES ('fc7b8627-4d95-4eb0-9cfb-e92b32a419c3', 'Footer:Phone', '1900 6868', '2026-11-29 09:54:26.686198+00');


--
-- Data for Name: TrafficLogs; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."TrafficLogs" ("Id", "IpAddress", "Country", "CountryCode", "City", "Path", "Method", "Source", "UserAgent", "StatusCode", "Notes", "CreatedAt") VALUES ('325f05a2-23b1-4088-a9f7-a3583c0b3df8', '113.161.72.19', 'Vietnam', 'VN', 'Hanoi', '/contact', 'GET', 'Google Search', 'Mozilla/5.0 (Linux; Android 14) Chrome/126.0', 200, '', '2026-11-28 06:54:28.815124+00');
INSERT INTO public."TrafficLogs" ("Id", "IpAddress", "Country", "CountryCode", "City", "Path", "Method", "Source", "UserAgent", "StatusCode", "Notes", "CreatedAt") VALUES ('472a79f4-2815-4453-bf18-8fb9c105483b', '113.161.72.10', 'Vietnam', 'VN', 'Ho Chi Minh City', '/', 'GET', 'Direct', 'Mozilla/5.0 (Linux; Android 14) Chrome/126.0', 200, '', '2026-11-29 09:54:28.815068+00');
INSERT INTO public."TrafficLogs" ("Id", "IpAddress", "Country", "CountryCode", "City", "Path", "Method", "Source", "UserAgent", "StatusCode", "Notes", "CreatedAt") VALUES ('479de634-b446-437b-a6a2-0ecbfd8a6e9c', '113.161.72.11', 'Vietnam', 'VN', 'Hanoi', '/projects', 'GET', 'Google Search', 'Mozilla/5.0 (Linux; Android 14) Chrome/126.0', 200, '', '2026-11-29 06:54:28.815116+00');
INSERT INTO public."TrafficLogs" ("Id", "IpAddress", "Country", "CountryCode", "City", "Path", "Method", "Source", "UserAgent", "StatusCode", "Notes", "CreatedAt") VALUES ('50666900-5069-4918-baf0-0328f9daeef5', '113.161.72.18', 'Vietnam', 'VN', 'Ho Chi Minh City', '/register', 'GET', 'Direct', 'Mozilla/5.0 (Linux; Android 14) Chrome/126.0', 200, '', '2026-11-28 09:54:28.815123+00');
INSERT INTO public."TrafficLogs" ("Id", "IpAddress", "Country", "CountryCode", "City", "Path", "Method", "Source", "UserAgent", "StatusCode", "Notes", "CreatedAt") VALUES ('8cb6d89c-7086-4bed-897e-12a3495513a1', '113.161.72.12', 'Vietnam', 'VN', 'Ho Chi Minh City', '/freelancers', 'GET', 'Facebook', 'Mozilla/5.0 (Linux; Android 14) Chrome/126.0', 200, '', '2026-11-29 03:54:28.815117+00');
INSERT INTO public."TrafficLogs" ("Id", "IpAddress", "Country", "CountryCode", "City", "Path", "Method", "Source", "UserAgent", "StatusCode", "Notes", "CreatedAt") VALUES ('9cd768fe-8041-460d-bf7d-34a7e5e3dc05', '113.161.72.14', 'Vietnam', 'VN', 'Ho Chi Minh City', '/docs', 'GET', 'Direct', 'Mozilla/5.0 (Linux; Android 14) Chrome/126.0', 200, '', '2026-11-28 21:54:28.815119+00');
INSERT INTO public."TrafficLogs" ("Id", "IpAddress", "Country", "CountryCode", "City", "Path", "Method", "Source", "UserAgent", "StatusCode", "Notes", "CreatedAt") VALUES ('a3119179-926b-45f8-b30b-0f5b27b087e9', '113.161.72.15', 'Vietnam', 'VN', 'Hanoi', '/faq', 'GET', 'Google Search', 'Mozilla/5.0 (Linux; Android 14) Chrome/126.0', 200, '', '2026-11-28 18:54:28.81512+00');
INSERT INTO public."TrafficLogs" ("Id", "IpAddress", "Country", "CountryCode", "City", "Path", "Method", "Source", "UserAgent", "StatusCode", "Notes", "CreatedAt") VALUES ('b75a30dd-2aac-4f71-988c-200156de0edd', '113.161.72.16', 'Vietnam', 'VN', 'Ho Chi Minh City', '/news', 'GET', 'Direct', 'Mozilla/5.0 (Linux; Android 14) Chrome/126.0', 200, '', '2026-11-28 15:54:28.815121+00');
INSERT INTO public."TrafficLogs" ("Id", "IpAddress", "Country", "CountryCode", "City", "Path", "Method", "Source", "UserAgent", "StatusCode", "Notes", "CreatedAt") VALUES ('de6b3c63-2cc6-4361-9ae4-f898970a091d', '113.161.72.13', 'Vietnam', 'VN', 'Hanoi', '/categories', 'GET', 'Zalo Web', 'Mozilla/5.0 (Linux; Android 14) Chrome/126.0', 200, '', '2026-11-29 00:54:28.815118+00');
INSERT INTO public."TrafficLogs" ("Id", "IpAddress", "Country", "CountryCode", "City", "Path", "Method", "Source", "UserAgent", "StatusCode", "Notes", "CreatedAt") VALUES ('e1c214fc-e855-4169-ae4b-a6309cb2b466', '113.161.72.17', 'Vietnam', 'VN', 'Hanoi', '/login', 'GET', 'Zalo App', 'Mozilla/5.0 (Linux; Android 14) Chrome/126.0', 200, '', '2026-11-28 12:54:28.815122+00');
INSERT INTO public."TrafficLogs" ("Id", "IpAddress", "Country", "CountryCode", "City", "Path", "Method", "Source", "UserAgent", "StatusCode", "Notes", "CreatedAt") VALUES ('e15be990-bb90-4de6-8a7f-dc110ffdb37b', '::1', 'Localhost / VN', 'VN', 'Local', '/', 'VISIT', 'Direct', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 200, '', '2026-11-30 15:50:45.798248+00');
INSERT INTO public."TrafficLogs" ("Id", "IpAddress", "Country", "CountryCode", "City", "Path", "Method", "Source", "UserAgent", "StatusCode", "Notes", "CreatedAt") VALUES ('cd56b893-382e-4bf6-8325-c94437886ce9', '::1', 'Localhost / VN', 'VN', 'Local', '/', 'VISIT', 'Direct', 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', 200, '', '2026-11-30 15:51:53.091063+00');


--
-- Data for Name: Users; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."Users" ("Id", "IdentityId", "Email", "FirstName", "LastName", "Role", "CreatedAt", "UpdatedAt", "AdminRoleId") VALUES ('ee38487e-382e-4f04-a348-de05df68056e', '6d1f1b8d-73ed-477a-9bc1-20eed1b2c3f3', 'freelancer@gmail.com', 'Tuấn Hùng', 'Võ', 1, '2026-11-29 09:54:26.282149+00', NULL, NULL);
INSERT INTO public."Users" ("Id", "IdentityId", "Email", "FirstName", "LastName", "Role", "CreatedAt", "UpdatedAt", "AdminRoleId") VALUES ('e070cb2b-16bb-4b06-99a4-ab0d0bae393e', 'e6fbcd64-1602-46c7-a9d7-14fde07ed03b', 'client@gmail.com', 'Minh Anh', 'Nguyễn', 2, '2026-11-29 09:54:26.449643+00', NULL, NULL);
INSERT INTO public."Users" ("Id", "IdentityId", "Email", "FirstName", "LastName", "Role", "CreatedAt", "UpdatedAt", "AdminRoleId") VALUES ('b4695b40-e4f0-4c3e-9ea0-2c42313d3b1d', '76cd5895-5d44-4a65-a696-e1cd097fd1c1', 'admin@gmail.com', 'Admin', 'NASH', 0, '2026-11-29 09:54:26.036804+00', NULL, '3a51644e-9ebe-4167-9c6e-5d78b1363774');


--
-- Data for Name: VerifiedSkills; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."VerifiedSkills" ("Id", "UserId", "SkillId", "SkillTestAttemptId", "Status", "VerifiedAt", "ExpiredAt") VALUES ('032dec2f-6ec0-4e8c-a229-10be6f72df3c', 'ee38487e-382e-4f04-a348-de05df68056e', 'a7717e3e-029a-4e16-a315-80f3866cfba4', '3907aeaf-770f-40b6-ba2f-0f6a87de0473', 1, '2026-11-09 09:54:27.482159+00', '2027-11-29 09:54:27.482263+00');
INSERT INTO public."VerifiedSkills" ("Id", "UserId", "SkillId", "SkillTestAttemptId", "Status", "VerifiedAt", "ExpiredAt") VALUES ('03562166-3885-48dd-96b4-39da8a677b8a', 'ee38487e-382e-4f04-a348-de05df68056e', 'f1d592a4-b68b-4620-932e-3083af1cd9e2', '6bb404b1-b4d3-4c54-becb-295bf02ff7f4', 1, '2026-11-09 09:54:27.482536+00', '2027-11-29 09:54:27.482536+00');
INSERT INTO public."VerifiedSkills" ("Id", "UserId", "SkillId", "SkillTestAttemptId", "Status", "VerifiedAt", "ExpiredAt") VALUES ('06d16444-13e8-415b-84f3-98b098e6d2e9', 'ee38487e-382e-4f04-a348-de05df68056e', '004b1062-9c8a-4103-a1d7-4a9ef40dd272', 'a3d56157-dc01-49e6-819a-59f58302d847', 1, '2026-11-09 09:54:27.482545+00', '2027-11-29 09:54:27.482545+00');
INSERT INTO public."VerifiedSkills" ("Id", "UserId", "SkillId", "SkillTestAttemptId", "Status", "VerifiedAt", "ExpiredAt") VALUES ('31aff86b-52f4-4213-9714-087a4b300ba1', 'ee38487e-382e-4f04-a348-de05df68056e', '7c834ecf-da08-4801-a6bb-e9422fc63227', 'e5690d02-bb6e-417d-a0c1-57667e4ec229', 1, '2026-11-09 09:54:27.482548+00', '2027-11-29 09:54:27.482548+00');
INSERT INTO public."VerifiedSkills" ("Id", "UserId", "SkillId", "SkillTestAttemptId", "Status", "VerifiedAt", "ExpiredAt") VALUES ('818f3806-fd13-47fd-90b8-03679e17e970', 'ee38487e-382e-4f04-a348-de05df68056e', '4059abb0-3c35-44ad-85c0-6a6825f6863c', 'c9ad92c2-0500-4fec-9bad-cbba8f033b81', 1, '2026-11-09 09:54:27.482533+00', '2027-11-29 09:54:27.482533+00');
INSERT INTO public."VerifiedSkills" ("Id", "UserId", "SkillId", "SkillTestAttemptId", "Status", "VerifiedAt", "ExpiredAt") VALUES ('83e2f1c6-ed96-4379-ae64-2ce9ec5cdfbd', 'ee38487e-382e-4f04-a348-de05df68056e', '3e6b4840-41ca-4902-aa0e-d780af8e5521', '48cb9a94-b046-4f76-b2e8-50fa1a682821', 1, '2026-11-09 09:54:27.482529+00', '2027-11-29 09:54:27.482529+00');
INSERT INTO public."VerifiedSkills" ("Id", "UserId", "SkillId", "SkillTestAttemptId", "Status", "VerifiedAt", "ExpiredAt") VALUES ('858f32a8-653e-4afe-9823-46cac453706f', 'ee38487e-382e-4f04-a348-de05df68056e', '9e26bc79-a638-4870-a50a-d6ad508c24be', '518f1fc8-f740-4e18-8206-02874af5a11b', 1, '2026-11-09 09:54:27.482554+00', '2027-11-29 09:54:27.482554+00');
INSERT INTO public."VerifiedSkills" ("Id", "UserId", "SkillId", "SkillTestAttemptId", "Status", "VerifiedAt", "ExpiredAt") VALUES ('a48ef4df-1b8b-4c88-b12c-beac30185cd1', 'ee38487e-382e-4f04-a348-de05df68056e', '9400e4df-f765-4b8f-bb88-1264cc03d86b', '2b08533c-087b-4f33-ba34-c2b960101293', 1, '2026-11-09 09:54:27.482557+00', '2027-11-29 09:54:27.482557+00');
INSERT INTO public."VerifiedSkills" ("Id", "UserId", "SkillId", "SkillTestAttemptId", "Status", "VerifiedAt", "ExpiredAt") VALUES ('aa52a93e-b5c4-496d-99ef-897374639cf4', 'ee38487e-382e-4f04-a348-de05df68056e', 'f7abd51f-8d74-4f96-a8cd-d8af291aa7cc', '0069be3d-d55c-48a4-ae3d-964d68171fb3', 1, '2026-11-09 09:54:27.482551+00', '2027-11-29 09:54:27.482551+00');
INSERT INTO public."VerifiedSkills" ("Id", "UserId", "SkillId", "SkillTestAttemptId", "Status", "VerifiedAt", "ExpiredAt") VALUES ('c50131b4-c3d5-44cf-b77e-3fe91e1c4dc3', 'ee38487e-382e-4f04-a348-de05df68056e', '543d0bd5-13b8-4406-982f-41a39360814c', '5d828e35-2a8f-4231-b1c9-46139ecbb1fb', 1, '2026-11-09 09:54:27.482542+00', '2027-11-29 09:54:27.482542+00');


--
-- Data for Name: WorkExperiences; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."WorkExperiences" ("Id", "FreelancerProfileId", "CompanyName", "Position", "StartDate", "EndDate", "IsCurrentRole", "Description", "CreatedAt") VALUES ('03b14f65-1f9a-41c9-96ff-50b5ad7480a9', '275723df-a948-4737-a14b-1fc303fb9e50', 'NASH Consulting Partner', 'Independent Solution Architect', '2025-10-01 00:00:00+00', NULL, true, 'Tham gia phát triển kiến trúc hệ thống lõi, tối ưu hóa truy vấn PostgreSQL và xây dựng quy trình CI/CD tự động tại NASH Consulting Partner.', '2026-11-29 09:54:27.327397+00');
INSERT INTO public."WorkExperiences" ("Id", "FreelancerProfileId", "CompanyName", "Position", "StartDate", "EndDate", "IsCurrentRole", "Description", "CreatedAt") VALUES ('2346af57-9944-4c56-a3a3-3c36ddcd8ba9', '275723df-a948-4737-a14b-1fc303fb9e50', 'Tiki Tech Hub', 'Fullstack Software Engineer', '2023-02-01 00:00:00+00', '2024-02-01 00:00:00+00', false, 'Tham gia phát triển kiến trúc hệ thống lõi, tối ưu hóa truy vấn PostgreSQL và xây dựng quy trình CI/CD tự động tại Tiki Tech Hub.', '2026-11-29 09:54:27.326942+00');
INSERT INTO public."WorkExperiences" ("Id", "FreelancerProfileId", "CompanyName", "Position", "StartDate", "EndDate", "IsCurrentRole", "Description", "CreatedAt") VALUES ('308ee535-db28-4202-899f-956e4f4d9aba', '275723df-a948-4737-a14b-1fc303fb9e50', 'FPT Software Global', 'Software Engineer (.NET / React)', '2021-04-01 00:00:00+00', '2022-04-01 00:00:00+00', false, 'Tham gia phát triển kiến trúc hệ thống lõi, tối ưu hóa truy vấn PostgreSQL và xây dựng quy trình CI/CD tự động tại FPT Software Global.', '2026-11-29 09:54:27.327203+00');
INSERT INTO public."WorkExperiences" ("Id", "FreelancerProfileId", "CompanyName", "Position", "StartDate", "EndDate", "IsCurrentRole", "Description", "CreatedAt") VALUES ('3261418b-ce8b-478e-ae97-d33b454353ec', '275723df-a948-4737-a14b-1fc303fb9e50', 'KMS Technology Vietnam', 'Associate Software Engineer', '2020-05-01 00:00:00+00', '2021-05-01 00:00:00+00', false, 'Tham gia phát triển kiến trúc hệ thống lõi, tối ưu hóa truy vấn PostgreSQL và xây dựng quy trình CI/CD tự động tại KMS Technology Vietnam.', '2026-11-29 09:54:27.32724+00');
INSERT INTO public."WorkExperiences" ("Id", "FreelancerProfileId", "CompanyName", "Position", "StartDate", "EndDate", "IsCurrentRole", "Description", "CreatedAt") VALUES ('44eada5e-874f-4b78-afb8-5f8947ca688a', '275723df-a948-4737-a14b-1fc303fb9e50', 'Sendo Tech', 'Database Optimization Intern', '2018-08-01 00:00:00+00', '2019-08-01 00:00:00+00', false, 'Tham gia phát triển kiến trúc hệ thống lõi, tối ưu hóa truy vấn PostgreSQL và xây dựng quy trình CI/CD tự động tại Sendo Tech.', '2026-11-29 09:54:27.327334+00');
INSERT INTO public."WorkExperiences" ("Id", "FreelancerProfileId", "CompanyName", "Position", "StartDate", "EndDate", "IsCurrentRole", "Description", "CreatedAt") VALUES ('56df0f6c-f667-4857-8d36-3847dcb9fd6b', '275723df-a948-4737-a14b-1fc303fb9e50', 'VNPAY Enterprise Solutions', 'Senior .NET Backend Engineer', '2024-01-01 00:00:00+00', NULL, true, 'Tham gia phát triển kiến trúc hệ thống lõi, tối ưu hóa truy vấn PostgreSQL và xây dựng quy trình CI/CD tự động tại VNPAY Enterprise Solutions.', '2026-11-29 09:54:27.30122+00');
INSERT INTO public."WorkExperiences" ("Id", "FreelancerProfileId", "CompanyName", "Position", "StartDate", "EndDate", "IsCurrentRole", "Description", "CreatedAt") VALUES ('798372f0-ea29-499c-9130-a622b6b8812d', '275723df-a948-4737-a14b-1fc303fb9e50', 'Base.vn SaaS Platform', 'Frontend Developer (TypeScript)', '2019-06-01 00:00:00+00', '2020-06-01 00:00:00+00', false, 'Tham gia phát triển kiến trúc hệ thống lõi, tối ưu hóa truy vấn PostgreSQL và xây dựng quy trình CI/CD tự động tại Base.vn SaaS Platform.', '2026-11-29 09:54:27.327279+00');
INSERT INTO public."WorkExperiences" ("Id", "FreelancerProfileId", "CompanyName", "Position", "StartDate", "EndDate", "IsCurrentRole", "Description", "CreatedAt") VALUES ('7d41f06c-269b-4911-acaa-b28198c832f6', '275723df-a948-4737-a14b-1fc303fb9e50', 'Momo FinTech Lab', 'Backend Developer', '2022-03-01 00:00:00+00', '2023-03-01 00:00:00+00', false, 'Tham gia phát triển kiến trúc hệ thống lõi, tối ưu hóa truy vấn PostgreSQL và xây dựng quy trình CI/CD tự động tại Momo FinTech Lab.', '2026-11-29 09:54:27.327161+00');
INSERT INTO public."WorkExperiences" ("Id", "FreelancerProfileId", "CompanyName", "Position", "StartDate", "EndDate", "IsCurrentRole", "Description", "CreatedAt") VALUES ('85689140-e3f6-4a01-ba84-77c6a07d7b90', '275723df-a948-4737-a14b-1fc303fb9e50', 'Haravan Commerce', 'Junior Web Developer', '2018-07-01 00:00:00+00', '2019-07-01 00:00:00+00', false, 'Tham gia phát triển kiến trúc hệ thống lõi, tối ưu hóa truy vấn PostgreSQL và xây dựng quy trình CI/CD tự động tại Haravan Commerce.', '2026-11-29 09:54:27.327307+00');
INSERT INTO public."WorkExperiences" ("Id", "FreelancerProfileId", "CompanyName", "Position", "StartDate", "EndDate", "IsCurrentRole", "Description", "CreatedAt") VALUES ('c03840c1-dce5-4faa-bc28-bf358a188576', '275723df-a948-4737-a14b-1fc303fb9e50', 'ZaloPay Engineering', 'API Integration Specialist', '2023-09-01 00:00:00+00', '2024-09-01 00:00:00+00', false, 'Tham gia phát triển kiến trúc hệ thống lõi, tối ưu hóa truy vấn PostgreSQL và xây dựng quy trình CI/CD tự động tại ZaloPay Engineering.', '2026-11-29 09:54:27.327362+00');


--
-- Data for Name: __EFMigrationsHistory; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261002160613_Phase1Identity', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261002162206_Phase2Skills', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261002162518_SeedSkills', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261002164548_Phase3Projects', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261002171007_Phase4SmartMatch', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261004083802_Phase5DirectHandshake', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261004090551_Phase6Work', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261004153753_Phase7CmsSeo', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261123155049_AddFreelancerPortfolioAndExtendedProfile', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261124141854_AddComprehensiveProjectFields', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261124145052_AddPaymentAndBankingFields', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261125170000_AddClientProfile', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261126140504_AddFreelancerBankingFields', '8.0.8');
INSERT INTO public."__EFMigrationsHistory" ("MigrationId", "ProductVersion") VALUES ('20261126145924_AddAdminCmsCrmAnalyticsRbac', '8.0.8');


--
-- Name: AspNetRoleClaims_Id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."AspNetRoleClaims_Id_seq"', 1, false);


--
-- Name: AspNetUserClaims_Id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."AspNetUserClaims_Id_seq"', 1, false);


--
-- Name: AdminRoles PK_AdminRoles; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AdminRoles"
    ADD CONSTRAINT "PK_AdminRoles" PRIMARY KEY ("Id");


--
-- Name: Articles PK_Articles; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Articles"
    ADD CONSTRAINT "PK_Articles" PRIMARY KEY ("Id");


--
-- Name: AspNetRoleClaims PK_AspNetRoleClaims; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetRoleClaims"
    ADD CONSTRAINT "PK_AspNetRoleClaims" PRIMARY KEY ("Id");


--
-- Name: AspNetRoles PK_AspNetRoles; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetRoles"
    ADD CONSTRAINT "PK_AspNetRoles" PRIMARY KEY ("Id");


--
-- Name: AspNetUserClaims PK_AspNetUserClaims; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetUserClaims"
    ADD CONSTRAINT "PK_AspNetUserClaims" PRIMARY KEY ("Id");


--
-- Name: AspNetUserLogins PK_AspNetUserLogins; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetUserLogins"
    ADD CONSTRAINT "PK_AspNetUserLogins" PRIMARY KEY ("LoginProvider", "ProviderKey");


--
-- Name: AspNetUserRoles PK_AspNetUserRoles; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetUserRoles"
    ADD CONSTRAINT "PK_AspNetUserRoles" PRIMARY KEY ("UserId", "RoleId");


--
-- Name: AspNetUserTokens PK_AspNetUserTokens; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetUserTokens"
    ADD CONSTRAINT "PK_AspNetUserTokens" PRIMARY KEY ("UserId", "LoginProvider", "Name");


--
-- Name: AspNetUsers PK_AspNetUsers; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetUsers"
    ADD CONSTRAINT "PK_AspNetUsers" PRIMARY KEY ("Id");


--
-- Name: CcEmailContacts PK_CcEmailContacts; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."CcEmailContacts"
    ADD CONSTRAINT "PK_CcEmailContacts" PRIMARY KEY ("Id");


--
-- Name: Certifications PK_Certifications; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Certifications"
    ADD CONSTRAINT "PK_Certifications" PRIMARY KEY ("Id");


--
-- Name: ClientProfiles PK_ClientProfiles; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ClientProfiles"
    ADD CONSTRAINT "PK_ClientProfiles" PRIMARY KEY ("Id");


--
-- Name: ContactInquiries PK_ContactInquiries; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ContactInquiries"
    ADD CONSTRAINT "PK_ContactInquiries" PRIMARY KEY ("Id");


--
-- Name: ContactTopics PK_ContactTopics; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ContactTopics"
    ADD CONSTRAINT "PK_ContactTopics" PRIMARY KEY ("Id");


--
-- Name: ContractDrafts PK_ContractDrafts; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ContractDrafts"
    ADD CONSTRAINT "PK_ContractDrafts" PRIMARY KEY ("Id");


--
-- Name: ContractTemplates PK_ContractTemplates; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ContractTemplates"
    ADD CONSTRAINT "PK_ContractTemplates" PRIMARY KEY ("Id");


--
-- Name: Contracts PK_Contracts; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Contracts"
    ADD CONSTRAINT "PK_Contracts" PRIMARY KEY ("Id");


--
-- Name: Educations PK_Educations; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Educations"
    ADD CONSTRAINT "PK_Educations" PRIMARY KEY ("Id");


--
-- Name: EmailTemplates PK_EmailTemplates; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."EmailTemplates"
    ADD CONSTRAINT "PK_EmailTemplates" PRIMARY KEY ("Id");


--
-- Name: FaqItems PK_FaqItems; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."FaqItems"
    ADD CONSTRAINT "PK_FaqItems" PRIMARY KEY ("Id");


--
-- Name: FreelancerProfiles PK_FreelancerProfiles; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."FreelancerProfiles"
    ADD CONSTRAINT "PK_FreelancerProfiles" PRIMARY KEY ("Id");


--
-- Name: Invitations PK_Invitations; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Invitations"
    ADD CONSTRAINT "PK_Invitations" PRIMARY KEY ("Id");


--
-- Name: Languages PK_Languages; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Languages"
    ADD CONSTRAINT "PK_Languages" PRIMARY KEY ("Id");


--
-- Name: Matches PK_Matches; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Matches"
    ADD CONSTRAINT "PK_Matches" PRIMARY KEY ("Id");


--
-- Name: MediaAssets PK_MediaAssets; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."MediaAssets"
    ADD CONSTRAINT "PK_MediaAssets" PRIMARY KEY ("Id");


--
-- Name: Milestones PK_Milestones; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Milestones"
    ADD CONSTRAINT "PK_Milestones" PRIMARY KEY ("Id");


--
-- Name: Notifications PK_Notifications; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Notifications"
    ADD CONSTRAINT "PK_Notifications" PRIMARY KEY ("Id");


--
-- Name: Pages PK_Pages; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Pages"
    ADD CONSTRAINT "PK_Pages" PRIMARY KEY ("Id");


--
-- Name: PaymentTransactions PK_PaymentTransactions; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."PaymentTransactions"
    ADD CONSTRAINT "PK_PaymentTransactions" PRIMARY KEY ("Id");


--
-- Name: PortfolioItems PK_PortfolioItems; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."PortfolioItems"
    ADD CONSTRAINT "PK_PortfolioItems" PRIMARY KEY ("Id");


--
-- Name: ProjectSkillRequirements PK_ProjectSkillRequirements; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ProjectSkillRequirements"
    ADD CONSTRAINT "PK_ProjectSkillRequirements" PRIMARY KEY ("Id");


--
-- Name: Projects PK_Projects; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Projects"
    ADD CONSTRAINT "PK_Projects" PRIMARY KEY ("Id");


--
-- Name: Reviews PK_Reviews; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Reviews"
    ADD CONSTRAINT "PK_Reviews" PRIMARY KEY ("Id");


--
-- Name: SkillTestAttempts PK_SkillTestAttempts; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."SkillTestAttempts"
    ADD CONSTRAINT "PK_SkillTestAttempts" PRIMARY KEY ("Id");


--
-- Name: SkillTests PK_SkillTests; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."SkillTests"
    ADD CONSTRAINT "PK_SkillTests" PRIMARY KEY ("Id");


--
-- Name: Skills PK_Skills; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Skills"
    ADD CONSTRAINT "PK_Skills" PRIMARY KEY ("Id");


--
-- Name: SystemSettings PK_SystemSettings; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."SystemSettings"
    ADD CONSTRAINT "PK_SystemSettings" PRIMARY KEY ("Id");


--
-- Name: TrafficLogs PK_TrafficLogs; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."TrafficLogs"
    ADD CONSTRAINT "PK_TrafficLogs" PRIMARY KEY ("Id");


--
-- Name: Users PK_Users; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "PK_Users" PRIMARY KEY ("Id");


--
-- Name: VerifiedSkills PK_VerifiedSkills; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."VerifiedSkills"
    ADD CONSTRAINT "PK_VerifiedSkills" PRIMARY KEY ("Id");


--
-- Name: WorkExperiences PK_WorkExperiences; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."WorkExperiences"
    ADD CONSTRAINT "PK_WorkExperiences" PRIMARY KEY ("Id");


--
-- Name: __EFMigrationsHistory PK___EFMigrationsHistory; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."__EFMigrationsHistory"
    ADD CONSTRAINT "PK___EFMigrationsHistory" PRIMARY KEY ("MigrationId");


--
-- Name: EmailIndex; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "EmailIndex" ON public."AspNetUsers" USING btree ("NormalizedEmail");


--
-- Name: IX_AdminRoles_Name; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IX_AdminRoles_Name" ON public."AdminRoles" USING btree ("Name");


--
-- Name: IX_Articles_AuthorId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Articles_AuthorId" ON public."Articles" USING btree ("AuthorId");


--
-- Name: IX_Articles_Slug; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IX_Articles_Slug" ON public."Articles" USING btree ("Slug");


--
-- Name: IX_AspNetRoleClaims_RoleId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_AspNetRoleClaims_RoleId" ON public."AspNetRoleClaims" USING btree ("RoleId");


--
-- Name: IX_AspNetUserClaims_UserId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_AspNetUserClaims_UserId" ON public."AspNetUserClaims" USING btree ("UserId");


--
-- Name: IX_AspNetUserLogins_UserId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_AspNetUserLogins_UserId" ON public."AspNetUserLogins" USING btree ("UserId");


--
-- Name: IX_AspNetUserRoles_RoleId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_AspNetUserRoles_RoleId" ON public."AspNetUserRoles" USING btree ("RoleId");


--
-- Name: IX_Certifications_FreelancerProfileId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Certifications_FreelancerProfileId" ON public."Certifications" USING btree ("FreelancerProfileId");


--
-- Name: IX_ClientProfiles_UserId; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IX_ClientProfiles_UserId" ON public."ClientProfiles" USING btree ("UserId");


--
-- Name: IX_ContactInquiries_TopicId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_ContactInquiries_TopicId" ON public."ContactInquiries" USING btree ("TopicId");


--
-- Name: IX_ContractDrafts_CreatedById; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_ContractDrafts_CreatedById" ON public."ContractDrafts" USING btree ("CreatedById");


--
-- Name: IX_ContractDrafts_InvitationId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_ContractDrafts_InvitationId" ON public."ContractDrafts" USING btree ("InvitationId");


--
-- Name: IX_Contracts_AcceptedDraftId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Contracts_AcceptedDraftId" ON public."Contracts" USING btree ("AcceptedDraftId");


--
-- Name: IX_Contracts_FreelancerId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Contracts_FreelancerId" ON public."Contracts" USING btree ("FreelancerId");


--
-- Name: IX_Contracts_ProjectId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Contracts_ProjectId" ON public."Contracts" USING btree ("ProjectId");


--
-- Name: IX_Educations_FreelancerProfileId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Educations_FreelancerProfileId" ON public."Educations" USING btree ("FreelancerProfileId");


--
-- Name: IX_EmailTemplates_Key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IX_EmailTemplates_Key" ON public."EmailTemplates" USING btree ("Key");


--
-- Name: IX_FreelancerProfiles_UserId; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IX_FreelancerProfiles_UserId" ON public."FreelancerProfiles" USING btree ("UserId");


--
-- Name: IX_Invitations_FreelancerId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Invitations_FreelancerId" ON public."Invitations" USING btree ("FreelancerId");


--
-- Name: IX_Invitations_ProjectId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Invitations_ProjectId" ON public."Invitations" USING btree ("ProjectId");


--
-- Name: IX_Invitations_SenderId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Invitations_SenderId" ON public."Invitations" USING btree ("SenderId");


--
-- Name: IX_Languages_FreelancerProfileId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Languages_FreelancerProfileId" ON public."Languages" USING btree ("FreelancerProfileId");


--
-- Name: IX_Matches_FreelancerId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Matches_FreelancerId" ON public."Matches" USING btree ("FreelancerId");


--
-- Name: IX_Matches_ProjectId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Matches_ProjectId" ON public."Matches" USING btree ("ProjectId");


--
-- Name: IX_Milestones_ContractId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Milestones_ContractId" ON public."Milestones" USING btree ("ContractId");


--
-- Name: IX_Notifications_UserId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Notifications_UserId" ON public."Notifications" USING btree ("UserId");


--
-- Name: IX_Pages_Slug; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IX_Pages_Slug" ON public."Pages" USING btree ("Slug");


--
-- Name: IX_PaymentTransactions_ContractId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_PaymentTransactions_ContractId" ON public."PaymentTransactions" USING btree ("ContractId");


--
-- Name: IX_PaymentTransactions_MilestoneId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_PaymentTransactions_MilestoneId" ON public."PaymentTransactions" USING btree ("MilestoneId");


--
-- Name: IX_PaymentTransactions_PayeeId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_PaymentTransactions_PayeeId" ON public."PaymentTransactions" USING btree ("PayeeId");


--
-- Name: IX_PaymentTransactions_PayerId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_PaymentTransactions_PayerId" ON public."PaymentTransactions" USING btree ("PayerId");


--
-- Name: IX_PortfolioItems_FreelancerProfileId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_PortfolioItems_FreelancerProfileId" ON public."PortfolioItems" USING btree ("FreelancerProfileId");


--
-- Name: IX_ProjectSkillRequirements_ProjectId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_ProjectSkillRequirements_ProjectId" ON public."ProjectSkillRequirements" USING btree ("ProjectId");


--
-- Name: IX_ProjectSkillRequirements_SkillId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_ProjectSkillRequirements_SkillId" ON public."ProjectSkillRequirements" USING btree ("SkillId");


--
-- Name: IX_Projects_ClientId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Projects_ClientId" ON public."Projects" USING btree ("ClientId");


--
-- Name: IX_Reviews_ContractId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Reviews_ContractId" ON public."Reviews" USING btree ("ContractId");


--
-- Name: IX_Reviews_RevieweeId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Reviews_RevieweeId" ON public."Reviews" USING btree ("RevieweeId");


--
-- Name: IX_Reviews_ReviewerId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Reviews_ReviewerId" ON public."Reviews" USING btree ("ReviewerId");


--
-- Name: IX_SkillTestAttempts_SkillTestId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_SkillTestAttempts_SkillTestId" ON public."SkillTestAttempts" USING btree ("SkillTestId");


--
-- Name: IX_SkillTestAttempts_UserId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_SkillTestAttempts_UserId" ON public."SkillTestAttempts" USING btree ("UserId");


--
-- Name: IX_SkillTests_SkillId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_SkillTests_SkillId" ON public."SkillTests" USING btree ("SkillId");


--
-- Name: IX_SystemSettings_Key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "IX_SystemSettings_Key" ON public."SystemSettings" USING btree ("Key");


--
-- Name: IX_TrafficLogs_CreatedAt; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_TrafficLogs_CreatedAt" ON public."TrafficLogs" USING btree ("CreatedAt");


--
-- Name: IX_Users_AdminRoleId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_Users_AdminRoleId" ON public."Users" USING btree ("AdminRoleId");


--
-- Name: IX_VerifiedSkills_SkillId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_VerifiedSkills_SkillId" ON public."VerifiedSkills" USING btree ("SkillId");


--
-- Name: IX_VerifiedSkills_SkillTestAttemptId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_VerifiedSkills_SkillTestAttemptId" ON public."VerifiedSkills" USING btree ("SkillTestAttemptId");


--
-- Name: IX_VerifiedSkills_UserId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_VerifiedSkills_UserId" ON public."VerifiedSkills" USING btree ("UserId");


--
-- Name: IX_WorkExperiences_FreelancerProfileId; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "IX_WorkExperiences_FreelancerProfileId" ON public."WorkExperiences" USING btree ("FreelancerProfileId");


--
-- Name: RoleNameIndex; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "RoleNameIndex" ON public."AspNetRoles" USING btree ("NormalizedName");


--
-- Name: UserNameIndex; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX "UserNameIndex" ON public."AspNetUsers" USING btree ("NormalizedUserName");


--
-- Name: Articles FK_Articles_Users_AuthorId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Articles"
    ADD CONSTRAINT "FK_Articles_Users_AuthorId" FOREIGN KEY ("AuthorId") REFERENCES public."Users"("Id") ON DELETE RESTRICT;


--
-- Name: AspNetRoleClaims FK_AspNetRoleClaims_AspNetRoles_RoleId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetRoleClaims"
    ADD CONSTRAINT "FK_AspNetRoleClaims_AspNetRoles_RoleId" FOREIGN KEY ("RoleId") REFERENCES public."AspNetRoles"("Id") ON DELETE CASCADE;


--
-- Name: AspNetUserClaims FK_AspNetUserClaims_AspNetUsers_UserId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetUserClaims"
    ADD CONSTRAINT "FK_AspNetUserClaims_AspNetUsers_UserId" FOREIGN KEY ("UserId") REFERENCES public."AspNetUsers"("Id") ON DELETE CASCADE;


--
-- Name: AspNetUserLogins FK_AspNetUserLogins_AspNetUsers_UserId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetUserLogins"
    ADD CONSTRAINT "FK_AspNetUserLogins_AspNetUsers_UserId" FOREIGN KEY ("UserId") REFERENCES public."AspNetUsers"("Id") ON DELETE CASCADE;


--
-- Name: AspNetUserRoles FK_AspNetUserRoles_AspNetRoles_RoleId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetUserRoles"
    ADD CONSTRAINT "FK_AspNetUserRoles_AspNetRoles_RoleId" FOREIGN KEY ("RoleId") REFERENCES public."AspNetRoles"("Id") ON DELETE CASCADE;


--
-- Name: AspNetUserRoles FK_AspNetUserRoles_AspNetUsers_UserId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetUserRoles"
    ADD CONSTRAINT "FK_AspNetUserRoles_AspNetUsers_UserId" FOREIGN KEY ("UserId") REFERENCES public."AspNetUsers"("Id") ON DELETE CASCADE;


--
-- Name: AspNetUserTokens FK_AspNetUserTokens_AspNetUsers_UserId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."AspNetUserTokens"
    ADD CONSTRAINT "FK_AspNetUserTokens_AspNetUsers_UserId" FOREIGN KEY ("UserId") REFERENCES public."AspNetUsers"("Id") ON DELETE CASCADE;


--
-- Name: Certifications FK_Certifications_FreelancerProfiles_FreelancerProfileId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Certifications"
    ADD CONSTRAINT "FK_Certifications_FreelancerProfiles_FreelancerProfileId" FOREIGN KEY ("FreelancerProfileId") REFERENCES public."FreelancerProfiles"("Id") ON DELETE CASCADE;


--
-- Name: ClientProfiles FK_ClientProfiles_Users_UserId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ClientProfiles"
    ADD CONSTRAINT "FK_ClientProfiles_Users_UserId" FOREIGN KEY ("UserId") REFERENCES public."Users"("Id") ON DELETE CASCADE;


--
-- Name: ContactInquiries FK_ContactInquiries_ContactTopics_TopicId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ContactInquiries"
    ADD CONSTRAINT "FK_ContactInquiries_ContactTopics_TopicId" FOREIGN KEY ("TopicId") REFERENCES public."ContactTopics"("Id") ON DELETE SET NULL;


--
-- Name: ContractDrafts FK_ContractDrafts_Invitations_InvitationId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ContractDrafts"
    ADD CONSTRAINT "FK_ContractDrafts_Invitations_InvitationId" FOREIGN KEY ("InvitationId") REFERENCES public."Invitations"("Id") ON DELETE CASCADE;


--
-- Name: ContractDrafts FK_ContractDrafts_Users_CreatedById; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ContractDrafts"
    ADD CONSTRAINT "FK_ContractDrafts_Users_CreatedById" FOREIGN KEY ("CreatedById") REFERENCES public."Users"("Id") ON DELETE RESTRICT;


--
-- Name: Contracts FK_Contracts_ContractDrafts_AcceptedDraftId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Contracts"
    ADD CONSTRAINT "FK_Contracts_ContractDrafts_AcceptedDraftId" FOREIGN KEY ("AcceptedDraftId") REFERENCES public."ContractDrafts"("Id") ON DELETE RESTRICT;


--
-- Name: Contracts FK_Contracts_Projects_ProjectId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Contracts"
    ADD CONSTRAINT "FK_Contracts_Projects_ProjectId" FOREIGN KEY ("ProjectId") REFERENCES public."Projects"("Id") ON DELETE CASCADE;


--
-- Name: Contracts FK_Contracts_Users_FreelancerId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Contracts"
    ADD CONSTRAINT "FK_Contracts_Users_FreelancerId" FOREIGN KEY ("FreelancerId") REFERENCES public."Users"("Id") ON DELETE RESTRICT;


--
-- Name: Educations FK_Educations_FreelancerProfiles_FreelancerProfileId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Educations"
    ADD CONSTRAINT "FK_Educations_FreelancerProfiles_FreelancerProfileId" FOREIGN KEY ("FreelancerProfileId") REFERENCES public."FreelancerProfiles"("Id") ON DELETE CASCADE;


--
-- Name: FreelancerProfiles FK_FreelancerProfiles_Users_UserId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."FreelancerProfiles"
    ADD CONSTRAINT "FK_FreelancerProfiles_Users_UserId" FOREIGN KEY ("UserId") REFERENCES public."Users"("Id") ON DELETE CASCADE;


--
-- Name: Invitations FK_Invitations_Projects_ProjectId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Invitations"
    ADD CONSTRAINT "FK_Invitations_Projects_ProjectId" FOREIGN KEY ("ProjectId") REFERENCES public."Projects"("Id") ON DELETE CASCADE;


--
-- Name: Invitations FK_Invitations_Users_FreelancerId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Invitations"
    ADD CONSTRAINT "FK_Invitations_Users_FreelancerId" FOREIGN KEY ("FreelancerId") REFERENCES public."Users"("Id") ON DELETE RESTRICT;


--
-- Name: Invitations FK_Invitations_Users_SenderId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Invitations"
    ADD CONSTRAINT "FK_Invitations_Users_SenderId" FOREIGN KEY ("SenderId") REFERENCES public."Users"("Id") ON DELETE RESTRICT;


--
-- Name: Languages FK_Languages_FreelancerProfiles_FreelancerProfileId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Languages"
    ADD CONSTRAINT "FK_Languages_FreelancerProfiles_FreelancerProfileId" FOREIGN KEY ("FreelancerProfileId") REFERENCES public."FreelancerProfiles"("Id") ON DELETE CASCADE;


--
-- Name: Matches FK_Matches_Projects_ProjectId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Matches"
    ADD CONSTRAINT "FK_Matches_Projects_ProjectId" FOREIGN KEY ("ProjectId") REFERENCES public."Projects"("Id") ON DELETE CASCADE;


--
-- Name: Matches FK_Matches_Users_FreelancerId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Matches"
    ADD CONSTRAINT "FK_Matches_Users_FreelancerId" FOREIGN KEY ("FreelancerId") REFERENCES public."Users"("Id") ON DELETE CASCADE;


--
-- Name: Milestones FK_Milestones_Contracts_ContractId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Milestones"
    ADD CONSTRAINT "FK_Milestones_Contracts_ContractId" FOREIGN KEY ("ContractId") REFERENCES public."Contracts"("Id") ON DELETE CASCADE;


--
-- Name: Notifications FK_Notifications_Users_UserId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Notifications"
    ADD CONSTRAINT "FK_Notifications_Users_UserId" FOREIGN KEY ("UserId") REFERENCES public."Users"("Id") ON DELETE CASCADE;


--
-- Name: PaymentTransactions FK_PaymentTransactions_Contracts_ContractId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."PaymentTransactions"
    ADD CONSTRAINT "FK_PaymentTransactions_Contracts_ContractId" FOREIGN KEY ("ContractId") REFERENCES public."Contracts"("Id") ON DELETE CASCADE;


--
-- Name: PaymentTransactions FK_PaymentTransactions_Milestones_MilestoneId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."PaymentTransactions"
    ADD CONSTRAINT "FK_PaymentTransactions_Milestones_MilestoneId" FOREIGN KEY ("MilestoneId") REFERENCES public."Milestones"("Id") ON DELETE CASCADE;


--
-- Name: PaymentTransactions FK_PaymentTransactions_Users_PayeeId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."PaymentTransactions"
    ADD CONSTRAINT "FK_PaymentTransactions_Users_PayeeId" FOREIGN KEY ("PayeeId") REFERENCES public."Users"("Id") ON DELETE CASCADE;


--
-- Name: PaymentTransactions FK_PaymentTransactions_Users_PayerId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."PaymentTransactions"
    ADD CONSTRAINT "FK_PaymentTransactions_Users_PayerId" FOREIGN KEY ("PayerId") REFERENCES public."Users"("Id") ON DELETE CASCADE;


--
-- Name: PortfolioItems FK_PortfolioItems_FreelancerProfiles_FreelancerProfileId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."PortfolioItems"
    ADD CONSTRAINT "FK_PortfolioItems_FreelancerProfiles_FreelancerProfileId" FOREIGN KEY ("FreelancerProfileId") REFERENCES public."FreelancerProfiles"("Id") ON DELETE CASCADE;


--
-- Name: ProjectSkillRequirements FK_ProjectSkillRequirements_Projects_ProjectId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ProjectSkillRequirements"
    ADD CONSTRAINT "FK_ProjectSkillRequirements_Projects_ProjectId" FOREIGN KEY ("ProjectId") REFERENCES public."Projects"("Id") ON DELETE CASCADE;


--
-- Name: ProjectSkillRequirements FK_ProjectSkillRequirements_Skills_SkillId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."ProjectSkillRequirements"
    ADD CONSTRAINT "FK_ProjectSkillRequirements_Skills_SkillId" FOREIGN KEY ("SkillId") REFERENCES public."Skills"("Id") ON DELETE CASCADE;


--
-- Name: Projects FK_Projects_Users_ClientId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Projects"
    ADD CONSTRAINT "FK_Projects_Users_ClientId" FOREIGN KEY ("ClientId") REFERENCES public."Users"("Id") ON DELETE CASCADE;


--
-- Name: Reviews FK_Reviews_Contracts_ContractId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Reviews"
    ADD CONSTRAINT "FK_Reviews_Contracts_ContractId" FOREIGN KEY ("ContractId") REFERENCES public."Contracts"("Id") ON DELETE CASCADE;


--
-- Name: Reviews FK_Reviews_Users_RevieweeId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Reviews"
    ADD CONSTRAINT "FK_Reviews_Users_RevieweeId" FOREIGN KEY ("RevieweeId") REFERENCES public."Users"("Id") ON DELETE RESTRICT;


--
-- Name: Reviews FK_Reviews_Users_ReviewerId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Reviews"
    ADD CONSTRAINT "FK_Reviews_Users_ReviewerId" FOREIGN KEY ("ReviewerId") REFERENCES public."Users"("Id") ON DELETE RESTRICT;


--
-- Name: SkillTestAttempts FK_SkillTestAttempts_SkillTests_SkillTestId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."SkillTestAttempts"
    ADD CONSTRAINT "FK_SkillTestAttempts_SkillTests_SkillTestId" FOREIGN KEY ("SkillTestId") REFERENCES public."SkillTests"("Id") ON DELETE CASCADE;


--
-- Name: SkillTestAttempts FK_SkillTestAttempts_Users_UserId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."SkillTestAttempts"
    ADD CONSTRAINT "FK_SkillTestAttempts_Users_UserId" FOREIGN KEY ("UserId") REFERENCES public."Users"("Id") ON DELETE CASCADE;


--
-- Name: SkillTests FK_SkillTests_Skills_SkillId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."SkillTests"
    ADD CONSTRAINT "FK_SkillTests_Skills_SkillId" FOREIGN KEY ("SkillId") REFERENCES public."Skills"("Id") ON DELETE CASCADE;


--
-- Name: Users FK_Users_AdminRoles_AdminRoleId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "FK_Users_AdminRoles_AdminRoleId" FOREIGN KEY ("AdminRoleId") REFERENCES public."AdminRoles"("Id") ON DELETE SET NULL;


--
-- Name: VerifiedSkills FK_VerifiedSkills_SkillTestAttempts_SkillTestAttemptId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."VerifiedSkills"
    ADD CONSTRAINT "FK_VerifiedSkills_SkillTestAttempts_SkillTestAttemptId" FOREIGN KEY ("SkillTestAttemptId") REFERENCES public."SkillTestAttempts"("Id") ON DELETE CASCADE;


--
-- Name: VerifiedSkills FK_VerifiedSkills_Skills_SkillId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."VerifiedSkills"
    ADD CONSTRAINT "FK_VerifiedSkills_Skills_SkillId" FOREIGN KEY ("SkillId") REFERENCES public."Skills"("Id") ON DELETE CASCADE;


--
-- Name: VerifiedSkills FK_VerifiedSkills_Users_UserId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."VerifiedSkills"
    ADD CONSTRAINT "FK_VerifiedSkills_Users_UserId" FOREIGN KEY ("UserId") REFERENCES public."Users"("Id") ON DELETE CASCADE;


--
-- Name: WorkExperiences FK_WorkExperiences_FreelancerProfiles_FreelancerProfileId; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."WorkExperiences"
    ADD CONSTRAINT "FK_WorkExperiences_FreelancerProfiles_FreelancerProfileId" FOREIGN KEY ("FreelancerProfileId") REFERENCES public."FreelancerProfiles"("Id") ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--


