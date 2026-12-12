# Integration changes
- Retained latest frontend as merge base; previous API services present.
- Connected asset history tabs and recent activity to Sprint 5 APIs; corrected technician_name and event IDs; cursor pagination.
- Dashboard overview failures no longer silently substitute local totals.
- Enabled reporter login/session restoration and scoped my-issues list; avoid known unauthorized list calls for non-managers.
- Manager order creation now selects existing issue; assignment failure reported separately.
- Added linked issue/work-order detail requests and technician order detail enrichment.
- Disabled simulated signup/reset submission; marked technician asset registry unavailable.
- Vite port 5173 (strict) to match current backend CORS.
- No backend or database changes. See INTEGRATION_STATUS.md for unverified and unsupported functionality.
