# Authentication and Security

ASP.NET Identity manages users/passwords/roles; same-origin `/api/v1/*` proxied `HttpOnly; SameSite=Lax` JWT cookies with `sstamp` (SecurityStamp) revocation cache, `X-Requested-With: NashWeb` CSRF protection, and `jose` Edge Middleware validation authenticate API requests. Use RBAC plus resource-based authorization.

Server must enforce ownership, state transitions, invitation recipient checks, expiry, contract version pinning, HTML sanitization (`IHtmlSanitizerService` + `DOMPurify`), magic-byte file validation, SMTP SSRF IP filtering, and skill-attempt ownership.

Use HTTPS, strict CORS, partitioned per-IP/per-user rate limiting, validation, secure headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `/uploads` sandbox CSP), and safe file-upload policies. Never return password reset tokens in HTTP responses or store secrets in source control.

Skill tests strip answer keys (`"answer"` / `"correctIndex"`) before delivery, score server-side, and guard active/cooldown attempts. Contract acceptance requires current-version matching and `NpgsqlRetryingExecutionStrategy` transaction + PostgreSQL `xmin` concurrency protection. PayOS webhooks require HMAC-SHA256 verification and manual VietQR transfers use two-step Client/Freelancer/Admin settlement (`PendingVerification` -> `Completed`).

Secrets live in environment/secret management (`fly secrets`, Netlify env vars), never source control. Audit role changes, verification, invitations, contracts and admin actions.
