import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Wrench, CheckCircle2, AlertTriangle, Phone, 
  Wifi, WifiOff, Box, Clock, ChevronRight, Check, Sparkles, Sliders,
  RotateCcw, ArrowRight, ArrowLeft, X, Layers, User, FileText
} from 'lucide-react';
import { WorkOrder } from '../types';
import { soundManager } from '../lib/soundEffects';

export const TechnicianPortalPage: React.FC = () => {
  const { 
    currentUser, 
    workOrders, 
    assets, 
    language, 
    isOffline, 
    setIsOffline, 
    showToast,
    openAssetDetail,
    startWorkOrderExecution,
    saveWorkOrderDocumentation,
    completeWorkOrder,
    workOrdersLoading,
    workOrdersError,
    refreshWorkOrders
  } = useApp();

  const isEn = language === 'en';

  // Navigation tab for technician: dashboard / tasks / assets / profile
  const [techTab, setTechTab] = useState<'dashboard' | 'tasks' | 'assets' | 'profile'>('tasks');
  const [tasksFilter, setTasksFilter] = useState<'all' | 'open' | 'in_progress' | 'completed'>('all');

  // Simulator mode ⚙
  const [simulatorMode, setSimulatorMode] = useState<'normal' | 'loading' | 'error' | 'empty'>('normal');

  // Selected Order for Execution
  const [selectedOrderId, setSelectedOrderId] = useState<string>('');

  // Execution form state (Diagnosis & Repair Notes) — starts empty, filled from the selected order
  const [diagnosisInput, setDiagnosisInput] = useState<string>('');
  const [repairNotesInput, setRepairNotesInput] = useState<string>('');
  const [hasSavedDoc, setHasSavedDoc] = useState<boolean>(false);
  const [isConfirmCompleteOpen, setIsConfirmCompleteOpen] = useState(false);
  const [isBusy, setIsBusy] = useState(false);

  // My work orders — /api/my-work-orders already returns only the orders assigned to this technician.
  const myAssignedOrders = [...workOrders].sort((a, b) => {
    // SPRINT 4 SPEC: In progress first, then Open, then Completed
    const score = (status: string) => status === 'in_progress' ? 3 : status === 'open' ? 2 : 1;
    return score(b.status) - score(a.status);
  });

  const selectedOrder = myAssignedOrders.find((w) => w.id === selectedOrderId) || myAssignedOrders[0];

  // Keep the form in sync with whichever order is selected (including after a server refresh).
  useEffect(() => {
    setDiagnosisInput(selectedOrder?.diagnosis || '');
    setRepairNotesInput(selectedOrder?.repairNotes || '');
    setHasSavedDoc(!!(selectedOrder?.diagnosis && selectedOrder?.repairNotes));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedOrder?.id, selectedOrder?.status]);

  // Real loading / error states from the API, plus the review simulator override.
  const mode: 'normal' | 'loading' | 'error' | 'empty' =
    simulatorMode !== 'normal' ? simulatorMode
    : workOrdersLoading && workOrders.length === 0 ? 'loading'
    : workOrdersError ? 'error'
    : 'normal';

  // My Site Assets — assets located at the sites of the work orders assigned to me
  const mySiteIds = new Set(
    myAssignedOrders.map((wo) => assets.find((a) => a.id === wo.assetId)?.siteId).filter(Boolean) as string[]
  );
  const mySiteAssets = assets.filter((a) => mySiteIds.has(a.siteId));

  const handleSelectOrder = (order: WorkOrder) => {
    soundManager.playCardSwitch();
    setSelectedOrderId(order.id);
    setDiagnosisInput(order.diagnosis || '');
    setRepairNotesInput(order.repairNotes || '');
    setHasSavedDoc(!!(order.diagnosis && order.repairNotes));
  };

  // Each handler waits for Laravel; errors are already toasted by the context, the UI state
  // only advances when the server accepted the change.
  const handleStartOrder = async () => {
    if (!selectedOrder || isBusy) return;
    setIsBusy(true);
    try { await startWorkOrderExecution(selectedOrder.id); } catch { /* shown by context */ } finally { setIsBusy(false); }
  };

  const handleSaveDoc = async () => {
    if (!selectedOrder || isBusy) return;
    setIsBusy(true);
    try {
      await saveWorkOrderDocumentation(selectedOrder.id, diagnosisInput, repairNotesInput);
      setHasSavedDoc(true);
    } catch { /* shown by context */ } finally { setIsBusy(false); }
  };

  const handleConfirmComplete = async () => {
    if (!selectedOrder || isBusy) return;
    setIsBusy(true);
    try {
      // The server only accepts "completed" when both fields are present, so send them together.
      await completeWorkOrder(selectedOrder.id, diagnosisInput, repairNotesInput);
      setIsConfirmCompleteOpen(false);
    } catch { /* shown by context */ } finally { setIsBusy(false); }
  };

  return (
    <div className={`p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-6 ${isEn ? 'text-left font-sans' : 'text-right font-arabic'}`}>
      
      {/* ⚙ STATE SIMULATOR BANNER */}
      <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#0B1222] border border-[#22304D] text-xs">
        <div className="flex items-center gap-2 text-[#A3B1C6]">
          <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">⚙</span>
          <span className="font-semibold text-white">
            {isEn ? 'Technician Experience Simulator' : 'محاكي تجربة الفني الميداني (Sprint 4)'}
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
            {isEn ? 'Empty' : 'لا مهام'}
          </button>
        </div>
      </div>

      {/* CONFIRMATION ALERT DIALOG (Sprint 4.7 & Artboard 3) */}
      {isConfirmCompleteOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0F1729] border border-[#22304D] rounded-3xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                <CheckCircle2 size={22} />
              </span>
              <h3 className="text-base sm:text-lg font-bold text-white">
                {isEn ? `Complete Work Order ${selectedOrder.code}?` : `إكمال أمر العمل ${selectedOrder.code}؟`}
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-[#A3B1C6] leading-relaxed">
              {isEn 
                ? 'Diagnosis and repair notes will be finalized as documented. The order becomes read-only and appears in the asset maintenance history log.' 
                : 'سيُحفظ التشخيص وملاحظات الإصلاح كما هي، ويصبح الأمر للقراءة فقط ويظهر في سجل صيانة الأصل.'}
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsConfirmCompleteOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#26324A] hover:bg-[#16213A] text-xs font-bold text-[#A3B1C6] hover:text-white cursor-pointer"
              >
                {isEn ? 'Back' : 'رجوع'}
              </button>
              <button
                onClick={handleConfirmComplete}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                {isEn ? 'Confirm Completion' : 'تأكيد الإكمال'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOP TECHNICIAN NAVBAR (Sprint 4.5) */}
      <div className="flex items-center justify-between gap-3 p-2 rounded-2xl bg-[#0F1729] border border-[#1E2A44]">
        <div className="flex items-center gap-1 text-xs">
          <button
            onClick={() => setTechTab('dashboard')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer ${
              techTab === 'dashboard' ? 'bg-blue-600 text-white shadow-sm' : 'text-[#8696AE] hover:text-white'
            }`}
          >
            {isEn ? 'My Board' : 'لوحتي'}
          </button>
          
          <button
            onClick={() => setTechTab('tasks')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              techTab === 'tasks' ? 'bg-blue-600 text-white shadow-sm' : 'text-[#8696AE] hover:text-white'
            }`}
          >
            <span>{isEn ? 'My Tasks' : 'مهامي'}</span>
            <span className="mono text-[11px] font-bold px-1.5 py-0.2 rounded-full bg-blue-500/30 text-white">
              {myAssignedOrders.length}
            </span>
          </button>

          <button
            onClick={() => setTechTab('assets')}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all cursor-pointer ${
              techTab === 'assets' ? 'bg-blue-600 text-white shadow-sm' : 'text-[#8696AE] hover:text-white'
            }`}
          >
            {isEn ? 'Assets' : 'الأصول'}
          </button>
        </div>

        {/* Status Pill */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-xl">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{isEn ? 'Active in Field' : 'نشط في الميدان'}</span>
          </span>
        </div>
      </div>

      {/* GREETING & CONTEXT */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#1E2A44]">
        <div>
          <div className="text-xs text-[#8696AE]">
            {isEn ? 'Wednesday, October 28' : 'الأربعاء، 28 أكتوبر'} · {currentUser.siteName || 'محطة تحلية المياه المركزية'}
          </div>
          <h1 className="text-2xl font-black text-white mt-1">
            {isEn ? `Good morning, ${currentUser.name}` : `صباح الخير، ${currentUser.name}`}
          </h1>
          <p className="text-xs text-[#A3B1C6] mt-0.5">
            {isEn ? 'Your assigned field tasks and site equipment.' : 'لوحة الفني — مهامك المسندة وأصول موقعك.'}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <a
            href="tel:+970598124410"
            className="h-9 px-3 rounded-xl bg-[#16213A] border border-[#26324A] text-blue-400 hover:text-white font-mono font-bold flex items-center gap-1.5 transition-colors"
          >
            <Phone size={14} />
            <span>+970 59 812 4410</span>
          </a>
        </div>
      </div>

      {/* RENDER BASED ON SIMULATOR */}
      {mode === 'loading' ? (
        <div className="p-6 rounded-2xl bg-[#0F1729] border border-[#1E2A44] animate-pulse space-y-4">
          <div className="h-6 w-32 bg-[#1E2A44] rounded" />
          <div className="h-20 bg-[#141E33] rounded-2xl" />
          <div className="h-20 bg-[#141E33] rounded-2xl" />
        </div>
      ) : mode === 'error' ? (
        <div className="p-8 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex flex-col items-center justify-center text-center gap-3">
          <AlertTriangle size={32} className="text-rose-400" />
          <div className="font-bold text-white text-base">
            {isEn ? 'Failed to sync field tasks' : 'تعذر تحميل مهامك الميدانية'}
          </div>
          {workOrdersError && <p className="text-xs text-rose-200/80 max-w-md break-words">{workOrdersError}</p>}
          <button
            onClick={() => { setSimulatorMode('normal'); void refreshWorkOrders(); }}
            className="h-9 px-5 rounded-xl bg-rose-500 text-slate-950 font-bold text-xs hover:bg-rose-400 transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <RotateCcw size={14} />
            <span>{isEn ? 'Retry' : 'إعادة المحاولة'}</span>
          </button>
        </div>
      ) : mode === 'empty' || myAssignedOrders.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#0F1729] border border-[#1E2A44] flex flex-col items-center justify-center text-center gap-3">
          <CheckCircle2 size={36} className="text-emerald-400" />
          <h3 className="font-bold text-white text-base">
            {isEn ? 'No tasks assigned to you right now' : 'لا توجد مهام مسندة إليك حالياً'}
          </h3>
          <p className="text-xs text-[#8696AE] max-w-sm">
            {isEn ? 'All assigned orders have been completed. Great job!' : 'تم إنجاز كافة أوامر العمل بنجاح. سنخبرك فور إسناد أمر جديد.'}
          </p>
        </div>
      ) : (
        /* MAIN WORK ORDERS & EXECUTION VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* TASK LIST (Col 5) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between pb-1">
              <h2 className="text-sm font-black text-white flex items-center gap-2">
                <Wrench size={16} className="text-blue-400" />
                <span>{isEn ? 'My Current Tasks' : 'مهامي الحالية'}</span>
              </h2>
              <span className="text-[11px] text-[#8696AE]">
                {isEn ? 'In progress first' : 'نبدأ بأمر قيد التنفيذ ثم المفتوح'}
              </span>
            </div>

            <div className="space-y-3">
              {myAssignedOrders.map((order) => {
                const isSelected = order.id === selectedOrder?.id;
                return (
                  <div
                    key={order.id}
                    onClick={() => handleSelectOrder(order)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                      isSelected
                        ? 'bg-[#142038] border-blue-500/60 shadow-lg shadow-blue-500/10'
                        : 'bg-[#0F1729] border-[#22304D] hover:bg-[#121B30]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="mono font-black text-xs text-blue-400">{order.code}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        order.status === 'in_progress'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : order.status === 'open'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      }`}>
                        {order.status === 'in_progress' ? '● قيد التنفيذ' : order.status === 'open' ? '● مفتوح' : '● مكتمل'}
                      </span>
                    </div>

                    <h3 className="font-bold text-white text-xs sm:text-sm line-clamp-2">
                      {order.issueTitle || order.title}
                    </h3>

                    <div className="text-[11px] text-[#8696AE] flex items-center justify-between pt-1 border-t border-[#1E2A44]">
                      <span className="truncate max-w-[180px]">{order.assetName}</span>
                      <span className="mono text-blue-300">{order.assetCode}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* EXECUTION DETAILS & DOCUMENTATION PANEL (Col 7 - Sprint 4.6 & 4.7) */}
          {selectedOrder && (
            <div className="lg:col-span-7 p-5 sm:p-6 rounded-3xl bg-[#0F1729] border border-blue-500/30 shadow-2xl space-y-5">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[#1E2A44]">
                <div>
                  <div className="text-xs text-[#8696AE]">
                    {isEn ? 'Work Order' : 'أمر العمل'}
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2 mt-0.5">
                    <span className="mono">{selectedOrder.code}</span>
                    <span className="text-[#64748B]">·</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      selectedOrder.status === 'in_progress'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : selectedOrder.status === 'open'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    }`}>
                      {selectedOrder.status === 'in_progress' ? 'قيد التنفيذ' : selectedOrder.status === 'open' ? 'مفتوح' : 'مكتمل'}
                    </span>
                  </h2>
                </div>

                {/* Priority */}
                <div className="text-left font-mono">
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    {selectedOrder.priorityScore > 0 ? `أولوية ${selectedOrder.priorityScore}` : ''}
                  </span>
                </div>
              </div>

              {/* Task Details */}
              <div className="p-4 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-2 text-xs">
                <span className="font-bold text-[#8696AE] uppercase tracking-wider block">
                  {isEn ? 'Task Scope:' : 'المهمة:'}
                </span>
                <p className="text-white font-medium leading-relaxed">
                  {selectedOrder.issueTitle || selectedOrder.description}
                </p>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1A253E] text-[11px] text-[#8696AE]">
                  <div>الأصل: <span className="text-white font-medium">{selectedOrder.assetName}</span></div>
                  <div>الموقع: <span className="text-white font-medium">{selectedOrder.siteName}</span></div>
                </div>
              </div>

              {/* EXECUTION WORKFLOW BASED ON STATUS */}
              {selectedOrder.status === 'open' ? (
                /* 4.6 OPEN STATE: Start Execution Button */
                <div className="p-5 rounded-2xl bg-[#0B1222] border border-blue-500/30 text-center space-y-3">
                  <div className="font-bold text-white text-sm">
                    {isEn ? 'Ready to Start Execution?' : 'التنفيذ والتوثيق'}
                  </div>
                  <p className="text-xs text-[#A3B1C6]">
                    {isEn 
                      ? 'Click to record start time. Documentation fields will unlock upon starting.' 
                      : 'ابدأ التنفيذ عند وصولك إلى الأصل. تفتح حقول التشخيص والإصلاح بعد البدء.'}
                  </p>
                  <button
                    onClick={handleStartOrder}
                    className="h-11 px-6 rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 hover:brightness-110 text-white font-bold text-xs sm:text-sm transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 mx-auto cursor-pointer"
                  >
                    <Wrench size={16} />
                    <span>{isEn ? 'Start Execution' : 'بدء التنفيذ'}</span>
                  </button>
                </div>
              ) : selectedOrder.status === 'in_progress' ? (
                /* 4.6 IN PROGRESS: Documentation Form */
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-1">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <FileText size={15} className="text-teal-400" />
                      <span>{isEn ? 'Execution & Documentation' : 'التنفيذ والتوثيق'}</span>
                    </span>
                    <span className="text-[11px] text-[#8696AE] mono">
                      {isEn ? 'Started: Today 07:30' : 'بدأ التنفيذ: اليوم 07:30'}
                    </span>
                  </div>

                  {/* Field 1: Diagnosis (Required) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white block">
                      {isEn ? 'Diagnosis (Root cause found) *' : 'التشخيص *'}
                    </label>
                    <textarea
                      rows={2}
                      value={diagnosisInput}
                      onChange={(e) => {
                        setDiagnosisInput(e.target.value);
                        setHasSavedDoc(false);
                      }}
                      placeholder={isEn ? 'Describe root cause discovered...' : 'اكتب السبب كما وجدته في الموقع...'}
                      className="w-full p-3 rounded-xl bg-[#0B1222] border border-[#22304D] text-white text-xs focus:border-blue-500 focus:outline-none"
                    />
                    <span className="text-[10px] text-[#8696AE] block">
                      {isEn ? 'Detailed description of component failure' : 'اكتب السبب كما وجدته في الموقع.'}
                    </span>
                  </div>

                  {/* Field 2: Repair Notes (Required) */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-white block">
                      {isEn ? 'Repair Notes (Actions taken) *' : 'ملاحظات الإصلاح *'}
                    </label>
                    <textarea
                      rows={2}
                      value={repairNotesInput}
                      onChange={(e) => {
                        setRepairNotesInput(e.target.value);
                        setHasSavedDoc(false);
                      }}
                      placeholder={isEn ? 'Describe repair procedure and verification...' : 'ما الذي أصلحته أو استبدلته، وكيف تحققت من النتيجة؟'}
                      className="w-full p-3 rounded-xl bg-[#0B1222] border border-[#22304D] text-white text-xs focus:border-blue-500 focus:outline-none"
                    />
                    <span className="text-[10px] text-[#8696AE] block">
                      {isEn ? 'What was repaired or replaced, and how was it verified?' : 'ما الذي أصلحته أو استبدلته، وكيف تحققت من النتيجة؟'}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                    <button
                      onClick={handleSaveDoc}
                      className="w-full sm:w-auto h-10 px-5 rounded-xl border border-[#26324A] bg-[#16213A] hover:bg-[#1E2B4A] text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check size={14} className="text-teal-400" />
                      <span>{isEn ? 'Save Documentation' : 'حفظ التوثيق'}</span>
                    </button>

                    <div className="w-full sm:w-auto flex flex-col items-end">
                      <button
                        disabled={!hasSavedDoc || !diagnosisInput.trim() || !repairNotesInput.trim()}
                        onClick={() => setIsConfirmCompleteOpen(true)}
                        className="w-full sm:w-auto h-10 px-6 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs transition-colors shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 size={15} />
                        <span>{isEn ? 'Complete Work Order' : 'إكمال أمر العمل'}</span>
                      </button>
                      
                      {!hasSavedDoc && (
                        <span className="text-[10px] text-amber-400 mt-1">
                          {isEn ? 'Please save diagnosis and notes before completing' : 'يرجى حفظ التوثيق أولاً قبل إكمال الأمر'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* 4.7 COMPLETED STATE: Read-Only */
                <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <CheckCircle2 size={18} />
                    <span>{isEn ? 'Work Order Completed & Verified' : 'تم إكمال أمر العمل وتوثيقه'}</span>
                  </div>
                  <div className="text-xs text-[#C3CEDF] space-y-1 leading-relaxed">
                    <div><strong>التشخيص:</strong> {selectedOrder.diagnosis || diagnosisInput}</div>
                    <div><strong>الإصلاح:</strong> {selectedOrder.repairNotes || repairNotesInput}</div>
                  </div>
                  <div className="text-[11px] text-[#8696AE] pt-2 border-t border-emerald-500/20">
                    {isEn ? 'This order is now read-only in the asset maintenance history log.' : 'هذا الأمر أصبح للقراءة فقط في سجل صيانة الأصل.'}
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      )}

    </div>
  );
};
