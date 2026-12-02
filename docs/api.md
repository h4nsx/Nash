# REST API Contract

Base: `/api/v1`.

## Auth
`POST /auth/register`, `/login`, `/refresh`, `/logout`, `/forgot-password`, `/reset-password`, `/change-password`; `GET /auth/me`.

## Profiles/skills
`GET /users/freelancers`, `GET /users/freelancers/{id}`, `GET/PUT /users/me/profile` (non-destructive partial update), `PATCH /users/me/availability`, `PUT /users/me/banking`; `GET/PUT /users/me/client-profile`, `GET /users/clients/{id}`; `GET /skills`; `PUT /freelancers/me/skills`.

## Skill verification
`POST /skills/{skillId}/test/start` (resumes active or auto-expires stale attempts; strips answer keys); `POST /skills/test/{attemptId}/submit` (returns `Score`, `Passed`, `PassingScore`); `POST /skills/attempts/{attemptId}/abandon`; `GET /skills/me/verified`.

## Projects
`POST/GET /projects`; `GET /projects/my-projects`; `GET/PUT /projects/{id}` (non-published hidden from unauthorized callers); `POST /projects/{id}/skills`; `DELETE /projects/{id}/skills/{requirementId}`; `POST /projects/{id}/publish`; `POST /projects/{id}/close`.

## Matching
`POST /projects/{id}/matches/generate`; `GET /projects/{id}/matches`; `PUT /projects/matches/{matchId}/status`. Response includes `id`, `projectId`, `freelancerId`, `freelancerName`, `headline`, `hourlyRate`, `yearsOfExperience`, `verifiedSkills`, `score`, `matchVersion`, `reasonCodes`, `reasons`, `status`.

## Invitations & Templates
`GET /contracttemplates`; `POST /handshake/invitations`; `GET /handshake/invitations`; `GET /handshake/invitations/{id}`; `POST /handshake/invitations/{id}/accept` (accepts optional `{ expectedDraftId, expectedVersionNumber }` version pin); `POST /handshake/invitations/{id}/decline|counter`.

## Contracts & Work
`GET /work/contracts`; `GET /work/contracts/{id}` (includes negotiated sanitized `contractContentHtml`); `POST /work/contracts/{id}/complete` (requires `>= 1` Accepted milestone and `Sum(Milestones) == AgreedBudget`); `POST /work/contracts/{id}/cancel`.

## Milestones/reviews/notifications/payments/media
`GET/POST /work/contracts/{contractId}/milestones`; `PUT/DELETE /work/milestones/{id}`; `POST /work/milestones/{id}/submit|accept|request-changes`; `POST /work/contracts/{id}/reviews`; `GET /notifications`; `PUT /notifications/{id}/read`; `GET /payments/milestones/{milestoneId}/qr` (requires Freelancer banking configured); `POST /payments/milestones/{milestoneId}/confirm-transfer` (sets `PendingVerification`); `POST /payments/milestones/{milestoneId}/confirm-receipt|reject-receipt` (Freelancer/Admin two-step settlement); `POST /payments/webhook` (PayOS HMAC-SHA256 verified); `GET /payments/my-transactions`; `POST /media/upload` (magic-byte verified).

## Errors & Pagination
- Paginated list endpoints (`GET /projects`, `GET /users`, `GET /users/freelancers`, `GET /work/admin/contracts`, `GET /payments/my-transactions`, `GET /payments/admin/transactions`) accept optional `page` (default `1`) and `pageSize` (default `100`, clamped `1..100`) query parameters and return `X-Total-Count`, `X-Page`, `X-Page-Size`, and `X-Total-Pages` headers while preserving `ApiResponse<List<T>>`. `GET /projects` also accepts `skill` and `search`.
- Use Problem Details-style JSON and HTTP 409 for state/concurrency conflicts.

Validate request shape, authorization, ownership and domain state on the server. Consider idempotency keys for invitation creation, acceptance and submissions.
