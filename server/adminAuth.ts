import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import type { Request } from "express";
import { parse as parseCookieHeader } from "cookie";
import { createHash } from "crypto";
import { adminAccounts, type AdminAccount } from "../drizzle/schema";
import { getDb } from "./db";
import { ENV } from "./_core/env";

export const ADMIN_COOKIE_NAME = "admin_session";
const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24; // 24h, matches cookie Max-Age below

function getSecretKey(): Uint8Array {
  if (!ENV.cookieSecret) {
    throw new Error("JWT_SECRET environment variable is not set");
  }
  return new TextEncoder().encode(ENV.cookieSecret);
}

const isLegacySha256Hash = (hash: string) => /^[a-f0-9]{64}$/i.test(hash);

function legacySha256(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

/**
 * Hash a password using bcrypt.
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * Verify a password against a stored hash.
 * Supports both bcrypt hashes and legacy unsalted SHA-256 hashes
 * (from before the auth hardening fix) so existing admin accounts
 * aren't locked out. Legacy hashes are transparently upgraded to
 * bcrypt by the caller after a successful legacy verification.
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (isLegacySha256Hash(hash)) {
    return legacySha256(password) === hash;
  }
  return bcrypt.compare(password, hash);
}

export function isLegacyHash(hash: string): boolean {
  return isLegacySha256Hash(hash);
}

/**
 * Sign a JWT admin session token.
 */
export async function createAdminSessionToken(admin: Pick<AdminAccount, "id" | "email">): Promise<string> {
  return new SignJWT({ id: admin.id, email: admin.email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_SESSION_MAX_AGE_SECONDS}s`)
    .sign(getSecretKey());
}

/**
 * Verify a JWT admin session token, returning the payload or null.
 */
export async function verifyAdminSessionToken(token: string): Promise<{ id: number; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (typeof payload.id !== "number" || typeof payload.email !== "string") return null;
    return { id: payload.id, email: payload.email };
  } catch {
    return null;
  }
}

/**
 * Resolve the authenticated admin (if any) from an incoming request's
 * admin_session cookie. Re-fetches the account from the DB on every
 * request so deactivation takes effect immediately.
 */
export async function getAdminFromRequest(req: Request): Promise<AdminAccount | null> {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return null;

  const cookies = parseCookieHeader(cookieHeader);
  const token = cookies[ADMIN_COOKIE_NAME];
  if (!token) return null;

  const payload = await verifyAdminSessionToken(token);
  if (!payload) return null;

  const admin = await getAdminById(payload.id);
  if (!admin || !admin.isActive) return null;

  return admin;
}

/**
 * Get admin account by email
 */
export async function getAdminByEmail(email: string) {
  const db = getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(adminAccounts)
    .where(eq(adminAccounts.email, email))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

/**
 * Get admin account by ID
 */
export async function getAdminById(id: number) {
  const db = getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(adminAccounts)
    .where(eq(adminAccounts.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

/**
 * Create a new admin account
 */
export async function createAdmin(email: string, password: string, name?: string) {
  const db = getDb();
  if (!db) throw new Error("Database not available");

  const passwordHash = await hashPassword(password);

  await db.insert(adminAccounts).values({
    email,
    passwordHash,
    name,
    isActive: true,
  });

  return { success: true };
}

/**
 * Get all active admins
 */
export async function getAllAdmins() {
  const db = getDb();
  if (!db) return [];

  return await db.select().from(adminAccounts).where(eq(adminAccounts.isActive, true));
}

/**
 * Update admin last login
 */
export async function updateAdminLastLogin(id: number) {
  const db = getDb();
  if (!db) return null;

  await db
    .update(adminAccounts)
    .set({ lastLogin: new Date() })
    .where(eq(adminAccounts.id, id));
}

/**
 * Update an admin's stored password hash (used to transparently
 * upgrade legacy SHA-256 hashes to bcrypt after a successful login).
 */
export async function updateAdminPasswordHash(id: number, passwordHash: string) {
  const db = getDb();
  if (!db) return null;

  await db
    .update(adminAccounts)
    .set({ passwordHash })
    .where(eq(adminAccounts.id, id));
}

/**
 * Deactivate an admin account
 */
export async function deactivateAdmin(id: number) {
  const db = getDb();
  if (!db) return null;

  await db
    .update(adminAccounts)
    .set({ isActive: false })
    .where(eq(adminAccounts.id, id));

  return { success: true };
}
