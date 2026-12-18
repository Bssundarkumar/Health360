# Production glucose access — approval request

Status: proposed only. Project: `mtixqgoifyajrnerguec`. This enables the sole verified, non-anonymous Supabase Auth user to read every row in `public.glucose_readings`. It assumes all current and future rows in that table belong to that owner. It does not add per-row ownership or restrict privileged roles.

## Preconditions

Immediately before execution, confirm this remains the intended project, the sole verified account is yours, the table has RLS enabled, no existing policies or direct authenticated SELECT grant, and the existing backup/recovery path is available. Confirm no other policies or role memberships permit broader access. The SQL aborts if the one-user/verified conditions are not true or if a policy already exists. JWT owner claims can remain valid after ownership is revoked until token expiration; see rollback.

## Proposed atomic SQL

```sql
begin;
do $$
begin
  if (select count(*) from auth.users) <> 1
     or (select count(*) from auth.users where email_confirmed_at is not null and not is_anonymous) <> 1
     or exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'glucose_readings')
     or not exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = 'glucose_readings' and c.relrowsecurity)
  then raise exception 'Preconditions not met; no changes applied'; end if;
end $$;
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"health360_owner": true}'::jsonb
where email_confirmed_at is not null and not is_anonymous;
create policy health360_owner_read on public.glucose_readings
  for select to authenticated
  using ((select auth.jwt()->'app_metadata'->>'health360_owner') = 'true'
    and (select auth.jwt()->>'is_anonymous') = 'false');
grant select on public.glucose_readings to authenticated;
commit;
```

The user should sign in afresh after assignment to obtain a token containing the updated claim. Confirm the recommended supported admin method of assigning trusted app metadata before execution; do not execute this draft if direct Auth metadata changes are inappropriate for the current Supabase platform. No existing glucose data, timestamp constraint, insert policies, writer credentials or job settings are intentionally modified.

## Impact and verification

An active `github-glucose-sync` scheduled job is configured for every ten minutes as `postgres`. This is evidence of a scheduler, not proof of the downstream writer's identity; do not assume its entire ingestion chain is known. Capture the latest insertion timestamp and verify a later reading arrives on schedule. Check owner read via a real authenticated session, non-owner and anonymous denial, no ordinary-user write access, and no health data in logs or public build artifacts. If verification fails, immediately remove the policy and grant, investigate and recheck ingestion. The local PGlite policy simulation passed but mocks Auth and does not validate actual Supabase tokens or API access. Real API testing in a separate Supabase environment remains unavailable without Docker or another project.

## Rollback

After confirming no later changes depend on these objects and comparing the actual pre-change grants and metadata with the snapshot, run:

```sql
begin;
drop policy if exists health360_owner_read on public.glucose_readings;
revoke select on public.glucose_readings from authenticated;
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) - 'health360_owner'
where raw_app_meta_data @> '{"health360_owner":true}'::jsonb;
commit;
```

This removes the proposed owner flag and read access, not glucose records. The rollback assumes no pre-existing direct authenticated SELECT grant and no pre-existing owner flag; preserve and restore exact prior state if the snapshot changes. Revoke the affected user sessions or wait for access tokens to expire; already issued JWTs can contain old claims. Verify ingestion continues and review other access paths. If the approved migration changes, this rollback must be reassessed.
