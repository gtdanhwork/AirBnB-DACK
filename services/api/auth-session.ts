import "server-only";

import { cookies } from "next/headers";

const AUTH_TOKEN_COOKIE = "airbnb_session";
const AUTH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7;

export interface AuthSession {
  token: string;
}

export async function persistToken(token: string): Promise<void> {
  const normalizedToken = token.trim();
  if (!normalizedToken) {
    throw new Error("Cannot persist an empty authentication token.");
  }

  const cookieStore = await cookies();
  cookieStore.set(AUTH_TOKEN_COOKIE, normalizedToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: AUTH_TOKEN_MAX_AGE,
  });
}

export async function getAuthToken(): Promise<string | null> {
  const token = (await cookies()).get(AUTH_TOKEN_COOKIE)?.value;
  return token || null;
}

export async function getSession(): Promise<AuthSession | null> {
  const token = await getAuthToken();
  return token ? { token } : null;
}

export async function logout(): Promise<void> {
  (await cookies()).delete(AUTH_TOKEN_COOKIE);
}
