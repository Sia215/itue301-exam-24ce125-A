import { createContext, useContext, useMemo, useState } from 'react';
import { apiFetch } from '../api.js';

const AuthContext = createContext(null);
const SESSION_KEY = 'swiftparcel-session';

function readSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)) ?? null; }
  catch { return null; }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  const login = async (email, password, role) => {
    const res = await apiFetch('/api/v1/auth/login', null, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message ?? 'Login failed.');
    const next = { customer: data.customer, token: data.token, role: data.role };
    localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    setSession(next);
    return next;
  };

  const register = async (name, email, password, role) => {
    const res = await apiFetch('/api/v1/auth/register', null, {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message ?? 'Registration failed.');
    const next = { customer: data.customer, token: data.token, role: data.role };
    localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    setSession(next);
    return next;
  };

  const logout = () => { localStorage.removeItem(SESSION_KEY); setSession(null); };

  const value = useMemo(() => ({
    customer: session?.customer ?? null,
    token: session?.token ?? null,
    role: session?.role ?? null,
    login,
    register,
    logout,
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
