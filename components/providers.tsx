'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { signIn, signOut } from 'next-auth/react';
import type { Locale, SessionUser, ThemeMode, UserRole } from '@/lib/types';

interface AppContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
  user: SessionUser | null;
  authReady: boolean;
  authLoading: boolean;
  switchDemoRole: (role: UserRole) => Promise<SessionUser | null>;
  loginWithCredentials: (
    email: string,
    password: string
  ) => Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }>;
  registerAccount: (payload: {
    email: string;
    password: string;
    nameAr: string;
    nameEn?: string;
    phone: string;
    role: 'CLINIC_OWNER' | 'PATIENT';
  }) => Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }>;
  logout: () => Promise<void>;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('ar');
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const applyLocaleToDom = useCallback((next: Locale) => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
      document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
    }
  }, []);

  const applyThemeToDom = useCallback((next: ThemeMode) => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', next === 'dark');
    }
  }, []);

  useEffect(() => {
    applyLocaleToDom(locale);
  }, [locale, applyLocaleToDom]);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme, applyThemeToDom]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const savedLocale = window.localStorage.getItem('medflow_locale');
        if (savedLocale === 'ar' || savedLocale === 'en') {
          setLocaleState(savedLocale);
        }
        const savedTheme = window.localStorage.getItem('medflow_theme');
        if (savedTheme === 'dark' || savedTheme === 'light') {
          setThemeState(savedTheme);
        }
      } catch {
        // Ignore storage read restrictions
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session-token')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.authenticated && data?.user) {
          setUser(data.user);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setAuthReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const setLocale = useCallback(
    (next: Locale) => {
      setLocaleState(next);
      applyLocaleToDom(next);
      try {
        window.localStorage.setItem('medflow_locale', next);
      } catch {}
    },
    [applyLocaleToDom]
  );

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'ar' ? 'en' : 'ar');
  }, [locale, setLocale]);

  const setTheme = useCallback(
    (next: ThemeMode) => {
      setThemeState(next);
      applyThemeToDom(next);
      try {
        window.localStorage.setItem('medflow_theme', next);
      } catch {}
    },
    [applyThemeToDom]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  }, [theme, setTheme]);

  const switchDemoRole = useCallback(async (role: UserRole): Promise<SessionUser | null> => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/session-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'demo', role }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      setUser(data.user);
      setAuthToken(data.token);

      // Sync NextAuth cookie session in background without redirecting
      signIn('credentials', {
        demoRole: role,
        redirect: false,
      }).catch(() => {});

      return data.user as SessionUser;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const loginWithCredentials = useCallback(
    async (
      email: string,
      password: string
    ): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> => {
      setAuthLoading(true);
      try {
        const res = await fetch('/api/auth/session-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mode: 'credentials', email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'INVALID_CREDENTIALS' };
        }
        setUser(data.user);
        setAuthToken(data.token);

        signIn('credentials', {
          email,
          password,
          redirect: false,
        }).catch(() => {});

        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'NETWORK_ERROR' };
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  const registerAccount = useCallback(
    async (payload: {
      email: string;
      password: string;
      nameAr: string;
      nameEn?: string;
      phone: string;
      role: 'CLINIC_OWNER' | 'PATIENT';
    }): Promise<{ ok: true; user: SessionUser } | { ok: false; error: string }> => {
      setAuthLoading(true);
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'REGISTRATION_FAILED' };
        }
        setUser(data.user);
        setAuthToken(data.token);
        return { ok: true, user: data.user };
      } catch {
        return { ok: false, error: 'NETWORK_ERROR' };
      } finally {
        setAuthLoading(false);
      }
    },
    []
  );

  const logout = useCallback(async () => {
    setUser(null);
    setAuthToken(null);
    try {
      await signOut({ redirect: false });
    } catch {}
  }, []);

  const authFetch = useCallback(
    (input: string, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      if (authToken) {
        headers.set('Authorization', `Bearer ${authToken}`);
      }
      return fetch(input, { ...init, headers });
    },
    [authToken]
  );

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        theme,
        setTheme,
        toggleTheme,
        user,
        authReady,
        authLoading,
        switchDemoRole,
        loginWithCredentials,
        registerAccount,
        logout,
        authFetch,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProviders');
  }
  return ctx;
}
