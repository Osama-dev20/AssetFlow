# AssetFlow — integration candidate (Sprint 1–5)
Base: frontend(1).zip, compared against frontend.zip and AssetFlow-Backend-develop.zip. Latest frontend already includes earlier API services; retained its design and role pages. Backend unchanged.

| Scope | Status |
|---|---|
| S1 assets/sites/services/users/auth | Existing integration retained; manager GETs previously tested by user, not retested in this version |
| S2 issues / Gemini | Existing API integration retained; reporter login and own issue list enabled; AI needs real credentials and testing |
| S3 priorities | Existing logic retained; server detail fetched on linked issue navigation; configurable weights not supported |
| S4 work orders | Existing APIs retained; manager drawer now selects existing issue (manager cannot POST issues); technician detail enrichment; real workflow untested |
| S5 dashboard | Overview + recent activity connected to documented endpoints |
| S5 asset histories | Both dedicated endpoints connected, cursor next/prev, loading/error/empty states |

## Known limitations
- Backend denies technician access to general asset registry. UI indicates limitation; assigned order detail contains asset identity. No backend permission change made.
- Registration/password reset endpoints absent; initial form submission now reports unavailable rather than simulated success. Invitations, preventive maintenance, audit persistence, configurable priority weights, parts/MTBF and detailed reports lack complete backend support. Some existing UI-only metrics and simulator states remain; do not interpret them as verified server data.
- Existing user-management and other write flows need end-to-end verification; not every UI action has an API.
- Latest backend CORS allows localhost:5173 only; frontend dev port now 5173 strict. Use localhost consistently, not 127.0.0.1.
- Full npm build/typecheck and Laravel/browser tests not run: dependency cache lacks Vite and other packages. Syntax transpilation of 51 TS/TSX files succeeded; 8 mocked contract assertions passed. This is a testing candidate, not production certification.
