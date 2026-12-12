import { apiRequest } from './api';

/** Sprint 5 read endpoints verified against the supplied backend routes and handoff. */

export type DashboardOverview = {
  totalAssets: number;
  totalIssues: number;
  activeWorkOrders: number;
  completedWorkOrders: number;
};

export type CursorPage<T> = { data: T[]; links?: { next?: string | null; prev?: string | null }; meta?: unknown };

export type AssetIssueRecord = {
  id: number | string;
  description: string | null;
  status: string | null;
  created_at: string | null;
};

export type MaintenanceRecord = {
  id: number | string;
  issue_id: number | string | null;
  technician_id: number | null;
  technician_name: string | null;
  status: "completed";
  diagnosis: string | null;
  repair_notes: string | null;
  completed_at: string | null;
};

export type ActivityEvent = {
  id: string;
  type: 'issue_created' | 'work_order_completed';
  at: string;
  issueId?: string;
  workOrderId?: string;
  label?: string;
};

/** True when the server answered "no such route" — the feature is not deployed yet. */
export const isRouteMissing = (error: unknown): boolean =>
  error instanceof Error && /^(404|405):/.test(error.message);

const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');

/** Pagination links may be absolute: only follow our own API host and /api/ paths. */
const endpointFromNext = (next: string): string => {
  const target = new URL(next, apiBase);
  if (target.origin !== new URL(apiBase).origin || !target.pathname.startsWith('/api/')) {
    throw new Error('Invalid pagination URL');
  }
  return target.pathname + target.search;
};

const asCount = (value: unknown, field: string): number => {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0) {
    throw new Error(`Invalid dashboard overview: "${field}" is not a count`);
  }
  return n;
};

/** GET /api/dashboard/overview — four organisation totals. Real zeros are valid; missing fields are not. */
export const getDashboardOverview = async (signal?: AbortSignal): Promise<DashboardOverview> => {
  const res = await apiRequest('/api/dashboard/overview', { signal });
  const raw = (res && typeof res === 'object' && 'data' in res ? res.data : res) as Record<string, unknown> | null;
  if (!raw || typeof raw !== 'object') throw new Error('Invalid dashboard overview payload');
  return {
    totalAssets: asCount(raw.total_assets, 'total_assets'),
    totalIssues: asCount(raw.total_issues, 'total_issues'),
    activeWorkOrders: asCount(raw.active_work_orders, 'active_work_orders'),
    completedWorkOrders: asCount(raw.completed_work_orders, 'completed_work_orders'),
  };
};

/** GET /api/assets/{asset}/issues — newest first, cursor pagination via `links.next`. */
export const getAssetIssues = (assetId: string, next?: string, signal?: AbortSignal): Promise<CursorPage<AssetIssueRecord>> =>
  apiRequest(next ? endpointFromNext(next) : `/api/assets/${encodeURIComponent(assetId)}/issues?per_page=5`, { signal });

/** GET /api/assets/{asset}/maintenance-history — completed work orders only. */
export const getAssetMaintenanceHistory = (assetId: string, next?: string, signal?: AbortSignal): Promise<CursorPage<MaintenanceRecord>> =>
  apiRequest(next ? endpointFromNext(next) : `/api/assets/${encodeURIComponent(assetId)}/maintenance-history?per_page=5`, { signal });

/** GET /api/dashboard/recent-activity — documented events only (issue created, work order completed). */
export const getRecentActivity = async (signal?: AbortSignal): Promise<ActivityEvent[]> => {
  const res = await apiRequest('/api/dashboard/recent-activity', { signal });
  const rows: unknown[] = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : (() => { throw new Error('Invalid activity payload'); })();
  const events: ActivityEvent[] = [];
  rows.forEach((row, index) => {
    const r = row as Record<string, unknown>;
    const type = r.type === 'work_order_completed' || r.type === 'completed_at' ? 'work_order_completed'
      : r.type === 'issue_created' || r.type === 'created_at' ? 'issue_created' : null;
    const at = (type === 'work_order_completed' ? r.completed_at : r.created_at) ?? r.at ?? r.occurred_at;
    // Never infer an event from updated_at: skip anything without its own timestamp.
    if (!type || typeof at !== 'string') return;
    events.push({
      id: String(r.id ?? `${type}-${index}`),
      type,
      at,
      issueId: r.issue_id != null ? String(r.issue_id) : undefined,
      workOrderId: type === "work_order_completed" ? String(r.id) : undefined,
      label: typeof r.asset_name === 'string' ? r.asset_name : undefined,
    });
  });
  return events.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
};
