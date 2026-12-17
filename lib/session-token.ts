import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { findUserById, type User } from "@/lib/users";

export const SESSION_COOKIE = "crystal_session";
export const SESSION_MAX_AGE = 60 * 60 * 8; // 8 hours, in seconds

function sign(payload: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("SESSION_SECRET is not set. See .env.example.");
  }
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

/** Token format: userId.expiresAt.signature */
export function createSessionToken(userId: string) {
  const payload = `${userId}.${Date.now() + SESSION_MAX_AGE * 1000}`;
  return `${payload}.${sign(payload)}`;
}

/** Returns the user only when the signature is valid and the session has not expired. */
export function readSessionToken(token: string | undefined): User | null {
  const [userId, expiresAt, signature] = token?.split(".") ?? [];
  if (!userId || !expiresAt || !signature) return null;

  const expected = Buffer.from(sign(`${userId}.${expiresAt}`));
  const received = Buffer.from(signature);
  if (
    expected.length !== received.length ||
    !timingSafeEqual(expected, received) ||
    Number(expiresAt) < Date.now()
  ) {
    return null;
  }

  return findUserById(userId) ?? null;
}
