/* eslint-disable react-refresh/only-export-components */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await api('/api/auth/me');
      if (res.ok && res.data?.loggedIn) {
        const nextUser = {
          id: res.data.id || null,
          username: res.data.username,
          email: res.data.email,
          role: res.data.role || 'customer',
          avatar: res.data.avatar || '',
          created_at: res.data.created_at || null,
        };
        setUser(nextUser);
        return nextUser;
      }
      setUser(null);
      return null;
    } catch {
      return null;
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api('/api/auth/me')
      .then((res) => {
        if (!active) return;
        if (res.ok && res.data?.loggedIn) {
          setUser({
            id: res.data.id || null,
            username: res.data.username,
            email: res.data.email,
            role: res.data.role || 'customer',
            avatar: res.data.avatar || '',
            created_at: res.data.created_at || null,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const logout = async () => {
    await api('/api/auth/logout', {}).catch(() => {});
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, logout, ready, refreshAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
