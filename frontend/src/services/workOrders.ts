import { apiRequest } from './api';
import type { WorkOrder, Issue, Asset, TeamMember, PriorityLevel } from '../types';

export type ServerWorkOrder = {
  id: number | string;
  issue_id: number | string;
  assigned_to: number | string | null;
  status: 'open' | 'in_progress' | 'completed';
  diagnosis: string | null;
  repair_notes: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at?: string;
  issue?: { id?: number | string; description?: string; asset?: { id?: number | string; name?: string } };
  asset?: { id?: number | string; name?: string };
};
export type WorkOrderCursor = { data: ServerWorkOrder[]; links?: { next?: string | null }; meta?: unknown };

// Cursor links can be absolute. Only follow URLs from our configured API host.
const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '');
const endpointFromNext = (next: string): string => {
  const target = new URL(next, apiBase);
  if (target.origin !== new URL(apiBase).origin || !target.pathname.startsWith('/api/')) {
    throw new Error('Invalid work-order pagination URL');
  }
  return target.pathname + target.search;
};

export const workOrderApi = {
  list: (role: 'admin' | 'technician', next?: string): Promise<WorkOrderCursor> =>
    apiRequest(next ? endpointFromNext(next) : role === 'admin' ? '/api/work-orders?per_page=20' : '/api/my-work-orders?per_page=20'),
  get: (id: string): Promise<{ data: ServerWorkOrder }> => apiRequest(`/api/work-orders/${encodeURIComponent(id)}`),
  create: (issueId: string): Promise<{ data: ServerWorkOrder }> => apiRequest('/api/work-orders', { method: 'POST', body: JSON.stringify({ issue_id: Number(issueId) }) }),
  assign: (id: string, technicianId: string): Promise<{ data: ServerWorkOrder }> => apiRequest(`/api/work-orders/${encodeURIComponent(id)}/assign`, { method: 'PATCH', body: JSON.stringify({ technician_id: Number(technicianId) }) }),
  status: (id: string, status: 'in_progress' | 'completed'): Promise<{ data: ServerWorkOrder }> => apiRequest(`/api/work-orders/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  notes: (id: string, data: { diagnosis?: string; repair_notes?: string }): Promise<{ data: ServerWorkOrder }> => apiRequest(`/api/work-orders/${encodeURIComponent(id)}/notes`, { method: 'PATCH', body: JSON.stringify(data) }),
};

// ---------------------------------------------------------------------------
// Mapping: Laravel work order  ->  UI `WorkOrder` model used by the Sprint 4/5 screens.
// The backend only stores issue_id / assigned_to / status / diagnosis / repair_notes
// and timestamps, so everything else (title, asset, site, priority, SLA) is derived
// from the already-loaded issue, asset and team data. Nothing is invented.
// ---------------------------------------------------------------------------

const pad = (n: number) => String(n).padStart(2, '0');
/** ISO timestamp -> "YYYY-MM-DD HH:mm" (local time), the format the screens display. */
export const formatServerDate = (iso?: string | null): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// SLA windows follow the documented priority policy (4h / 24h / 3d / 7d).
const SLA_HOURS: Record<PriorityLevel, number> = { critical: 4, high: 24, medium: 72, low: 168 };

export const mapWorkOrder = (
  wo: ServerWorkOrder,
  ctx: { issues: Issue[]; assets: Asset[]; team: TeamMember[] },
): WorkOrder => {
  const issue = ctx.issues.find(i => i.id === String(wo.issue_id));
  const assetId = String(wo.asset?.id ?? wo.issue?.asset?.id ?? issue?.assetId ?? '');
  const asset = ctx.assets.find(a => a.id === assetId);
  const tech = wo.assigned_to == null ? undefined : ctx.team.find(m => m.id === String(wo.assigned_to));

  const rawLevel = issue?.priority.level;
  const priority: PriorityLevel = rawLevel && rawLevel !== 'incomplete' ? rawLevel : 'medium';
  const slaDueHours = SLA_HOURS[priority];
  const status = wo.status;
  const createdMs = wo.created_at ? new Date(wo.created_at).getTime() : NaN;
  const hoursRemaining = status === 'completed' || Number.isNaN(createdMs)
    ? 0
    : Math.max(0, Math.round(slaDueHours - (Date.now() - createdMs) / 3_600_000));

  const description = wo.issue?.description ?? issue?.description ?? '';
  const assetName = wo.asset?.name ?? wo.issue?.asset?.name ?? asset?.name ?? issue?.assetName ?? '';
  const history: NonNullable<WorkOrder['historyNotes']> = [];
  if (wo.created_at) history.push({ date: formatServerDate(wo.created_at), author: '', note: 'تم إنشاء أمر العمل' });
  if (wo.started_at) history.push({ date: formatServerDate(wo.started_at), author: tech?.name ?? '', note: 'بدأ التنفيذ' });
  if (wo.completed_at) history.push({ date: formatServerDate(wo.completed_at), author: tech?.name ?? '', note: 'اكتمل أمر العمل' });

  return {
    id: String(wo.id),
    code: `WO-${wo.id}`,
    title: description.slice(0, 80) || `بلاغ #${wo.issue_id}`,
    titleEn: description.slice(0, 80) || `Issue #${wo.issue_id}`,
    description,
    descriptionEn: description,
    assetId,
    assetName,
    assetNameEn: asset?.nameEn ?? assetName,
    assetCode: asset?.code ?? issue?.assetCode ?? '',
    siteName: asset?.siteName ?? issue?.siteName ?? '',
    siteNameEn: asset?.siteNameEn ?? asset?.siteName ?? issue?.siteName ?? '',
    status,
    priority,
    priorityScore: issue?.priority.score ?? 0,
    priorityBreakdown: { serviceImpact: 0, noBackup: 0, slaDelay: 0, failureRate: 0 },
    assignedTo: tech ? {
      id: tech.id, name: tech.name, nameEn: tech.nameEn ?? tech.name,
      role: tech.roleArabic, roleEn: tech.roleEn ?? tech.role, avatar: tech.initials,
    } : undefined,
    isUnassigned: wo.assigned_to == null,
    issueId: String(wo.issue_id),
    issueNumber: issue?.number ?? Number(wo.issue_id),
    issueTitle: description.slice(0, 80),
    issueTitleEn: description.slice(0, 80),
    diagnosis: wo.diagnosis ?? undefined,
    diagnosisEn: wo.diagnosis ?? undefined,
    repairNotes: wo.repair_notes ?? undefined,
    repairNotesEn: wo.repair_notes ?? undefined,
    startedAt: wo.started_at ? formatServerDate(wo.started_at) : undefined,
    completedAt: wo.completed_at ? formatServerDate(wo.completed_at) : undefined,
    createdAt: formatServerDate(wo.created_at),
    slaDueHours,
    hoursRemaining,
    historyNotes: history,
  };
};
