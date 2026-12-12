import React from 'react';
import type { AssetStatus, IssueStatus, WorkOrderStatus } from '../types';

type Tone = 'blue' | 'amber' | 'emerald' | 'rose' | 'teal' | 'violet';

const TONES: Record<Tone, { pill: string; dot: string }> = {
  blue: { pill: 'bg-blue-500/15 text-blue-300 border-blue-500/30', dot: 'bg-blue-400' },
  amber: { pill: 'bg-amber-500/15 text-amber-300 border-amber-500/30', dot: 'bg-amber-400' },
  emerald: { pill: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', dot: 'bg-emerald-400' },
  rose: { pill: 'bg-rose-500/15 text-rose-300 border-rose-500/30', dot: 'bg-rose-400' },
  teal: { pill: 'bg-teal-500/15 text-teal-300 border-teal-500/30', dot: 'bg-teal-400' },
  violet: { pill: 'bg-violet-500/15 text-violet-300 border-violet-500/30', dot: 'bg-violet-400' },
};

/** A status is always colour + text (never colour alone). */
export const StatusPill: React.FC<{ tone: Tone; label: string }> = ({ tone, label }) => (
  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold whitespace-nowrap ${TONES[tone].pill}`}>
    <span className={`w-1.5 h-1.5 rounded-full ${TONES[tone].dot}`} aria-hidden="true" />
    {label}
  </span>
);

const WO_STATUS: Record<WorkOrderStatus, { tone: Tone; ar: string; en: string }> = {
  open: { tone: 'blue', ar: 'مفتوح', en: 'Open' },
  in_progress: { tone: 'amber', ar: 'قيد التنفيذ', en: 'In progress' },
  waiting_parts: { tone: 'violet', ar: 'بانتظار قطع', en: 'Waiting for parts' },
  completed: { tone: 'emerald', ar: 'مكتمل', en: 'Completed' },
};
export const WorkOrderStatusPill: React.FC<{ status: WorkOrderStatus; isEn: boolean }> = ({ status, isEn }) => {
  const s = WO_STATUS[status];
  return <StatusPill tone={s.tone} label={isEn ? s.en : s.ar} />;
};

const ASSET_STATUS: Record<AssetStatus, { tone: Tone; ar: string; en: string }> = {
  operational: { tone: 'emerald', ar: 'يعمل', en: 'Operational' },
  maintenance: { tone: 'amber', ar: 'تحت الصيانة', en: 'Under maintenance' },
  stopped: { tone: 'rose', ar: 'متوقف', en: 'Stopped' },
};
export const AssetStatusPill: React.FC<{ status: AssetStatus; isEn: boolean }> = ({ status, isEn }) => {
  const s = ASSET_STATUS[status];
  return <StatusPill tone={s.tone} label={isEn ? s.en : s.ar} />;
};

const ISSUE_STATUS: Record<IssueStatus, { tone: Tone; ar: string; en: string }> = {
  reported: { tone: 'blue', ar: 'تم الإبلاغ', en: 'Reported' },
  under_review: { tone: 'amber', ar: 'قيد المراجعة', en: 'Under review' },
  work_order_created: { tone: 'teal', ar: 'تحوّل لأمر عمل', en: 'Work order created' },
  resolved: { tone: 'emerald', ar: 'تم الإصلاح', en: 'Resolved' },
};
export const IssueStatusPill: React.FC<{ status: IssueStatus; isEn: boolean }> = ({ status, isEn }) => {
  const s = ISSUE_STATUS[status];
  return <StatusPill tone={s.tone} label={isEn ? s.en : s.ar} />;
};
