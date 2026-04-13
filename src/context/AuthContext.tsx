import { useEffect, useMemo, useState } from "react";
import { api, type AuthTokens } from "../lib/api";
import { clearAuth, loadAuth, saveAuth } from "../lib/storage";
import { AuthContext, type AuthContextValue } from "./AuthContextDef";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [tokens, setTokens] = useState<AuthTokens | null>(loadAuth());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      const persisted = loadAuth();
      if (!persisted?.refreshToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.post("/auth/refresh", { refreshToken: persisted.refreshToken });
        const nextTokens: AuthTokens = {
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken
        };
        setTokens(nextTokens);
        saveAuth(nextTokens);
      } catch {
        setTokens(null);
        clearAuth();
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      tokens,
      loading,
      isAuthenticated: Boolean(tokens?.accessToken),
      async login(email, password) {
        const response = await api.post("/auth/login", { email, password });
        const nextTokens: AuthTokens = {
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken
        };
        setTokens(nextTokens);
        saveAuth(nextTokens);
      },
      async register(username, email, password) {
        const response = await api.post("/auth/register", { username, email, password });
        const nextTokens: AuthTokens = {
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken
        };
        setTokens(nextTokens);
        saveAuth(nextTokens);
      },
      async logout() {
        if (tokens?.accessToken && tokens?.refreshToken) {
          try {
            await api.post(
              "/auth/logout",
              { refreshToken: tokens.refreshToken },
              { headers: { Authorization: `Bearer ${tokens.accessToken}` } }
            );
          } catch {
            // no-op
          }
        }
        setTokens(null);
        clearAuth();
      },
      hardLogout() {
        setTokens(null);
        clearAuth();
      }
    }),
    [loading, tokens]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
