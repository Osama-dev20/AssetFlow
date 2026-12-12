import React from 'react';
import { useApp } from '../context/AppContext';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Plus } from 'lucide-react';
import { IssueStatusPill } from '../components/StatusPill';
import { soundManager } from '../lib/soundEffects';

const formatWhen = (iso: string) => (iso ? iso.replace('T', ' ').slice(0, 16) : '');

/** الرئيسية (المُبلِّغ) — report a fault in seconds and follow the status of past reports. */
export const ReporterHomePage: React.FC = () => {
  const { currentUser, issues, language, setCurrentPage } = useApp();
  const isEn = language === 'en';
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  // Only this reporter's own reports (never match by someone else's name).
  const mine = issues
    .filter((i) => i.reportedBy === currentUser.name)
    .sort((a, b) => (a.reportedAt < b.reportedAt ? 1 : a.reportedAt > b.reportedAt ? -1 : 0));

  const counts = {
    all: mine.length,
    reported: mine.filter((i) => i.status === 'reported').length,
    // «قيد المراجعة» covers both manager review and an already created work order.
    reviewing: mine.filter((i) => i.status === 'under_review' || i.status === 'work_order_created').length,
    resolved: mine.filter((i) => i.status === 'resolved').length,
  };
  const latestResolved = mine.find((i) => i.status === 'resolved');
  const firstName = (isEn ? currentUser.nameEn || currentUser.name : currentUser.name).split(' ')[0];

  const go = (page: 'issues-new' | 'my-issues') => {
    soundManager.playButtonClick();
    setCurrentPage(page);
  };

  const stats = [
    { label: isEn ? 'All my reports' : 'كل بلاغاتي', value: counts.all, color: 'text-white' },
    { label: isEn ? 'Reported' : 'تم الإبلاغ', value: counts.reported, color: 'text-blue-300' },
    { label: isEn ? 'Under review' : 'قيد المراجعة', value: counts.reviewing, color: 'text-amber-300' },
    { label: isEn ? 'Fixed' : 'تم إصلاحها', value: counts.resolved, color: 'text-emerald-300' },
  ];

  const tips = isEn
    ? ['Pick the right asset — use the code on its label if unsure.', 'Say what you saw or heard, and when it started.', 'Say whether it repeats or stopped on its own.']
    : ['اختر الأصل الصحيح — استعن بالكود المكتوب على ملصقه إن لم تتأكد.', 'اذكر ما رأيته أو سمعته، ومتى بدأ.', 'وضّح هل يتكرر أم توقف وحده.'];

  return (
    <div className={`p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-5 ${isEn ? 'text-left font-sans' : 'text-right font-arabic'}`}>
      <header>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{isEn ? `Welcome ${firstName}` : `مرحبًا ${firstName}`} <span aria-hidden="true">👋</span></h1>
        <p className="text-sm text-[#A3B1C6] mt-1">
          {isEn ? 'Reporter — report any fault you notice and follow your reports.' : 'لوحة المُبلِّغ — أبلغ عن أي عطل تلاحظه، وتابع بلاغاتك.'}
        </p>
      </header>

      {latestResolved && (
        <div role="status" className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0"><CheckCircle2 size={20} /></span>
            <div className="min-w-0">
              <div className="font-bold text-white text-sm">{isEn ? `The fault in your report #${latestResolved.number} was fixed` : `تم إصلاح العطل في بلاغك #${latestResolved.number}`}</div>
              <div className="text-xs text-emerald-200/80 truncate">{isEn ? latestResolved.assetNameEn || latestResolved.assetName : latestResolved.assetName}</div>
            </div>
          </div>
          <button type="button" onClick={() => go('my-issues')} className="h-11 px-4 rounded-xl border border-emerald-500/30 text-white font-bold text-xs hover:bg-emerald-500/10 transition-colors cursor-pointer shrink-0">
            {isEn ? 'View report' : 'عرض البلاغ'}
          </button>
        </div>
      )}

      <section className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-blue-900/30 to-teal-900/10 border border-[#22304D] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4" aria-label={isEn ? 'Report a fault' : 'تسجيل بلاغ'}>
        <div className="flex items-start gap-4">
          <span className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-300 flex items-center justify-center shrink-0"><AlertTriangle size={22} /></span>
          <div>
            <h2 className="text-lg font-extrabold text-white">{isEn ? 'Noticed a fault in a device or machine?' : 'لاحظت عطلًا في جهاز أو معدّة؟'}</h2>
            <p className="text-sm text-[#A3B1C6] mt-0.5">{isEn ? 'Send a report in under a minute — pick the asset and describe what you noticed.' : 'أرسل بلاغًا خلال أقل من دقيقة — اختر الأصل وصف ما لاحظته.'}</p>
          </div>
        </div>
        <button type="button" onClick={() => go('issues-new')} className="h-12 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 hover:brightness-110 text-white font-bold text-sm flex items-center gap-2 cursor-pointer shadow-md shadow-blue-600/25 shrink-0">
          <Plus size={16} />
          <span>{isEn ? 'Report a fault' : 'تسجيل بلاغ'}</span>
        </button>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-label={isEn ? 'My reports by status' : 'بلاغاتي حسب الحالة'}>
        {stats.map((s) => (
          <div key={s.label} className="p-4 rounded-2xl bg-[#0F1729] border border-[#1E2A44]">
            <div className="text-xs text-[#A3B1C6] font-medium">{s.label}</div>
            <div className={`text-3xl font-black mono mt-1 ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </section>

      <section className="p-5 rounded-2xl bg-[#0F1729] border border-[#1E2A44] space-y-3" aria-labelledby="reporter-latest">
        <div className="flex items-center justify-between gap-3">
          <h2 id="reporter-latest" className="font-bold text-white text-base">{isEn ? 'My latest reports' : 'آخر بلاغاتي'}</h2>
          <button type="button" onClick={() => go('my-issues')} className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer min-h-[44px]">
            <span>{isEn ? 'View all' : 'عرض الكل'}</span>
            <Arrow size={14} />
          </button>
        </div>
        {mine.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#8696AE]">{isEn ? "You haven't submitted any reports yet." : 'لم تسجّل أي بلاغ بعد.'}</p>
        ) : (
          <ul className="space-y-2.5">
            {mine.slice(0, 3).map((i) => (
              <li key={i.id} className="p-3.5 rounded-xl bg-[#0B1222] border border-[#1E2A44] flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-white truncate"><span className="mono text-blue-300">#{i.number}</span> {isEn ? i.assetNameEn || i.assetName : i.assetName}</span>
                  <span className="block text-[11px] text-[#8696AE] mono">{formatWhen(i.reportedAt)}</span>
                </span>
                <IssueStatusPill status={i.status} isEn={isEn} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="p-5 rounded-2xl bg-[#0F1729] border border-[#1E2A44]" aria-labelledby="reporter-tips">
        <h2 id="reporter-tips" className="font-bold text-white text-base mb-2">{isEn ? 'How to write a useful report' : 'كيف تكتب بلاغًا مفيدًا؟'}</h2>
        <ul className="list-disc ps-5 space-y-1.5 text-sm text-[#A3B1C6]">
          {tips.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </section>
    </div>
  );
};
