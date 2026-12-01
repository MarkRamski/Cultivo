// Sessão do usuário — mantém a API e a tela de login em um só lugar.
//
// Fluxo:
//   1. Ao montar, tenta ler a sessão salva no aparelho (AsyncStorage).
//   2. Se houver token, revalida no servidor (GET /api/auth/me).
//   3. Token expirado (401) → desloga; API fora do ar → mantém a sessão local.
//
// Uso:
//   const { user, signIn, signOut } = useAuth();

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as api from "./api";
import { ApiError, SessionUser } from "./api";

const STORAGE_KEY = "cultivo.session.v1";

type SignUpInput = {
  name: string;
  email: string;
  password: string;
  neighborhood?: string;
  address?: string;
};

type AuthContextValue = {
  /** Usuário logado (null quando deslogado) */
  user: SessionUser | null;
  /** false enquanto a sessão salva ainda está sendo carregada */
  ready: boolean;
  /** Mensagem de erro da última tentativa de entrar/cadastrar */
  error: string | null;
  clearError: () => void;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (input: SignUpInput) => Promise<boolean>;
  signOut: () => Promise<void>;
  /** Atualiza dados do perfil no servidor e no estado local */
  updateUser: (patch: Partial<SessionUser>) => Promise<boolean>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const persist = useCallback((sessionUser: SessionUser, token: string | null) => {
    api.setSessionToken(token);
    setUser(sessionUser);
    if (token) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ user: sessionUser, token })).catch(() => {});
    }
  }, []);

  const clearSession = useCallback(() => {
    api.setSessionToken(null);
    setUser(null);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  }, []);

  // Restaura a sessão salva
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const saved = JSON.parse(raw) as { user?: SessionUser; token?: string };
        if (!saved?.user) return;

        if (!cancelled) persist(saved.user, saved.token ?? null);
        try {
          const { user: fresh } = await api.me();
          if (!cancelled) persist(fresh, saved.token ?? null);
        } catch (e) {
          // 401 = sessão expirada. Falha de rede = mantém a sessão local.
          if (e instanceof ApiError && e.status === 401 && !cancelled) clearSession();
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [persist, clearSession]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      setError(null);
      try {
        const { user: u, token } = await api.login(email.trim(), password);
        persist(u, token);
        return true;
      } catch (e) {
        setError(e instanceof ApiError ? e.message : "Não foi possível conectar à API.");
        return false;
      }
    },
    [persist]
  );

  const signUp = useCallback(
    async (input: SignUpInput) => {
      setError(null);
      if (!input.name?.trim() || !input.email?.trim() || !input.password) {
        setError("Preencha nome, e-mail e senha.");
        return false;
      }
      try {
        const { user: u, token } = await api.register({
          name: input.name.trim(),
          email: input.email.trim(),
          password: input.password,
          neighborhood: input.neighborhood?.trim() || undefined,
          address: input.address?.trim() || undefined,
        });
        persist(u, token);
        return true;
      } catch (e) {
        setError(e instanceof ApiError ? e.message : "Não foi possível conectar à API.");
        return false;
      }
    },
    [persist]
  );

  const signOut = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // A sessão local sai de qualquer forma.
    }
    clearSession();
  }, [clearSession]);

  const updateUser = useCallback(
    async (patch: Partial<SessionUser>) => {
      if (!user) return false;
      try {
        const { user: updated } = await api.updateProfile(user.id, patch);
        persist(updated, api.getSessionToken());
        return true;
      } catch (e) {
        setError(e instanceof ApiError ? e.message : "Não foi possível salvar.");
        return false;
      }
    },
    [user, persist]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      error,
      clearError: () => setError(null),
      signIn,
      signUp,
      signOut,
      updateUser,
    }),
    [user, ready, error, signIn, signUp, signOut, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>.");
  return ctx;
}

export const ROLE_LABELS: Record<string, string> = {
  customer: "Cliente",
  columnist: "Colunista",
  driver: "Entregador",
  admin: "Administrador",
};
