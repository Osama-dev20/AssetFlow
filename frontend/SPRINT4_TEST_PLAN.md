# AssetFlow Frontend — Sprint 4 handoff and testing

## Implemented in this package
- Laravel Sanctum session-based API client with CSRF cookie/X-XSRF-TOKEN and credentials.
- Manager: list/create work orders from existing issue IDs; assign active technicians.
- Technician: list assigned orders, start work, save diagnosis/repair notes, complete work.
- Work-order details, cursor pagination (`links.next`), API error display.
- Replaced the legacy mock work-order creation drawer with guidance to use the real issue-based workflow.
- Legacy dashboard actions no longer claim the Work Orders API is missing.

## Required local environment
1. Run Laravel on `http://localhost:8000` with configured database and `php artisan migrate`.
2. Run `npm install` and `npm run dev` in `frontend/`.
3. Keep the same hostname (`localhost`) for frontend and backend; configure Sanctum stateful domains, CORS and session cookie settings for the actual frontend origin.
4. Optional `.env.local`: `VITE_API_BASE_URL=http://localhost:8000`.

## Manual end-to-end checks
- Manager login, `/api/me`, refresh and logout.
- Create an issue linked to an asset, then create one work order from it; duplicate creation should return 409.
- Assign an active technician; verify other organizations/roles cannot assign (403/404).
- Technician login, view `/api/my-work-orders`, start, save diagnosis and repair notes, then complete.
- Verify completion requires both fields and the issue/asset status does not change automatically.
- Test `links.next` pagination and 401/403/404/409/422 responses.
- Re-test assets, sites, services, users, issues and AI after the backend update.

## Not yet delivered by the backend / not verified
- Sprint 5 dashboard statistics, preventive maintenance, priority weight settings.
- A deployed public backend for Vercel use; `localhost:8000` is accessible only from the developer's machine.
- Actual browser-to-Laravel integration, permissions and successful production build have not been verified in this environment.

## Notes
The UI uses existing `issues` and `teamMembers` context data. Their availability depends on successful API loading and role permissions. Do not treat mock dashboard metrics as authoritative server data.
