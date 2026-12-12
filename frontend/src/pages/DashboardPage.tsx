import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShieldAlert, Plus, ArrowLeft, ArrowRight,
  AlertTriangle, Wrench, CheckCircle2, Clock, 
  RotateCcw, Sliders, Box, Layers, Activity, Sparkles
} from 'lucide-react';
import { soundManager } from '../lib/soundEffects';
import { translations } from '../data/translations';
import type { DashboardActivity } from '../data/mockData';
import { getRecentActivity, type ActivityEvent } from '../services/sprint5';
import { useDashboardOverview } from '../hooks/useDashboardOverview';

interface DashboardPageProps {
  onOpenNewOrderModal: () => void;
  onOpenNewAssetModal: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ 
  onOpenNewOrderModal, 
  onOpenNewAssetModal 
}) => {
  const { 
    currentUser, 
    setCurrentPage, 
    openAssetDetail, 
    openIssueDetail, openWorkOrderDetail,
    assets, 
    workOrders, 
    services, 
    sites,
    setupSteps,
    toggleSetupStep,
    language,
    issues
  } = useApp();

  const isEn = language === 'en';
  const d = translations[language].dashboard;

  const [attentionFilter, setAttentionFilter] = useState<'all' | 'faults' | 'pm'>('all');
  
  // SPRINT 5: State Simulator (⚙ محاكي الحالات للمراجعة والتسليم)
  const [simulatorMode, setSimulatorMode] = useState<'normal' | 'loading' | 'error' | 'new_org'>('normal');
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);

  // Issues and impact calculation
  const openIssues = issues.filter((i) => i.status === 'reported' || i.status === 'under_review');
  const criticalImpactIssues = openIssues.filter((i) => i.impact?.affectedServices?.some((s) => s.criticality === 'critical'));
  const openIssuesCount = openIssues.length;
  const criticalImpactCount = criticalImpactIssues.length;

  // Active / completed work orders
  const activeOrders = workOrders.filter((wo) => wo.status !== 'completed');
  const completedOrders = workOrders.filter((wo) => wo.status === 'completed');

  // SPRINT 5 / US-033: the four summary cards come from GET /api/dashboard/overview.
  //  - ready       → server totals
  //  - unavailable → route not deployed yet: totals derived from the loaded lists
  //  - error       → no numbers at all (a stale count is worse than none) + retry
  // The ⚙ simulator, when switched on, overrides the real state for design review.
  const overview = useDashboardOverview();
  const remoteMode: 'normal' | 'loading' | 'error' =
    overview.state.status === 'loading' ? 'loading' : overview.state.status === 'error' ? 'error' : 'normal';
  const viewMode = simulatorMode !== 'normal' ? simulatorMode : remoteMode;
  const totals = overview.state.status === 'ready'
    ? {
        assets: overview.state.data.totalAssets,
        issues: overview.state.data.totalIssues,
        active: overview.state.data.activeWorkOrders,
        completed: overview.state.data.completedWorkOrders,
      }
    : { assets: assets.length, issues: issues.length, active: activeOrders.length, completed: completedOrders.length };

  const operationalCount = assets.filter((a) => a.status === 'operational').length;
  const maintenanceCount = assets.filter((a) => a.status === 'maintenance').length;
  const stoppedCount = assets.filter((a) => a.status === 'stopped').length;

  const stableServicesCount = services.filter((s) => s.status === 'stable').length;
  const atRiskServicesCount = services.filter((s) => s.status !== 'stable').length;

  const completedSetupCount = setupSteps.filter((s) => s.completed).length;

  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [activityState, setActivityState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [activityRetry, setActivityRetry] = useState(0);
  useEffect(() => {
    const c = new AbortController();
    setActivityState('loading');
    getRecentActivity(c.signal).then(rows => { if (!c.signal.aborted) { setEvents(rows); setActivityState('ready'); } }).catch(() => { if (!c.signal.aborted) setActivityState('error'); });
    return () => c.abort();
  }, [activityRetry]);
  const recentActivities: DashboardActivity[] = events.map(e => ({
    id: `${e.type}-${e.id}`, type: e.type === 'issue_created' ? 'issue_new' : 'wo_completed',
    title: e.type === 'issue_created' ? `بلاغ جديد #${e.id}` : `اكتمل أمر عمل WO-${e.id}`,
    titleEn: e.type === 'issue_created' ? `New Issue #${e.id}` : `Completed WO-${e.id}`,
    targetCode: e.label ?? '', location: '', locationEn: '', time: e.at,
    targetPage: e.type === 'issue_created' ? 'issues' : 'work-orders', targetId: e.id,
  }));

  // Real "needs attention" inputs ------------------------------------------------------
  const levelRank: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1, incomplete: 0 };
  const exposedIssue = criticalImpactIssues[0];
  const exposedService = exposedIssue?.impact.affectedServices.find((svc) => svc.criticality === 'critical');
  const newIssues = issues.filter((i) => i.status === 'reported');
  const highNewIssues = newIssues.filter((i) => i.priority.level === 'critical' || i.priority.level === 'high');
  const unassignedOrders = workOrders.filter((wo) => wo.status === 'open' && wo.isUnassigned);
  const inProgressOrders = workOrders.filter((wo) => wo.status === 'in_progress');
  const faultItems = [...openIssues]
    .sort((a, b) => (levelRank[b.priority.level] - levelRank[a.priority.level]) || (b.priority.score - a.priority.score))
    .slice(0, 5);
  const unlinkedAssets = assets.filter((a) => !a.criticalServiceId).slice(0, 3);
  const showFaults = attentionFilter === 'all' || attentionFilter === 'faults';
  const showUnlinked = attentionFilter === 'all';
  const nothingToShow = (!showFaults || faultItems.length === 0) && (!showUnlinked || unlinkedAssets.length === 0);

  return (
    <div className={`p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-7xl mx-auto w-full ${
      isEn ? 'text-left font-sans' : 'text-right font-arabic'
    }`}>
      
      {/* ⚙ State Simulator Trigger Banner (Sprint 5 Delivery requirement) */}
      <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#0B1222] border border-[#22304D] text-xs">
        <div className="flex items-center gap-2 text-[#A3B1C6]">
          <span className="w-6 h-6 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">⚙</span>
          <span className="font-semibold text-white">
            {isEn ? 'Sprint 5 State Simulator' : 'محاكي حالات الواجهة (Sprint 5)'}
          </span>
          <span className="text-[#64748B] hidden sm:inline">|</span>
          <span className="text-[#8696AE] hidden sm:inline">
            {isEn ? 'Test empty states, errors & skeleton loading' : 'جرّب حالات الفشل، المنشأة الجديدة، وهياكل التحميل'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSimulatorMode('normal')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              simulatorMode === 'normal'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-[#8696AE] hover:text-white bg-[#121B30]'
            }`}
          >
            {isEn ? 'Normal' : 'طبيعي'}
          </button>
          <button
            onClick={() => setSimulatorMode('loading')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              simulatorMode === 'loading'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-[#8696AE] hover:text-white bg-[#121B30]'
            }`}
          >
            {isEn ? 'Loading' : 'تحميل'}
          </button>
          <button
            onClick={() => setSimulatorMode('error')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              simulatorMode === 'error'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-[#8696AE] hover:text-white bg-[#121B30]'
            }`}
          >
            {isEn ? 'Error' : 'خطأ'}
          </button>
          <button
            onClick={() => setSimulatorMode('new_org')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              simulatorMode === 'new_org'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-[#8696AE] hover:text-white bg-[#121B30]'
            }`}
          >
            {isEn ? 'New Org (0s)' : 'جديدة (0)'}
          </button>
        </div>
      </div>

      {/* Top Greeting & Action Buttons */}
      <div className="flex flex-wrap justify-between items-end gap-4 pb-2">
        <div>
          <div className="text-xs sm:text-sm text-[#8696AE]">
            {new Date().toLocaleDateString(isEn ? 'en-US' : 'ar', { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            {d.greeting}{isEn ? (currentUser.nameEn || currentUser.name).split(' ')[0] : currentUser.name.split(' ')[0]}
          </h1>
          <p className="text-xs sm:text-sm text-[#A3B1C6] mt-1">
            {isEn 
              ? `You have ${criticalImpactCount} issue(s) affecting critical services, and ${activeOrders.length} active work orders.` 
              : `لديك ${criticalImpactCount} بلاغ يؤثر على خدمة حرجة، و${activeOrders.length} أوامر عمل مفتوحة.`}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => {
              soundManager.playButtonClick();
              onOpenNewOrderModal();
            }}
            className="h-11 px-4 rounded-xl border border-[#26324A] bg-[#0F1729] text-white hover:bg-[#16213A] hover:border-rose-500/50 font-semibold text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <AlertTriangle size={16} className="text-rose-400" />
            <span>{d.reportFault}</span>
          </button>
          <button
            onClick={() => {
              soundManager.playButtonClick();
              onOpenNewAssetModal();
            }}
            className="h-11 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-teal-500 text-white font-bold text-xs sm:text-sm hover:brightness-110 shadow-lg shadow-blue-600/25 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus size={16} />
            <span>{d.registerAsset}</span>
          </button>
        </div>
      </div>

      {/* Critical Service Alert Banner — only when an open issue really affects a critical service */}
      {exposedIssue && (
        <div 
          role="alert" 
          className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-rose-950/40 via-rose-900/25 to-rose-950/30 border border-rose-500/35 shadow-lg shadow-rose-950/20"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-11 h-11 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 pulse-critical">
              <ShieldAlert size={24} />
            </span>
            <div className="min-w-0">
              <div className="font-bold text-white text-sm sm:text-base truncate">
                {isEn ? 'Critical Service Exposed: ' : 'خدمة حرجة معرّضة: '}
                {exposedService ? (isEn ? (exposedService.nameEn || exposedService.name) : exposedService.name) : exposedIssue.assetName}
              </div>
              <div className="text-xs sm:text-sm text-rose-200/90 mt-0.5 line-clamp-2">
                {exposedIssue.assetName} — {exposedIssue.description}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              soundManager.playButtonClick();
              if (exposedIssue.workOrderId) setCurrentPage('work-orders');
              else openIssueDetail(exposedIssue.id);
            }}
            className="h-10 px-5 rounded-xl bg-rose-500 text-slate-950 font-bold text-xs sm:text-sm hover:bg-rose-400 transition-colors shrink-0 shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <span>{exposedIssue.workOrderId ? (isEn ? 'Open Work Order' : 'افتح أمر العمل') : (isEn ? 'Review Issue' : 'راجع البلاغ')}</span>
            {isEn ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}
          </button>
        </div>
      )}

      {/* Urgent Tasks Today (مهام اليوم) — live counts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div 
          onClick={() => { soundManager.playCardSwitch(); setCurrentPage('issues'); }}
          className="p-4 rounded-2xl bg-[#0F1729] border border-amber-500/30 hover:border-amber-500/60 transition-all cursor-pointer flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 font-extrabold text-base flex items-center justify-center mono">
              {newIssues.length}
            </span>
            <div className="min-w-0">
              <div className="font-bold text-white text-xs sm:text-sm group-hover:text-amber-300 transition-colors">
                {isEn ? `${newIssues.length} New Fault Reports` : `${newIssues.length} بلاغات جديدة`}
              </div>
              <div className="text-[11px] text-[#8696AE] truncate">
                {isEn ? `${highNewIssues.length} with high priority` : `${highNewIssues.length} بأولوية عالية`}
              </div>
            </div>
          </div>
          <span className="text-xs font-bold text-amber-400 flex items-center gap-1 shrink-0">
            <span>{isEn ? 'Review' : 'مراجعة'}</span>
            {isEn ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
          </span>
        </div>

        <div 
          onClick={() => { soundManager.playCardSwitch(); setCurrentPage('work-orders'); }}
          className="p-4 rounded-2xl bg-[#0F1729] border border-blue-500/30 hover:border-blue-500/60 transition-all cursor-pointer flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-400 font-extrabold text-base flex items-center justify-center mono">
              {unassignedOrders.length}
            </span>
            <div className="min-w-0">
              <div className="font-bold text-white text-xs sm:text-sm group-hover:text-blue-300 transition-colors">
                {isEn ? `${unassignedOrders.length} Unassigned Work Orders` : `${unassignedOrders.length} أوامر عمل غير مسندة`}
              </div>
              <div className="text-[11px] text-[#8696AE] truncate">
                {unassignedOrders[0] ? `${unassignedOrders[0].code} · ${unassignedOrders[0].assetName}` : (isEn ? 'All orders are assigned' : 'كل الأوامر مسندة')}
              </div>
            </div>
          </div>
          <span className="text-xs font-bold text-blue-400 flex items-center gap-1 shrink-0">
            <span>{isEn ? 'Assign Tech' : 'تعيين فني'}</span>
            {isEn ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
          </span>
        </div>

        <div 
          onClick={() => { soundManager.playCardSwitch(); setCurrentPage('work-orders'); }}
          className="p-4 rounded-2xl bg-[#0F1729] border border-teal-500/30 hover:border-teal-500/60 transition-all cursor-pointer flex items-center justify-between gap-3 group"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-teal-500/15 text-teal-400 font-extrabold text-base flex items-center justify-center mono">
              {inProgressOrders.length}
            </span>
            <div className="min-w-0">
              <div className="font-bold text-white text-xs sm:text-sm group-hover:text-teal-300 transition-colors">
                {isEn ? `${inProgressOrders.length} Orders In Progress` : `${inProgressOrders.length} أوامر قيد التنفيذ`}
              </div>
              <div className="text-[11px] text-[#8696AE] truncate">
                {inProgressOrders[0] ? `${inProgressOrders[0].code} · ${inProgressOrders[0].assignedTo?.name ?? inProgressOrders[0].assetName}` : (isEn ? 'No work in progress' : 'لا يوجد عمل جارٍ حالياً')}
              </div>
            </div>
          </div>
          <span className="text-xs font-bold text-teal-400 flex items-center gap-1 shrink-0">
            <span>{isEn ? 'Open' : 'فتح'}</span>
            {isEn ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
          </span>
        </div>
      </div>

      {/* SPRINT 5 NEW SECTION: Organization Summary (ملخص المؤسسة) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>{isEn ? 'Organization Summary' : 'ملخص المؤسسة'}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/15 text-teal-300 border border-teal-500/30">
                Sprint 5
              </span>
            </h2>
            <div className="text-xs text-[#8696AE]">
              {isEn ? 'Live metrics from your facility infrastructure' : 'أعداد فعلية داخل مؤسستك'}
            </div>
          </div>
        </div>

        {/* State Simulator Render */}
        {viewMode === 'loading' ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-5 rounded-2xl bg-[#0F1729] border border-[#1E2A44] animate-pulse space-y-3">
                <div className="h-3 w-24 bg-[#1E2A44] rounded" />
                <div className="h-8 w-16 bg-[#1E2A44] rounded" />
                <div className="h-3 w-28 bg-[#1E2A44] rounded" />
              </div>
            ))}
          </div>
        ) : viewMode === 'error' ? (
          <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                <AlertTriangle size={20} />
              </span>
              <div>
                <div className="font-bold text-white text-sm">
                  {isEn ? 'Failed to load organization summary metrics' : 'تعذر تحميل الملخص، يرجى المحاولة مرة أخرى'}
                </div>
                <div className="text-xs text-rose-200/80">
                  {isEn ? 'No stale numbers displayed to prevent false decisions' : 'لا نعرض أرقاماً قديمة عند الخطأ؛ لأن القرار الخاطئ أسوأ من غياب الرقم.'}
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                soundManager.playButtonClick();
                setSimulatorMode('normal');
                overview.reload();
              }}
              className="h-9 px-4 rounded-xl bg-rose-500 text-slate-950 font-bold text-xs hover:bg-rose-400 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <RotateCcw size={14} />
              <span>{isEn ? 'Retry Loading' : 'إعادة المحاولة'}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* Card 1: Total Assets */}
            <div 
              onClick={() => {
                soundManager.playCardSwitch();
                setCurrentPage('assets');
              }}
              className="p-5 rounded-2xl bg-[#0F1729] border border-[#1E2A44] hover:border-blue-500/50 hover:bg-[#121B30] transition-all cursor-pointer flex flex-col justify-between gap-3 group"
            >
              <div className="text-xs text-[#A3B1C6] font-medium">
                {isEn ? 'Total Assets' : 'إجمالي الأصول'}
              </div>
              <div className="text-3xl font-black text-white mono">
                {viewMode === 'new_org' ? 0 : totals.assets}
              </div>
              <div className="text-xs font-semibold text-blue-400 group-hover:underline flex items-center gap-1">
                <span>{isEn ? 'Asset Registry' : 'سجل الأصول'}</span>
                {isEn ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
              </div>
            </div>

            {/* Card 2: Total Issues */}
            <div 
              onClick={() => {
                soundManager.playCardSwitch();
                setCurrentPage('issues');
              }}
              className="p-5 rounded-2xl bg-[#0F1729] border border-[#1E2A44] hover:border-amber-500/50 hover:bg-[#121B30] transition-all cursor-pointer flex flex-col justify-between gap-3 group"
            >
              <div className="text-xs text-[#A3B1C6] font-medium">
                {isEn ? 'Total Incident Reports' : 'إجمالي البلاغات'}
              </div>
              <div className="text-3xl font-black text-white mono">
                {viewMode === 'new_org' ? 0 : totals.issues}
              </div>
              <div className="text-xs font-semibold text-amber-400 group-hover:underline flex items-center gap-1">
                <span>{isEn ? 'All Reports' : 'كل البلاغات'}</span>
                {isEn ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
              </div>
            </div>

            {/* Card 3: Active Work Orders */}
            <div 
              onClick={() => {
                soundManager.playCardSwitch();
                setCurrentPage('work-orders');
              }}
              className="p-5 rounded-2xl bg-[#0F1729] border border-[#1E2A44] hover:border-teal-500/50 hover:bg-[#121B30] transition-all cursor-pointer flex flex-col justify-between gap-3 group"
            >
              <div className="text-xs text-[#A3B1C6] font-medium">
                {isEn ? 'Active Work Orders' : 'أوامر العمل النشطة'}
              </div>
              <div className="text-3xl font-black text-white mono">
                {viewMode === 'new_org' ? 0 : totals.active}
              </div>
              <div className="text-xs font-semibold text-teal-400 group-hover:underline flex items-center gap-1">
                <span>{isEn ? 'Work Orders' : 'أوامر العمل'}</span>
                {isEn ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
              </div>
            </div>

            {/* Card 4: Completed Work Orders */}
            <div 
              onClick={() => {
                soundManager.playCardSwitch();
                setCurrentPage('work-orders');
              }}
              className="p-5 rounded-2xl bg-[#0F1729] border border-[#1E2A44] hover:border-emerald-500/50 hover:bg-[#121B30] transition-all cursor-pointer flex flex-col justify-between gap-3 group"
            >
              <div className="text-xs text-[#A3B1C6] font-medium">
                {isEn ? 'Completed Work Orders' : 'أوامر العمل المكتملة'}
              </div>
              <div className="text-3xl font-black text-white mono">
                {viewMode === 'new_org' ? 0 : totals.completed}
              </div>
              <div className="text-xs font-semibold text-emerald-400 group-hover:underline flex items-center gap-1">
                <span>{isEn ? 'Work Orders' : 'أوامر العمل'}</span>
                {isEn ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Middle Grid: Needs Attention + Critical Services Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Needs Attention (Col 8) */}
        <section className="lg:col-span-8 p-5 sm:p-6 rounded-2xl bg-[#0F1729] border border-[#1E2A44] flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#1E2A44]">
            <div>
              <h2 className="text-lg font-bold text-white">{d.needsAttentionTitle}</h2>
              <div className="text-xs text-[#8696AE]">{d.needsAttentionSub}</div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B1222] border border-[#1E2A44] text-xs">
              <button
                onClick={() => setAttentionFilter('all')}
                className={`px-3 py-1.5 rounded-lg transition-colors font-semibold cursor-pointer ${
                  attentionFilter === 'all' ? 'bg-[#1E2A44] text-white' : 'text-[#A3B1C6] hover:text-white'
                }`}
              >
                {d.filterAll}
              </button>
              <button
                onClick={() => setAttentionFilter('faults')}
                className={`px-3 py-1.5 rounded-lg transition-colors font-semibold cursor-pointer ${
                  attentionFilter === 'faults' ? 'bg-[#1E2A44] text-white' : 'text-[#A3B1C6] hover:text-white'
                }`}
              >
                {d.filterFaults}
              </button>
              <button
                onClick={() => setAttentionFilter('pm')}
                className={`px-3 py-1.5 rounded-lg transition-colors font-semibold cursor-pointer ${
                  attentionFilter === 'pm' ? 'bg-[#1E2A44] text-white' : 'text-[#A3B1C6] hover:text-white'
                }`}
              >
                {d.filterPm}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {/* Open issues ranked by priority (real data) */}
            {showFaults && faultItems.map((issue) => {
              const hot = issue.priority.level === 'critical' || issue.priority.level === 'high';
              const ring = hot ? '#F87171' : issue.priority.level === 'medium' ? '#FBBF24' : '#64748B';
              const ringText = hot ? 'text-rose-400' : issue.priority.level === 'medium' ? 'text-amber-400' : 'text-[#8696AE]';
              return (
                <div key={issue.id} className={`p-3.5 sm:p-4 rounded-xl flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 ${
                  hot ? 'bg-rose-500/5 border border-rose-500/25' : 'bg-[#0B1222] border border-[#1A2440]'
                }`}>
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div 
                      className="w-12 h-12 rounded-full p-0.5 flex items-center justify-center shrink-0"
                      style={{ background: `conic-gradient(${ring} 0% ${issue.priority.score}%, #1E2A44 ${issue.priority.score}% 100%)` }}
                    >
                      <div className={`w-full h-full bg-[#0F1729] rounded-full flex items-center justify-center font-bold text-sm mono ${ringText}`}>
                        {issue.priority.score > 0 ? issue.priority.score : '—'}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-white hover:text-blue-400 cursor-pointer" onClick={() => openAssetDetail(issue.assetId)}>
                          {isEn ? (issue.assetNameEn || issue.assetName) : issue.assetName}
                        </span>
                        <span className="mono text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                          {issue.assetCode}
                        </span>
                      </div>
                      <div className="text-xs text-[#A3B1C6] mt-1 line-clamp-2">
                        #{issue.number} — {issue.description}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => (issue.workOrderId ? setCurrentPage('work-orders') : openIssueDetail(issue.id))}
                    className="h-9 px-4 rounded-xl border border-[#26324A] bg-[#0F1729] hover:bg-[#16213A] text-xs font-semibold text-white transition-colors shrink-0 cursor-pointer"
                  >
                    {issue.workOrderId ? (isEn ? 'Work Order' : 'أمر العمل') : (isEn ? 'Review' : 'مراجعة')}
                  </button>
                </div>
              );
            })}

            {/* Assets that are not mapped to any critical service (real data) */}
            {showUnlinked && unlinkedAssets.map((asset) => (
              <div key={asset.id} className="p-3.5 sm:p-4 rounded-xl bg-[#0B1222] border border-[#1A2440] opacity-80 hover:opacity-100 transition-opacity flex flex-wrap sm:flex-nowrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-full bg-[#16213A] flex items-center justify-center font-bold text-sm text-[#8696AE] shrink-0 mono">
                    —
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-white hover:text-blue-400 cursor-pointer" onClick={() => openAssetDetail(asset.id)}>
                        {isEn ? (asset.nameEn || asset.name) : asset.name}
                      </span>
                      <span className="mono text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                        {asset.code}
                      </span>
                    </div>
                    <div className="text-xs text-[#8696AE] mt-1">
                      {isEn 
                        ? 'Not mapped to critical services — not included in priority scoring' 
                        : 'غير مرتبطة بأي خدمة — لن تدخل في حساب الأولوية'}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setCurrentPage('services')}
                  className="h-9 px-4 rounded-xl border border-[#26324A] bg-[#0F1729] hover:bg-[#16213A] text-xs font-semibold text-blue-400 transition-colors shrink-0 cursor-pointer"
                >
                  {isEn ? 'Map to Service' : 'ربط بخدمة'}
                </button>
              </div>
            ))}

            {nothingToShow && (
              <div className="p-6 rounded-xl bg-[#0B1222] border border-[#1A2440] text-center text-xs text-[#8696AE]">
                {attentionFilter === 'pm'
                  ? (isEn ? 'Preventive maintenance data is not connected to the server yet.' : 'بيانات الصيانة الوقائية غير متصلة بالخادم بعد.')
                  : (isEn ? 'Nothing needs your attention right now.' : 'لا يوجد ما يحتاج انتباهك حالياً.')}
              </div>
            )}
          </div>
        </section>

        {/* Critical Services Health (Col 4) */}
        <section className="lg:col-span-4 p-5 sm:p-6 rounded-2xl bg-[#0F1729] border border-[#1E2A44] flex flex-col gap-3.5">
          <div className="flex items-center justify-between pb-2 border-b border-[#1E2A44]">
            <h2 className="text-lg font-bold text-white">{isEn ? 'Critical Services Health' : 'صحة الخدمات الحرجة'}</h2>
            <span className="text-xs text-[#8696AE]">{services.length} {d.servicesCount}</span>
          </div>

          <div className="flex flex-col gap-2 text-xs">
            {services.map((svc) => (
              <div
                key={svc.id}
                onClick={() => setCurrentPage('services')}
                className={`p-2.5 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                  svc.status === 'at_risk' ? 'bg-rose-500/10 border border-rose-500/20' : 'hover:bg-[#16213A]'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      svc.status === 'stable' ? 'bg-[#34D399]' :
                      svc.status === 'at_risk' ? 'bg-[#F87171] pulse-critical' : 'bg-[#FBBF24]'
                    }`}
                  />
                  <span className="font-medium text-white truncate">
                    {isEn ? (svc.nameEn || svc.name) : svc.name}
                  </span>
                </div>

                <span
                  className={`text-[11px] shrink-0 font-medium ${
                    svc.status === 'stable' ? 'text-[#8696AE]' :
                    svc.status === 'at_risk' ? 'text-rose-400 font-semibold' : 'text-amber-400'
                  }`}
                >
                  {svc.status === 'stable' ? (isEn ? 'Stable' : 'مستقرة') : svc.supportingAssetsCount === 0 ? (isEn ? 'No assets' : 'بلا أصول مرتبطة') : (isEn ? 'No standby' : 'بلا بديل')}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={() => setCurrentPage('services')}
            className="w-full mt-2 py-2.5 text-center text-xs font-semibold text-blue-400 hover:text-white bg-[#0B1222] rounded-xl hover:bg-[#16213A] border border-[#1E2A44] transition-colors cursor-pointer"
          >
            {isEn ? 'View Services Matrix →' : 'عرض مصفوفة الخدمات ←'}
          </button>
        </section>
      </div>

      {/* SPRINT 5 NEW SECTION: Recent Activity Feed (آخر النشاطات) */}
      <section className="p-5 sm:p-6 rounded-2xl bg-[#0F1729] border border-[#1E2A44] flex flex-col gap-4">
        <div className="flex items-center justify-between pb-2 border-b border-[#1E2A44]">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity size={18} className="text-teal-400" />
              <span>{isEn ? 'Recent Activity Feed' : 'آخر النشاطات'}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30">
                Sprint 5
              </span>
            </h2>
            <div className="text-xs text-[#8696AE]">
              {isEn ? 'Latest 5 verified events: incident reports & completed orders' : 'أحدث 5 أحداث موثقة: إنشاء البلاغات وإكمال أوامر العمل'}
            </div>
          </div>
        </div>

        <div className="divide-y divide-[#1A253E]">
          {activityState === 'loading' ? <p>{isEn ? 'Loading activity…' : 'جاري تحميل الأنشطة…'}</p> : activityState === 'error' ? <button onClick={() => setActivityRetry(n => n+1)}>{isEn ? 'Failed to load — retry' : 'تعذر التحميل — إعادة المحاولة'}</button> : recentActivities.length === 0 ? <p>{isEn ? 'No activity yet' : 'لا توجد أنشطة'}</p> : recentActivities.map((act) => (
            <div 
              key={act.id} 
              className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#141E33]/50 px-2 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 ${
                  act.type === 'issue_new'
                    ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                    : act.type === 'wo_completed'
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                }`}>
                  {isEn ? act.titleEn : act.title}
                </span>

                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-semibold text-white truncate">
                    {act.targetCode}
                  </div>
                  <div className="text-[11px] text-[#8696AE]">
                    {act.location}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                <span className="text-[11px] text-[#8696AE] mono">
                  {act.time}
                </span>
                <button
                  onClick={() => {
                    soundManager.playButtonClick();
                    if (act.targetPage === 'issues' && act.targetId) {
                      openIssueDetail(act.targetId);
                    } else if (act.targetId) {
                      openWorkOrderDetail(act.targetId);
                    } else {
                      setCurrentPage(act.targetPage);
                    }
                  }}
                  className="text-xs font-bold text-blue-400 hover:text-white underline cursor-pointer"
                >
                  {act.type === 'issue_new' ? (isEn ? 'View Issue' : 'عرض البلاغ') : (isEn ? 'View Order' : 'عرض أمر العمل')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Grid: Assets by Site + Setup Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Assets by Site (Col 6) */}
        <section className="lg:col-span-6 p-5 sm:p-6 rounded-2xl bg-[#0F1729] border border-[#1E2A44] flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#1E2A44]">
            <h2 className="text-lg font-bold text-white">{d.assetsBySiteTitle}</h2>
            <button
              onClick={() => setCurrentPage('sites')}
              className="text-xs text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{d.manageSites}</span>
              {isEn ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
            </button>
          </div>

          <div className="space-y-3.5">
            {sites.filter((s) => s.totalAssets > 0).map((site) => (
              <div key={site.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white truncate">
                    {isEn ? (site.nameEn || site.name) : site.name}
                  </span>
                  <span className="mono text-[#8696AE]">{site.totalAssets} {d.assetsCount}</span>
                </div>
                <div className="flex gap-1 h-2 rounded-full overflow-hidden bg-[#16213A]">
                  <div
                    style={{ width: `${(site.operationalAssets / site.totalAssets) * 100}%` }}
                    className="bg-[#34D399] rounded-full"
                  />
                  {site.totalAssets - site.operationalAssets > 0 && (
                    <div
                      style={{ width: `${((site.totalAssets - site.operationalAssets) / site.totalAssets) * 100}%` }}
                      className="bg-[#FBBF24] rounded-full"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#1E2A44] flex items-center gap-4 text-xs text-[#A3B1C6] flex-wrap">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#34D399]" />
              {d.legendOperational}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#FBBF24]" />
              {d.legendMaintenance}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#F87171]" />
              {d.legendStopped}
            </span>
          </div>
        </section>

        {/* Setup Checklist (Col 6) */}
        <section className="lg:col-span-6 p-5 sm:p-6 rounded-2xl bg-[#0F1729] border border-[#1E2A44] flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-[#1E2A44]">
            <h2 className="text-lg font-bold text-white">{d.setupTitle}</h2>
            <span className="mono font-bold text-xs text-[#34D399]">
              {completedSetupCount} / {setupSteps.length}
            </span>
          </div>

          <div className="space-y-2">
            {setupSteps.map((step) => (
              <label
                key={step.id}
                className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                  step.completed 
                    ? 'bg-transparent text-[#8696AE] line-through' 
                    : 'bg-[#121C33] border border-[#22304D] text-white font-medium hover:border-blue-500/50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={step.completed}
                  onChange={() => toggleSetupStep(step.id)}
                  className="w-4 h-4 rounded text-teal-500 accent-[#14B8A6] cursor-pointer"
                />
                <span className="text-xs sm:text-sm">
                  {d.stepTitles[step.id] || step.title}
                </span>
              </label>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
