# Health360

Personal health dashboard for web, iOS and watchOS.

Development status: initial scaffold; not deployed or clinically validated.

Security: never commit health records, credentials or production configuration. Backend access must be authenticated and owner-scoped before connecting real data.

## Dashboard preview

The new `dashboard/` app is a synthetic-data-only preview. From that directory run `npm ci` and `npm run dev`, then open the displayed local URL. No real health data or authentication is connected. See `ARCHITECTURE.md`, `SECURITY.md`, `ROADMAP.md`, and `PROGRESS.md` before further work.

The GitHub Pages workflow publishes the static synthetic-data preview from `dashboard/`. It does not contain live health data. Production authentication and HealthKit sync require a separate secure architecture and must not be added to this public static preview without the access controls described in SECURITY.md.
