"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * Demo auth (frontend only). No password is stored or checked here:
 * the real check will happen on the backend (JWT) later.
 */
export interface AuthUser {
  name: string;
  email: string;
  agency: string;
  phone?: string;
  role: "Owner" | "Manager" | "Agent";
}

interface Auth {
  user: AuthUser | null;
  ready: boolean;
  login: (email: string) => Promise<AuthUser>;
  signup: (u: Omit<AuthUser, "role">) => Promise<AuthUser>;
  logout: () => void;
}

const SESSION_KEY = "crm-auth-v1";
const ACCOUNTS_KEY = "crm-accounts-v1";
const AuthContext = createContext<Auth | null>(null);

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable: session lasts until reload
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function nameFromEmail(email: string) {
  const base = email.split("@")[0]?.replace(/[._-]+/g, " ") ?? "Agent";
  return base.replace(/\b\w/g, (c) => c.toUpperCase());
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(read<AuthUser>(SESSION_KEY));
    setReady(true);
  }, []);

  const startSession = useCallback((u: AuthUser) => {
    write(SESSION_KEY, u);
    setUser(u);
    return u;
  }, []);

  const auth = useMemo<Auth>(
    () => ({
      user,
      ready,
      login: async (email) => {
        await wait(900); // feels like a real request
        const accounts = read<AuthUser[]>(ACCOUNTS_KEY) ?? [];
        const found = accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());
        return startSession(found ?? { name: nameFromEmail(email), email, agency: "My Insurance Agency", role: "Owner" });
      },
      signup: async (u) => {
        await wait(1100);
        const account: AuthUser = { ...u, role: "Owner" };
        const accounts = (read<AuthUser[]>(ACCOUNTS_KEY) ?? []).filter((a) => a.email.toLowerCase() !== u.email.toLowerCase());
        write(ACCOUNTS_KEY, [...accounts, account]);
        return startSession(account);
      },
      logout: () => {
        write(SESSION_KEY, null);
        setUser(null);
      },
    }),
    [user, ready, startSession]
  );

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const a = useContext(AuthContext);
  if (!a) throw new Error("useAuth must be used inside AuthProvider");
  return a;
}

export const PUBLIC_ROUTES = ["/login", "/signup", "/logout"];
