import { apiRequest } from './api';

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
