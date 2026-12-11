import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const AUTH_TOKEN_COOKIE = "airbnb_session";
const AUTH_USER_ID_COOKIE = "airbnb_user_id";
const AUTH_USER_ID_SIGNATURE_COOKIE = "airbnb_user_id_signature";
const AUTH_TOKEN_MAX_AGE = 60 * 60 * 24 * 7;

export interface AuthSession {
  token: string;
  userId?: number;
}

function getUserIdSignature(userId: number): string {
  const secret = process.env.CYBERSOFT_TOKEN_SECRET?.trim();
  if (!secret) {
    throw new Error(
      "CYBERSOFT_TOKEN_SECRET must be configured to persist the authenticated session.",
    );
  }

  return createHmac("sha256", secret)
    .update(`${AUTH_USER_ID_COOKIE}:${userId}`)
    .digest("base64url");
}

export async function persistToken(
  token: string,
  userId: number,
): Promise<void> {
  const normalizedToken = token.trim();
  if (!normalizedToken) {
    throw new Error("Cannot persist an empty authentication token.");
  }
  if (!Number.isSafeInteger(userId) || userId < 1) {
    throw new Error("Cannot persist an invalid user ID.");
  }

  const cookieStore = await cookies();
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: AUTH_TOKEN_MAX_AGE,
  };
  cookieStore.set(AUTH_TOKEN_COOKIE, normalizedToken, cookieOptions);
  cookieStore.set(AUTH_USER_ID_COOKIE, String(userId), cookieOptions);
  cookieStore.set(
    AUTH_USER_ID_SIGNATURE_COOKIE,
    getUserIdSignature(userId),
    cookieOptions,
  );
}

export async function getAuthToken(): Promise<string | null> {
  const token = (await cookies()).get(AUTH_TOKEN_COOKIE)?.value;
  return token || null;
}

export async function getSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;
  if (!token) {
    return null;
  }

  const rawUserId = cookieStore.get(AUTH_USER_ID_COOKIE)?.value;
  const signature = cookieStore.get(AUTH_USER_ID_SIGNATURE_COOKIE)?.value;
  const userId = rawUserId ? Number(rawUserId) : undefined;
  let validUserId = false;

  if (userId && Number.isSafeInteger(userId) && userId > 0 && signature) {
    const expected = Buffer.from(getUserIdSignature(userId));
    const actual = Buffer.from(signature);
    validUserId =
      actual.length === expected.length && timingSafeEqual(actual, expected);
  }

  return {
    token,
    ...(validUserId ? { userId } : {}),
  };
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_TOKEN_COOKIE);
  cookieStore.delete(AUTH_USER_ID_COOKIE);
  cookieStore.delete(AUTH_USER_ID_SIGNATURE_COOKIE);
}
