import { createContext } from "react";
import type { AuthTokens } from "../lib/api";

export type AuthContextValue = {
  tokens: AuthTokens | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hardLogout: () => void;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
