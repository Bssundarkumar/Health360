# Architecture

## Phase 1 and current state

The `dashboard/` Next.js application has a synthetic overview and a separate owner sign-in view for glucose. `web/index.html` is the pre-existing static glucose prototype and remains intact. The overview remains a demo; the private view reads Supabase after owner authentication. End-to-end owner sign-in still needs verification. ECharts renders the sample glucose series; the UI uses Tailwind and custom CSS. shadcn/ui components are planned but not installed yet.

The existing Supabase `public.glucose_readings` stores `id`, `recorded_at` (unique), `glucose_mg_dl`, `trend_arrow`, `source`, and `created_at`. There is no owner column. Its LibreLinkUp ingestion implementation and execution identity are not in this repository and require investigation before access changes. Existing records and ingestion must be preserved.

## Intended design

- Next.js frontend and server-side application layer, Supabase Auth and a narrowly authorized data access layer; use RLS as defense in depth. Compare a verified single-owner trusted app-metadata policy with row ownership after tracing ingestion and account lifecycle. Neither authentication alone nor a client-side check is authorization.
- SwiftUI iPhone app accesses supported HealthKit types after per-type consent; web browsers cannot directly read HealthKit. Use anchored incremental queries, durable checkpoints, source IDs, retry and deletion reconciliation. Background execution is opportunistic, not guaranteed. An extensible metric registry stores units, sample timestamps and source metadata. Keep sleep stages and workouts as domain-specific entities where useful.
- Separate UI, domain calculations, storage, synchronization and optional AI services. Calculate metrics deterministically with explicit coverage rules; AI receives only explicitly consented data. Never infer missing readings.
- Store UTC timestamps alongside source metadata; present in the user's configured timezone. Sync idempotently and preserve original units. Distinguish lean body mass from skeletal muscle mass.

## Decisions and alternatives

- Keep the existing static prototype untouched while the new UI matures. The sample-only app prevents accidental connection to sensitive records before access tests.
- Prefer native HealthKit sync for ongoing collection. Health exports may be an optional backfill but do not replace sync.
- Production access changes remain a proposal until ingestion identity, intended owner, signup settings, grants, deployed clients, impact and rollback are verified. The repository's existing `supabase/owner-access.sql` is a draft, not an applied or approved migration.

## iPhone preview

The first SwiftUI app under `ios/` reads a selected registry of HealthKit quantities and a daily step statistic on device. It does not persist, transmit or synchronize these results. It treats empty HealthKit results as ambiguous and displays sample dates and sources. Sleep and workouts need their own models and deduplication rules. Next, design the authenticated transport, ownership, synchronization checkpoints, deletion reconciliation and a reviewed migration before connecting this app to the dashboard.
