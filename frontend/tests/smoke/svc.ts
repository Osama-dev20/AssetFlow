import { setHandler } from './api.js';
import { getDashboardOverview, getRecentActivity, getAssetIssues, isRouteMissing } from '../../src/services/sprint5';
let fails = 0;
const t = async (name: string, fn: () => Promise<void>) => { try { await fn(); console.log('ok   ' + name); } catch (e: any) { fails++; console.log('FAIL ' + name + ' → ' + e.message); } };
const eq = (a: any, b: any) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(JSON.stringify(a) + ' != ' + JSON.stringify(b)); };
const rejects = async (p: Promise<any>) => { try { await p; } catch (e) { return e as Error; } throw new Error('expected rejection'); };

await t('overview: wrapped data + zeros are valid', async () => {
  setHandler(async () => ({ data: { total_assets: 0, total_issues: '7', active_work_orders: 2, completed_work_orders: 0 } }));
  eq(await getDashboardOverview(), { totalAssets: 0, totalIssues: 7, activeWorkOrders: 2, completedWorkOrders: 0 });
});
await t('overview: flat payload', async () => {
  setHandler(async () => ({ total_assets: 4, total_issues: 1, active_work_orders: 1, completed_work_orders: 3 }));
  eq((await getDashboardOverview()).totalAssets, 4);
});
await t('overview: missing field is an error, not a silent 0', async () => {
  setHandler(async () => ({ data: { total_assets: 4 } }));
  await rejects(getDashboardOverview());
});
await t('overview: negative / NaN rejected', async () => {
  setHandler(async () => ({ data: { total_assets: -1, total_issues: 1, active_work_orders: 1, completed_work_orders: 1 } }));
  await rejects(getDashboardOverview());
});
await t('isRouteMissing: 404/405 yes, 403/500/network no', async () => {
  eq([isRouteMissing(new Error('404: x')), isRouteMissing(new Error('405: x')), isRouteMissing(new Error('403: x')), isRouteMissing(new Error('500: x')), isRouteMissing(new Error('Failed to fetch')), isRouteMissing('404: x')], [true, true, false, false, false, false]);
});
await t('recent activity: documented events only, newest first, no updated_at inference', async () => {
  setHandler(async () => ({ data: [
    { id: 1, type: 'issue_created', created_at: '2026-10-27T10:00:00Z', issue_id: 5 },
    { id: 2, type: 'work_order_completed', completed_at: '2026-10-28T09:00:00Z', work_order_id: 9 },
    { id: 3, type: 'issue_updated', updated_at: '2026-10-29T09:00:00Z' },
    { id: 4, type: 'work_order_completed', updated_at: '2026-10-30T09:00:00Z' },
  ] }));
  const ev = await getRecentActivity();
  eq(ev.map(e => e.id), ['2', '1']);
});
await t('pagination: foreign host / non-api path rejected', async () => {
  setHandler(async (e: string) => ({ data: [], endpoint: e }));
  const ok: any = await getAssetIssues('5', 'http://localhost:8000/api/assets/5/issues?cursor=abc');
  eq(ok.endpoint, '/api/assets/5/issues?cursor=abc');
  await rejects(Promise.resolve().then(() => getAssetIssues('5', 'https://evil.example/api/assets/5/issues?cursor=abc')));
  await rejects(Promise.resolve().then(() => getAssetIssues('5', 'http://localhost:8000/admin?x=1')));
});
process.exitCode = fails ? 1 : 0;
