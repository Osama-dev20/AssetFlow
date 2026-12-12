# Smoke tests (بدون متصفح)

تتحقق من الصفحات والمنطق الجديد في v5 دون تشغيل Vite أو Laravel:

- `run.tsx` — يرسم TechHomePage وTechAssetsPage وReporterHomePage عبر `react-dom/server` ببيانات تجريبية، ويفحص مصفوفة الصلاحيات (`canAccessPage`).
- `svc.ts` — يختبر `services/sprint5.ts` (قراءة الملخص، 404/405، رفض روابط الترقيم الغريبة، الأنشطة الموثّقة فقط).

التشغيل (بعد `npm install` في مجلد frontend):

    cd tests/smoke
    node build.mjs  && node out.mjs      # الصفحات والصلاحيات
    node build2.mjs && node svc.mjs      # طبقة Sprint 5

الأيقونات والصوت والسياق مستبدلة بـ stubs (lucide.js / sound.js / ctx.js / api.js).
