import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  LayoutDashboard, Box, Building2, ShieldAlert, Wrench, 
  CalendarClock, Users, BarChart3, Settings, ShieldCheck, 
  X, Sparkles, AlertTriangle, User,
  FileText, Layers
} from 'lucide-react';
import { AppPage } from '../types';
import { soundManager } from '../lib/soundEffects';
import { translations } from '../data/translations';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SidebarContentProps {
  onClose: () => void;
  isMobile?: boolean;
}

const SidebarContent: React.FC<SidebarContentProps> = ({ onClose, isMobile = false }) => {
  const { 
    currentPage, 
    setCurrentPage, 
    assets, 
    workOrders, 
    services, 
    sites,
    issues,
    currentUser,
    setupPercentage,
    setupSteps,
    language
  } = useApp();

  const isEn = language === 'en';
  const t = translations[language].sidebar;
  const d = translations[language].dashboard;

  const openOrdersCount = workOrders.filter((wo) => wo.status !== 'completed').length;
  const criticalServicesRiskCount = services.filter((s) => s.status !== 'stable').length;
  const openIssuesCount = issues.filter((i) => i.status !== 'resolved').length;

  const navItem = (page: AppPage, label: string, icon: React.ReactNode, count?: number | string, isAlert?: boolean, badgeText?: string) => {
    const isActive = currentPage === page;
    return (
      <button
        key={page}
        type="button"
        onClick={() => {
          soundManager.playCardSwitch();
          setCurrentPage(page);
          if (isMobile) {
            onClose();
          }
        }}
        className={`w-full flex items-center gap-3 px-3.5 py-2.5 sm:py-2.5 min-h-[44px] rounded-xl text-[14px] font-medium transition-all group cursor-pointer ${
          isActive
            ? `bg-gradient-to-r from-blue-600/25 to-teal-500/15 text-white font-bold shadow-inner ${
                language === 'en' ? 'border-l-[3px]' : 'border-r-[3px]'
              } border-[#34D399]`
            : 'text-[#A3B1C6] hover:bg-[#121C33] hover:text-white active:bg-[#16213A]'
        }`}
      >
        <span className={`shrink-0 transition-colors ${isActive ? 'text-[#34D399]' : 'text-[#8696AE] group-hover:text-white'}`}>
          {icon}
        </span>
        <span className={`flex-1 min-w-0 truncate ${language === 'en' ? 'text-left' : 'text-right'}`}>{label}</span>
        {badgeText && (
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-blue-500/20 text-blue-300 border border-blue-500/30 shrink-0">
            {badgeText}
          </span>
        )}
        {count !== undefined && (
          <span
            className={`text-xs mono px-2 py-0.5 rounded-full shrink-0 ${
              isAlert
                ? 'bg-rose-500/20 text-rose-300 font-semibold border border-rose-500/30'
                : 'bg-[#16213A] text-[#C3CEDF]'
            }`}
          >
            {count}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="flex flex-col justify-between h-full w-full select-none">
      {/* Upper Navigation Block */}
      <div className="flex flex-col gap-3.5 overflow-y-auto pr-1 -mr-1 pl-1 -ml-1">
        
        {/* Header & Logo */}
        <div className="flex items-center justify-between pb-3 border-b border-[#1A2440]">
          <button
            type="button"
            onClick={() => {
              soundManager.playButtonClick();
              setCurrentPage('landing');
              if (isMobile) onClose();
            }}
            className="flex items-center gap-2.5 group focus:outline-none cursor-pointer"
          >
            <img src="/mark.png" alt="AssetFlow Logo" className="w-8 h-8 rounded-lg shadow-sm shrink-0" />
            <span className="text-xl font-bold tracking-tight text-white font-sans">
              Asset<span className="grad font-bold">Flow</span>
            </span>
          </button>
          
          {isMobile && (
            <button
              type="button"
              onClick={() => {
                soundManager.playButtonClick();
                onClose();
              }}
              className="w-9 h-9 rounded-xl border border-[#22304D] bg-[#0F1729] text-[#8696AE] hover:text-white hover:bg-[#16213A] flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0"
              aria-label={isEn ? 'Close Navigation' : 'إغلاق القائمة'}
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Facility & Active Role Selector Badge */}
        <div className={`p-2.5 rounded-xl bg-[#0F1729] border border-[#1E2A44] flex items-center justify-between ${
          language === 'en' ? 'text-left' : 'text-right'
        }`}>
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-700 to-teal-700 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
              {language === 'en' ? 'NW' : 'م'}
            </span>
            <div className="truncate">
              <span className="block text-[10px] text-blue-400 font-bold uppercase tracking-wider">
                {currentUser.role === 'admin' 
                  ? (isEn ? 'Director Portal' : 'بوابة الإدارة') 
                  : (currentUser.role === 'technician' 
                      ? (isEn ? 'Technician Portal' : 'بوابة الفني') 
                      : (isEn ? 'Reporter Portal' : 'بوابة المُبلِّغ'))}
              </span>
              <span className="block text-xs font-semibold text-white truncate">{t.facilityName}</span>
            </div>
          </div>
        </div>

        {/* Role-Based Navigation Links */}
        <nav className={`flex flex-col gap-1 ${language === 'en' ? 'text-left font-sans' : 'text-right font-arabic'}`}>
          
          {/* 1. ADMIN / MANAGER NAVIGATION */}
          {currentUser.role === 'admin' && (
            <>
              <div className="text-[11px] font-bold text-[#8696AE] px-3 pt-2 pb-1 uppercase tracking-wider">
                {t.sectionMain}
              </div>
              {navItem('dashboard', t.dashboard, <LayoutDashboard size={18} />)}
              {navItem('issues', t.issues, <AlertTriangle size={18} />, openIssuesCount, true)}

              <div className="text-[11px] font-bold text-[#8696AE] px-3 pt-3 pb-1 uppercase tracking-wider">
                {t.sectionOps}
              </div>
              {navItem('assets', t.assets, <Box size={18} />, assets.length)}
              {navItem('sites', t.sites, <Building2 size={18} />, sites.length)}
              {navItem(
                'services', 
                t.services, 
                <ShieldAlert size={18} />, 
                criticalServicesRiskCount > 0 ? `${criticalServicesRiskCount} !` : undefined, 
                criticalServicesRiskCount > 0
              )}
              {navItem('work-orders', t.workOrders, <Wrench size={18} />, openOrdersCount)}
              {navItem('preventive', t.preventive, <CalendarClock size={18} />)}

              <div className="text-[11px] font-bold text-[#8696AE] px-3 pt-3 pb-1 uppercase tracking-wider">
                {t.sectionAdmin}
              </div>
              {navItem('team', t.team, <Users size={18} />)}
              {navItem('reports', t.reports, <BarChart3 size={18} />)}
              {navItem('settings', t.settings, <Settings size={18} />)}
              {navItem('audit', t.audit, <ShieldCheck size={18} />)}
              {navItem('profile', t.profile, <User size={18} />)}
              {navItem('showcase', isEn ? 'Delivery & Showcase' : 'حالات الواجهة والتسليم', <Layers size={18} />)}
            </>
          )}

          {/* 2. FIELD TECHNICIAN NAVIGATION — لوحتي · مهامي · الأصول · ملفي */}
          {currentUser.role === 'technician' && (
            <>
              <div className="text-[11px] font-bold text-[#8696AE] px-3 pt-2 pb-1 uppercase tracking-wider">
                {isEn ? 'Technician Workspace' : 'القائمة الرئيسية'}
              </div>
              {navItem('tech-home', isEn ? 'My Dashboard' : 'لوحتي', <LayoutDashboard size={18} />)}
              {navItem('tech-portal', isEn ? 'My Tasks' : 'مهامي', <Wrench size={18} />, openOrdersCount, true)}
              {navItem('tech-assets', isEn ? 'Assets' : 'الأصول', <Box size={18} />, assets.length)}
              {navItem('profile', t.profile, <User size={18} />)}
            </>
          )}

          {/* 3. OPERATIONAL REPORTER NAVIGATION — الرئيسية · البلاغات · ملفي */}
          {currentUser.role === 'reporter' && (
            <>
              <div className="text-[11px] font-bold text-[#8696AE] px-3 pt-2 pb-1 uppercase tracking-wider">
                {isEn ? 'Reporter Workspace' : 'القائمة الرئيسية'}
              </div>
              {navItem('reporter-home', isEn ? 'Home' : 'الرئيسية', <LayoutDashboard size={18} />)}
              {navItem('my-issues', isEn ? 'My Reports' : 'البلاغات', <FileText size={18} />, issues.filter(i => i.reportedBy === currentUser.name).length)}
              {navItem('profile', t.profile, <User size={18} />)}
            </>
          )}

        </nav>
      </div>

      {/* Setup Progress Card */}
      <div className="mt-3 pt-3 border-t border-[#1A2440] space-y-2.5 shrink-0">
        
        {/* Setup Progress */}
        {currentUser.role === 'admin' && (
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-900/20 to-teal-900/10 border border-[#22304D] flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white flex items-center gap-1.5 text-[11px]">
                <Sparkles size={13} className="text-[#34D399]" />
                {t.setupProgress}
              </span>
              <span className="mono font-bold text-[#34D399] text-xs">{setupPercentage}%</span>
            </div>
            
            <div className="h-1.5 rounded-full bg-[#16213A] overflow-hidden">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-blue-600 to-[#34D399] transition-all duration-500"
                style={{ width: `${setupPercentage}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { language } = useApp();

  return (
    <>
      {/* 1. DESKTOP PERMANENT SIDEBAR (Hidden on mobile < lg) */}
      <aside
        dir={language === 'en' ? 'ltr' : 'rtl'}
        className={`hidden lg:flex flex-col justify-between p-4 bg-[#0B1222] border-[#1A2440] ${
          language === 'en' ? 'border-r' : 'border-l'
        } w-72 sm:w-80 shrink-0 h-screen sticky top-0 z-20 overflow-hidden`}
      >
        <SidebarContent onClose={onClose} isMobile={false} />
      </aside>

      {/* 2. MOBILE SLIDE-OVER DRAWER (Visible only on < lg when open) */}
      <div 
        className={`fixed inset-0 z-50 lg:hidden transition-all duration-300 ${
          isOpen ? 'pointer-events-auto visible opacity-100' : 'pointer-events-none invisible opacity-0'
        }`}
      >
        {/* Backdrop Overlay */}
        <div 
          className="fixed inset-0 bg-[#03060E]/80 backdrop-blur-sm transition-opacity duration-300"
          onClick={() => {
            soundManager.playButtonClick();
            onClose();
          }}
          aria-hidden="true"
        />

        {/* Slide-in Drawer Container */}
        <div
          dir={language === 'en' ? 'ltr' : 'rtl'}
          className={`fixed inset-y-0 ${
            language === 'en' ? 'left-0 border-r' : 'right-0 border-l'
          } border-[#1A2440] bg-[#0B1222] w-72 sm:w-80 max-w-[85vw] h-full shadow-2xl z-50 p-4 transition-transform duration-300 ease-out transform ${
            isOpen 
              ? 'translate-x-0' 
              : (language === 'en' ? '-translate-x-full' : 'translate-x-full')
          }`}
        >
          <SidebarContent onClose={onClose} isMobile={true} />
        </div>
      </div>
    </>
  );
};
