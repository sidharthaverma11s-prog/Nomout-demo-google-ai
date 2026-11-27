import crypto from "node:crypto";
import type { NotificationConsentRecord } from "@/lib/notification-consent";
import { getUserById, type PlanType, type UserRecord } from "./store";

const SESSION_COOKIE_NAME = "nomout_session";
const SESSION_TTL_SEC = 60 * 60 * 24 * 7; // 7 days

declare global {
  var __nomoutSessionSecret: string | undefined;
}

function getSessionSecret(): string {
  const envSecret = process.env["SESSION_SECRET"]?.trim();
  if (envSecret && envSecret.length >= 16) return envSecret;
  if (!globalThis.__nomoutSessionSecret) {
    globalThis.__nomoutSessionSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalThis.__nomoutSessionSecret;
}

interface SessionPayload {
  uid: string;
  iat: number;
  exp: number;
}

function signPayload(encodedPayload: string): string {
  return crypto.createHmac("sha256", getSessionSecret()).update(encodedPayload).digest("base64url");
}

export function createSessionToken(userId: string): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    uid: userId,
    iat: now,
    exp: now + SESSION_TTL_SEC,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = signPayload(encoded);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as Partial<SessionPayload>;
    if (typeof parsed.uid !== "string" || typeof parsed.exp !== "number") return null;
    if (Math.floor(Date.now() / 1000) > parsed.exp) return null;
    return parsed as SessionPayload;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | null): Map<string, string> {
  const map = new Map<string, string>();
  if (!cookieHeader) return map;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) map.set(key, val);
  }
  return map;
}

function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get("authorization");
  if (!auth) return null;
  const match = /^Bearer\s+(.+)$/i.exec(auth.trim());
  return match?.[1]?.trim() || null;
}

export function getAuthenticatedUser(request: Request): UserRecord | null {
  const bearer = extractBearerToken(request);
  if (bearer) {
    const payload = verifySessionToken(bearer);
    if (payload) {
      const user = getUserById(payload.uid);
      if (user) return user;
    }
  }

  const cookies = parseCookies(request.headers.get("cookie"));
  const token = cookies.get(SESSION_COOKIE_NAME);
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;
  return getUserById(payload.uid);
}

function isHttpsRequest(request: Request): boolean {
  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto) return forwardedProto === "https";
  if (request.url.startsWith("https://")) return true;

  const host = (
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host") ||
    ""
  ).toLowerCase();
  if (host && !host.startsWith("localhost") && !host.startsWith("127.0.0.1")) {
    return true;
  }
  return false;
}

export function buildSessionCookieHeader(request: Request, userId: string): string {
  const token = createSessionToken(userId);
  if (isHttpsRequest(request)) {
    return `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${SESSION_TTL_SEC}`;
  }
  return `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SEC}`;
}

export function buildClearSessionCookieHeader(request: Request): string {
  if (isHttpsRequest(request)) {
    return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`;
  }
  return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function verifyCsrfRequest(request: Request): boolean {
  const customHeader = request.headers.get("x-requested-with");
  if (customHeader === "NomOut") return true;

  const origin = request.headers.get("origin");
  const expectedHost =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host");
  if (!origin || !expectedHost) return false;
  try {
    return new URL(origin).host === expectedHost;
  } catch {
    return false;
  }
}

export interface PublicUser {
  id: string;
  phone: string;
  name?: string;
  email?: string;
  marketingOptIn?: boolean;
  notificationConsent?: NotificationConsentRecord | null;
  isPaid: boolean;
  plan: PlanType | null;
  subscriptionStatus: string | null;
  currentPeriodEnd: number | null;
  cancelAtPeriodEnd: boolean;
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    phone: user.displayPhone,
    ...(user.name !== undefined ? { name: user.name } : {}),
    ...(user.email !== undefined ? { email: user.email } : {}),
    ...(user.marketingOptIn !== undefined ? { marketingOptIn: user.marketingOptIn } : {}),
    notificationConsent: user.notificationConsent ?? null,
    isPaid: user.isPaid,
    plan: user.plan,
    subscriptionStatus: user.subscriptionStatus ?? null,
    currentPeriodEnd: user.currentPeriodEnd ?? null,
    cancelAtPeriodEnd: Boolean(user.cancelAtPeriodEnd),
  };
}
