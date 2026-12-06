import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { login_service, register_service } from '../Services/Auth';
import { API_ROOT } from '../config/api';

const AuthContext = createContext(null);

// Unified key — works for both old and new sessions
const STORAGE_KEY = 'travel_auth';

function safeJsonParse(raw, fallback) {
  try {
    const v = JSON.parse(raw);
    return v ?? fallback;
  } catch {
    return fallback;
  }
}

function readFromStorage() {
  try {
    // Try primary key first, then fallback to v2 key (migration)
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('travel_auth_v2');
    const parsed = safeJsonParse(raw, { token: null, user: null });
    // Migrate: save under primary key and remove old key
    if (parsed?.token) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      localStorage.removeItem('travel_auth_v2');
    }
    return parsed;
  } catch {
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => readFromStorage());
  const [checkingAuth, setCheckingAuth] = useState(Boolean(auth?.token));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
    } catch {}
  }, [auth]);

  useEffect(() => {
    let cancelled = false;

    async function validateStoredToken() {
      if (!auth?.token) {
        setCheckingAuth(false);
        return;
      }

      try {
        const response = await fetch(`${API_ROOT}/auth/me`, {
          headers: { Authorization: `Bearer ${auth.token}` },
        });

        if (!cancelled && !response.ok) {
          setAuth({ token: null, user: null });
        }
      } catch {
        // Keep the local session if the backend is temporarily unreachable.
      } finally {
        if (!cancelled) setCheckingAuth(false);
      }
    }

    validateStoredToken();

    return () => {
      cancelled = true;
    };
  }, [auth?.token]);

  const value = useMemo(() => {
    const isLoggedIn = Boolean(auth?.token);
    const isAdmin = auth?.user?.role === 'admin';

    const signOut = () => {
      setAuth({ token: null, user: null });
      try {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem('travel_auth_v2');
      } catch {}
    };

    // Single login — server auto-detects role
    const signIn = async (email, password) => {
      try {
        const result = await login_service(email, password);
        if (result.status === 200 || result.status === 201) {
          const { token, user } = result.data;
          setAuth({ token, user });
          return { success: true, isAdmin: user.role === 'admin', user };
        }
        return { success: false, message: 'Login failed' };
      } catch (error) {
        const raw = error?.response?.data?.message;
        const message = Array.isArray(raw) ? raw.join(' ') : raw || 'Invalid email or password';
        return { success: false, message };
      }
    };

    const signUp = async (name, email, password) => {
      try {
        const result = await register_service(name, email, password);
        if (result.status === 200 || result.status === 201) {
          const { token, user } = result.data;
          setAuth({ token, user });
          // No JWT until email is verified — user signs in after verification
          return {
            success: true,
            user,
          };
        }
        return { success: false, message: 'Registration failed' };
      } catch (error) {
        const message =
          error?.response?.data?.message || 'Registration failed. Try again.';
        return { success: false, message };
      }
    };

    const authFetch = (url, options = {}) => {
      const headers = {
        ...(options.headers || {}),
        ...(auth?.token ? { Authorization: `Bearer ${auth.token}` } : {}),
      };
      return fetch(url, { ...options, headers });
    };

    // console.log('AuthContext value:', { auth });

    return {
      token: auth?.token,
      user: auth?.user,
      isLoggedIn,
      isAdmin,
      checkingAuth,
      signIn,
      signUp,
      signOut,
      authFetch,
    };
  }, [auth, checkingAuth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
