# QA test plan — Sprint 1–5
## Setup
Backend: use latest develop; keep existing .env and database; run composer install if needed, php artisan migrate, php artisan optimize:clear, php artisan serve --host=localhost --port=8000. Ensure SANCTUM_STATEFUL_DOMAINS includes localhost:5173 and CORS supports credentials. Seed only in a disposable local/test database if accounts are absent (php artisan db:seed). Frontend: npm ci, npm run build, npm run dev; open http://localhost:5173. Do not commit .env or database files.
## Test cases (all pending live verification)
- [ ] Manager login, refresh, logout; unauthorized access rejected; verify GET me 200 after login.
- [ ] Manager assets/sites/services/users lists, create/update and validation; verify persistence after reload.
- [ ] Reporter login (seeded reporter@example.com), create issue, own issue list, no access to manager dashboard; verify isolation across reporters.
- [ ] Manager view issue, AI analysis with configured Gemini, manual severity and priority detail; verify API errors.
- [ ] Manager creates order from existing issue, duplicate rejected 409, assigns active same-org technician; no new issue created by manager.
- [ ] Technician login, assigned list and details, start, save notes, completion blocked without both notes, complete successfully; cannot edit completed or foreign order.
- [ ] Manager dashboard counts match database; recent activity max five, correct IDs, correct detail navigation, empty and error states.
- [ ] Asset issue history includes unassigned issues; maintenance history only completed orders; next/previous with >5 records, null fields, no history, retry; unauthorized and foreign asset rejected.
- [ ] Responsive UI Arabic/English, keyboard, no misleading success for unsupported actions.
- [ ] Check session expiry and switch accounts; no data leakage or stale response from previous session.
## Bug report
Role, page, commit, steps, expected/actual, HTTP status, screenshot. Never include passwords, cookies or APP_KEY.
