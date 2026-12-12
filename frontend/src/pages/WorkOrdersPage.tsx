import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Plus, Search, LayoutGrid, Table as TableIcon, Filter, 
  Wrench, ShieldAlert, Clock, User, ChevronRight, ChevronLeft, 
  ArrowLeft, ArrowRight, X, CheckCircle2, AlertTriangle, HelpCircle, 
  RotateCcw, Sliders, ArrowUpRight, Check, Eye
} from 'lucide-react';
import { WorkOrder, WorkOrderStatus, PriorityLevel } from '../types';
import { workOrderApi, mapWorkOrder } from '../services/workOrders';
import { soundManager } from '../lib/soundEffects';

interface WorkOrdersPageProps {
  onOpenNewOrder: () => void;
}

export const WorkOrdersPage: React.FC<WorkOrdersPageProps> = ({
  onOpenNewOrder
}) => {
  const { 
    workOrders, selectedWorkOrderId, clearWorkOrderDetail, issues, assets, showToast, 
    teamMembers, 
    setCurrentPage,
    openAssetDetail,
    openIssueDetail,
    assignTechnicianToWorkOrder,
    workOrdersLoading,
    workOrdersError,
    refreshWorkOrders,
    language
  } = useApp();

  const isEn = language === 'en';

  // State Simulator ⚙
  const [simulatorMode, setSimulatorMode] = useState<'normal' | 'loading' | 'error' | 'empty'>('normal');

  // Filter tab: all, open, in_progress, completed
  const [statusTab, setStatusTab] = useState<'all' | 'open' | 'in_progress' | 'completed'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Order for Full Detail View
  const [selectedOrder, setSelectedOrder] = useState<WorkOrder | null>(null);

  // Assign Technician Modal State
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [orderToAssign, setOrderToAssign] = useState<WorkOrder | null>(null);
  const [selectedTechId, setSelectedTechId] = useState<string>('');
  const [isSavingAssign, setIsSavingAssign] = useState(false);
  const [assignError, setAssignError] = useState<string | null>(null);

  // Real loading / error states from the API, plus the review simulator override.
  const mode: 'normal' | 'loading' | 'error' | 'empty' =
    simulatorMode !== 'normal' ? simulatorMode
    : workOrdersLoading && workOrders.length === 0 ? 'loading'
    : workOrdersError ? 'error'
    : 'normal';

  // Counts
  const countAll = workOrders.length;
  const countOpen = workOrders.filter((w) => w.status === 'open').length;
  const countInProgress = workOrders.filter((w) => w.status === 'in_progress').length;
  const countCompleted = workOrders.filter((w) => w.status === 'completed').length;

  // Filtered orders
  const filteredOrders = workOrders.filter((wo) => {
    // Status filter
    if (statusTab !== 'all' && wo.status !== statusTab) {
      return false;
    }
    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const codeMatch = wo.code.toLowerCase().includes(q);
      const titleMatch = (wo.title || '').toLowerCase().includes(q) || (wo.titleEn || '').toLowerCase().includes(q);
      const assetMatch = (wo.assetName || '').toLowerCase().includes(q) || (wo.assetCode || '').toLowerCase().includes(q);
      const techMatch = (wo.assignedTo?.name || '').toLowerCase().includes(q);
      if (!codeMatch && !titleMatch && !assetMatch && !techMatch) {
        return false;
      }
    }
    return true;
  });

  // Active technicians (5 from Sprint 4 specification)
  const activeTechnicians = teamMembers.filter((m) => m.role === 'technician' || m.id.startsWith('usr-'));

  const handleOpenAssignModal = (wo: WorkOrder) => {
    soundManager.playButtonClick();
    setOrderToAssign(wo);
    setSelectedTechId(wo.assignedTo?.id || '');
    setAssignError(null);
    setIsAssignModalOpen(true);
  };

  const handleSaveAssign = async () => {
    if (!orderToAssign || !selectedTechId) return;

    setIsSavingAssign(true);
    setAssignError(null);

    try {
      // PATCH /api/work-orders/{id}/assign — the server validates the technician is active
      // and belongs to the same organisation (403/404/422 are shown inside the dialog).
      await assignTechnicianToWorkOrder(orderToAssign.id, selectedTechId);
      setIsAssignModalOpen(false);
    } catch (error) {
      setAssignError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsSavingAssign(false);
    }
  };

  useEffect(() => {
    if (!selectedWorkOrderId) return;
    let active = true;
    workOrderApi.get(selectedWorkOrderId).then(r => { if (active) { setSelectedOrder(mapWorkOrder(r.data, {issues, assets, team: teamMembers})); clearWorkOrderDetail(); } }).catch(e => { if (active) { showToast('تعذر تحميل أمر العمل', String(e), 'danger'); clearWorkOrderDetail(); } });
    return () => { active = false; };
  }, [selectedWorkOrderId]);

  // Keep the open detail view in sync with the refreshed server copy (after assign / status change).
  useEffect(() => {
    setSelectedOrder((current) => {
      if (!current) return current;
      return workOrders.find((w) => w.id === current.id) ?? current;
    });
  }, [workOrders]);

  return (
    <div className={`p-4 sm:p-6 lg:p-8 flex flex-col gap-6 max-w-7xl mx-auto w-full ${isEn ? 'text-left font-sans' : 'text-right font-arabic'}`}>
      
      {/* ⚙ SPRINT 4 STATE SIMULATOR BANNER */}
      <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#0B1222] border border-[#22304D] text-xs">
        <div className="flex items-center gap-2 text-[#A3B1C6]">
          <span className="w-6 h-6 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">⚙</span>
          <span className="font-semibold text-white">
            {isEn ? 'Sprint 4 Work Orders State Simulator' : 'محاكي حالات أوامر العمل (Sprint 4)'}
          </span>
          <span className="text-[#64748B] hidden sm:inline">|</span>
          <span className="text-[#8696AE] hidden sm:inline">
            {isEn ? 'Test skeleton rows, errors with retry & empty states' : 'اختبر هياكل الصفوف، وحالات الخطأ مع إعادة المحاولة'}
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
            {isEn ? 'Skeletons' : 'تحميل صفوف'}
          </button>
          <button
            onClick={() => setSimulatorMode('error')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              simulatorMode === 'error'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-[#8696AE] hover:text-white bg-[#121B30]'
            }`}
          >
            {isEn ? 'Error (Retry)' : 'خطأ الخادم'}
          </button>
          <button
            onClick={() => setSimulatorMode('empty')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              simulatorMode === 'empty'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-[#8696AE] hover:text-white bg-[#121B30]'
            }`}
          >
            {isEn ? 'Empty' : 'فارغ'}
          </button>
        </div>
      </div>

      {/* DETAIL VIEW MODAL / DRAWER (Artboard 9 & Sprint 4.3) */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-4xl bg-[#0F1729] border border-[#22304D] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
            
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-[#1E2A44] flex items-center justify-between gap-4 bg-[#0B1222]">
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 rounded-xl text-[#8696AE] hover:text-white hover:bg-[#1A253E] transition-colors cursor-pointer"
                >
                  {isEn ? <ArrowLeft size={18} /> : <ArrowRight size={18} />}
                </button>
                <div>
                  <div className="text-xs text-[#8696AE] flex items-center gap-2">
                    <span>{isEn ? 'Work Orders' : 'أوامر العمل'}</span>
                    <span>/</span>
                    <span className="mono text-blue-400 font-bold">{selectedOrder.code}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5 mt-0.5">
                    <span className="mono">{selectedOrder.code}</span>
                    <span className="text-[#64748B]">·</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      selectedOrder.status === 'open'
                        ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                        : selectedOrder.status === 'in_progress'
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {selectedOrder.status === 'open' 
                        ? (isEn ? 'Open' : 'مفتوح') 
                        : selectedOrder.status === 'in_progress' 
                        ? (isEn ? 'In Progress' : 'قيد التنفيذ') 
                        : (isEn ? 'Completed' : 'مكتمل')}
                    </span>
                  </h2>
                </div>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="w-9 h-9 rounded-xl bg-[#16213A] text-[#8696AE] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body: 2 Columns */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Main Column (Col 8) */}
                <div className="lg:col-span-8 space-y-5">
                  {/* Issue & Asset Box */}
                  <div className="p-5 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-4">
                    <h3 className="text-xs font-bold text-[#8696AE] uppercase tracking-wider">
                      {isEn ? 'Fault Report & Asset Details' : 'البلاغ والأصل'}
                    </h3>

                    <div className="space-y-2">
                      <div className="text-xs text-[#8696AE]">{isEn ? 'Report Description:' : 'البلاغ:'}</div>
                      <div className="text-sm font-semibold text-white leading-relaxed p-3 rounded-xl bg-[#0F1729] border border-[#1A253E]">
                        {selectedOrder.issueTitle || selectedOrder.description}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      <div className="p-3 rounded-xl bg-[#0F1729] border border-[#1A253E] space-y-1">
                        <span className="text-[11px] text-[#8696AE] block">{isEn ? 'Target Asset:' : 'الأصل:'}</span>
                        <div 
                          onClick={() => {
                            setSelectedOrder(null);
                            openAssetDetail(selectedOrder.assetId);
                          }}
                          className="font-bold text-xs sm:text-sm text-blue-400 hover:underline cursor-pointer flex items-center justify-between"
                        >
                          <span>{selectedOrder.assetName}</span>
                          <span className="mono text-[11px] text-[#8696AE]">{selectedOrder.assetCode}</span>
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-[#0F1729] border border-[#1A253E] space-y-1">
                        <span className="text-[11px] text-[#8696AE] block">{isEn ? 'Location:' : 'الموقع:'}</span>
                        <div className="font-semibold text-xs text-white">
                          {selectedOrder.siteName}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#1E2A44]">
                      <span className="text-xs text-[#8696AE]">{isEn ? 'Priority Tier:' : 'الأولوية الحالية للبلاغ:'}</span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        selectedOrder.priority === 'critical'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : selectedOrder.priority === 'high'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      }`}>
                        {selectedOrder.priority === 'critical' ? '▲ أولوية حرجة' : selectedOrder.priority === 'high' ? '▲ أولوية عالية' : '● أولوية متوسطة'}{selectedOrder.priorityScore > 0 ? ` (Score ${selectedOrder.priorityScore})` : ''}
                      </span>
                    </div>
                  </div>

                  {/* Diagnosis & Repair Box (Sprint 4.3 - Read-only for Admin!) */}
                  <div className="p-5 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-[#8696AE] uppercase tracking-wider">
                        {isEn ? 'Diagnosis & Repair Documentation' : 'التشخيص والإصلاح'}
                      </h3>
                      <span className="text-[11px] text-[#64748B] italic">
                        {isEn ? 'Documented by technician — read-only here' : 'يكتبهما الفني أثناء التنفيذ — للقراءة فقط هنا.'}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-white block">
                        {isEn ? 'Diagnosis (Root cause found):' : 'التشخيص:'}
                      </span>
                      <div className="p-3.5 rounded-xl bg-[#0F1729] border border-[#1A253E] text-xs sm:text-sm text-[#C3CEDF]">
                        {selectedOrder.diagnosis || (
                          <span className="text-[#64748B] italic">
                            {isEn ? 'Diagnosis not written yet.' : 'لم يُكتب التشخيص بعد.'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs font-semibold text-white block">
                        {isEn ? 'Repair Notes (Actions taken):' : 'ملاحظات الإصلاح:'}
                      </span>
                      <div className="p-3.5 rounded-xl bg-[#0F1729] border border-[#1A253E] text-xs sm:text-sm text-[#C3CEDF]">
                        {selectedOrder.repairNotes || (
                          <span className="text-[#64748B] italic">
                            {isEn ? 'Repair notes not recorded yet.' : 'لم تُكتب ملاحظات الإصلاح بعد.'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sidebar Column (Col 4) */}
                <div className="lg:col-span-4 space-y-4">
                  
                  {/* Assigned Technician Card */}
                  <div className="p-4 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-3">
                    <span className="text-xs font-bold text-[#8696AE] uppercase tracking-wider block">
                      {isEn ? 'Assigned Field Technician' : 'الفني المسؤول'}
                    </span>

                    {selectedOrder.isUnassigned || !selectedOrder.assignedTo ? (
                      <div className="space-y-3">
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs leading-relaxed">
                          {isEn 
                            ? 'Unassigned — Order will not appear to any technician until assigned.' 
                            : 'غير مسند — لن يظهر الأمر لأي فني حتى تعيينه.'}
                        </div>
                        <button
                          onClick={() => handleOpenAssignModal(selectedOrder)}
                          className="w-full h-10 rounded-xl bg-gradient-to-r from-blue-600 to-teal-500 hover:brightness-110 text-white font-bold text-xs transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <User size={15} />
                          <span>{isEn ? 'Assign Technician Now' : 'تعيين فني'}</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-[#0F1729] border border-[#1E2A44]">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-teal-500 text-white font-bold text-sm flex items-center justify-center shrink-0">
                            {selectedOrder.assignedTo.avatar || 'ف'}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-white text-xs sm:text-sm truncate">
                              {selectedOrder.assignedTo.name}
                            </div>
                            <div className="text-[11px] text-[#8696AE] truncate">
                              {selectedOrder.assignedTo.role}
                            </div>
                          </div>
                        </div>

                        {/* Reassign allowed only when Open */}
                        {selectedOrder.status === 'open' && (
                          <button
                            onClick={() => handleOpenAssignModal(selectedOrder)}
                            className="w-full h-9 rounded-xl border border-[#26324A] hover:bg-[#16213A] text-xs font-bold text-blue-400 hover:text-white transition-colors cursor-pointer"
                          >
                            {isEn ? 'Change Technician' : 'تعديل التعيين'}
                          </button>
                        )}
                        {selectedOrder.status !== 'open' && (
                          <div className="text-[11px] text-[#64748B] text-center italic">
                            {isEn ? 'Locked during execution' : 'مقفل أثناء التنفيذ لحماية السجل'}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Dates Card */}
                  <div className="p-4 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-3 text-xs">
                    <span className="text-xs font-bold text-[#8696AE] uppercase tracking-wider block">
                      {isEn ? 'Timeline & Dates' : 'التواريخ'}
                    </span>

                    <div className="flex items-center justify-between py-1.5 border-b border-[#1A253E]">
                      <span className="text-[#8696AE]">{isEn ? 'Created:' : 'أُنشئ:'}</span>
                      <span className="mono text-white">{selectedOrder.createdAt}</span>
                    </div>

                    <div className="flex items-center justify-between py-1.5 border-b border-[#1A253E]">
                      <span className="text-[#8696AE]">{isEn ? 'Execution Started:' : 'بدأ التنفيذ:'}</span>
                      <span className="mono text-white">
                        {selectedOrder.startedAt || (isEn ? 'Not started yet' : 'لم يبدأ بعد')}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-1.5">
                      <span className="text-[#8696AE]">{isEn ? 'Completed:' : 'اكتمل:'}</span>
                      <span className="mono text-white">
                        {selectedOrder.completedAt || '—'}
                      </span>
                    </div>
                  </div>

                </div>

              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-[#1E2A44] bg-[#0B1222] flex justify-end">
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-5 py-2 rounded-xl bg-[#16213A] hover:bg-[#1F2C4C] text-xs font-bold text-white transition-colors cursor-pointer"
              >
                {isEn ? 'Close' : 'إغلاق'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ASSIGN TECHNICIAN MODAL (Sprint 4.4 & Artboard 9) */}
      {isAssignModalOpen && orderToAssign && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0F1729] border border-[#22304D] rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-[#1E2A44] flex items-center justify-between bg-[#0B1222]">
              <div>
                <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  <span>{isEn ? 'Assign Technician' : 'تعيين فني'}</span>
                  <span className="mono text-blue-400 font-bold">— {orderToAssign.code}</span>
                </h3>
                <div className="text-xs text-[#8696AE]">
                  {isEn ? 'Active technicians in your organization only' : 'الفنيون النشطون في مؤسستك فقط.'}
                </div>
              </div>
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="p-1.5 rounded-lg text-[#8696AE] hover:text-white hover:bg-[#16213A] cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Error inside modal if simulated */}
            {assignError && (
              <div className="m-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertTriangle size={15} />
                <span>{assignError}</span>
              </div>
            )}

            {/* Radios list of 5 active technicians */}
            <div className="p-5 space-y-2.5 max-h-[60vh] overflow-y-auto">
              <span className="text-xs font-bold text-[#8696AE] block mb-1">
                {isEn ? 'Select Technician:' : 'اختر فنيًا:'}
              </span>

              {teamMembers
                .filter((m) => m.role === 'technician' && m.status === 'active')
                .map((m) => ({ id: m.id, name: isEn ? (m.nameEn || m.name) : m.name, specialty: (isEn ? (m.specialtyEn || m.specialty) : m.specialty) || '', inSite: false }))
                .map((tech) => {
                const isSelected = selectedTechId === tech.id;
                return (
                  <label
                    key={tech.id}
                    onClick={() => {
                      soundManager.playButtonClick();
                      setSelectedTechId(tech.id);
                    }}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600/15 border-blue-500 text-white shadow-sm'
                        : 'bg-[#0B1222] border-[#1E2A44] hover:bg-[#121B30] text-[#A3B1C6]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        isSelected ? 'border-blue-500 bg-blue-500' : 'border-[#475569]'
                      }`}>
                        {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                      <div>
                        <div className="font-bold text-xs sm:text-sm text-white">
                          {tech.name}
                        </div>
                        <div className="text-[11px] text-[#8696AE]">
                          {tech.specialty}
                        </div>
                      </div>
                    </div>

                    {tech.inSite && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                        {isEn ? 'On Same Site' : 'في نفس الموقع'}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            {/* Footer Buttons */}
            <div className="p-4 border-t border-[#1E2A44] bg-[#0B1222] flex items-center justify-between gap-3">
              <span />

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsAssignModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#26324A] hover:bg-[#16213A] text-xs font-bold text-[#A3B1C6] hover:text-white cursor-pointer"
                >
                  {isEn ? 'Cancel' : 'إلغاء'}
                </button>
                <button
                  disabled={!selectedTechId || isSavingAssign}
                  onClick={handleSaveAssign}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-xs transition-colors shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  {isSavingAssign ? (isEn ? 'Saving...' : 'جارٍ الحفظ...') : (isEn ? 'Save Assignment' : 'حفظ التعيين')}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-2">
        <div>
          <div className="text-xs text-[#8696AE] flex items-center gap-1.5">
            <span>{isEn ? 'Dashboard' : 'لوحة القيادة'}</span>
            <span>/</span>
            <span className="text-blue-400 font-semibold">{isEn ? 'Work Orders' : 'أوامر العمل'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
            {isEn ? 'Work Orders' : 'أوامر العمل'}
          </h1>
          <p className="text-xs sm:text-sm text-[#A3B1C6] mt-1">
            {isEn 
              ? 'All work orders of your organization, created from fault reports. Assign technicians and monitor field repairs.' 
              : 'أوامر عمل مؤسستك، تُنشأ من تفاصيل البلاغ، ثم نعيّن فنيًا ونتابع التنفيذ من هنا.'}
          </p>
        </div>

        <button
          onClick={onOpenNewOrder}
          className="h-11 px-5 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-teal-500 text-white font-bold text-xs sm:text-sm hover:brightness-110 shadow-lg shadow-blue-600/25 transition-all flex items-center gap-2 cursor-pointer"
        >
          <Plus size={16} />
          <span>{isEn ? 'New Work Order' : 'إنشاء أمر عمل'}</span>
        </button>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-2 rounded-2xl bg-[#0F1729] border border-[#1E2A44]">
        
        {/* Status Counter Tabs (Sprint 4.2) */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0B1222] border border-[#1E2A44] overflow-x-auto text-xs">
          <button
            onClick={() => setStatusTab('all')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              statusTab === 'all' ? 'bg-[#1E2A44] text-white shadow-sm' : 'text-[#8696AE] hover:text-white'
            }`}
          >
            <span>{isEn ? 'All' : 'الكل'}</span>
            <span className="mono font-bold text-[11px] px-1.5 py-0.2 rounded-full bg-slate-800 text-slate-300">
              {countAll}
            </span>
          </button>
          
          <button
            onClick={() => setStatusTab('open')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              statusTab === 'open' ? 'bg-blue-600 text-white shadow-sm' : 'text-[#8696AE] hover:text-white'
            }`}
          >
            <span>{isEn ? 'Open' : 'مفتوح'}</span>
            <span className="mono font-bold text-[11px] px-1.5 py-0.2 rounded-full bg-blue-500/30 text-white">
              {countOpen}
            </span>
          </button>

          <button
            onClick={() => setStatusTab('in_progress')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              statusTab === 'in_progress' ? 'bg-amber-600 text-white shadow-sm' : 'text-[#8696AE] hover:text-white'
            }`}
          >
            <span>{isEn ? 'In Progress' : 'قيد التنفيذ'}</span>
            <span className="mono font-bold text-[11px] px-1.5 py-0.2 rounded-full bg-amber-500/30 text-white">
              {countInProgress}
            </span>
          </button>

          <button
            onClick={() => setStatusTab('completed')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
              statusTab === 'completed' ? 'bg-emerald-600 text-white shadow-sm' : 'text-[#8696AE] hover:text-white'
            }`}
          >
            <span>{isEn ? 'Completed' : 'مكتمل'}</span>
            <span className="mono font-bold text-[11px] px-1.5 py-0.2 rounded-full bg-emerald-500/30 text-white">
              {countCompleted}
            </span>
          </button>
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isEn ? 'Search order #, asset, or issue...' : 'ابحث برقم الأمر (WO-...)، الأصل، أو البلاغ...'}
            className={`w-full h-10 px-3.5 ${isEn ? 'pl-9 text-left' : 'pr-9 text-right'} rounded-xl bg-[#0B1222] border border-[#22304D] text-white text-xs focus:border-blue-500 focus:outline-none placeholder-[#64748B]`}
          />
          <Search size={15} className={`absolute top-3 text-[#64748B] ${isEn ? 'left-3' : 'right-3'}`} />
        </div>

      </div>

      {/* CONTENT: SIMULATOR RENDER */}
      {mode === 'loading' ? (
        <div className="rounded-2xl border border-[#1E2A44] bg-[#0F1729] p-4 space-y-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-12 bg-[#121B30] rounded-xl animate-pulse flex items-center justify-between px-4">
              <div className="h-4 w-20 bg-[#1E2A44] rounded" />
              <div className="h-4 w-40 bg-[#1E2A44] rounded" />
              <div className="h-4 w-28 bg-[#1E2A44] rounded" />
              <div className="h-4 w-16 bg-[#1E2A44] rounded" />
            </div>
          ))}
        </div>
      ) : mode === 'error' ? (
        <div className="p-8 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex flex-col items-center justify-center gap-3 text-center">
          <AlertTriangle size={32} className="text-rose-400" />
          <div className="font-bold text-white text-base">
            {isEn ? 'Failed to fetch work orders' : 'تعذر تحميل أوامر العمل'}
          </div>
          <p className="text-xs text-rose-200/80 max-w-md">
            {workOrdersError ?? (isEn ? 'Could not reach the server. Please retry.' : 'تعذر الاتصال بالخادم. يرجى إعادة المحاولة.')}
          </p>
          <button
            onClick={() => { setSimulatorMode('normal'); void refreshWorkOrders(); }}
            className="mt-2 h-9 px-5 rounded-xl bg-rose-500 text-slate-950 font-bold text-xs hover:bg-rose-400 transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <RotateCcw size={14} />
            <span>{isEn ? 'Retry' : 'إعادة المحاولة'}</span>
          </button>
        </div>
      ) : mode === 'empty' || filteredOrders.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#0F1729] border border-[#1E2A44] flex flex-col items-center justify-center text-center gap-3">
          <Wrench size={36} className="text-[#64748B]" />
          <h3 className="font-bold text-white text-base">
            {isEn ? 'No work orders in this status' : 'لا توجد أوامر عمل في هذه الحالة'}
          </h3>
          <p className="text-xs text-[#8696AE] max-w-sm">
            {isEn ? 'All orders matching this filter have been processed or moved.' : 'كافة أوامر العمل في هذه الفئة تم إنجازها أو نقلها للميدان.'}
          </p>
        </div>
      ) : (
        <>
          {/* DESKTOP TABLE VIEW (Artboard 9 & Sprint 4.2) */}
          <div className="hidden md:block rounded-2xl border border-[#1E2A44] bg-[#0F1729] overflow-hidden shadow-xl">
            <table className={`w-full ${isEn ? 'text-left' : 'text-right'} border-collapse text-xs`}>
              <thead>
                <tr className="border-b border-[#1E2A44] bg-[#0B1222] text-[#8696AE]">
                  <th className="py-3 px-4 font-bold">{isEn ? 'Order #' : 'رقم الأمر'}</th>
                  <th className="py-3 px-4 font-bold">{isEn ? 'Report' : 'البلاغ'}</th>
                  <th className="py-3 px-4 font-bold">{isEn ? 'Asset (Code)' : 'الأصل'}</th>
                  <th className="py-3 px-4 font-bold">{isEn ? 'Technician' : 'الفني'}</th>
                  <th className="py-3 px-4 font-bold">{isEn ? 'Status' : 'الحالة'}</th>
                  <th className="py-3 px-4 font-bold">{isEn ? 'Last Updated' : 'آخر تحديث'}</th>
                  <th className="py-3 px-4 font-bold text-center">{isEn ? 'Action' : 'عرض'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#18233A]">
                {filteredOrders.map((wo) => {
                  const isUnassigned = wo.isUnassigned || !wo.assignedTo;
                  return (
                    <tr 
                      key={wo.id}
                      onClick={() => {
                        soundManager.playCardSwitch();
                        setSelectedOrder(wo);
                      }}
                      className="hover:bg-[#121B30] transition-colors cursor-pointer group"
                    >
                      {/* Code in Mono font */}
                      <td className="py-3.5 px-4 mono font-extrabold text-blue-400">
                        {wo.code}
                      </td>

                      {/* Issue snippet */}
                      <td className="py-3.5 px-4 max-w-[240px]">
                        <div className="text-[11px] font-bold text-blue-300 mono">
                          {wo.issueNumber ? `بلاغ #${wo.issueNumber}` : 'بلاغ عطل'}
                        </div>
                        <div className="text-white font-medium truncate mt-0.5">
                          {wo.issueTitle || wo.title}
                        </div>
                      </td>

                      {/* Asset */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white truncate max-w-[200px]">
                          {wo.assetName}
                        </div>
                        <div className="mono text-[11px] text-[#8696AE]">
                          {wo.assetCode}
                        </div>
                      </td>

                      {/* Technician */}
                      <td className="py-3.5 px-4">
                        {isUnassigned ? (
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-500/15 text-amber-300 border border-amber-500/40 inline-flex items-center gap-1 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            <span>{isEn ? 'Unassigned' : 'غير مسند'}</span>
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-blue-600/30 text-blue-300 text-[11px] font-bold flex items-center justify-center shrink-0">
                              {wo.assignedTo?.avatar || 'ف'}
                            </span>
                            <span className="font-semibold text-white">
                              {wo.assignedTo?.name}
                            </span>
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 ${
                          wo.status === 'open'
                            ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                            : wo.status === 'in_progress'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            wo.status === 'open' ? 'bg-blue-400' : wo.status === 'in_progress' ? 'bg-amber-400' : 'bg-emerald-400'
                          }`} />
                          <span>
                            {wo.status === 'open' ? (isEn ? 'Open' : 'مفتوح') : wo.status === 'in_progress' ? (isEn ? 'In Progress' : 'قيد التنفيذ') : (isEn ? 'Completed' : 'مكتمل')}
                          </span>
                        </span>
                      </td>

                      {/* Last updated */}
                      <td className="py-3.5 px-4 mono text-[#8696AE]">
                        {wo.createdAt}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            soundManager.playButtonClick();
                            setSelectedOrder(wo);
                          }}
                          className="h-8 px-3 rounded-lg border border-[#26324A] hover:bg-blue-600 hover:border-blue-500 text-xs font-bold text-white transition-colors cursor-pointer"
                        >
                          {isEn ? 'View' : 'عرض'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* MOBILE CARDS VIEW (Sprint 4.2 responsive cards >= 44px) */}
          <div className="md:hidden space-y-3">
            {filteredOrders.map((wo) => {
              const isUnassigned = wo.isUnassigned || !wo.assignedTo;
              return (
                <div
                  key={wo.id}
                  onClick={() => {
                    soundManager.playCardSwitch();
                    setSelectedOrder(wo);
                  }}
                  className="p-4 rounded-2xl bg-[#0F1729] border border-[#1E2A44] hover:border-blue-500/40 transition-all cursor-pointer space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="mono font-black text-sm text-blue-400">
                      {wo.code}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                      wo.status === 'open'
                        ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                        : wo.status === 'in_progress'
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {wo.status === 'open' ? (isEn ? 'Open' : 'مفتوح') : wo.status === 'in_progress' ? (isEn ? 'In Progress' : 'قيد التنفيذ') : (isEn ? 'Completed' : 'مكتمل')}
                    </span>
                  </div>

                  <h3 className="font-bold text-white text-xs sm:text-sm line-clamp-2">
                    {wo.issueTitle || wo.title}
                  </h3>

                  <div className="flex items-center justify-between text-xs text-[#8696AE] pt-2 border-t border-[#1E2A44]">
                    <div className="truncate max-w-[180px]">
                      <span className="text-white font-medium">{wo.assetName}</span>
                      <span className="mono text-[10px] block text-[#64748B]">{wo.assetCode}</span>
                    </div>

                    <div>
                      {isUnassigned ? (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/40">
                          {isEn ? 'Unassigned' : 'غير مسند'}
                        </span>
                      ) : (
                        <span className="text-white font-semibold">
                          {wo.assignedTo?.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

    </div>
  );
};
