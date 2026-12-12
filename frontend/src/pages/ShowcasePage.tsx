import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Layers, ShieldAlert, CheckCircle2, AlertTriangle, 
  Wrench, Clock, FileText, ArrowLeft, ArrowRight, User, 
  ExternalLink, Sparkles, Check, RotateCcw, Lock, Eye, Box
} from 'lucide-react';
import { soundManager } from '../lib/soundEffects';

export const ShowcasePage: React.FC = () => {
  const { 
    setCurrentPage, 
    switchRole, 
    setActiveAccessError, 
    currentUser, 
    language,
    workOrders,
    assets
  } = useApp();

  const isEn = language === 'en';

  const [activeTab, setActiveTab] = useState<'s45' | 's23' | 'access' | 'audit'>('s45');

  return (
    <div className={`p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 ${isEn ? 'text-left font-sans' : 'text-right font-arabic'}`}>
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1E2A44]">
        <div>
          <div className="text-xs text-teal-400 font-bold flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
            <span>{isEn ? 'Artboard 5 · Delivery & State Showcase' : 'الصفحة 5 · التسليم وحالات الواجهة'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            {isEn ? 'AssetFlow — S4 & S5 Handoff Matrix' : 'تسليم ومحاكاة حالات الواجهة (Sprint 4 & 5)'}
          </h1>
          <p className="text-xs sm:text-sm text-[#A3B1C6] mt-1">
            {isEn 
              ? 'Complete developer handoff contracts, API routes, UX audit resolutions, and interactive error simulators.' 
              : 'عقود تسليم المطورين، مسارات الواجهات البرمجية، محاكاة حالات الأخطاء والأذونات، ومراجعة UX الشاملة.'}
          </p>
        </div>

        {/* Quick Role Switcher Pill */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#0F1729] border border-[#1E2A44] text-xs">
          <span className="px-2 text-[#8696AE] font-semibold">{isEn ? 'Test Role:' : 'تبديل الدور:'}</span>
          <button
            onClick={() => switchRole('admin')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              currentUser.role === 'admin' ? 'bg-blue-600 text-white shadow-sm' : 'text-[#8696AE] hover:text-white'
            }`}
          >
            {isEn ? 'Admin' : 'مدير'}
          </button>
          <button
            onClick={() => switchRole('technician')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              currentUser.role === 'technician' ? 'bg-teal-600 text-white shadow-sm' : 'text-[#8696AE] hover:text-white'
            }`}
          >
            {isEn ? 'Tech' : 'فني'}
          </button>
          <button
            onClick={() => switchRole('reporter')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
              currentUser.role === 'reporter' ? 'bg-amber-600 text-white shadow-sm' : 'text-[#8696AE] hover:text-white'
            }`}
          >
            {isEn ? 'Reporter' : 'مُبلّغ'}
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#1E2A44] pb-2 text-xs sm:text-sm font-semibold overflow-x-auto">
        <button
          onClick={() => {
            soundManager.playCardSwitch();
            setActiveTab('s45');
          }}
          className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 's45'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-[#8696AE] hover:text-white bg-[#0F1729]'
          }`}
        >
          {isEn ? 'Sprint 4 & 5 Handoff' : 'تسليم Sprint 4 + 5'}
        </button>

        <button
          onClick={() => {
            soundManager.playCardSwitch();
            setActiveTab('access');
          }}
          className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'access'
              ? 'bg-rose-600 text-white shadow-md'
              : 'text-[#8696AE] hover:text-white bg-[#0F1729]'
          }`}
        >
          {isEn ? 'Access Error States (401/403/404)' : 'حالات الوصول والأخطاء (401/403/404)'}
        </button>

        <button
          onClick={() => {
            soundManager.playCardSwitch();
            setActiveTab('audit');
          }}
          className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'audit'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-[#8696AE] hover:text-white bg-[#0F1729]'
          }`}
        >
          {isEn ? 'UX Audit Report (v1.0.4)' : 'مراجعة تجربة المستخدم (UX Audit)'}
        </button>
      </div>

      {/* TAB 1: SPRINT 4 & 5 HANDOFF CONTRACTS */}
      {activeTab === 's45' && (
        <div className="space-y-6">
          
          {/* SPRINT 4 SUMMARY */}
          <div className="p-6 rounded-3xl bg-[#0F1729] border border-[#1E2A44] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#1E2A44]">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Wrench size={18} className="text-blue-400" />
                  <span>السبنت 4 — من البلاغ إلى الإصلاح وسير عمل الفني</span>
                </h2>
                <div className="text-xs text-[#8696AE] mt-0.5">
                  اكتمال دورة أمر العمل الميدانية ومطابقة التصميم البرمجي
                </div>
              </div>
              <button
                onClick={() => setCurrentPage('work-orders')}
                className="text-xs font-bold text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>فتح صفحة أوامر العمل</span>
                {isEn ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-2">
                <span className="mono text-xs text-blue-400 font-bold block">POST /api/work-orders</span>
                <h4 className="font-bold text-white text-xs sm:text-sm">4.1 إنشاء أمر عمل من البلاغ</h4>
                <p className="text-[11px] text-[#A3B1C6] leading-relaxed">
                  نافذة تأكيد مختصرة تعرض البلاغ والأصل للقراءة فقط، مع منع التكرار وإظهار بطاقة الأمر برابط مباشر.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-2">
                <span className="mono text-xs text-blue-400 font-bold block">GET /api/work-orders</span>
                <h4 className="font-bold text-white text-xs sm:text-sm">4.2 قائمة أوامر العمل</h4>
                <p className="text-[11px] text-[#A3B1C6] leading-relaxed">
                  جدول بمرشحات عددية (الكل 8، مفتوح 3، قيد التنفيذ 1، مكتمل 4)، وتمييز «غير مسند» بلون تحذيري وبطاقات للجوال.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-2">
                <span className="mono text-xs text-blue-400 font-bold block">PATCH /api/work-orders/{'{id}'}/assign</span>
                <h4 className="font-bold text-white text-xs sm:text-sm">4.4 تعيين فني</h4>
                <p className="text-[11px] text-[#A3B1C6] leading-relaxed">
                  نافذة تعرض الفنيين النشطين الـ5 مع وسم «في نفس الموقع»، وتعطيل الحفظ حتى الاختيار، ومحاكاة 422 داخل النافذة.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-2">
                <span className="mono text-xs text-blue-400 font-bold block">GET /api/my-work-orders</span>
                <h4 className="font-bold text-white text-xs sm:text-sm">4.5 - 4.7 تطبيق الفني</h4>
                <p className="text-[11px] text-[#A3B1C6] leading-relaxed">
                  لوحة الفني وتبويب مهامي، بدء التنفيذ، توثيق التشخيص والإصلاح، وإكمال الأمر عبر نافذة تأكيد نهائية.
                </p>
              </div>
            </div>
          </div>

          {/* SPRINT 5 SUMMARY */}
          <div className="p-6 rounded-3xl bg-[#0F1729] border border-[#1E2A44] space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#1E2A44]">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Box size={18} className="text-teal-400" />
                  <span>السبنت 5 — السجل التاريخي للأصل ولوحة القيادة</span>
                </h2>
                <div className="text-xs text-[#8696AE] mt-0.5">
                  سجل البلاغات، سجل الصيانة، ملخص المؤسسة، وآخر النشاطات
                </div>
              </div>
              <button
                onClick={() => setCurrentPage('dashboard')}
                className="text-xs font-bold text-teal-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>فتح لوحة القيادة</span>
                {isEn ? <ArrowRight size={13} /> : <ArrowLeft size={13} />}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-2">
                <span className="mono text-xs text-teal-400 font-bold block">GET /api/assets/{'{id}'}/issues</span>
                <h4 className="font-bold text-white text-xs sm:text-sm">5.1 سجل البلاغات للأصل</h4>
                <p className="text-[11px] text-[#A3B1C6] leading-relaxed">
                  يعرض كل البلاغات الـ7 المسجلة على الأصل بترقيم صفحات (5 في الصفحة)، مع رابط أمر العمل المرتبط أو «لا يوجد».
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-2">
                <span className="mono text-xs text-teal-400 font-bold block">GET /api/assets/{'{id}'}/maintenance-history</span>
                <h4 className="font-bold text-white text-xs sm:text-sm">5.2 سجل الصيانة للأصل</h4>
                <p className="text-[11px] text-[#A3B1C6] leading-relaxed">
                  يعرض أوامر العمل المكتملة فقط، وتسميات صريحة للبيانات القديمة الناقصة، وتنبيه للأمر الجاري قيد التنفيذ.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-2">
                <span className="mono text-xs text-teal-400 font-bold block">GET /api/dashboard/overview</span>
                <h4 className="font-bold text-white text-xs sm:text-sm">5.3 ملخص المؤسسة</h4>
                <p className="text-[11px] text-[#A3B1C6] leading-relaxed">
                  4 بطاقات رقمية تفاعلية مربوطة بقوائمها (إجمالي الأصول، البلاغات، الأوامر النشطة، المكتملة)، وأصفار عند منشأة جديدة.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#0B1222] border border-[#1E2A44] space-y-2">
                <span className="mono text-xs text-teal-400 font-bold block">GET /api/dashboard/recent-activity</span>
                <h4 className="font-bold text-white text-xs sm:text-sm">5.3 آخر النشاطات</h4>
                <p className="text-[11px] text-[#A3B1C6] leading-relaxed">
                  خط زمني يعرض أحدث 5 أحداث حقيقية موثقة (إنشاء بلاغ، اكتمال أمر عمل، تعيين فني) مع التوقيت وروابط التوجيه.
                </p>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: ACCESS ERROR STATES */}
      {activeTab === 'access' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-[#0F1729] border border-[#1E2A44] space-y-4">
            <h3 className="text-base font-bold text-white border-b border-[#1E2A44] pb-2">
              محاكاة شاشات وأخطاء الوصول المخصصة (Access Error Simulation)
            </h3>
            <p className="text-xs text-[#A3B1C6]">
              انقر على أي بطاقة لتجربة الشاشة المخصصة والتأكد من وضوح رسائل الخطأ والتوجيه:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl bg-[#0B1222] border border-amber-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="mono font-black text-xl text-amber-400">401</span>
                  <span className="text-xs font-bold text-amber-300">انتهت الجلسة</span>
                </div>
                <p className="text-xs text-[#8696AE] leading-relaxed">
                  تظهر عند انتهاء توكن الجلسة أثناء العمل، مع حفظ مدخلات النموذج محلياً حتى لا يفقد المستخدم عمله.
                </p>
                <button
                  onClick={() => setActiveAccessError(401)}
                  className="w-full h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 hover:bg-amber-500/25 text-amber-300 font-bold text-xs transition-colors cursor-pointer"
                >
                  تجربة شاشة 401
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-[#0B1222] border border-rose-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="mono font-black text-xl text-rose-400">403</span>
                  <span className="text-xs font-bold text-rose-300">غير مصرح</span>
                </div>
                <p className="text-xs text-[#8696AE] leading-relaxed">
                  تظهر عند محاولة الفني أو المُبلّغ فتح صفحات إدارية أو إعدادات خارج نطاق صلاحياته.
                </p>
                <button
                  onClick={() => setActiveAccessError(403)}
                  className="w-full h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 hover:bg-rose-500/25 text-rose-300 font-bold text-xs transition-colors cursor-pointer"
                >
                  تجربة شاشة 403
                </button>
              </div>

              <div className="p-5 rounded-2xl bg-[#0B1222] border border-blue-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="mono font-black text-xl text-blue-400">404</span>
                  <span className="text-xs font-bold text-blue-300">غير موجود</span>
                </div>
                <p className="text-xs text-[#8696AE] leading-relaxed">
                  تظهر عند طلب بلاغ أو أصل غير موجود أو يتبع منشأة أخرى لمنع تسريب بيانات المنشآت المتعددة.
                </p>
                <button
                  onClick={() => setActiveAccessError(404)}
                  className="w-full h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 hover:bg-blue-500/25 text-blue-300 font-bold text-xs transition-colors cursor-pointer"
                >
                  تجربة شاشة 404
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: UX AUDIT RESOLUTIONS */}
      {activeTab === 'audit' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-[#0F1729] border border-[#1E2A44] space-y-4">
            <div className="flex items-center justify-between border-b border-[#1E2A44] pb-2">
              <div>
                <h3 className="text-base font-bold text-white">
                  تقرير تدقيق تجربة المستخدم (UX Audit Resolution Matrix)
                </h3>
                <span className="text-xs text-emerald-400 font-semibold">
                  تم حل 16 مشكلة بالكامل بنسبة إنجاز 100%
                </span>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              {[
                { title: 'تحويل درج إضافة الأصل (Slide-over Drawer)', desc: 'استبدال المودال الوسطي بدرج جانبي بعرض 560px للحفاظ على سياق الصفحة وتسهيل ربط الخدمات.', status: 'منجز ✅' },
                { title: 'إلغاء وسم ومخلفات AI في الواجهات', desc: 'تنظيف الواجهات من أي بادجات مصطنعة وجعل المنصة تبدو كمنتج تشغيلي حقيقي صلب.', status: 'منجز ✅' },
                { title: 'إصلاح القوائم الجانبية على الهواتف (RTL Mobile Drawer)', desc: 'حل مشكلة التراكب وتجاوز العرض في اللغة العربية عبر إخفاء القائمة عندما تكون مغلقة وتحسين مساحات اللمس.', status: 'منجز ✅' },
                { title: 'معالجة البيانات القديمة الناقصة بتسميات صريحة', desc: 'استبدال الفراغات الغامضة بتسميات «غير متوفر» و«غير مسند» لحماية ثقة المستخدم.', status: 'منجز ✅' },
                { title: 'ترقيم صفحات سجل البلاغات بمعدل 5 عناصر', desc: 'منع ثقل الصفحة في الأصول كثيفة الأعطال والاحتفاظ بسياق السجل حتى عند بطء التحميل.', status: 'منجز ✅' },
              ].map((item, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-[#0B1222] border border-[#1A253E] flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="font-bold text-white text-sm">{item.title}</h4>
                    <p className="text-[#8696AE]">{item.desc}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
