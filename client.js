import axios from 'axios';
import { useState, useEffect, useCallback } from 'react';
const api = axios.create({ baseURL: '/api', withCredentials: true });
export default api;
export const errMsg = (e) => e.response?.data?.error || 'Cannot reach the server. Is the backend running?';
api.interceptors.response.use(undefined, (e) => {
  if (e.response?.status === 401 && !e.config.url.startsWith('/auth/')) window.dispatchEvent(new Event('de:unauthorized'));
  return Promise.reject(e);
});
// GET with loading/error state. Pass null to skip.
export function useApi(url) {
  const [s, set] = useState({ url: null, data: null, error: '' });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!url) return;
    let live = true;
    api.get(url).then((r) => live && set({ url, data: r.data, error: '' })).catch((e) => live && set({ url, data: null, error: errMsg(e) }));
    return () => { live = false; };
  }, [url, n]);
  const reload = useCallback(() => setN((x) => x + 1), []);
  const fresh = s.url === url;
  return { data: fresh ? s.data : null, error: fresh ? s.error : '', loading: !!url && !fresh, reload };
}
