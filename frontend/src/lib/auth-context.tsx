"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { api } from "./api";
import type { User } from "./types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    email: string;
    password: string;
    fullName: string;
    university: string;
  }) => Promise<User>;
  logout: () => void;
  isAdmin: boolean;
}

// Use localStorage so session survives tab close/refresh
// Falls back gracefully if storage is unavailable
function storage() {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
}

function readStorage(key: string): string | null {
  return storage()?.getItem(key) ?? null;
}
function writeStorage(key: string, value: string) {
  storage()?.setItem(key, value);
}
function removeStorage(key: string) {
  storage()?.removeItem(key);
}

const TOKEN_KEY = "bb_token";
const USER_KEY = "bb_user";

// Keep api.ts token in sync with localStorage — re-exported for convenience
export { setToken } from "./api";

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const hydrate = useCallback(async () => {
    const token = readStorage(TOKEN_KEY);
    const stored = readStorage(USER_KEY);

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    // Optimistically set stored user so UI doesn't flash empty
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        setUser(null);
      }
    }

    // Re-validate token with backend
    try {
      const profile = await api.auth.me();
      setUser(profile);
      writeStorage(USER_KEY, JSON.stringify(profile));
    } catch {
      // Token expired or invalid — clear everything
      removeStorage(TOKEN_KEY);
      removeStorage(USER_KEY);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Defer hydration so the initial render isn't immediately replaced by
    // synchronous setState calls from the auth provider.
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void hydrate();
    });
    return () => {
      active = false;
    };
  }, [hydrate]);

  const login = useCallback(async (email: string, password: string) => {
    const result = await api.auth.login({ email, password });
    writeStorage(TOKEN_KEY, result.token);
    writeStorage(USER_KEY, JSON.stringify(result.user));
    setUser(result.user);
    return result.user;
  }, []);

  const register = useCallback(
    async (payload: {
      email: string;
      password: string;
      fullName: string;
      university: string;
    }) => {
      const result = await api.auth.register(payload);
      writeStorage(TOKEN_KEY, result.token);
      writeStorage(USER_KEY, JSON.stringify(result.user));
      setUser(result.user);
      return result.user;
    },
    [],
  );

  const logout = useCallback(() => {
    removeStorage(TOKEN_KEY);
    removeStorage(USER_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      isAdmin: user?.role === "admin",
    }),
    [user, loading, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
