import { useEffect, useState } from "react";
import { PhoneFrame } from "@/components/PhoneFrame";
import { WelcomeScreen } from "@/screens/WelcomeScreen";
import { PhoneEntryScreen } from "@/screens/PhoneEntryScreen";
import { OtpScreen } from "@/screens/OtpScreen";
import { ProfileSetupScreen } from "@/screens/ProfileSetupScreen";
import { StayInLoopScreen } from "@/screens/StayInLoopScreen";
import { HomeScreen } from "@/screens/HomeScreen";
import { RestaurantScreen } from "@/screens/RestaurantScreen";
import { TimePartyScreen } from "@/screens/TimePartyScreen";
import { CheckoutScreen } from "@/screens/CheckoutScreen";
import { ActivePassScreen } from "@/screens/ActivePassScreen";
import { DashboardScreen, type DemoReceipt } from "@/screens/DashboardScreen";
import { PaywallScreen } from "@/screens/PaywallScreen";
import { SettingsScreen } from "@/screens/SettingsScreen";
import { usePermissions } from "@/hooks/usePermissions";
import { PLUS_ANNUAL, PLUS_MONTHLY, Restaurant, platformFee } from "@/data/restaurants";
import {
  deleteUserAccount,
  fetchSession,
  logoutSession,
  saveNotificationPreferences,
  type PublicUser,
} from "@/lib/api";
import {
  NOTIFICATION_CONSENT_VERSION,
  STAY_IN_LOOP_COPY,
  STAY_IN_LOOP_EXACT_WORDING,
} from "@/lib/notification-consent";
import { toast } from "sonner";

type Screen =
  | "welcome"
  | "phone"
  | "otp"
  | "profile"
  | "home"
  | "restaurant"
  | "time"
  | "checkout"
  | "pass"
  | "dashboard"
  | "paywall"
  | "settings";

const Index = () => {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [user, setUser] = useState<PublicUser | null>(null);
  const [pendingPhone, setPendingPhone] = useState("");
  const [otpPreviewCode, setOtpPreviewCode] = useState<string | undefined>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [time, setTime] = useState("7:00 PM");
  const [party, setParty] = useState(2);
  const { notifications, notificationsOn, requestNotifications, requestLocation } =
    usePermissions();

  const [paywallFrom, setPaywallFrom] = useState<Screen>("home");
  const [authFrom, setAuthFrom] = useState<Screen>("welcome");
  const [postAuthScreen, setPostAuthScreen] = useState<Screen | null>(null);
  const [authNotice, setAuthNotice] = useState<string | undefined>();
  const [stayInLoopOpen, setStayInLoopOpen] = useState(false);
  const [locationLabel, setLocationLabel] = useState(() =>
    typeof window !== "undefined"
      ? (sessionStorage.getItem("nomout.location") ?? "Location not set")
      : "Location not set",
  );
  const [receipts, setReceipts] = useState<DemoReceipt[]>([]);

  const isGuest = !user;
  const isPaid = Boolean(user?.isPaid);
  const plan = user?.plan ?? null;
  const userName = user?.name;
  const phone = user?.phone ?? "";

  useEffect(() => {
    let active = true;

    const hydrate = async () => {
      try {
        const session = await fetchSession();
        if (!active) return;

        if (session.authenticated && session.user) {
          setUser(session.user);
          setScreen("home");
        }
      } catch {
        // Ignore transient startup session fetch error; user remains a guest.
      }
    };

    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  const requireSignIn = (from: Screen, nextScreen: Screen | null = null, notice?: string) => {
    setAuthFrom(from);
    setPostAuthScreen(nextScreen);
    setAuthNotice(notice);
    setScreen("phone");
  };

  const openUpgradeFlow = (from: Screen) => {
    if (!user) {
      requireSignIn(from, "paywall", "Sign in first to upgrade to NomOut+.");
      return;
    }
    setPaywallFrom(from);
    setScreen("paywall");
  };

  const logout = async () => {
    try {
      await logoutSession();
    } catch {
      // Clear local session state even if network fails.
    }
    setUser(null);
    setPendingPhone("");
    setOtpPreviewCode(undefined);
    setRestaurant(null);
    setPostAuthScreen(null);
    setAuthNotice(undefined);
    setStayInLoopOpen(false);
    setReceipts([]);
    setScreen("welcome");
  };

  const deleteAccount = async () => {
    try {
      await deleteUserAccount();
    } catch {
      // Clear local session state even if network fails.
    }
    setUser(null);
    setPendingPhone("");
    setOtpPreviewCode(undefined);
    setRestaurant(null);
    setPostAuthScreen(null);
    setAuthNotice(undefined);
    setStayInLoopOpen(false);
    setReceipts([]);
    setScreen("welcome");
  };

  const view = (() => {
    switch (screen) {
      case "welcome":
        return (
          <WelcomeScreen
            onSkip={() => {
              setScreen("home");
            }}
            onLogin={() => requireSignIn("welcome")}
          />
        );
      case "phone":
        return (
          <PhoneEntryScreen
            notice={authNotice}
            onBack={() => {
              setAuthNotice(undefined);
              setPostAuthScreen(null);
              setScreen(authFrom);
            }}
            onSent={(p, previewCode) => {
              setPendingPhone(p);
              setOtpPreviewCode(previewCode);
              setScreen("otp");
            }}
          />
        );
      case "otp":
        return (
          <OtpScreen
            phone={pendingPhone}
            previewCode={otpPreviewCode}
            onBack={() => setScreen("phone")}
            onVerify={(verifiedUser) => {
              setUser(verifiedUser);
              setOtpPreviewCode(undefined);
              setAuthNotice(undefined);
              if (verifiedUser.name) {
                const target = postAuthScreen ?? "home";
                setPostAuthScreen(null);
                if (target === "paywall")
                  setPaywallFrom(authFrom === "welcome" ? "home" : authFrom);
                setScreen(target);
                if (!verifiedUser.notificationConsent) {
                  if (typeof window !== "undefined") {
                    sessionStorage.setItem("nomout.location.prompted", "true");
                  }
                  setStayInLoopOpen(true);
                }
              } else {
                setScreen("profile");
              }
            }}
          />
        );
      case "profile":
        return (
          <ProfileSetupScreen
            onSave={(updatedUser) => {
              setUser(updatedUser);
              const target = postAuthScreen ?? "home";
              setPostAuthScreen(null);
              if (target === "paywall") {
                setPaywallFrom(authFrom === "welcome" ? "home" : authFrom);
              }
              setScreen(target);
              if (!updatedUser.notificationConsent) {
                if (typeof window !== "undefined") {
                  sessionStorage.setItem("nomout.location.prompted", "true");
                }
                setStayInLoopOpen(true);
              }
            }}
          />
        );
      case "home":
        return (
          <HomeScreen
            isGuest={isGuest}
            isPaid={isPaid}
            plan={plan}
            userName={userName}
            locationLabel={locationLabel}
            onLocationChange={setLocationLabel}
            suppressAutoLocationPrompt={stayInLoopOpen}
            onExplorePlus={() => openUpgradeFlow("home")}
            onSelectRestaurant={(r) => {
              setRestaurant(r);
              setScreen("restaurant");
            }}
            onOpenDashboard={() =>
              isGuest ? requireSignIn("home", "dashboard") : setScreen("dashboard")
            }
          />
        );
      case "restaurant":
        return restaurant ? (
          <RestaurantScreen
            restaurant={restaurant}
            isGuest={isGuest}
            isPaid={isPaid}
            onBack={() => setScreen("home")}
            onTakePass={(n) => {
              if (n) setParty(n);
              if (isGuest) {
                requireSignIn("restaurant", "time", "Sign in first to get your member code.");
                return;
              }
              setScreen("time");
            }}
            onUpgrade={(n) => {
              setParty(n);
              openUpgradeFlow("restaurant");
            }}
          />
        ) : null;
      case "time":
        return restaurant ? (
          <TimePartyScreen
            restaurant={restaurant}
            isPaid={isPaid}
            onBack={() => setScreen("restaurant")}
            initialParty={party}
            onConfirm={(t, p) => {
              setTime(t);
              setParty(p);
              setScreen("checkout");
            }}
          />
        ) : null;
      case "checkout":
        return restaurant ? (
          <CheckoutScreen
            restaurant={restaurant}
            time={time}
            party={party}
            isPaid={isPaid}
            onBack={() => setScreen("time")}
            onConfirm={() => {
              const amount = isPaid ? 0 : platformFee(restaurant);
              setReceipts((prev) => [
                {
                  id: `rcpt_${Date.now()}_${prev.length}`,
                  title: `${restaurant.name} · Pass booking`,
                  subtitle: isPaid ? "Platform fee waived (NomOut+)" : "Platform fee",
                  amount,
                  createdAt: Date.now(),
                },
                ...prev,
              ]);
              setScreen("pass");
            }}
            onUpgrade={() => openUpgradeFlow("checkout")}
          />
        ) : null;
      case "pass":
        return restaurant ? (
          <ActivePassScreen
            restaurant={restaurant}
            time={time}
            party={party}
            isPaid={isPaid}
            showPassAlertReminder={
              user?.notificationConsent?.action === "not_right_now" &&
              !notificationsOn &&
              notifications !== "denied"
            }
            onEnablePassAlerts={async () => {
              const result = await requestNotifications();
              const granted = result === "granted";
              if (user) {
                try {
                  const res = await saveNotificationPreferences({
                    passAlerts: granted,
                    offersAndDrops: Boolean(user.notificationConsent?.offersAndDrops),
                    action: granted ? "turn_on" : "denied",
                    wordingVersion: NOTIFICATION_CONSENT_VERSION,
                    exactWording: STAY_IN_LOOP_EXACT_WORDING,
                  });
                  setUser(res.user);
                } catch {
                  // Ignore transient persistence error.
                }
              }
              if (granted) {
                toast.success("Pass alerts turned on.");
              } else {
                toast(STAY_IN_LOOP_COPY.deniedHeading);
              }
            }}
            onDone={() => setScreen("home")}
          />
        ) : null;
      case "dashboard":
        return isGuest ? (
          <PhoneEntryScreen
            notice="Sign in to view your account."
            onBack={() => setScreen("home")}
            onSent={(p, previewCode) => {
              setPendingPhone(p);
              setOtpPreviewCode(previewCode);
              setPostAuthScreen("dashboard");
              setScreen("otp");
            }}
          />
        ) : (
          <DashboardScreen
            isGuest={isGuest}
            isPaid={isPaid}
            plan={plan}
            subscriptionStatus={user?.subscriptionStatus ?? null}
            currentPeriodEnd={user?.currentPeriodEnd ?? null}
            cancelAtPeriodEnd={Boolean(user?.cancelAtPeriodEnd)}
            receipts={receipts}
            userName={userName}
            onBack={() => setScreen("home")}
            onExplorePlus={() => openUpgradeFlow("dashboard")}
            onOpenSettings={() => setScreen("settings")}
            phone={phone}
            onLogout={() => void logout()}
          />
        );
      case "paywall":
        return isGuest ? (
          <PhoneEntryScreen
            notice="Sign in first to upgrade to NomOut+."
            onBack={() => {
              setPostAuthScreen(null);
              setScreen(paywallFrom);
            }}
            onSent={(p, previewCode) => {
              setPendingPhone(p);
              setOtpPreviewCode(previewCode);
              setPostAuthScreen("paywall");
              setScreen("otp");
            }}
          />
        ) : (
          <PaywallScreen
            isGuest={isGuest}
            onBack={() => setScreen(paywallFrom)}
            onRequireSignIn={() =>
              requireSignIn("paywall", "paywall", "Sign in first to subscribe to NomOut+.")
            }
            onSubscribed={(updatedUser) => {
              setUser(updatedUser);
              const subAmount = updatedUser.plan === "annual" ? PLUS_ANNUAL : PLUS_MONTHLY;
              setReceipts((prev) => [
                {
                  id: `rcpt_${Date.now()}_${prev.length}`,
                  title: `NomOut+ ${updatedUser.plan === "annual" ? "Annual" : "Monthly"}`,
                  subtitle: "Membership subscription",
                  amount: subAmount,
                  createdAt: Date.now(),
                },
                ...prev,
              ]);
              toast.success("NomOut+ activated! (Demo)");
              setScreen(paywallFrom);
            }}
          />
        );
      case "settings":
        return (
          <SettingsScreen
            isSignedIn={!isGuest}
            isPaid={isPaid}
            plan={plan}
            subscriptionStatus={user?.subscriptionStatus ?? null}
            currentPeriodEnd={user?.currentPeriodEnd ?? null}
            cancelAtPeriodEnd={Boolean(user?.cancelAtPeriodEnd)}
            notificationConsent={user?.notificationConsent ?? null}
            marketingOptIn={user?.marketingOptIn}
            onSubscriptionUpdated={(updatedUser) => setUser(updatedUser)}
            onBack={() => setScreen("dashboard")}
            onDeleteAccount={() => void deleteAccount()}
          />
        );
    }
  })();

  return (
    <PhoneFrame>
      {view}
      <StayInLoopScreen
        open={stayInLoopOpen}
        initialLocationLabel={locationLabel}
        requestNotifications={requestNotifications}
        requestLocation={requestLocation}
        onLocationSet={(label) => {
          if (typeof window !== "undefined") {
            sessionStorage.setItem("nomout.location", label);
            sessionStorage.setItem("nomout.location.prompted", "true");
          }
          setLocationLabel(label);
        }}
        onUserUpdated={(updatedUser) => setUser(updatedUser)}
        onComplete={() => {
          if (typeof window !== "undefined") {
            sessionStorage.setItem("nomout.location.prompted", "true");
          }
          setStayInLoopOpen(false);
        }}
      />
    </PhoneFrame>
  );
};

export default Index;
