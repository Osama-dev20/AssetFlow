import React from 'react';
import { useApp } from '../context/AppContext';
import { X } from 'lucide-react';

interface NewWorkOrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedAssetId?: string;
  initialTitle?: string;
}

/** Sprint 4 creates work orders from existing issues, never directly from assets. */
export const NewWorkOrderDrawer: React.FC<NewWorkOrderDrawerProps> = ({ isOpen, onClose }) => {
  const { language, isAuthenticated, currentUser, setCurrentPage } = useApp();
  if (!isOpen) return null;
  const en = language === 'en';
  const manager = isAuthenticated && currentUser.role === 'admin';
  const go = () => {
    setCurrentPage(!isAuthenticated ? 'login' : manager ? 'work-orders' : 'issues-new');
    onClose();
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true" aria-label={en ? 'Maintenance workflow' : 'إجراءات الصيانة'}>
    <div className="w-full max-w-md rounded-2xl border border-[#26324A] bg-[#0D1526] p-6 text-white" dir={en ? 'ltr' : 'rtl'}>
      <div className="flex items-center justify-between gap-4"><h2 className="text-xl font-bold">{en ? 'Maintenance request' : 'طلب صيانة'}</h2><button onClick={onClose} aria-label={en ? 'Close' : 'إغلاق'}><X /></button></div>
      <p className="my-5 text-[#A3B1C6]">{en ? 'Sprint 4 work orders must be created from an existing issue. Create a fault report first, then a maintenance manager can create and assign a work order.' : 'في Sprint 4 يجب إنشاء أمر العمل من بلاغ موجود. أنشئ بلاغ عطل أولًا، ثم يمكن لمدير الصيانة إنشاء أمر العمل وإسناده.'}</p>
      <button onClick={go} className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold hover:bg-blue-500">{!isAuthenticated ? (en ? 'Log in' : 'تسجيل الدخول') : manager ? (en ? 'Open work orders' : 'فتح أوامر العمل') : (en ? 'Report an issue' : 'الإبلاغ عن عطل')}</button>
    </div>
  </div>;
};
