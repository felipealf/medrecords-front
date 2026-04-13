import type { AuthTokens } from "./api";

const KEY = "medrecords_auth";

export function saveAuth(tokens: AuthTokens) {
  localStorage.setItem(KEY, JSON.stringify(tokens));
}

export function loadAuth(): AuthTokens | null {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthTokens;
  } catch {
    return null;
  }
}

export function clearAuth() {
  localStorage.removeItem(KEY);
}
