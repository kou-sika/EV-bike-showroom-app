import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken } from './api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!getToken());

  useEffect(() => {
    if (!getToken()) return;
    api('/me').then(setUser).catch(() => localStorage.removeItem('jk_token')).finally(() => setReady(true));
  }, []);

  const login = async (email, password) => {
    const r = await api('/login', { method: 'POST', body: { email, password } });
    localStorage.setItem('jk_token', r.token);
    setUser(r.user);
    return r.user;
  };
  const logout = async () => {
    try { await api('/logout', { method: 'POST' }); } catch { /* token already invalid */ }
    localStorage.removeItem('jk_token');
    setUser(null);
  };
  return <Ctx.Provider value={{ user, ready, login, logout }}>{children}</Ctx.Provider>;
}
