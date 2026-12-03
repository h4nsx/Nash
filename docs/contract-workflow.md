# Contract Workflow

## Invitation
`DRAFT → SENT → VIEWED → ACCEPTED/COUNTERED/DECLINED/EXPIRED`. It references project, client, freelancer, match, current draft and expiry.

## Draft versioning
Every counter creates a new immutable version and extends the invitation response deadline by 7 days. Example: v1 dates Oct 10–Nov 10; counter creates v2 dates Oct 12–Nov 12 and updates the rendered terms accordingly.

## Acceptance
Show current budget, start/end dates, draft version, and material terms. Require explicit version pinning (`ExpectedDraftId`, `ExpectedVersionNumber`).

## Transaction
Validate actor, current version, invitation state (`Published` project), budget (`> 0`) and expiry inside `CreateExecutionStrategy().ExecuteAsync` + `BeginTransactionAsync`; accept draft; create/activate contract; mark invitation accepted; expire remaining open invitations and matches on the project and notify invited freelancers; enqueue notifications.

## Concurrency
Use transaction + state checks + PostgreSQL `xmin` concurrency tokens + partial unique index on `Contracts("ProjectId") WHERE "Status" = 1` so two acceptance requests cannot create duplicate active contracts.

## Completion & Settlement
`ACTIVE → Milestones (Sum == AgreedBudget, >= 1 milestone, all ACCEPTED via signed PayOS webhook or two-step PendingVerification -> Completed confirmation; while a milestone has an active PendingVerification payment, requesting milestone changes or cancelling the contract is blocked until payment verification resolves) → COMPLETED → reviews (1..5 stars) & JobSuccessScore recalculation`.

Contract templates are product features and should receive jurisdiction-specific legal review before production use.
