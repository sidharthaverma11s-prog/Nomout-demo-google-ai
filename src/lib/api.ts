import type {
  NotificationConsentAction,
  NotificationConsentRecord,
} from "@/lib/notification-consent";

export type PlanType = "monthly" | "annual";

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

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// Held strictly in JS memory (never localStorage/sessionStorage) so iframe requests
// always remain authenticated even when third-party cookies are blocked.
let inMemoryAuthToken: string | null = null;

export function setInMemoryAuthToken(token: string | null) {
  inMemoryAuthToken = token;
}

async function requestJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-Requested-With": "NomOut",
      ...(inMemoryAuthToken ? { Authorization: `Bearer ${inMemoryAuthToken}` } : {}),
      ...(init.headers ?? {}),
    },
  });

  let payload: unknown = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok) {
    const msg =
      payload &&
      typeof payload === "object" &&
      "error" in payload &&
      typeof (payload as { error: unknown }).error === "string"
        ? (payload as { error: string }).error
        : `Request failed (${res.status})`;
    throw new ApiError(msg, res.status);
  }

  return payload as T;
}

export async function fetchSession(): Promise<{
  authenticated: boolean;
  user: PublicUser | null;
  token?: string;
}> {
  const res = await requestJson<{
    authenticated: boolean;
    user: PublicUser | null;
    token?: string;
  }>("/api/auth/me", { method: "GET" });
  if (res.authenticated && res.token) {
    inMemoryAuthToken = res.token;
  } else if (!res.authenticated) {
    inMemoryAuthToken = null;
  }
  return res;
}

export async function sendOtp(phone: string): Promise<{
  ok: true;
  phone: string;
  previewCode?: string;
}> {
  return requestJson("/api/auth/send-otp", {
    method: "POST",
    body: JSON.stringify({ phone }),
  });
}

export async function verifyOtp(
  phone: string,
  code: string,
): Promise<{ user: PublicUser; token?: string }> {
  const res = await requestJson<{ user: PublicUser; token?: string }>("/api/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify({ phone, code }),
  });
  if (res.token) {
    inMemoryAuthToken = res.token;
  }
  return res;
}

export async function saveProfile(input: {
  name: string;
  email: string;
  birth?: string;
  anniv?: string;
  optIn?: boolean;
}): Promise<{ user: PublicUser }> {
  return requestJson("/api/auth/profile", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function saveNotificationPreferences(input: {
  passAlerts: boolean;
  offersAndDrops: boolean;
  action: NotificationConsentAction;
  wordingVersion: string;
  exactWording: string;
}): Promise<{ user: PublicUser }> {
  return requestJson("/api/auth/notification-preferences", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function logoutSession(): Promise<void> {
  try {
    await requestJson("/api/auth/logout", { method: "POST" });
  } finally {
    inMemoryAuthToken = null;
  }
}

export async function deleteUserAccount(): Promise<void> {
  try {
    await requestJson("/api/auth/delete-account", { method: "POST" });
  } finally {
    inMemoryAuthToken = null;
  }
}

export async function subscribeDemo(plan: PlanType): Promise<{ user: PublicUser }> {
  return requestJson("/api/subscription/subscribe", {
    method: "POST",
    body: JSON.stringify({ plan }),
  });
}

export async function cancelNomOutPlus(): Promise<{ user: PublicUser }> {
  return requestJson("/api/subscription/cancel", {
    method: "POST",
  });
}
