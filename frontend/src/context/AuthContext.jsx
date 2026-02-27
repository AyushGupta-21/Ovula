import { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [accessToken, setAT]  = useState(() => localStorage.getItem('at') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (accessToken) localStorage.setItem('at', accessToken);
    else localStorage.removeItem('at');
  }, [accessToken]);

  useEffect(() => {
    const init = async () => {
      if (accessToken) {
        try {
          const { data } = await api.get('/auth/me');
          setUser(data.data.user);
        } catch {
          setAT(null);
        } finally {
          setLoading(false);
        }
      } else {
        try {
          const { data } = await api.post('/auth/refresh');
          setAT(data.data.accessToken);
          setUser(data.data.user);
        } catch {}
        finally { setLoading(false); }
      }
    };
    init();
  }, []); // eslint-disable-line

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAT(data.data.accessToken);
    setUser(data.data.user);
  };

  const register = async (name, email, password) => {
    await api.post('/auth/register', { name, email, password });
    await login(email, password);
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch {}
    setAT(null); setUser(null);
  };

  const updateTokens = (token, newUser) => {
    setAT(token);
    if (newUser) setUser(newUser);
  };

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, logout, register, updateTokens }}>
      {children}
    </AuthContext.Provider>
  );
}
