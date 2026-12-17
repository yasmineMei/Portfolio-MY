import { apiRequest, SESSION_EXPIRED_EVENT } from "@/lib/http";
import type { User } from "@/types";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  /** Remplace le jeton et/ou l'utilisateur (ex. après un changement de mot de passe). */
  updateSession: (session: { token?: string; user?: User }) => void;
  /** Vrai après une réponse 401 : le routeur affiche le message puis renvoie vers /login. */
  sessionExpired: boolean;
  acknowledgeSessionExpired: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

const readStoredUser = (): User | null => {
  try {
    const saved = localStorage.getItem("user");
    return saved ? (JSON.parse(saved) as User) : null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<{ user: User | null; token: string | null }>(
    () => ({ user: readStoredUser(), token: localStorage.getItem("token") }),
  );

  const login = useCallback(async (email: string, password: string) => {
    try {
      const data = await apiRequest<{ token: string; user: User }>("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setAuthState({ user: data.user, token: data.token });
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : "Erreur serveur",
      };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAuthState({ user: null, token: null });
  }, []);

  // Écouté ici, au-dessus du routeur : un 401 reçu avant le premier rendu
  // des routes n'est pas perdu, il reste en attente dans sessionExpired.
  const [sessionExpired, setSessionExpired] = useState(false);
  useEffect(() => {
    const onExpired = () => {
      logout();
      setSessionExpired(true);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
  }, [logout]);
  const acknowledgeSessionExpired = useCallback(() => setSessionExpired(false), []);

  const updateSession = useCallback((session: { token?: string; user?: User }) => {
    setAuthState((prev) => {
      const next = {
        token: session.token ?? prev.token,
        user: session.user ?? prev.user,
      };
      if (next.token) localStorage.setItem("token", next.token);
      if (next.user) localStorage.setItem("user", JSON.stringify(next.user));
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      isAuthenticated: !!authState.token,
      token: authState.token,
      user: authState.user,
      login,
      logout,
      updateSession,
      sessionExpired,
      acknowledgeSessionExpired,
    }),
    [authState, login, logout, updateSession, sessionExpired, acknowledgeSessionExpired],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
