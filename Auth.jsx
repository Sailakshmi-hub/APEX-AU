import { createContext, useContext, useEffect, useState } from 'react';
import api, { errMsg } from '../api/client';
const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);
export const homeFor = (u) => (u?.role === 'admin' ? '/admin' : u?.role === 'organizer' ? '/organizer' : '/bookings');

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    api.get('/auth/me').then((r) => setUser(r.data)).catch(() => {}).finally(() => setReady(true));
    const out = () => setUser(null);
    window.addEventListener('de:unauthorized', out);
    return () => window.removeEventListener('de:unauthorized', out);
  }, []);
  const start = async (path, body) => {
    try { const { data } = await api.post(path, body); setUser(data); return { user: data }; } catch (e) { return { error: errMsg(e) }; }
  };
  const value = {
    user, ready, setUser,
    login: (b) => start('/auth/login', b),
    signup: (b) => start('/auth/register', b),
    logout: async () => { try { await api.post('/auth/logout'); setUser(null); return true; } catch (e) { window.alert('Logout failed. ' + errMsg(e)); return false; } },
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
