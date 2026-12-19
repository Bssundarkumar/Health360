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

## Redesign feature branch

The redesign keeps the existing Next.js static export and GitHub Pages base path: replacing it with Vite would be a framework migration with deployment and authentication risk, so it is deferred. The demo overview uses a locally adapted shadcn/ui Card, Tailwind utilities, scoped theme tokens, Lucide icons and lazy-loaded ECharts. Presentation state and fictional examples stay in the browser; widget order, visibility and appearance are saved as browser-only preferences. The authenticated `/private/` route and Supabase data layer remain unchanged. The demo does not fetch real health data or send it to an AI provider. CSS and requestAnimationFrame provide selective motion without adding overlapping animation libraries; reduced-motion is respected.

The overview's other sections are demo/empty states, not implemented health modules. User-specific data, sync, AI insights, full customization and server-side analytics require separate implementation and security review. Read-only schema inspection confirmed the existing glucose table and RLS; no production changes were made in this phase.

## Watch design preview

The separate `watch/Health360WatchPreview.xcodeproj` is a SwiftUI watchOS-only prototype with fictional glucose, activity and sleep screens. `dashboard/app/watch/` provides a browser-based visual companion. Neither reads or transmits health data. The prototype is intentionally separate from the existing user-modified iPhone project; a future paired watch target, data synchronization, device signing and WidgetKit complications need separate implementation and validation.
