import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { workOrderApi, type ServerWorkOrder } from '../services/workOrders';

interface WorkOrdersPageProps { onOpenNewOrder: () => void }

export const WorkOrdersPage: React.FC<WorkOrdersPageProps> = () => {
  const { currentUser, issues, teamMembers, language } = useApp();
  const isEn = language === 'en';
  const manager = currentUser.role === 'admin';
  const technician = currentUser.role === 'technician';
  const [orders, setOrders] = useState<ServerWorkOrder[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [issueId, setIssueId] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<ServerWorkOrder | null>(null);
  const [assignee, setAssignee] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [repairNotes, setRepairNotes] = useState('');

  const load = useCallback(async (cursor?: string) => {
    if (!manager && !technician) return;
    setLoading(true); setError('');
    try {
      const response = await workOrderApi.list(manager ? 'admin' : 'technician', cursor);
      setOrders(prev => cursor ? [...prev, ...(response.data || [])] : (response.data || []));
      setNext(response.links?.next || null);
    } catch (e) { setError(String(e)); }
    finally { setLoading(false); }
  }, [manager, technician]);

  useEffect(() => { void load(); }, [load]);

  const open = async (id: string) => {
    setSelectedId(id); setDetail(null); setDetailLoading(true); setError('');
    try {
      const response = await workOrderApi.get(id);
      setDetail(response.data);
      setAssignee(response.data.assigned_to == null ? '' : String(response.data.assigned_to));
      setDiagnosis(response.data.diagnosis || '');
      setRepairNotes(response.data.repair_notes || '');
    } catch (e) { setError(String(e)); }
    finally { setDetailLoading(false); }
  };

  const action = async (request: () => Promise<unknown>, success: string) => {
    setBusy(true); setError(''); setNotice('');
    try {
      await request();
      setNotice(success);
      await load();
      if (selectedId) await open(selectedId);
    } catch (e) { setError(String(e)); }
    finally { setBusy(false); }
  };

  const inputClass = 'w-full rounded-lg border border-[#26324A] bg-[#0B1222] p-2.5 text-white';
  const buttonClass = 'rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-40 hover:bg-blue-500';

  if (!manager && !technician) return <div className="p-8 text-white">{isEn ? 'Access denied' : 'ليس لديك صلاحية الوصول لأوامر العمل'}</div>;

  return <section className="space-y-5 p-4 sm:p-7 text-white" dir={isEn ? 'ltr' : 'rtl'}>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-bold">{isEn ? 'Work Orders' : 'أوامر العمل'}</h1><p className="text-sm text-[#8696AE]">{manager ? (isEn ? 'Organization work orders' : 'أوامر عمل المؤسسة') : (isEn ? 'Assigned to me' : 'أوامر العمل المسندة إليّ')}</p></div>
      <button className={buttonClass} disabled={loading} onClick={() => void load()}>{isEn ? 'Refresh' : 'تحديث'}</button>
    </div>
    {error && <div role="alert" className="rounded-lg border border-red-500/40 bg-red-950/30 p-3 text-red-300">{error}</div>}
    {notice && <div role="status" className="rounded-lg border border-emerald-500/40 p-3 text-emerald-300">{notice}</div>}
    {manager && <form className="flex flex-wrap items-end gap-3 rounded-xl border border-[#26324A] bg-[#0D1526] p-4" onSubmit={e => { e.preventDefault(); if (issueId) void action(() => workOrderApi.create(issueId), isEn ? 'Work order created' : 'تم إنشاء أمر العمل'); }}>
      <label className="min-w-[220px] flex-1 space-y-2"><span className="text-sm">{isEn ? 'Create from an existing issue' : 'إنشاء أمر عمل من بلاغ موجود'}</span>
        <select required value={issueId} onChange={e => setIssueId(e.target.value)} className={inputClass}><option value="">{isEn ? 'Select an issue' : 'اختر بلاغًا'}</option>{issues.filter(issue => Number.isFinite(Number(issue.id))).map(issue => <option key={issue.id} value={issue.id}>#{issue.id} — {issue.description.slice(0, 90)}</option>)}</select>
      </label><button className={buttonClass} disabled={busy || !issueId}>{isEn ? 'Create' : 'إنشاء'}</button>
    </form>}
    <div className="overflow-x-auto rounded-xl border border-[#26324A] bg-[#0D1526]">
      <table className="w-full min-w-[550px] text-sm"><thead className="border-b border-[#26324A] text-[#A3B1C6]"><tr><th className="p-4 text-start">ID</th><th className="p-4 text-start">{isEn ? 'Issue' : 'البلاغ'}</th><th className="p-4 text-start">{isEn ? 'Status' : 'الحالة'}</th><th className="p-4 text-start">{isEn ? 'Technician' : 'الفني'}</th><th className="p-4 text-start">{isEn ? 'Details' : 'التفاصيل'}</th></tr></thead>
      <tbody>{orders.map(order => <tr key={order.id} className="border-b border-[#26324A]/60"><td className="p-4">#{order.id}</td><td className="p-4">#{order.issue_id}</td><td className="p-4">{order.status}</td><td className="p-4">{order.assigned_to ?? '—'}</td><td className="p-4"><button className="text-blue-400 hover:underline" onClick={() => void open(String(order.id))}>{isEn ? 'Open' : 'فتح'}</button></td></tr>)}</tbody></table>
      {!loading && orders.length === 0 && <p className="p-6 text-center text-[#8696AE]">{isEn ? 'No work orders yet' : 'لا توجد أوامر عمل حاليًا'}</p>}
    </div>
    {loading && <p className="text-[#8696AE]">{isEn ? 'Loading...' : 'جارٍ التحميل...'}</p>}
    {next && <button className={buttonClass} disabled={loading} onClick={() => void load(next)}>{isEn ? 'Load more' : 'تحميل المزيد'}</button>}
    {selectedId && <div className="rounded-xl border border-[#26324A] bg-[#0D1526] p-5 space-y-4">
      <div className="flex justify-between gap-2"><h2 className="font-bold">{isEn ? 'Work order details' : 'تفاصيل أمر العمل'} #{selectedId}</h2><button onClick={() => { setSelectedId(null); setDetail(null); }}>✕</button></div>
      {!detail ? <p>{detailLoading ? (isEn ? 'Loading details...' : 'جارٍ تحميل التفاصيل...') : (isEn ? 'Details unavailable' : 'تعذر عرض التفاصيل')}</p> : <>
        <p className="text-[#A3B1C6]">{detail.issue?.description || `${isEn ? 'Issue' : 'بلاغ'} #${detail.issue_id}`}</p>
        {detail.issue?.asset?.name && <p>{detail.issue.asset.name}</p>}
        <p>{isEn ? 'Status' : 'الحالة'}: <strong>{detail.status}</strong></p>
        {manager && detail.status === 'open' && <div className="flex flex-wrap items-end gap-3"><label className="flex-1 space-y-2"><span>{isEn ? 'Assign active technician' : 'إسناد لفني نشط'}</span><select className={inputClass} value={assignee} onChange={e => setAssignee(e.target.value)}><option value="">{isEn ? 'Choose technician' : 'اختر الفني'}</option>{teamMembers.filter(member => member.role === 'technician' && member.status === 'active').map(member => <option key={member.id} value={member.id}>{member.name}</option>)}</select></label><button className={buttonClass} disabled={!assignee || busy} onClick={() => void action(() => workOrderApi.assign(selectedId, assignee), isEn ? 'Assigned' : 'تم الإسناد')}>{isEn ? 'Assign' : 'إسناد'}</button></div>}
        {technician && <div className="space-y-3">
          {detail.status === 'open' && <button className={buttonClass} disabled={busy} onClick={() => void action(() => workOrderApi.status(selectedId, 'in_progress'), isEn ? 'Started' : 'بدأ العمل')}>{isEn ? 'Start work' : 'بدء العمل'}</button>}
          {detail.status === 'in_progress' && <><label className="block space-y-2"><span>{isEn ? 'Diagnosis' : 'التشخيص'}</span><textarea className={inputClass} rows={3} value={diagnosis} onChange={e => setDiagnosis(e.target.value)}/></label><label className="block space-y-2"><span>{isEn ? 'Repair notes' : 'ملاحظات الإصلاح'}</span><textarea className={inputClass} rows={3} value={repairNotes} onChange={e => setRepairNotes(e.target.value)}/></label>
          <div className="flex flex-wrap gap-2"><button className={buttonClass} disabled={busy} onClick={() => void action(() => workOrderApi.notes(selectedId, { diagnosis, repair_notes: repairNotes }), isEn ? 'Notes saved' : 'تم حفظ الملاحظات')}>{isEn ? 'Save notes' : 'حفظ الملاحظات'}</button><button className={buttonClass} disabled={busy || !diagnosis.trim() || !repairNotes.trim()} onClick={() => void action(async () => { await workOrderApi.notes(selectedId, { diagnosis, repair_notes: repairNotes }); await workOrderApi.status(selectedId, 'completed'); }, isEn ? 'Completed' : 'اكتمل أمر العمل')}>{isEn ? 'Complete' : 'إكمال العمل'}</button></div></>}
        </div>}
        {detail.status === 'completed' && <div className="space-y-2 text-[#A3B1C6]"><p>{isEn ? 'Diagnosis' : 'التشخيص'}: {detail.diagnosis}</p><p>{isEn ? 'Repair notes' : 'ملاحظات الإصلاح'}: {detail.repair_notes}</p></div>}
      </>}
    </div>}
  </section>;
};
