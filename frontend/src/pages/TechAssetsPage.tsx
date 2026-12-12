import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search } from 'lucide-react';
import { AssetStatusPill } from '../components/StatusPill';
import { soundManager } from '../lib/soundEffects';

/** الأصول (الفني) — read-only list. Editing assets stays with the maintenance manager. */
export const TechAssetsPage: React.FC = () => {
  const { assets, currentUser, language } = useApp();
  const isEn = language === 'en';
  const hasSite = Boolean(currentUser.siteId || currentUser.siteName);

  const [scope, setScope] = useState<'mine' | 'all'>(hasSite ? 'mine' : 'all');
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return assets.filter((a) => {
      if (scope === 'mine' && hasSite) {
        const sameSite = currentUser.siteId ? a.siteId === currentUser.siteId : a.siteName === currentUser.siteName;
        if (!sameSite) return false;
      }
      if (!q) return true;
      return `${a.name} ${a.nameEn ?? ''} ${a.code}`.toLowerCase().includes(q);
    });
  }, [assets, scope, query, hasSite, currentUser.siteId, currentUser.siteName]);

  const scopeBtn = (value: 'mine' | 'all', label: string) => (
    <button
      type="button"
      aria-pressed={scope === value}
      onClick={() => { soundManager.playButtonClick(); setScope(value); }}
      className={`h-10 px-4 rounded-lg text-xs font-bold transition-colors cursor-pointer min-h-[44px] sm:min-h-0 ${
        scope === value ? 'bg-[#1B2A4A] text-white' : 'text-[#8696AE] hover:text-white'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className={`p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto space-y-5 ${isEn ? 'text-left font-sans' : 'text-right font-arabic'}`}>
      <header>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{isEn ? 'Assets' : 'الأصول'}</h1>
        <p className="text-sm text-[#A3B1C6] mt-1">{isEn ? 'Asset registry is not available to technicians in the current API.' : 'واجهة سجل الأصول غير متاحة للفني في الباك الحالي.'}</p>
      </header>

      <div className="flex flex-col sm:flex-row gap-3">
        <label className="relative flex-1">
          <span className="sr-only">{isEn ? 'Search by name or code' : 'ابحث بالاسم أو الكود'}</span>
          <Search size={16} className={`absolute top-1/2 -translate-y-1/2 text-[#8696AE] ${isEn ? 'left-3' : 'right-3'}`} />
          <input
            type="search"
            value={query}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            placeholder={isEn ? 'Search by name or code' : 'ابحث بالاسم أو الكود'}
            className={`w-full h-11 rounded-xl bg-[#0F1729] border border-[#22304D] text-sm text-white placeholder:text-[#6B7C96] focus:outline-none focus:border-blue-500/60 ${isEn ? 'pl-9 pr-3' : 'pr-9 pl-3'}`}
          />
        </label>
        {hasSite && (
          <div className="flex p-1 rounded-xl bg-[#0F1729] border border-[#22304D] self-start" role="group" aria-label={isEn ? 'Scope' : 'النطاق'}>
            {scopeBtn('mine', isEn ? 'My site' : 'موقعي')}
            {scopeBtn('all', isEn ? 'All sites' : 'كل المواقع')}
          </div>
        )}
      </div>

      {visible.length === 0 ? (
        <div className="py-14 text-center text-sm text-[#8696AE] rounded-2xl bg-[#0F1729] border border-[#1E2A44]">
          {query.trim()
            ? (isEn ? 'No assets match your search.' : 'لا توجد أصول تطابق بحثك.')
            : (isEn ? 'No assets to show.' : 'لا توجد أصول لعرضها.')}
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visible.map((a) => (
            <li key={a.id} className="p-4 rounded-2xl bg-[#0F1729] border border-[#1E2A44] space-y-1.5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-bold text-white text-sm leading-snug">{isEn ? a.nameEn || a.name : a.name}</h2>
                <AssetStatusPill status={a.status} isEn={isEn} />
              </div>
              <div className="mono text-xs text-blue-300/90">{a.code}</div>
              <div className="text-xs text-[#8696AE]">{isEn ? a.siteNameEn || a.siteName : a.siteName}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
