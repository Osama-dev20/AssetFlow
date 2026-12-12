import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ArrowLeft, ArrowRight, ShieldAlert, CheckCircle2, AlertTriangle, 
  Clock, Wrench, Activity, Box, Download, Layers, RotateCcw, 
  ExternalLink, ChevronLeft, ChevronRight, FileText, Check
} from 'lucide-react';
import { soundManager } from '../lib/soundEffects';
import { getAssetIssues, getAssetMaintenanceHistory } from '../services/sprint5';
import { useRemotePage } from '../hooks/useRemotePage';

interface AssetDetailPageProps {
  onOpenNewOrderForAsset?: (assetId: string) => void;
}

export const AssetDetailPage: React.FC<AssetDetailPageProps> = ({ onOpenNewOrderForAsset }) => {
  const { 
    selectedAssetId, 
    assets, 
    setCurrentPage, 
    workOrders, 
    issues,
    openIssueDetail, openWorkOrderDetail,
    language 
  } = useApp();

  const isEn = language === 'en';

  const asset = assets.find((a) => a.id === selectedAssetId);

  // 4 Tabs (Sprint 5.1 & 5.2): Overview / Issues Log / Maintenance History / Parts
  const [activeTab, setActiveTab] = useState<'overview' | 'issues_log' | 'maintenance_history' | 'parts'>('overview');

  const issueHistory = useRemotePage(asset?.id ?? '', getAssetIssues);
  const maintenance = useRemotePage(asset?.id ?? '', getAssetMaintenanceHistory);
  const [simulatorMode, setSimulatorMode] = useState<'normal' | 'loading' | 'error' | 'empty'>('normal');
  const history = activeTab === 'issues_log' ? issueHistory : maintenance;
  const historyMode = simulatorMode !== 'normal' ? simulatorMode : history.loading ? 'loading' : history.error ? 'error' : 'normal';
  const paginatedIssues = (issueHistory.page?.data ?? []).map(i => ({id: String(i.id), number: i.id, description: i.description, status: i.status, reportedAt: i.created_at, workOrderId: workOrders.find(w => w.issueId === String(i.id))?.code}));
  const completedOrders = (maintenance.page?.data ?? []).map(w => ({id: String(w.id), code: `WO-${w.id}`, issueId: w.issue_id, issueNumber: w.issue_id, completedAt: w.completed_at, diagnosis: w.diagnosis, repairNotes: w.repair_notes, assignedTo: {name: w.technician_name}}));
  if (!asset) return <div className="p-6">{isEn ? 'Asset unavailable' : 'الأصل غير متاح'}<button onClick={() => setCurrentPage('assets')}> ← </button></div>;

  // Active work order if any exists on this asset
  const activeOrderOnAsset = workOrders.find((wo) => 
    (wo.assetId === asset.id || wo.assetCode === asset.code) && 
    wo.status === 'in_progress'
  );

  return (
    <div className={`p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 ${isEn ? 'text-left font-sans' : 'text-right font-arabic'}`}>
      
      {/* ⚙ SPRINT 5 STATE SIMULATOR BANNER */}
      <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#0B1222] border border-[#22304D] text-xs">
        <div className="flex items-center gap-2 text-[#A3B1C6]">
          <span className="w-6 h-6 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">⚙</span>
          <span className="font-semibold text-white">
            {isEn ? 'Asset History Simulator (Sprint 5)' : 'محاكي سجلات الأصل (Sprint 5)'}
          </span>
          <span className="text-[#64748B] hidden sm:inline">|</span>
          <span className="text-[#8696AE] hidden sm:inline">
            {isEn ? 'Test issues pagination, empty history & error states' : 'اختبر ترقيم صفحات البلاغات وحالات السجل الفارغ'}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSimulatorMode('normal')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              simulatorMode === 'normal' ? 'bg-blue-600 text-white' : 'text-[#8696AE] bg-[#121B30]'
            }`}
          >
            {isEn ? 'Normal' : 'طبيعي'}
          </button>
          <button
            onClick={() => setSimulatorMode('loading')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              simulatorMode === 'loading' ? 'bg-amber-600 text-white' : 'text-[#8696AE] bg-[#121B30]'
            }`}
          >
            {isEn ? 'Loading' : 'تحميل'}
          </button>
          <button
            onClick={() => setSimulatorMode('error')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              simulatorMode === 'error' ? 'bg-rose-600 text-white' : 'text-[#8696AE] bg-[#121B30]'
            }`}
          >
            {isEn ? 'Error' : 'خطأ'}
          </button>
          <button
            onClick={() => setSimulatorMode('empty')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              simulatorMode === 'empty' ? 'bg-purple-600 text-white' : 'text-[#8696AE] bg-[#121B30]'
            }`}
          >
            {isEn ? 'Empty' : 'سجل فارغ'}
          </button>
        </div>
      </div>

      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-[#1E2A44]">
        <button
          onClick={() => {
            soundManager.playButtonClick();
            setCurrentPage('assets');
          }}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-blue-400 hover:text-white transition-colors cursor-pointer"
        >
          {isEn ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}
          <span>{isEn ? 'Back to Asset Registry' : 'العودة إلى سجل الأصول'}</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="mono text-xs px-2.5 py-1 rounded-full bg-[#16213A] text-[#8696AE] border border-[#26324A]">
            {asset.code}
          </span>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
            asset.status === 'operational'
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
              : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
          }`}>
            {asset.status === 'operational' ? (isEn ? 'Operational' : 'يعمل') : (isEn ? 'Under Maintenance' : 'تحت الصيانة')}
          </span>
        </div>
      </div>

      {/* Asset Title & Subtitle */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">
          {isEn ? (asset.nameEn || asset.name) : asset.name}
        </h1>
        <p className="text-xs sm:text-sm text-[#A3B1C6] mt-1">
          {asset.category} · {asset.siteName} — {asset.locationDetails}
        </p>
      </div>

      {/* 4 TABS SWITCHER (Sprint 5.1 & 5.2) */}
      <div className="flex items-center gap-2 border-b border-[#1E2A44] pb-2 text-xs sm:text-sm font-semibold overflow-x-auto">
        <button
          onClick={() => {
            soundManager.playCardSwitch();
            setActiveTab('overview');
          }}
          className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-[#1E2A44] text-white shadow-sm'
              : 'text-[#8696AE] hover:text-white'
          }`}
        >
          {isEn ? 'Overview' : 'نظرة عامة'}
        </button>

        {/* Sprint 5.1 Tab: Issues Log */}
        <button
          onClick={() => {
            soundManager.playCardSwitch();
            setActiveTab('issues_log');
          }}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'issues_log'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-[#8696AE] hover:text-white'
          }`}
        >
          <span>{isEn ? 'Issues Log' : 'سجل البلاغات'}</span>
          <span className="mono text-[10px] px-1.5 py-0.2 rounded-full bg-blue-500/30 text-white">
            {simulatorMode === 'empty' ? 0 : paginatedIssues.length}
          </span>
        </button>

        {/* Sprint 5.2 Tab: Maintenance History */}
        <button
          onClick={() => {
            soundManager.playCardSwitch();
            setActiveTab('maintenance_history');
          }}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'maintenance_history'
              ? 'bg-teal-600 text-white shadow-sm'
              : 'text-[#8696AE] hover:text-white'
          }`}
        >
          <span>{isEn ? 'Maintenance History' : 'سجل الصيانة'}</span>
          <span className="mono text-[10px] px-1.5 py-0.2 rounded-full bg-teal-500/30 text-white">
            {simulatorMode === 'empty' ? 0 : completedOrders.length}
          </span>
        </button>

        <button
          onClick={() => {
            soundManager.playCardSwitch();
            setActiveTab('parts');
          }}
          className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'parts'
              ? 'bg-[#1E2A44] text-white shadow-sm'
              : 'text-[#8696AE] hover:text-white'
          }`}
        >
          <span>{isEn ? 'Spare Parts' : 'قطع الغيار'}</span>
          <span className="mono text-[10px] px-1.5 py-0.2 rounded-full bg-[#16213A] text-teal-400">
            {asset.parts.length}
          </span>
        </button>
      </div>

      {/* SIMULATOR RENDERING FOR HISTORICAL TABS */}
      {historyMode === 'loading' && (activeTab === 'issues_log' || activeTab === 'maintenance_history') ? (
        <div className="p-6 rounded-2xl bg-[#0F1729] border border-[#1E2A44] animate-pulse space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-14 bg-[#141E33] rounded-xl" />
          ))}
        </div>
      ) : historyMode === 'error' && (activeTab === 'issues_log' || activeTab === 'maintenance_history') ? (
        <div className="p-8 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex flex-col items-center justify-center text-center gap-3">
          <AlertTriangle size={32} className="text-rose-400" />
          <div className="font-bold text-white text-base">
            {isEn ? 'Failed to fetch asset history records' : 'تعذر تحميل السجل، يرجى المحاولة مرة أخرى'}
          </div>
          <p className="text-xs text-rose-200/80 max-w-md">
            {isEn 
              ? 'Retry the request to load the history.' 
              : 'أعد المحاولة لتحميل السجل.'}
          </p>
          <button
            onClick={() => { setSimulatorMode('normal'); history.retry(); }}
            className="h-9 px-5 rounded-xl bg-rose-500 text-slate-950 font-bold text-xs hover:bg-rose-400 transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <RotateCcw size={14} />
            <span>{isEn ? 'Retry Loading' : 'إعادة المحاولة'}</span>
          </button>
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Reliability Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-[#0F1729] border border-[#1E2A44]">
                  <div className="flex items-center gap-2 text-xs text-[#8696AE] mb-1">
                    <Clock size={15} className="text-blue-400" />
                    <span>{isEn ? 'Cumulative Runtime' : 'ساعات التشغيل التراكمية'}</span>
                  </div>
                  <div className="text-2xl font-bold text-white mono">
                    {asset.operatingHours.toLocaleString()} {isEn ? 'hours' : 'ساعة'}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0F1729] border border-[#1E2A44]">
                  <div className="flex items-center gap-2 text-xs text-[#8696AE] mb-1">
                    <Activity size={15} className="text-emerald-400" />
                    <span>{isEn ? 'MTBF (Reliability)' : 'متوسط وقت ما بين الأعطال (MTBF)'}</span>
                  </div>
                  <div className="text-2xl font-bold text-white mono">
                    {asset.mtbfHours} {isEn ? 'hours' : 'ساعة'}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#0F1729] border border-[#1E2A44]">
                  <div className="flex items-center gap-2 text-xs text-[#8696AE] mb-1">
                    <Wrench size={15} className="text-amber-400" />
                    <span>{isEn ? 'MTTR (Repair)' : 'متوسط وقت الإصلاح (MTTR)'}</span>
                  </div>
                  <div className="text-2xl font-bold text-white mono">
                    {asset.mttrHours} {isEn ? 'hours' : 'ساعة'}
                  </div>
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-5 sm:p-6 rounded-2xl bg-[#0F1729] border border-[#1E2A44] space-y-3">
                  <h3 className="font-bold text-sm text-white border-b border-[#1E2A44] pb-2">
                    {isEn ? 'Technical Specifications' : 'المواصفات الفنية والهندسية'}
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between py-1 border-b border-[#1A2440]">
                      <span className="text-[#8696AE]">الشركة المصنعة:</span>
                      <span className="font-semibold text-white">{asset.manufacturer}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-[#1A2440]">
                      <span className="text-[#8696AE]">الموديل:</span>
                      <span className="font-semibold text-white mono">{asset.model}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="text-[#8696AE]">القدرة الكهربائية:</span>
                      <span className="font-semibold text-white mono">{asset.powerRating || '—'}</span>
                    </div>
                  </div>
                </div>

                <div className="p-5 sm:p-6 rounded-2xl bg-[#0F1729] border border-[#1E2A44] space-y-3">
                  <h3 className="font-bold text-sm text-white border-b border-[#1E2A44] pb-2">
                    {isEn ? 'Linked Critical Service' : 'الخدمة الحرجة المرتبطة'}
                  </h3>
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs space-y-2">
                    <div className="font-bold text-rose-300 flex items-center gap-2">
                      <ShieldAlert size={16} />
                      <span>{asset.criticalServiceName || (isEn ? 'Not linked to a critical service' : 'غير مرتبط بخدمة حرجة')}</span>
                    </div>
                    <p className="text-rose-200/80 leading-relaxed">
                      أي توقف لهذا الأصل يؤثر مباشرة على تزويد المياه أو الطاقة الحيوية.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SPRINT 5.1 ISSUES LOG (سجل البلاغات) */}
          {activeTab === 'issues_log' && (
            <div className="p-5 sm:p-6 rounded-2xl bg-[#0F1729] border border-[#1E2A44] space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#1E2A44]">
                <div>
                  <h3 className="font-bold text-base text-white">
                    {isEn ? 'Asset Issues History Log' : 'سجل البلاغات'}
                  </h3>
                  <p className="text-xs text-[#8696AE]">
                    {isEn 
                      ? 'All reports logged on this asset, including those without a work order — newest first.' 
                      : 'كل بلاغات هذا الأصل، بما فيها التي لم ينشأ لها أمر عمل — الأحدث أولاً.'}
                  </p>
                </div>
                <span className="text-xs font-mono text-[#8696AE]">
                  {simulatorMode === 'empty' ? '0 بلاغات' : `${paginatedIssues.length} ${isEn ? "records on this page" : "بلاغات في هذه الصفحة"}`}
                </span>
              </div>

              {simulatorMode === 'empty' || paginatedIssues.length === 0 ? (
                <div className="py-12 text-center text-[#8696AE] text-xs">
                  لا توجد بلاغات مسجلة لهذا الأصل حتى الآن.
                </div>
              ) : (
                <>
                  {/* Issues Table */}
                  <div className="rounded-xl border border-[#1E2A44] overflow-hidden">
                    <table className={`w-full ${isEn ? 'text-left' : 'text-right'} border-collapse text-xs`}>
                      <thead>
                        <tr className="bg-[#0B1222] border-b border-[#1E2A44] text-[#8696AE]">
                          <th className="py-3 px-4 font-bold">{isEn ? 'Report #' : 'البلاغ'}</th>
                          <th className="py-3 px-4 font-bold">{isEn ? 'Description' : 'الوصف'}</th>
                          <th className="py-3 px-4 font-bold">{isEn ? 'Status' : 'الحالة'}</th>
                          <th className="py-3 px-4 font-bold">{isEn ? 'Reported Date' : 'تاريخ الإبلاغ'}</th>
                          <th className="py-3 px-4 font-bold">{isEn ? 'Work Order' : 'أمر العمل'}</th>
                          <th className="py-3 px-4 font-bold text-center">{isEn ? 'Action' : 'عرض'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1A253E]">
                        {paginatedIssues.map((issue) => (
                          <tr key={issue.id} className="hover:bg-[#121B30] transition-colors">
                            <td className="py-3.5 px-4 mono font-extrabold text-blue-400">
                              #{issue.number}
                            </td>
                            <td className="py-3.5 px-4 font-medium text-white max-w-xs truncate">
                              {issue.description}
                            </td>
                            <td className="py-3.5 px-4">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                issue.status === 'work_order_created'
                                  ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                                  : issue.status === 'under_review'
                                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                  : 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                              }`}>
                                {issue.status === 'work_order_created' ? '● تحول لأمر عمل' : issue.status === 'under_review' ? '● قيد المراجعة' : '● تم الإبلاغ'}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-[#8696AE] mono">
                              {issue.reportedAt}
                            </td>
                            <td className="py-3.5 px-4">
                              {issue.workOrderId ? (
                                <button
                                  onClick={() => openWorkOrderDetail(issue.workOrderId!.replace(/^WO-/, ''))}
                                  className="mono font-bold text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                                >
                                  <span>{issue.workOrderId}</span>
                                  <ExternalLink size={12} />
                                </button>
                              ) : (
                                <span className="text-[#64748B] italic">لا يوجد</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <button
                                onClick={() => openIssueDetail(issue.id)}
                                className="h-7 px-2.5 rounded-lg border border-[#26324A] hover:bg-blue-600 hover:border-blue-500 text-[11px] font-bold text-white transition-colors cursor-pointer"
                              >
                                {isEn ? 'View Report' : 'عرض البلاغ'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Controls (Sprint 5.1) */}
                  <div className="flex items-center justify-between pt-2 text-xs">
                    <span className="text-[#8696AE]">
                      {isEn ? 'Current page' : 'الصفحة الحالية'}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        disabled={!issueHistory.page?.links?.prev}
                        onClick={() => {
                          soundManager.playButtonClick();
                          if (issueHistory.page?.links?.prev) issueHistory.go(issueHistory.page.links.prev);
                        }}
                        className="h-8 px-3 rounded-lg border border-[#26324A] hover:bg-[#16213A] disabled:opacity-30 disabled:cursor-not-allowed font-bold text-white transition-colors cursor-pointer flex items-center gap-1"
                      >
                        {isEn ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                        <span>{isEn ? 'Previous' : 'السابق'}</span>
                      </button>

                      <button
                        disabled={!issueHistory.page?.links?.next}
                        onClick={() => {
                          soundManager.playButtonClick();
                          if (issueHistory.page?.links?.next) issueHistory.go(issueHistory.page.links.next);
                        }}
                        className="h-8 px-3 rounded-lg border border-[#26324A] hover:bg-[#16213A] disabled:opacity-30 disabled:cursor-not-allowed font-bold text-white transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <span>{isEn ? 'Next' : 'التالي'}</span>
                        {isEn ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: SPRINT 5.2 MAINTENANCE HISTORY (سجل الصيانة) */}
          {activeTab === 'maintenance_history' && (
            <div className="p-5 sm:p-6 rounded-2xl bg-[#0F1729] border border-[#1E2A44] space-y-4">
              <div className="pb-2 border-b border-[#1E2A44]">
                <h3 className="font-bold text-base text-white">
                  {isEn ? 'Asset Maintenance History Log' : 'سجل الصيانة'}
                </h3>
                <p className="text-xs text-[#8696AE]">
                  {isEn 
                    ? 'Completed work orders only: what was diagnosed, what was repaired, and who executed — read-only.' 
                    : 'أوامر العمل المكتملة فقط: ماذا شُخّص، وماذا أُصلح، ومن نفّذ — للقراءة فقط.'}
                </p>
              </div>

              {/* Active Order Notice Banner (Sprint 5.2 requirement) */}
              {activeOrderOnAsset && simulatorMode !== 'empty' && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-amber-400 shrink-0" />
                    <span>
                      {isEn 
                        ? `Work Order ${activeOrderOnAsset.code} is currently in progress on this asset — will appear here after completion.` 
                        : `أمر العمل ${activeOrderOnAsset.code} قيد التنفيذ على هذا الأصل — يظهر هنا بعد إكماله.`}
                    </span>
                  </div>
                  <button
                    onClick={() => setCurrentPage('work-orders')}
                    className="font-bold underline text-amber-200 hover:text-white shrink-0 cursor-pointer"
                  >
                    {isEn ? 'View Order →' : 'عرض الأمر ←'}
                  </button>
                </div>
              )}

              {simulatorMode === 'empty' || completedOrders.length === 0 ? (
                <div className="py-12 text-center text-[#8696AE] text-xs">
                  لا توجد أعمال صيانة مكتملة لهذا الأصل حتى الآن.
                </div>
              ) : (
                <div className="space-y-4">
                  {completedOrders.map((wo) => (
                    <div 
                      key={wo.id}
                      className="p-5 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-3"
                    >
                      {/* Top Header of WO Card */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1A253E] pb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="mono font-black text-sm text-blue-400">{wo.code}</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                            مكتمل
                          </span>
                          <span className="text-xs text-[#8696AE] mono">
                            من البلاغ #{wo.issueNumber ?? wo.issueId ?? ''}
                          </span>
                        </div>

                        <div className="flex items-center gap-4 text-xs text-[#8696AE]">
                          <span className="mono">
                            {wo.completedAt ? `اكتمل ${wo.completedAt}` : 'تاريخ الإكمال غير متوفر'}
                          </span>
                          <button
                            onClick={() => openWorkOrderDetail(wo.id)}
                            className="text-xs font-bold text-blue-400 hover:underline cursor-pointer"
                          >
                            عرض أمر العمل
                          </button>
                        </div>
                      </div>

                      {/* Diagnosis & Repair Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-[#8696AE] block uppercase">
                            التشخيص:
                          </span>
                          <p className="text-[#C3CEDF] leading-relaxed">
                            {wo.diagnosis || (
                              <span className="text-[#64748B] italic">التشخيص غير متوفر</span>
                            )}
                          </p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-[#8696AE] block uppercase">
                            الإصلاح:
                          </span>
                          <p className="text-[#C3CEDF] leading-relaxed">
                            {wo.repairNotes || (
                              <span className="text-[#64748B] italic">ملاحظات الإصلاح غير متوفرة</span>
                            )}
                          </p>
                        </div>
                      </div>

                      {/* Technician */}
                      <div className="pt-2 border-t border-[#1A253E] flex items-center justify-between text-xs text-[#8696AE]">
                        <div>
                          الفني: <strong className="text-white">{wo.assignedTo?.name || (
                            <span className="text-[#64748B] italic">الفني غير متوفر</span>
                          )}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'maintenance_history' && simulatorMode !== 'empty' && <div className="flex gap-3 justify-end">
            <button disabled={!maintenance.page?.links?.prev} onClick={() => maintenance.page?.links?.prev && maintenance.go(maintenance.page.links.prev)}>{isEn ? 'Previous' : 'السابق'}</button>
            <button disabled={!maintenance.page?.links?.next} onClick={() => maintenance.page?.links?.next && maintenance.go(maintenance.page.links.next)}>{isEn ? 'Next' : 'التالي'}</button>
          </div>}
          {/* TAB 4: PARTS */}
          {activeTab === 'parts' && (
            <div className="p-5 sm:p-6 rounded-2xl bg-[#0F1729] border border-[#1E2A44] space-y-4">
              <div className="pb-2 border-b border-[#1E2A44]">
                <h3 className="font-bold text-base text-white">
                  {isEn ? 'Spare Parts Inventory' : 'قطع الغيار المخصصة'}
                </h3>
              </div>

              <div className="rounded-xl border border-[#1E2A44] overflow-hidden">
                <table className={`w-full ${isEn ? 'text-left' : 'text-right'} border-collapse text-xs`}>
                  <thead>
                    <tr className="bg-[#0B1222] border-b border-[#1E2A44] text-[#8696AE]">
                      <th className="py-3 px-4 font-bold">اسم القطعة</th>
                      <th className="py-3 px-4 font-bold">رقم القطعة (P/N)</th>
                      <th className="py-3 px-4 font-bold">المتوفر في المخزن</th>
                      <th className="py-3 px-4 font-bold">الحد الأدنى</th>
                      <th className="py-3 px-4 font-bold">تكلفة الوحدة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1A253E]">
                    {asset.parts.map((part) => (
                      <tr key={part.id} className="hover:bg-[#121B30] transition-colors">
                        <td className="py-3 px-4 font-semibold text-white">{part.name}</td>
                        <td className="py-3 px-4 mono text-[#8696AE]">{part.partNumber}</td>
                        <td className="py-3 px-4 mono font-bold text-white">{part.inStock}</td>
                        <td className="py-3 px-4 mono text-[#8696AE]">{part.minRequired}</td>
                        <td className="py-3 px-4 mono text-emerald-400 font-bold">${part.unitCost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

    </div>
  );
};
