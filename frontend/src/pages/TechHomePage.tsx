import React from 'react';
import { useApp } from '../context/AppContext';
import { ArrowLeft, ArrowRight, Box, Phone, Wrench } from 'lucide-react';
import { soundManager } from '../lib/soundEffects';
import { AssetStatusPill, WorkOrderStatusPill } from '../components/StatusPill';

/** لوحتي — the technician's home: current tasks, quick counts, site assets, direct manager. */
export const TechHomePage: React.FC = () => {
  const { currentUser, workOrders, assets, teamMembers, language, setCurrentPage } = useApp();
  const isEn = language === 'en';
  const Arrow = isEn ? ArrowRight : ArrowLeft;

  // The server only returns this technician's orders (GET /api/my-work-orders).
  const inProgress = workOrders.filter((wo) => wo.status === 'in_progress');
  const open = workOrders.filter((wo) => wo.status === 'open');
  // Documented order: in progress first, then open. Completed orders live under «مهامي».
  const current = [...inProgress, ...open].slice(0, 3);

  const hasSite = Boolean(currentUser.siteId || currentUser.siteName);
  const siteAssets = hasSite
    ? assets.filter((a) => (currentUser.siteId ? a.siteId === currentUser.siteId : a.siteName === currentUser.siteName))
    : assets;
  const manager = teamMembers.find((m) => m.role === 'admin' && m.status !== 'offline') ?? teamMembers.find((m) => m.role === 'admin');

  const hour = new Date().getHours();
  const greeting = isEn ? (hour < 12 ? 'Good morning' : 'Good evening') : (hour < 12 ? 'صباح الخير' : 'مساء الخير');
  const firstName = (isEn ? currentUser.nameEn || currentUser.name : currentUser.name).split(' ')[0];
  const today = new Date().toLocaleDateString(isEn ? 'en-US' : 'ar', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const go = (page: 'tech-portal' | 'tech-assets') => {
    soundManager.playCardSwitch();
    setCurrentPage(page);
  };

  const stats = [
    { label: isEn ? 'In progress' : 'قيد التنفيذ', value: inProgress.length, color: 'text-amber-300' },
    { label: isEn ? 'Open, waiting for me' : 'مفتوحة بانتظاري', value: open.length, color: 'text-blue-300' },
    { label: isEn ? 'Assets at my site' : 'أصول موقعي', value: siteAssets.length, color: 'text-white' },
  ];

  return (
    <div className={`p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-5 ${isEn ? 'text-left font-sans' : 'text-right font-arabic'}`}>
      <header>
        <p className="text-xs text-[#8696AE]">{today}</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">{greeting}{isEn ? ', ' : '، '}{firstName}</h1>
        <p className="text-sm text-[#A3B1C6] mt-1">
          {isEn ? 'My dashboard — the orders assigned to you and the assets at your site.' : 'لوحة الفني — مهامك المسندة وأصول موقعك.'}
        </p>
      </header>

      {/* Current tasks */}
      <section className="p-5 rounded-2xl bg-[#0F1729] border border-[#1E2A44] space-y-3" aria-labelledby="tech-current-tasks">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="tech-current-tasks" className="font-bold text-white text-base">{isEn ? 'My current tasks' : 'مهامي الحالية'}</h2>
            <p className="text-xs text-[#8696AE]">{isEn ? 'Start with the one in progress, then the open ones.' : 'ابدأ بالأمر قيد التنفيذ، ثم المفتوح.'}</p>
          </div>
          <button type="button" onClick={() => go('tech-portal')} className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer min-h-[44px] shrink-0">
            <span>{isEn ? 'All my tasks' : 'كل مهامي'}</span>
            <Arrow size={14} />
          </button>
        </div>

        {current.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#8696AE] flex flex-col items-center gap-2">
            <Wrench size={22} className="text-[#3B4C6B]" />
            <span>{isEn ? 'No tasks assigned to you right now.' : 'لا توجد مهام مسندة إليك حاليًا.'}</span>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {current.map((wo) => (
              <li key={wo.id}>
                <button
                  type="button"
                  onClick={() => go('tech-portal')}
                  className="w-full p-3.5 rounded-xl bg-[#0B1222] border border-[#1E2A44] hover:border-blue-500/40 transition-colors flex items-center justify-between gap-3 cursor-pointer min-h-[44px]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="mono text-xs font-bold text-blue-300">{wo.code}</span>
                      <WorkOrderStatusPill status={wo.status} isEn={isEn} />
                    </span>
                    <span className="block text-sm font-bold text-white truncate mt-1.5">{isEn ? wo.assetNameEn || wo.assetName : wo.assetName}</span>
                    <span className="block text-xs text-[#8696AE] truncate">{isEn ? wo.siteNameEn || wo.siteName : wo.siteName}</span>
                  </span>
                  <Arrow size={16} className="text-[#8696AE] shrink-0" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Counts */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label={isEn ? 'Quick counts' : 'أرقام سريعة'}>
        {stats.map((s) => (
          <div key={s.label} className="p-4 rounded-2xl bg-[#0F1729] border border-[#1E2A44]">
            <div className="text-xs text-[#A3B1C6] font-medium">{s.label}</div>
            <div className={`text-3xl font-black mono mt-1 ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </section>

      {/* Site assets */}
      <section className="p-5 rounded-2xl bg-[#0F1729] border border-[#1E2A44] space-y-3" aria-labelledby="tech-site-assets">
        <div className="flex items-center justify-between gap-3">
          <h2 id="tech-site-assets" className="font-bold text-white text-base">{isEn ? 'Assets at my site' : 'أصول موقعي'}</h2>
          <button type="button" onClick={() => go('tech-assets')} className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1 cursor-pointer min-h-[44px]">
            <span>{isEn ? 'All assets' : 'كل الأصول'}</span>
            <Arrow size={14} />
          </button>
        </div>
        {siteAssets.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#8696AE]">{isEn ? 'No assets registered for your site yet.' : 'لا توجد أصول مسجلة لموقعك بعد.'}</p>
        ) : (
          <ul className="space-y-2.5">
            {siteAssets.slice(0, 4).map((a) => (
              <li key={a.id} className="p-3 rounded-xl bg-[#0B1222] border border-[#1E2A44] flex items-center justify-between gap-3">
                <span className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-[#16213A] text-blue-300 flex items-center justify-center shrink-0"><Box size={16} /></span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-white truncate">{isEn ? a.nameEn || a.name : a.name}</span>
                    <span className="block mono text-[11px] text-blue-300/80">{a.code}</span>
                  </span>
                </span>
                <AssetStatusPill status={a.status} isEn={isEn} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Direct manager */}
      {manager && (
        <section className="p-5 rounded-2xl bg-[#0F1729] border border-[#1E2A44] flex items-center justify-between gap-4" aria-label={isEn ? 'Direct manager' : 'مديرك المباشر'}>
          <div className="min-w-0">
            <h2 className="font-bold text-white text-base">{isEn ? 'Your direct manager' : 'مديرك المباشر'}</h2>
            <p className="text-xs text-[#8696AE] truncate">{isEn ? manager.nameEn || manager.name : manager.name} · {isEn ? manager.roleEn || 'Maintenance Manager' : manager.roleArabic}</p>
          </div>
          {manager.phone ? (
            <a href={`tel:${manager.phone.replace(/\s+/g, '')}`} className="h-11 px-4 rounded-xl border border-[#26324A] bg-[#0B1222] hover:bg-[#16213A] text-white font-bold text-xs flex items-center gap-2 shrink-0 mono" dir="ltr">
              <Phone size={14} />
              <span>{manager.phone}</span>
            </a>
          ) : null}
        </section>
      )}
    </div>
  );
};
