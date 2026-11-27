import type { PlanType, UserRecord } from "./store";

export function parsePlan(value: unknown): PlanType | null {
  if (value === "monthly" || value === "annual") return value;
  return null;
}

export function computeNextRenewalDateMs(plan: PlanType, fromMs = Date.now()): number {
  const next = new Date(fromMs);
  if (plan === "annual") {
    next.setFullYear(next.getFullYear() + 1);
  } else {
    next.setMonth(next.getMonth() + 1);
  }
  return next.getTime();
}

export function subscribeDemoForUser(user: UserRecord, plan: PlanType): UserRecord {
  user.isPaid = true;
  user.plan = plan;
  user.subscriptionStatus = "active";
  user.currentPeriodEnd = computeNextRenewalDateMs(plan);
  user.cancelAtPeriodEnd = false;
  return user;
}

export function cancelDemoSubscriptionForUser(user: UserRecord): UserRecord | null {
  if (!user.isPaid) return null;
  user.cancelAtPeriodEnd = true;
  if (!user.currentPeriodEnd) {
    user.currentPeriodEnd = computeNextRenewalDateMs(user.plan ?? "monthly");
  }
  return user;
}
