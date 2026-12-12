import type { AppPage, TeamMember } from '../types';

export type RoleKey = TeamMember['role'];

/** The first screen each role lands on (after login, and as the target of "back to home"). */
export const roleHomePage = (role: RoleKey): AppPage => {
  if (role === 'technician') return 'tech-home';
  if (role === 'reporter') return 'reporter-home';
  return 'dashboard';
};

// Pages every signed-in role may open.
const SHARED_PAGES: AppPage[] = ['landing', 'login', 'signup', 'profile', 'showcase', 'access-error'];

// Technician app: لوحتي · مهامي · الأصول (read-only) · ملفي
const TECH_PAGES: AppPage[] = ['tech-home', 'tech-portal', 'tech-assets'];

// Reporter app: الرئيسية · البلاغات · تسجيل بلاغ · ملفي
const REPORTER_PAGES: AppPage[] = ['reporter-home', 'my-issues', 'issues-new'];

// Screens that only make sense inside the technician / reporter apps.
const ADMIN_BLOCKED_PAGES: AppPage[] = ['tech-home', 'tech-assets', 'reporter-home'];

/**
 * Client-side route guard that mirrors the role matrix. Laravel remains the source of truth
 * (a 403 from the API is still shown by AccessErrorModal) — this only stops a role from
 * landing on another role's screens through a stale saved page or a command-palette jump.
 */
export const canAccessPage = (role: RoleKey, page: AppPage): boolean => {
  if (SHARED_PAGES.includes(page)) return true;
  if (role === 'technician') return TECH_PAGES.includes(page);
  if (role === 'reporter') return REPORTER_PAGES.includes(page);
  // admin / operations: everything except the technician and reporter home screens
  return !ADMIN_BLOCKED_PAGES.includes(page);
};
