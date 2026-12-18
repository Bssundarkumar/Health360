# Proposed owner-only glucose access — review draft

Status: **not applied, not production-approved, not tested against an isolated Supabase instance**. This is a single-owner design for the current table, not a multi-user ownership model. Review the account lifecycle and ingestion identity before executing.

## Findings

Read-only audit on 2026-12-18: `public.glucose_readings` has RLS enabled and no policies. Its columns have no owner ID, and the existing timestamp uniqueness constraint remains unchanged. The directly listed grants are for postgres and service_role; no authenticated SELECT grant was listed. Auth contains zero users. No Supabase Edge Functions or user-defined triggers were listed. `pg_cron` and `pg_net` are installed, but neither establishes the identity of the external writer. Ingestion was recently active. The existing writer and deployed applications are not yet identified. No production changes were made.

## Proposed policy and grant

For review only, in a transaction, after validating all prerequisites:

```sql
begin;
create policy health360_owner_read on public.glucose_readings
  for select to authenticated
  using (
    (select auth.jwt()->'app_metadata'->>'health360_owner') = 'true'
    and (select auth.jwt()->>'is_anonymous') = 'false'
  );
grant select on public.glucose_readings to authenticated;
commit;
```

This grants table-level SELECT to authenticated sessions, but RLS returns rows only when a valid token has the trusted owner flag and explicitly says it is not anonymous. Anonymous-sign-in users also have the authenticated role. No policy is added for writes; existing privileged ingestion permissions are not altered. This policy gives any account with the owner flag access to **all** glucose rows; it is appropriate only while those rows belong to one verified owner. `app_metadata` is managed through a trusted admin, not user-editable metadata. Tokens may retain old claims until they expire; revoke sessions and refresh tokens as part of owner changes. RLS does not constrain service-role or other bypass roles, which must remain server-side and separately secured.

## Prerequisites and tests

1. Identify the existing writer, its credentials/role and its current run status without sharing secrets. Verify a recoverable backup and establish a baseline of row counts and ingestion timing.
2. Provision one verified owner account through Supabase Auth, restrict signup as appropriate, assign the trusted owner flag using an admin-only path, and confirm no other users have the flag. Do not send credentials in chat or commit them. Review session duration and MFA.
3. Apply and test this exact proposal on an isolated Supabase environment with synthetic readings. Use real JWTs and Data API requests to check: owner reads; non-owner and anonymous sign-in cannot read; unauthenticated request cannot read; no ordinary user can insert, update, or delete; ingestion credentials still work; owner flag cannot be self-assigned; expired/revoked sessions and owner removal behave as expected. Review other policies, grants and views, since permissive policies combine.
4. Confirm Data API exposure/configuration and an appropriate publishable key. Build and verify client authentication and error/empty/stale states; do not use a service-role key. Sign-out must clear cached health data. The public GitHub Pages site can host client assets but does not make data private; database authorization is the security boundary.
5. Present final migration, owner provisioning plan, test results, ingestion impact, and rollback for explicit approval before changing production. After approval, apply in a maintenance window with a recovery path and recheck access and ongoing ingestion.

## Impact and rollback

No glucose rows, timestamps, constraints or ingestion grants are intentionally modified. Existing readers without the owner claim remain unable to read through RLS. A misassigned trusted claim would expose all rows to that account, and already issued JWTs can remain valid after metadata changes. Adding a SELECT grant changes table-level access, so evaluate every existing policy and role before applying.

If the migration above was applied exactly as written, and after confirming no later changes depend on it, rollback is:

```sql
begin;
drop policy if exists health360_owner_read on public.glucose_readings;
revoke select on public.glucose_readings from authenticated;
commit;
```

This reverts the proposed policy and direct grant only; it does not remove an owner flag, revoke existing sessions, or account for inherited grants/other policies. Record the actual pre-change grants and policies immediately before applying; restore their exact previous state if they differ from this snapshot. Rollback removes owner read access and should not change records or privileged ingestion, but verify the writer after execution. Owner provisioning and session revocation require their own separately reviewed reversal.

## Local policy simulation

The candidate policy was tested with synthetic rows in PGlite, an isolated PostgreSQL-compatible runtime. Owner read, non-owner denial, anonymous-user denial, missing-anonymous-claim denial, anon-role denial, authenticated write denial, and service-role bypass passed. Re-run with `cd dashboard && npm ci && npm run test:rls`. This test mocks `auth.jwt()` and database roles: it does not validate Supabase Auth tokens, the Data API, actual user configuration, production grants or ingestion. A full isolated Supabase integration test remains outstanding.
