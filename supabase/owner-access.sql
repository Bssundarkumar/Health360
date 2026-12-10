-- Apply only after reviewing existing ingestion privileges.
begin;
alter table public.glucose_readings enable row level security;
create policy health360_owner_read on public.glucose_readings for select to authenticated
using ((select auth.jwt()->'app_metadata'->>'health360_owner') = 'true' and coalesce((select auth.jwt()->>'is_anonymous'),'false') = 'false');
grant select on public.glucose_readings to authenticated;
commit;
-- Set health360_owner=true in app_metadata only for the verified owner using a trusted admin.
-- Never use user_metadata. Existing ingestion grants and policies are not modified.
