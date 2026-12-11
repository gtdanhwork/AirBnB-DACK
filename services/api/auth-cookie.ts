import { createHmac, timingSafeEqual } from "node:crypto";

export const AUTH_TOKEN_COOKIE = "airbnb_session";
export const AUTH_USER_ID_COOKIE = "airbnb_user_id";
export const AUTH_USER_ID_SIGNATURE_COOKIE = "airbnb_user_id_signature";

export function getUserIdSignature(userId: number): string {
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

export function getVerifiedUserId(
  rawUserId: string | undefined,
  signature: string | undefined,
): number | undefined {
  const userId = rawUserId ? Number(rawUserId) : undefined;
  if (!userId || !Number.isSafeInteger(userId) || userId < 1 || !signature) {
    return undefined;
  }

  const expected = Buffer.from(getUserIdSignature(userId));
  const actual = Buffer.from(signature);
  return actual.length === expected.length && timingSafeEqual(actual, expected)
    ? userId
    : undefined;
}
