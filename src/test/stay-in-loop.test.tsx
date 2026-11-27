import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import NomOutApp from "@/components/NomOutApp";
import { restaurants } from "@/data/restaurants";
import type { PermissionState } from "@/hooks/usePermissions";
import { setInMemoryAuthToken } from "@/lib/api";
import {
  NOTIFICATION_CONSENT_VERSION,
  STAY_IN_LOOP_COPY,
  STAY_IN_LOOP_EXACT_WORDING,
} from "@/lib/notification-consent";
import { handleNotificationPreferencesRequest } from "@/server/notification-consent";
import { ActivePassScreen } from "@/screens/ActivePassScreen";
import { SettingsScreen } from "@/screens/SettingsScreen";
import { StayInLoopScreen } from "@/screens/StayInLoopScreen";
import { createSessionToken, toPublicUser } from "@/server/session";
import {
  clearStoreForTests,
  getUserById,
  issueOtpChallenge,
  verifyOtpAndGetUser,
} from "@/server/store";

describe("Stay in the loop screen, permissions, and account consent recording", () => {
  beforeEach(() => {
    clearStoreForTests();
    localStorage.clear();
    sessionStorage.clear();
    sessionStorage.setItem("nomout.location.prompted", "true");
    setInMemoryAuthToken(null);
    vi.restoreAllMocks();
  });

  it("never triggers Notification.requestPermission on app open", async () => {
    const requestPermission = vi.fn(async () => "granted" as NotificationPermission);
    Object.defineProperty(window, "Notification", {
      configurable: true,
      value: { permission: "default", requestPermission },
    });
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ authenticated: false, user: null }),
      })),
    );

    render(<NomOutApp />);
    await waitFor(() => expect(screen.getByText(/browse as guest/i)).toBeInTheDocument());
    expect(requestPermission).not.toHaveBeenCalled();
  });

  it("renders StayInLoopScreen as a popup with Pass alerts pre-selected, Offers & drops unticked, and manual location update", () => {
    const onLocationSet = vi.fn();

    render(
      <StayInLoopScreen
        open={true}
        requestNotifications={vi.fn(async (): Promise<PermissionState> => "granted")}
        requestLocation={vi.fn(async () => true)}
        onLocationSet={onLocationSet}
        onUserUpdated={vi.fn()}
        onComplete={vi.fn()}
      />,
    );

    expect(screen.getByRole("dialog", { name: /stay in the loop/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /never miss your table/i })).toBeInTheDocument();
    expect(
      screen.getByText(
        /we'll send your member code and a reminder before your booking\. choose what else you'd like to hear about and set your location\. you can change this anytime in settings\./i,
      ),
    ).toBeInTheDocument();

    const locationInput = screen.getByLabelText(/enter location manually/i);
    fireEvent.change(locationInput, { target: { value: "Downtown Toronto" } });
    fireEvent.click(screen.getByRole("button", { name: /^set$/i }));
    expect(onLocationSet).toHaveBeenCalledWith("Downtown Toronto");
    expect(screen.getByText("Downtown Toronto")).toBeInTheDocument();

    const offersCard = screen.getByRole("checkbox", { name: /offers & drops/i });
    const passAlertsCard = screen.getByRole("checkbox", { name: /pass alerts/i });
    expect(offersCard).toHaveAttribute("aria-checked", "false");
    expect(offersCard).toHaveTextContent(/flash deals and new restaurant drops near you\./i);
    expect(screen.queryByText(/up to one a day/i)).not.toBeInTheDocument();
    expect(passAlertsCard).toHaveAttribute("aria-checked", "true");

    expect(screen.getByRole("button", { name: /^turn on$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^not right now$/i })).toBeInTheDocument();

    const privacyLink = screen.getByRole("link", { name: /privacy policy/i });
    expect(privacyLink).toHaveAttribute("href", "/privacy");
    expect(screen.getByText(/booking emails are always sent\./i)).toBeInTheDocument();

    // Deselect Pass alerts -> no choice selected -> "Turn on" is hidden
    fireEvent.click(passAlertsCard);
    expect(passAlertsCard).toHaveAttribute("aria-checked", "false");
    expect(screen.queryByRole("button", { name: /^turn on$/i })).not.toBeInTheDocument();

    // Select Offers & drops -> "Turn on" reappears
    fireEvent.click(offersCard);
    expect(offersCard).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("button", { name: /^turn on$/i })).toBeInTheDocument();
  });

  it("does not prompt or set the once-only flag when Not right now is tapped, and records choice", async () => {
    const requestNotifications = vi.fn(async () => "granted" as const);
    const onUserUpdated = vi.fn();
    const onComplete = vi.fn();

    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}"));
      return {
        ok: true,
        json: async () => ({
          user: {
            id: "usr_1",
            phone: "+1 (416) 555-0100",
            isPaid: false,
            plan: null,
            subscriptionStatus: null,
            currentPeriodEnd: null,
            cancelAtPeriodEnd: false,
            notificationConsent: {
              ...body,
              recordedAt: "2026-11-27T22:05:00.000Z",
            },
          },
        }),
      };
    });
    vi.stubGlobal("fetch", fetchMock);

    render(
      <StayInLoopScreen
        requestNotifications={requestNotifications}
        onUserUpdated={onUserUpdated}
        onComplete={onComplete}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^not right now$/i }));

    await waitFor(() => expect(onComplete).toHaveBeenCalledTimes(1));
    expect(requestNotifications).not.toHaveBeenCalled();
    expect(localStorage.getItem("nomout.notifications.asked")).toBeNull();
    expect(onUserUpdated).toHaveBeenCalledTimes(1);
    const recorded = onUserUpdated.mock.calls[0]?.[0]?.notificationConsent;
    expect(recorded?.action).toBe("not_right_now");
    expect(recorded?.wordingVersion).toBe(NOTIFICATION_CONSENT_VERSION);
    expect(recorded?.exactWording).toBe(STAY_IN_LOOP_EXACT_WORDING);
  });

  it("shows 'Notifications are off on your phone' and 'Open phone settings' when phone refuses permission", async () => {
    const requestNotifications = vi.fn(async () => "denied" as const);
    const onUserUpdated = vi.fn();
    const onComplete = vi.fn();

    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}"));
        return {
          ok: true,
          json: async () => ({
            user: {
              id: "usr_1",
              phone: "+1 (416) 555-0100",
              isPaid: false,
              plan: null,
              subscriptionStatus: null,
              currentPeriodEnd: null,
              cancelAtPeriodEnd: false,
              notificationConsent: {
                ...body,
                recordedAt: "2026-11-27T22:05:00.000Z",
              },
            },
          }),
        };
      }),
    );

    render(
      <StayInLoopScreen
        requestNotifications={requestNotifications}
        onUserUpdated={onUserUpdated}
        onComplete={onComplete}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^turn on$/i }));

    await waitFor(() => expect(requestNotifications).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/notifications are off on your phone/i)).toBeInTheDocument();
    const settingsBtn = screen.getByRole("button", { name: /open phone settings/i });
    expect(settingsBtn).toBeInTheDocument();
    fireEvent.click(settingsBtn);
    expect(screen.getByText(/select notifications/i)).toBeInTheDocument();
    expect(onUserUpdated.mock.calls[0]?.[0]?.notificationConsent?.action).toBe("denied");
  });

  it("shows a gentle pass alerts reminder on ActivePassScreen while keeping the member code visible", () => {
    const restaurant = restaurants[0]!;
    const onEnablePassAlerts = vi.fn();

    render(
      <ActivePassScreen
        restaurant={restaurant}
        time="7:00 PM"
        party={2}
        isPaid={false}
        code="8492"
        showPassAlertReminder={true}
        onEnablePassAlerts={onEnablePassAlerts}
        onDone={vi.fn()}
      />,
    );

    expect(screen.getByText("8492")).toBeInTheDocument();
    const reminder = screen.getByLabelText("Pass alerts reminder");
    expect(reminder).toHaveTextContent(/pass alerts are off/i);

    fireEvent.click(screen.getByRole("button", { name: /^turn on$/i }));
    expect(onEnablePassAlerts).toHaveBeenCalledTimes(1);
  });

  it("records notification choice on the user account with date, time, and exact wording version via API", async () => {
    const otp = issueOtpChallenge("4165550777");
    const auth = verifyOtpAndGetUser("4165550777", otp!.code);
    expect(auth.ok).toBe(true);
    if (!auth.ok) return;

    // Guest is rejected
    const guestReq = new Request("https://example.com/api/auth/notification-preferences", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "NomOut",
      },
      body: JSON.stringify({
        passAlerts: true,
        offersAndDrops: true,
        action: "turn_on",
        wordingVersion: NOTIFICATION_CONSENT_VERSION,
        exactWording: STAY_IN_LOOP_EXACT_WORDING,
      }),
    });
    const guestRes = await handleNotificationPreferencesRequest(guestReq);
    expect(guestRes.status).toBe(401);

    // Signed-in user succeeds
    const token = createSessionToken(auth.user.id);
    const authedReq = new Request("https://example.com/api/auth/notification-preferences", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "NomOut",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        passAlerts: true,
        offersAndDrops: true,
        action: "turn_on",
        wordingVersion: NOTIFICATION_CONSENT_VERSION,
        exactWording: STAY_IN_LOOP_EXACT_WORDING,
      }),
    });
    const authedRes = await handleNotificationPreferencesRequest(authedReq);
    expect(authedRes.status).toBe(200);
    const data = (await authedRes.json()) as { user: ReturnType<typeof toPublicUser> };

    expect(data.user.marketingOptIn).toBe(true);
    expect(data.user.notificationConsent).toMatchObject({
      passAlerts: true,
      offersAndDrops: true,
      action: "turn_on",
      wordingVersion: NOTIFICATION_CONSENT_VERSION,
      exactWording: STAY_IN_LOOP_EXACT_WORDING,
    });
    expect(Date.parse(data.user.notificationConsent!.recordedAt)).not.toBeNaN();

    const stored = getUserById(auth.user.id);
    expect(stored?.notificationConsent?.wordingVersion).toBe(NOTIFICATION_CONSENT_VERSION);
  });

  it("renders separate Pass alerts and Offers & drops switches in SettingsScreen and updates consent", async () => {
    const onUpdated = vi.fn();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url: string, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body ?? "{}"));
        return {
          ok: true,
          json: async () => ({
            user: {
              id: "usr_1",
              phone: "+1 (416) 555-0100",
              isPaid: false,
              plan: null,
              subscriptionStatus: null,
              currentPeriodEnd: null,
              cancelAtPeriodEnd: false,
              marketingOptIn: body.offersAndDrops,
              notificationConsent: {
                ...body,
                recordedAt: "2026-11-27T22:10:00.000Z",
              },
            },
          }),
        };
      }),
    );

    render(
      <SettingsScreen
        isSignedIn={true}
        notificationConsent={{
          passAlerts: false,
          offersAndDrops: false,
          action: "not_right_now",
          recordedAt: "2026-11-27T22:00:00.000Z",
          wordingVersion: NOTIFICATION_CONSENT_VERSION,
          exactWording: STAY_IN_LOOP_EXACT_WORDING,
        }}
        onSubscriptionUpdated={onUpdated}
        onBack={vi.fn()}
        onDeleteAccount={vi.fn()}
      />,
    );

    expect(screen.getByText(STAY_IN_LOOP_COPY.passAlertsTitle)).toBeInTheDocument();
    const offersSwitch = screen.getByRole("switch", { name: STAY_IN_LOOP_COPY.offersTitle });
    fireEvent.click(offersSwitch);

    await waitFor(() => expect(onUpdated).toHaveBeenCalledTimes(1));
    expect(onUpdated.mock.calls[0]?.[0]?.notificationConsent?.offersAndDrops).toBe(true);
    expect(onUpdated.mock.calls[0]?.[0]?.notificationConsent?.action).toBe("settings_update");
  });

  it("opens the Stay in the loop popup with Offers & drops, Pass alerts, and manual location right after Profile Setup", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: RequestInit) => {
        if (url === "/api/auth/me") {
          return {
            ok: true,
            json: async () => ({ authenticated: false, user: null }),
          };
        }
        if (url === "/api/auth/send-otp") {
          return {
            ok: true,
            json: async () => ({ ok: true, phone: "+14165550123", previewCode: "123456" }),
          };
        }
        if (url === "/api/auth/verify-otp") {
          return {
            ok: true,
            json: async () => ({
              token: "tok_123",
              user: {
                id: "usr_new",
                phone: "+1 (416) 555-0123",
                isPaid: false,
                plan: null,
                subscriptionStatus: null,
                currentPeriodEnd: null,
                cancelAtPeriodEnd: false,
                notificationConsent: null,
              },
            }),
          };
        }
        if (url === "/api/auth/profile") {
          const body = JSON.parse(String(init?.body ?? "{}"));
          return {
            ok: true,
            json: async () => ({
              user: {
                id: "usr_new",
                phone: "+1 (416) 555-0123",
                name: body.name,
                email: body.email,
                isPaid: false,
                plan: null,
                subscriptionStatus: null,
                currentPeriodEnd: null,
                cancelAtPeriodEnd: false,
                notificationConsent: null,
              },
            }),
          };
        }
        if (url === "/api/auth/notification-preferences") {
          const body = JSON.parse(String(init?.body ?? "{}"));
          return {
            ok: true,
            json: async () => ({
              user: {
                id: "usr_new",
                phone: "+1 (416) 555-0123",
                name: "Alex Morgan",
                email: "alex@email.com",
                isPaid: false,
                plan: null,
                subscriptionStatus: null,
                currentPeriodEnd: null,
                cancelAtPeriodEnd: false,
                notificationConsent: {
                  ...body,
                  recordedAt: "2026-11-27T22:15:00.000Z",
                },
              },
            }),
          };
        }
        return { ok: false, json: async () => ({ error: "Unexpected route" }) };
      }),
    );

    render(<NomOutApp />);

    // Sign in -> Phone -> OTP -> Profile Setup
    fireEvent.click(screen.getByRole("button", { name: /login \/ sign up/i }));
    const phoneInput = await screen.findByPlaceholderText(/\(555\) 123-4567/i);
    fireEvent.change(phoneInput, { target: { value: "4165550123" } });
    fireEvent.click(screen.getByRole("button", { name: /send otp/i }));

    await screen.findByText(/verify your number/i);
    const otpInputs = screen.getAllByRole("textbox");
    "123456".split("").forEach((digit, idx) => {
      fireEvent.change(otpInputs[idx]!, { target: { value: digit } });
    });
    fireEvent.click(screen.getByRole("button", { name: /^verify$/i }));

    const nameInput = await screen.findByPlaceholderText(/alex morgan/i);
    fireEvent.change(nameInput, { target: { value: "Alex Morgan" } });
    fireEvent.change(screen.getByPlaceholderText(/alex@email\.com/i), {
      target: { value: "alex@email.com" },
    });
    fireEvent.click(screen.getByRole("button", { name: /save & continue/i }));

    // Popup appears right over Home screen with Offers & drops, Pass alerts, and manual location
    const dialog = await screen.findByRole("dialog", { name: /stay in the loop/i });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /offers & drops/i })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /pass alerts/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/enter location manually/i), {
      target: { value: "Midtown Toronto" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^not right now$/i }));

    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: /stay in the loop/i })).not.toBeInTheDocument(),
    );
    expect(screen.getByText("Midtown Toronto")).toBeInTheDocument();
  });
});
