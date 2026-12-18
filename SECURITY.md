# Security and privacy

Health data is sensitive. Do not commit real measurements, exports, credentials or tokens. Use least-privilege access, owner authorization, RLS on personal tables, private storage, secure sessions, iOS Keychain and redacted logs. Never expose service-role keys to a browser or app. Protect against anonymous and other authenticated users; test each separately, including stale claims and session behavior. Review backup, export and deletion procedures before production use. External AI use needs explicit consent for identifiable data.

## Audit snapshot (2026-12-18)

The Supabase security advisor reports RLS enabled but no policy for `public.glucose_readings`. A grant inspection lists `postgres` and `service_role`, not ordinary authenticated/anonymous grants; this does not establish the safety of all access paths. The table has no owner field. Find and verify the ingestion identity and all privileged paths before proposing a change. The advisor also flags `pg_net` in `public`; assess dependencies before any remediation. See https://supabase.com/docs/guides/database/database-linter?lint=0008_rls_enabled_no_policy and https://supabase.com/docs/guides/database/database-linter?lint=0014_extension_in_public.

The committed `supabase/owner-access.sql` is a proposed single-owner read policy, not verified as applied. Trusted app metadata is privileged but claims can be stale; prove owner assignment and lifecycle, restrict signups as appropriate, and test owner, non-owner, anonymous and ingestion identities. Review SQL and grants in an isolated environment. Before any production schema change present the migration, impact on ingestion and historical records, verification and rollback, and obtain explicit approval. No production changes were made in this phase.

## Owner policy applied

Following explicit owner approval, `health360_owner_glucose_read` added an owner-claim SELECT policy and grant and marked the sole verified user as owner. SQL role simulations passed for owner, non-owner and anonymous claims. Real signed-in API behavior still requires verification. The GitHub Pages site remains public; its publishable key is not a secret, and RLS is the data authorization boundary. Supabase reports leaked-password protection disabled: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection. Existing `pg_net` advisory remains open.
