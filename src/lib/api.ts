import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000/api/v1"
});

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export function authHeader(accessToken: string) {
  return { Authorization: `Bearer ${accessToken}` };
}
