import crypto from "node:crypto";
import type { NotificationConsentRecord } from "@/lib/notification-consent";

export type PlanType = "monthly" | "annual";

export interface UserRecord {
  id: string;
  phone: string;
  displayPhone: string;
  name?: string;
  email?: string;
  birth?: string;
  anniv?: string;
  marketingOptIn?: boolean;
  notificationConsent?: NotificationConsentRecord;
  isPaid: boolean;
  plan: PlanType | null;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  subscriptionStatus?: string;
  currentPeriodEnd?: number | null;
  cancelAtPeriodEnd?: boolean;
  createdAt: number;
}

interface OtpChallenge {
  phone: string;
  codeHash: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

interface NomOutServerStore {
  usersById: Map<string, UserRecord>;
  userIdByPhone: Map<string, string>;
  userIdByStripeCustomer: Map<string, string>;
  otpByPhone: Map<string, OtpChallenge>;
  processedWebhookEvents: Set<string>;
  otpSalt: string;
}

declare global {
  var __nomoutServerStore: NomOutServerStore | undefined;
}

function getStore(): NomOutServerStore {
  if (!globalThis.__nomoutServerStore) {
    globalThis.__nomoutServerStore = {
      usersById: new Map(),
      userIdByPhone: new Map(),
      userIdByStripeCustomer: new Map(),
      otpByPhone: new Map(),
      processedWebhookEvents: new Set(),
      otpSalt: crypto.randomBytes(32).toString("hex"),
    };
  }
  return globalThis.__nomoutServerStore;
}

export function normalizeCanadaUsPhone(raw: string): { e164: string; display: string } | null {
  const digits = raw.replace(/\D/g, "");
  let tenDigits = "";
  if (digits.length === 10) {
    tenDigits = digits;
  } else if (digits.length === 11 && digits.startsWith("1")) {
    tenDigits = digits.slice(1);
  } else {
    return null;
  }

  return {
    e164: `+1${tenDigits}`,
    display: `+1 (${tenDigits.slice(0, 3)}) ${tenDigits.slice(3, 6)}-${tenDigits.slice(6)}`,
  };
}

function hashOtp(phone: string, code: string): string {
  const store = getStore();
  return crypto.createHmac("sha256", store.otpSalt).update(`${phone}:${code}`).digest("hex");
}

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

export function issueOtpChallenge(
  rawPhone: string,
): { e164: string; display: string; code: string } | null {
  const normalized = normalizeCanadaUsPhone(rawPhone);
  if (!normalized) return null;

  const code = String(crypto.randomInt(100000, 1000000));
  const store = getStore();
  store.otpByPhone.set(normalized.e164, {
    phone: normalized.e164,
    codeHash: hashOtp(normalized.e164, code),
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
    lastSentAt: Date.now(),
  });

  return {
    e164: normalized.e164,
    display: normalized.display,
    code,
  };
}

export function verifyOtpAndGetUser(
  rawPhone: string,
  rawCode: string,
): { ok: true; user: UserRecord } | { ok: false; error: string; status: number } {
  const normalized = normalizeCanadaUsPhone(rawPhone);
  if (!normalized) {
    return { ok: false, error: "Enter a valid 10-digit Canada/US phone number.", status: 400 };
  }

  const code = rawCode.replace(/\D/g, "");
  if (code.length !== 6) {
    return { ok: false, error: "Enter the 6-digit verification code.", status: 400 };
  }

  const store = getStore();
  const challenge = store.otpByPhone.get(normalized.e164);
  if (!challenge) {
    return {
      ok: false,
      error: "No active verification code. Please request a new code.",
      status: 400,
    };
  }

  if (Date.now() > challenge.expiresAt) {
    store.otpByPhone.delete(normalized.e164);
    return {
      ok: false,
      error: "Verification code expired. Please request a new code.",
      status: 400,
    };
  }

  if (challenge.attempts >= OTP_MAX_ATTEMPTS) {
    store.otpByPhone.delete(normalized.e164);
    return {
      ok: false,
      error: "Too many incorrect attempts. Please request a new code.",
      status: 429,
    };
  }

  challenge.attempts += 1;
  const expectedBuf = Buffer.from(challenge.codeHash, "hex");
  const actualBuf = Buffer.from(hashOtp(normalized.e164, code), "hex");
  if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
    return { ok: false, error: "Incorrect verification code.", status: 401 };
  }

  store.otpByPhone.delete(normalized.e164);

  const existingId = store.userIdByPhone.get(normalized.e164);
  if (existingId) {
    const existing = store.usersById.get(existingId);
    if (existing) return { ok: true, user: existing };
  }

  const user: UserRecord = {
    id: `usr_${crypto.randomUUID()}`,
    phone: normalized.e164,
    displayPhone: normalized.display,
    isPaid: false,
    plan: null,
    createdAt: Date.now(),
  };
  store.usersById.set(user.id, user);
  store.userIdByPhone.set(user.phone, user.id);
  return { ok: true, user };
}

export function getUserById(id: string): UserRecord | null {
  return getStore().usersById.get(id) ?? null;
}

export function getUserByStripeCustomerId(customerId: string): UserRecord | null {
  const store = getStore();
  const userId = store.userIdByStripeCustomer.get(customerId);
  if (!userId) return null;
  return store.usersById.get(userId) ?? null;
}

export function linkStripeCustomer(user: UserRecord, customerId: string) {
  const store = getStore();
  user.stripeCustomerId = customerId;
  store.userIdByStripeCustomer.set(customerId, user.id);
}

export function deleteUser(userId: string) {
  const store = getStore();
  const user = store.usersById.get(userId);
  if (!user) return;
  store.usersById.delete(userId);
  store.userIdByPhone.delete(user.phone);
  if (user.stripeCustomerId) {
    store.userIdByStripeCustomer.delete(user.stripeCustomerId);
  }
}

export function hasProcessedWebhookEvent(eventId: string): boolean {
  return getStore().processedWebhookEvents.has(eventId);
}

export function markWebhookEventProcessed(eventId: string) {
  getStore().processedWebhookEvents.add(eventId);
}

export function clearStoreForTests() {
  globalThis.__nomoutServerStore = undefined;
}
