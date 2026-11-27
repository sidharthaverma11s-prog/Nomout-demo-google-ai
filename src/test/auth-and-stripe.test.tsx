import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import NomOutApp from "@/components/NomOutApp";
import Legal from "@/components/Legal";
import { restaurants } from "@/data/restaurants";
import { ActivePassScreen } from "@/screens/ActivePassScreen";
import { CheckoutScreen } from "@/screens/CheckoutScreen";
import { PaywallScreen } from "@/screens/PaywallScreen";
import { DashboardScreen } from "@/screens/DashboardScreen";
import { SettingsScreen } from "@/screens/SettingsScreen";
import { clearStoreForTests, issueOtpChallenge, verifyOtpAndGetUser } from "@/server/store";
import { createSessionToken, getAuthenticatedUser } from "@/server/session";
import { cancelDemoSubscriptionForUser, subscribeDemoForUser } from "@/server/subscription";

describe("Guest sign-in gate, demo subscription, and cancellation flow", () => {
  beforeEach(() => {
    clearStoreForTests();
    sessionStorage.clear();
    sessionStorage.setItem("nomout.location.prompted", "true");
    vi.restoreAllMocks();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ authenticated: false, user: null }),
      })),
    );
  });

  it("sends an unauthenticated visitor tapping Upgrade to sign-in first instead of Paywall", async () => {
    render(<NomOutApp />);

    fireEvent.click(screen.getByRole("button", { name: /browse as guest/i }));
    const upgradeBtn = await screen.findByRole("button", { name: /upgrade to nomout\+/i });
    fireEvent.click(upgradeBtn);

    expect(await screen.findByText(/enter your phone/i)).toBeInTheDocument();
    expect(screen.getByText(/sign in first to upgrade to nomout\+/i)).toBeInTheDocument();
    expect(screen.queryByText(/dine like a vip every night/i)).not.toBeInTheDocument();
  });

  it("requires sign-in when a guest taps Subscribe on PaywallScreen", () => {
    const onRequireSignIn = vi.fn();
    const onSubscribed = vi.fn();

    render(
      <PaywallScreen
        isGuest={true}
        onBack={vi.fn()}
        onRequireSignIn={onRequireSignIn}
        onSubscribed={onSubscribed}
      />,
    );

    const subscribeBtn = screen.getByRole("button", { name: /sign in to subscribe/i });
    fireEvent.click(subscribeBtn);

    expect(onRequireSignIn).toHaveBeenCalledTimes(1);
    expect(onSubscribed).not.toHaveBeenCalled();
  });

  it("activates NomOut+ in demo mode for signed-in users with a real future renewal date", () => {
    const otp = issueOtpChallenge("4165550101");
    expect(otp).not.toBeNull();
    const auth = verifyOtpAndGetUser("4165550101", otp!.code);
    expect(auth.ok).toBe(true);
    if (!auth.ok) return;

    const user = auth.user;
    expect(user.isPaid).toBe(false);

    const beforeMs = Date.now();
    const updatedMonthly = subscribeDemoForUser(user, "monthly");
    expect(updatedMonthly.isPaid).toBe(true);
    expect(updatedMonthly.plan).toBe("monthly");
    expect(updatedMonthly.subscriptionStatus).toBe("active");
    expect(updatedMonthly.cancelAtPeriodEnd).toBe(false);
    expect(updatedMonthly.currentPeriodEnd).toBeGreaterThan(beforeMs);

    const updatedAnnual = subscribeDemoForUser(user, "annual");
    expect(updatedAnnual.isPaid).toBe(true);
    expect(updatedAnnual.plan).toBe("annual");
    expect(updatedAnnual.currentPeriodEnd).toBeGreaterThan(beforeMs + 1000 * 60 * 60 * 24 * 300);
  });

  it("authenticates signed-in users via Bearer token even when browser cookies are blocked", () => {
    const otp = issueOtpChallenge("4165550404");
    const auth = verifyOtpAndGetUser("4165550404", otp!.code);
    expect(auth.ok).toBe(true);
    if (!auth.ok) return;

    const token = createSessionToken(auth.user.id);
    const reqWithoutCookies = new Request("https://example.com/api/subscription/subscribe", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const resolved = getAuthenticatedUser(reqWithoutCookies);
    expect(resolved?.id).toBe(auth.user.id);
    expect(resolved?.isPaid).toBe(false);
  });

  it("cancels NomOut+ in demo mode while preserving benefits until period end", () => {
    const otp = issueOtpChallenge("4165550505");
    const auth = verifyOtpAndGetUser("4165550505", otp!.code);
    expect(auth.ok).toBe(true);
    if (!auth.ok) return;
    const user = auth.user;

    expect(cancelDemoSubscriptionForUser(user)).toBeNull();

    subscribeDemoForUser(user, "monthly");
    const renewalEnd = user.currentPeriodEnd;
    const canceled = cancelDemoSubscriptionForUser(user);

    expect(canceled).not.toBeNull();
    expect(canceled?.cancelAtPeriodEnd).toBe(true);
    expect(canceled?.currentPeriodEnd).toBe(renewalEnd);
    expect(canceled?.isPaid).toBe(true);
  });

  it("subscribes a signed-in user via PaywallScreen without needing Stripe keys", async () => {
    const onSubscribed = vi.fn();
    const renewalMs = new Date("2027-04-10T12:00:00Z").getTime();

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          user: {
            id: "usr_demo",
            phone: "+1 (416) 555-0100",
            isPaid: true,
            plan: "annual",
            subscriptionStatus: "active",
            currentPeriodEnd: renewalMs,
            cancelAtPeriodEnd: false,
          },
        }),
      })),
    );

    render(
      <PaywallScreen
        isGuest={false}
        onBack={vi.fn()}
        onRequireSignIn={vi.fn()}
        onSubscribed={onSubscribed}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /annual/i }));
    fireEvent.click(screen.getByRole("button", { name: /subscribe for/i }));

    await waitFor(() => expect(onSubscribed).toHaveBeenCalledTimes(1));
    expect(onSubscribed.mock.calls[0]?.[0]?.isPaid).toBe(true);
    expect(onSubscribed.mock.calls[0]?.[0]?.plan).toBe("annual");
  });

  it("shows real renewal date and payment status in DashboardScreen instead of hardcoded 1st", () => {
    const renewalMs = new Date("2027-03-19T12:00:00Z").getTime();
    const expectedDate = new Date(renewalMs).toLocaleDateString("en-CA", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    render(
      <DashboardScreen
        isGuest={false}
        isPaid={true}
        plan="monthly"
        subscriptionStatus="active"
        currentPeriodEnd={renewalMs}
        cancelAtPeriodEnd={false}
        userName="Alex"
        phone="+1 (416) 555-0100"
        onBack={vi.fn()}
        onExplorePlus={vi.fn()}
        onOpenSettings={vi.fn()}
      />,
    );

    expect(screen.queryByText(/renews on the 1st/i)).not.toBeInTheDocument();
    expect(screen.getByText(/payment up to date/i)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`renews on ${expectedDate}`, "i"))).toBeInTheDocument();
  });

  it("shows Cancel NomOut+ in SettingsScreen and confirms cancellation via API", async () => {
    const renewalMs = new Date("2027-03-19T12:00:00Z").getTime();
    const onSubscriptionUpdated = vi.fn();

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          user: {
            id: "usr_1",
            phone: "+1 (416) 555-0100",
            isPaid: true,
            plan: "monthly",
            subscriptionStatus: "active",
            currentPeriodEnd: renewalMs,
            cancelAtPeriodEnd: true,
          },
        }),
      })),
    );

    render(
      <SettingsScreen
        isPaid={true}
        plan="monthly"
        subscriptionStatus="active"
        currentPeriodEnd={renewalMs}
        cancelAtPeriodEnd={false}
        onSubscriptionUpdated={onSubscriptionUpdated}
        onBack={vi.fn()}
        onDeleteAccount={vi.fn()}
      />,
    );

    expect(screen.getByText(/payment up to date/i)).toBeInTheDocument();
    const cancelTrigger = screen.getByRole("button", { name: /cancel nomout\+/i });
    fireEvent.click(cancelTrigger);

    const confirmBtn = await screen.findByRole("button", { name: /^cancel nomout\+$/i });
    fireEvent.click(confirmBtn);

    await waitFor(() => expect(onSubscriptionUpdated).toHaveBeenCalledTimes(1));
    expect(onSubscriptionUpdated.mock.calls[0]?.[0]?.cancelAtPeriodEnd).toBe(true);
  });

  it("shows 'No HST is added to this price.' on CheckoutScreen, PaywallScreen, and Terms while keeping meal tax rules", () => {
    const restaurant = restaurants[0]!;
    const { unmount: unmountCheckout } = render(
      <CheckoutScreen
        restaurant={restaurant}
        time="7:00 PM"
        party={2}
        isPaid={false}
        onBack={vi.fn()}
        onConfirm={vi.fn()}
        onUpgrade={vi.fn()}
      />,
    );

    expect(screen.getAllByText(/no hst is added to this price\./i).length).toBeGreaterThanOrEqual(
      2,
    );
    expect(screen.queryByText(/taxes, if applicable/i)).not.toBeInTheDocument();
    expect(screen.getByText(/before tax, tip and discount/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/upgrade to nomout\+/i));
    expect(screen.getAllByText(/no hst is added to this price\./i).length).toBeGreaterThanOrEqual(
      3,
    );
    expect(screen.queryByText(/taxes, if applicable/i)).not.toBeInTheDocument();
    unmountCheckout();

    const { unmount: unmountPaywall } = render(
      <PaywallScreen
        isGuest={false}
        onBack={vi.fn()}
        onRequireSignIn={vi.fn()}
        onSubscribed={vi.fn()}
      />,
    );
    expect(screen.getByText(/no hst is added to this price\./i)).toBeInTheDocument();
    expect(screen.queryByText(/taxes, if applicable/i)).not.toBeInTheDocument();
    unmountPaywall();

    render(<Legal kind="terms" />);
    expect(screen.getByText(/no hst is added to this price\./i)).toBeInTheDocument();
    expect(screen.queryByText(/taxes, if applicable/i)).not.toBeInTheDocument();
    expect(screen.getByText(/before tax, tip and discount/i)).toBeInTheDocument();
  });

  it("shows exact amount paid with no tax line on ActivePassScreen and DashboardScreen History & Receipts", async () => {
    const restaurant = restaurants[0]!;
    const { unmount } = render(
      <ActivePassScreen
        restaurant={restaurant}
        time="7:00 PM"
        party={2}
        isPaid={false}
        code="4321"
        onDone={vi.fn()}
      />,
    );

    const receiptSection = screen.getByLabelText("Receipt");
    expect(receiptSection).toHaveTextContent("$2.49");
    expect(receiptSection).toHaveTextContent(/no hst is added to this price\./i);
    expect(receiptSection.textContent?.toLowerCase()).not.toMatch(/hst\s*\$|tax\s*\$/);
    unmount();

    render(
      <DashboardScreen
        isGuest={false}
        isPaid={false}
        receipts={[
          {
            id: "rcpt_1",
            title: `${restaurant.name} · Pass booking`,
            subtitle: "Platform fee",
            amount: 2.49,
            createdAt: Date.now(),
          },
        ]}
        userName="Alex"
        phone="+1 (416) 555-0100"
        onBack={vi.fn()}
        onExplorePlus={vi.fn()}
        onOpenSettings={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /history & receipts/i }));
    expect(await screen.findByText("$2.49")).toBeInTheDocument();
    expect(screen.getByText(/no hst is added to this price\./i)).toBeInTheDocument();
    expect(screen.queryByText(/hst\s*\$/i)).not.toBeInTheDocument();
  });
});
