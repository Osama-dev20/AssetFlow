import { useEffect, useState } from 'react';
import type { CursorPage } from '../services/sprint5';
export function useRemotePage<T>(id: string, fetchPage: (id: string, next?: string, signal?: AbortSignal) => Promise<CursorPage<T>>) {
  const [request, setRequest] = useState<{id: string; url?: string; retry: number}>({id, retry: 0});
  const [result, setResult] = useState<{id: string; page?: CursorPage<T>; error?: string; loading: boolean}>({id, loading: true});
  const url = request.id === id ? request.url : undefined;
  useEffect(() => {
    if (!id) return;
    const c = new AbortController();
    setResult(r => ({id, page: r.id === id ? r.page : undefined, loading: true}));
    fetchPage(id, url, c.signal).then(page => {
      if (!Array.isArray(page.data)) throw new Error('Invalid history response');
      if (!c.signal.aborted) setResult({id, page, loading: false});
    }).catch(e => { if (!c.signal.aborted) setResult(r => ({...r, error: String(e), loading: false})); });
    return () => c.abort();
  }, [id, url, request.retry, fetchPage]);
  const current: typeof result = result.id === id ? result : {id, loading: true};
  return {...current, go: (url: string) => setRequest(r => ({id, url, retry: r.retry+1})), retry: () => setRequest(r => ({id, url, retry: r.retry+1}))};
}
