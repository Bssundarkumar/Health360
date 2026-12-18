# Roadmap

1. **Foundation:** audit repository, database and ingestion; document design; establish owner authentication and test RLS; create synthetic dashboard. Acceptance: anonymous and other-user access denied, owner access works, ingestion and history preserved, checks pass, migration and rollback reviewed before production changes.
2. **Glucose:** secure read-only connection and chart, timestamps, freshness, missing/error states and validated summary calculations.
3. **HealthKit:** native iPhone consent and incremental sync, idempotency, deletions, retries and source attribution, with device testing.
4. **Health views:** weight, body composition, sleep, heart and activity with coverage-aware analytics.
5. **Logging:** nutrition, hydration, medications, supplements and private laboratory documents.
6. **Insights:** deterministic daily through yearly analytics and optional consent-based AI summaries.
7. **Devices:** Apple Watch, widgets and complications.
8. **Expansion:** historical imports, reports and optional sources.

Each phase starts with a fresh audit, dependencies, risks and acceptance criteria, and finishes with tests and documented limitations.
