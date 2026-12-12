import React, { useState } from 'react';
import { useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { CommandPalette } from './components/CommandPalette';
import { ToastContainer } from './components/ToastContainer';
import { AddAssetDrawer } from './components/AddAssetDrawer';
import { NewWorkOrderDrawer } from './components/NewWorkOrderDrawer';
import { LayoutDashboard, AlertTriangle, Wrench, Box, Menu, FileText } from 'lucide-react';
import { soundManager } from './lib/soundEffects';
import { canAccessPage, roleHomePage } from './lib/roles';
import type { AppPage } from './types';

// Pages
import { LandingPage } from './pages/LandingPage';
import { AuthPages } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { AssetsPage } from './pages/AssetsPage';
import { AssetDetailPage } from './pages/AssetDetailPage';
import { WorkOrdersPage } from './pages/WorkOrdersPage';
import { CriticalServicesPage } from './pages/CriticalServicesPage';
import { PreventivePage } from './pages/PreventivePage';
import { SitesPage } from './pages/SitesPage';
import { TeamPage } from './pages/TeamPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { AuditPage } from './pages/AuditPage';
import { IssuesPage } from './pages/IssuesPage';
import { ReportIssuePage } from './pages/ReportIssuePage';
import { MyReportsPage } from './pages/MyReportsPage';
import { TechnicianPortalPage } from './pages/TechnicianPortalPage';
import { TechHomePage } from './pages/TechHomePage';
import { TechAssetsPage } from './pages/TechAssetsPage';
import { ReporterHomePage } from './pages/ReporterHomePage';
import { ProfilePage } from './pages/ProfilePage';
import { ShowcasePage } from './pages/ShowcasePage';
import { AccessErrorModal } from './components/AccessErrorModal';

export const AppContent: React.FC = () => {
  const { currentPage, language, setCurrentPage, workOrders, issues, isAuthenticated, currentUser, setActiveAccessError } = useApp();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNewOrderOpen, setIsNewOrderOpen] = useState(false);
  const [isAddAssetOpen, setIsAddAssetOpen] = useState(false);
  const [preselectedAssetId, setPreselectedAssetId] = useState<string | undefined>(undefined);

  const openOrdersCount = workOrders.filter((wo) => wo.status !== 'completed').length;
  const openIssuesCount = issues.filter((i) => i.status !== 'resolved').length;

  // Automatically close mobile sidebar and scroll top on page change
  React.useEffect(() => {
    setIsSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [currentPage]);

  // Role guard (S2 access states): a role that lands on another role's screen — e.g. from a
  // stale saved page — gets the 403 state and is sent back to its own home. Laravel still
  // enforces the real permissions on every request.
  React.useEffect(() => {
    if (!isAuthenticated) return;
    if (!canAccessPage(currentUser.role, currentPage)) {
      // «dashboard» is also used as a generic "home" link, so it redirects without an error.
      if (currentPage !== 'dashboard') setActiveAccessError(403);
      setCurrentPage(roleHomePage(currentUser.role));
    }
  }, [isAuthenticated, currentUser.role, currentPage, setActiveAccessError, setCurrentPage]);

  // If on Landing Page or Auth Pages, render standalone without app shell
  if (currentPage === 'landing' || (!isAuthenticated && !['login', 'signup'].includes(currentPage))) {
    return (
      <>
        <LandingPage onOpenReportFault={() => setIsNewOrderOpen(true)} />
        <ToastContainer />
        <NewWorkOrderDrawer 
          isOpen={isNewOrderOpen} 
          onClose={() => setIsNewOrderOpen(false)} 
        />
      </>
    );
  }

  if (currentPage === 'login') {
    return (
      <>
        <AuthPages initialMode="login" />
        <ToastContainer />
      </>
    );
  }

  if (currentPage === 'signup') {
    return (
      <>
        <AuthPages initialMode="signup" />
        <ToastContainer />
      </>
    );
  }

  const isEn = language === 'en';
  type BottomNavItem = { page: AppPage; matches: AppPage[]; label: string; icon: React.ReactNode; dot?: 'rose' | 'amber' };
  const bottomNavItems: BottomNavItem[] =
    currentUser.role === 'technician'
      ? [
          { page: 'tech-home', matches: ['tech-home'], label: isEn ? 'Home' : 'لوحتي', icon: <LayoutDashboard size={18} /> },
          { page: 'tech-portal', matches: ['tech-portal'], label: isEn ? 'Tasks' : 'مهامي', icon: <Wrench size={18} />, dot: openOrdersCount > 0 ? 'amber' : undefined },
          { page: 'tech-assets', matches: ['tech-assets'], label: isEn ? 'Assets' : 'الأصول', icon: <Box size={18} /> },
        ]
      : currentUser.role === 'reporter'
      ? [
          { page: 'reporter-home', matches: ['reporter-home'], label: isEn ? 'Home' : 'الرئيسية', icon: <LayoutDashboard size={18} /> },
          { page: 'my-issues', matches: ['my-issues'], label: isEn ? 'Reports' : 'بلاغاتي', icon: <FileText size={18} /> },
          { page: 'issues-new', matches: ['issues-new'], label: isEn ? 'Report' : 'بلاغ', icon: <AlertTriangle size={18} /> },
        ]
      : [
          { page: 'dashboard', matches: ['dashboard'], label: isEn ? 'Dashboard' : 'الرئيسية', icon: <LayoutDashboard size={18} /> },
          { page: 'issues', matches: ['issues', 'issues-new', 'my-issues'], label: isEn ? 'Issues' : 'البلاغات', icon: <AlertTriangle size={18} />, dot: openIssuesCount > 0 ? 'rose' : undefined },
          { page: 'work-orders', matches: ['work-orders', 'tech-portal'], label: isEn ? 'Orders' : 'الأوامر', icon: <Wrench size={18} />, dot: openOrdersCount > 0 ? 'amber' : undefined },
          { page: 'assets', matches: ['assets', 'asset-detail'], label: isEn ? 'Assets' : 'الأصول', icon: <Box size={18} /> },
        ];

  // App Shell (Dashboard, Assets, Work Orders, Services, etc.)
  return (
    <div 
      dir={language === 'en' ? 'ltr' : 'rtl'} 
      className={`min-h-screen bg-[#070B16] text-[#E6EDF7] flex antialiased overflow-x-hidden w-full relative ${
        language === 'en' ? 'font-sans' : 'font-arabic'
      }`}
    >
      {/* Sidebar Navigation */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      {/* Main App Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#0A1020] overflow-x-hidden w-full">
        <Header onToggleSidebar={() => setIsSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
          {currentPage === 'dashboard' && (
            <DashboardPage
              onOpenNewOrderModal={() => {
                setPreselectedAssetId(undefined);
                setIsNewOrderOpen(true);
              }}
              onOpenNewAssetModal={() => setIsAddAssetOpen(true)}
            />
          )}
          {currentPage === 'assets' && <AssetsPage />}
          {currentPage === 'asset-detail' && (
            <AssetDetailPage 
              onOpenNewOrderForAsset={(assetId) => {
                setPreselectedAssetId(assetId);
                setIsNewOrderOpen(true);
              }} 
            />
          )}
          {currentPage === 'work-orders' && (
            <WorkOrdersPage
              onOpenNewOrder={() => {
                setPreselectedAssetId(undefined);
                setIsNewOrderOpen(true);
              }}
            />
          )}
          {currentPage === 'services' && <CriticalServicesPage />}
          {currentPage === 'preventive' && <PreventivePage />}
          {currentPage === 'sites' && <SitesPage />}
          {currentPage === 'team' && <TeamPage />}
          {currentPage === 'reports' && <ReportsPage />}
          {currentPage === 'settings' && <SettingsPage />}
          {currentPage === 'audit' && <AuditPage />}
          {currentPage === 'issues' && <IssuesPage />}
          {currentPage === 'issues-new' && <ReportIssuePage />}
          {currentPage === 'my-issues' && <MyReportsPage />}
          {currentPage === 'tech-home' && <TechHomePage />}
          {currentPage === 'tech-portal' && <TechnicianPortalPage />}
          {currentPage === 'tech-assets' && <TechAssetsPage />}
          {currentPage === 'reporter-home' && <ReporterHomePage />}
          {currentPage === 'profile' && <ProfilePage />}
          {currentPage === 'showcase' && <ShowcasePage />}
        </main>
      </div>

      {/* Mobile Sticky Bottom Navigation Bar — items depend on the signed-in role */}
      <nav 
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0B1222]/95 backdrop-blur-xl border-t border-[#1A2440] px-2 py-1.5 flex items-center justify-around shadow-2xl safe-area-pb"
      >
        {bottomNavItems.map((item) => {
          const isActive = item.matches.includes(currentPage);
          return (
            <button
              key={item.page}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => {
                soundManager.playCardSwitch();
                setCurrentPage(item.page);
              }}
              className={`flex flex-col items-center justify-center gap-1 py-1 px-2.5 min-h-[44px] rounded-xl transition-all cursor-pointer relative ${
                isActive ? 'text-[#34D399] font-bold' : 'text-[#8696AE] hover:text-[#C3CEDF]'
              }`}
            >
              {item.icon}
              {item.dot && (
                <span className={`absolute top-0.5 right-1.5 w-2 h-2 rounded-full ring-2 ring-[#0B1222] ${item.dot === 'rose' ? 'bg-rose-500' : 'bg-amber-500'}`} />
              )}
              <span className="text-[10px]">{item.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            soundManager.playButtonClick();
            setIsSidebarOpen(true);
          }}
          className="flex flex-col items-center justify-center gap-1 py-1 px-2.5 min-h-[44px] rounded-xl text-[#8696AE] hover:text-[#C3CEDF] transition-all cursor-pointer active:scale-95"
        >
          <Menu size={18} />
          <span className="text-[10px]">{language === 'en' ? 'More' : 'المزيد'}</span>
        </button>
      </nav>

      {/* Global Modals & Drawers accessible everywhere */}
      <AccessErrorModal />
      <CommandPalette />
      <ToastContainer />
      <AddAssetDrawer 
        isOpen={isAddAssetOpen} 
        onClose={() => setIsAddAssetOpen(false)} 
      />
      <NewWorkOrderDrawer 
        isOpen={isNewOrderOpen} 
        preselectedAssetId={preselectedAssetId}
        onClose={() => setIsNewOrderOpen(false)} 
      />
    </div>
  );
};
