import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  ArrowLeft,
  MapPin,
  Bell,
  Megaphone,
  Trash2,
  Crown,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { usePermissions } from "@/hooks/usePermissions";
import {
  cancelNomOutPlus,
  saveNotificationPreferences,
  type PlanType,
  type PublicUser,
} from "@/lib/api";
import {
  NOTIFICATION_CONSENT_VERSION,
  STAY_IN_LOOP_COPY,
  STAY_IN_LOOP_EXACT_WORDING,
  type NotificationConsentRecord,
} from "@/lib/notification-consent";

interface Props {
  isSignedIn?: boolean;
  isPaid?: boolean;
  plan?: PlanType | null;
  subscriptionStatus?: string | null;
  currentPeriodEnd?: number | null;
  cancelAtPeriodEnd?: boolean;
  notificationConsent?: NotificationConsentRecord | null;
  marketingOptIn?: boolean | undefined;
  onSubscriptionUpdated?: (user: PublicUser) => void;
  onBack: () => void;
  onDeleteAccount: () => void;
}

const MARKETING_KEY = "nomout.marketing.enabled";

function formatBillingDate(timestampMs: number | null | undefined): string | null {
  if (!timestampMs || !Number.isFinite(timestampMs)) return null;
  return new Date(timestampMs).toLocaleDateString("en-CA", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getPaymentStatusLabel(status: string | null | undefined): {
  label: string;
  isHealthy: boolean;
} {
  switch (status) {
    case "active":
    case "trialing":
      return { label: "Payment up to date", isHealthy: true };
    case "past_due":
      return { label: "Payment past due", isHealthy: false };
    case "unpaid":
    case "incomplete":
    case "incomplete_expired":
      return { label: "Payment action needed", isHealthy: false };
    case "canceled":
      return { label: "Canceled", isHealthy: false };
    default:
      return { label: "Not subscribed", isHealthy: false };
  }
}

export const SettingsScreen = ({
  isSignedIn = false,
  isPaid = false,
  plan = null,
  subscriptionStatus = null,
  currentPeriodEnd = null,
  cancelAtPeriodEnd = false,
  notificationConsent = null,
  marketingOptIn,
  onSubscriptionUpdated,
  onBack,
  onDeleteAccount,
}: Props) => {
  const { location, notificationsOn, notifications, requestLocation, toggleNotifications } =
    usePermissions();
  const [offersDrops, setOffersDrops] = useState(
    () => notificationConsent?.offersAndDrops ?? Boolean(marketingOptIn),
  );
  const [showPhoneSettingsHint, setShowPhoneSettingsHint] = useState(false);
  const [canceling, setCanceling] = useState(false);

  useEffect(() => {
    if (notificationConsent) {
      setOffersDrops(notificationConsent.offersAndDrops);
      localStorage.setItem(MARKETING_KEY, String(notificationConsent.offersAndDrops));
    } else if (typeof marketingOptIn === "boolean") {
      setOffersDrops(marketingOptIn);
      localStorage.setItem(MARKETING_KEY, String(marketingOptIn));
    } else {
      setOffersDrops(localStorage.getItem(MARKETING_KEY) === "true");
    }
  }, [notificationConsent, marketingOptIn]);

  const recordConsentUpdate = async (nextPassAlerts: boolean, nextOffersDrops: boolean) => {
    if (!isSignedIn) return;
    try {
      const res = await saveNotificationPreferences({
        passAlerts: nextPassAlerts,
        offersAndDrops: nextOffersDrops,
        action: "settings_update",
        wordingVersion: NOTIFICATION_CONSENT_VERSION,
        exactWording: STAY_IN_LOOP_EXACT_WORDING,
      });
      onSubscriptionUpdated?.(res.user);
    } catch {
      // Keep local preference updated even if network save fails transiently.
    }
  };

  const locationOn = location === "granted";
  const passAlertsOn =
    notificationsOn && (notificationConsent ? notificationConsent.passAlerts : true);
  const formattedDate = formatBillingDate(currentPeriodEnd);
  const paymentStatus = getPaymentStatusLabel(subscriptionStatus);

  const handleCancelSubscription = async () => {
    if (canceling) return;
    setCanceling(true);
    try {
      const res = await cancelNomOutPlus();
      onSubscriptionUpdated?.(res.user);
      toast.success("NomOut+ canceled. It will not renew.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not cancel NomOut+. Please try again.",
      );
    } finally {
      setCanceling(false);
    }
  };

  return (
    <div className="min-h-screen md:h-[860px] flex flex-col overflow-y-auto">
      <div className="p-5 pt-12 flex items-center gap-3">
        <button
          onClick={onBack}
          aria-label="Back"
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>
        <h2 className="font-display font-bold">Settings</h2>
      </div>

      {(isPaid || subscriptionStatus) && (
        <div className="px-5 mt-2 mb-3">
          <div className="rounded-2xl bg-surface border border-gold/30 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-gold" />
                <p className="font-display font-bold text-sm">
                  NomOut+ {plan === "annual" ? "Annual" : plan === "monthly" ? "Monthly" : ""}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  paymentStatus.isHealthy ? "text-success" : "text-destructive"
                }`}
              >
                {paymentStatus.isHealthy ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )}
                {paymentStatus.label}
              </span>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              {cancelAtPeriodEnd
                ? formattedDate
                  ? `Cancellation scheduled. Your benefits stay active until ${formattedDate} and will not renew.`
                  : "Cancellation scheduled. Your subscription will not renew."
                : formattedDate
                  ? `Next renewal on ${formattedDate}.`
                  : isPaid
                    ? "Renewal date pending."
                    : "No active renewal scheduled."}
            </p>

            {isPaid && !cancelAtPeriodEnd && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={canceling}
                    className="w-full border-destructive/40 text-destructive hover:bg-destructive/10"
                  >
                    {canceling ? "Canceling..." : "Cancel NomOut+"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-surface border-border">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel NomOut+?</AlertDialogTitle>
                    <AlertDialogDescription>
                      {formattedDate
                        ? `Your NomOut+ benefits will remain active until ${formattedDate}, and you won't be charged again.`
                        : "Your NomOut+ subscription will stop renewing and you won't be charged again."}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep NomOut+</AlertDialogCancel>
                    <AlertDialogAction onClick={() => void handleCancelSubscription()}>
                      Cancel NomOut+
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>
      )}

      <div className="px-5 mt-2 space-y-3">
        <SettingRow
          icon={<MapPin className="h-5 w-5" />}
          title="Location access"
          text="Used to show nearby restaurants and accurate distances."
        >
          <Switch
            checked={locationOn}
            onCheckedChange={(next) => {
              if (next) requestLocation();
              else toast("Turn location off from your device settings for this site.");
            }}
          />
        </SettingRow>

        <SettingRow
          icon={<Bell className="h-5 w-5" />}
          title={STAY_IN_LOOP_COPY.passAlertsTitle}
          text={STAY_IN_LOOP_COPY.passAlertsLine}
          extra={
            notifications === "denied" ? (
              <div className="mt-2 space-y-1.5">
                <p className="text-[11px] font-medium text-destructive">
                  {STAY_IN_LOOP_COPY.deniedHeading}
                </p>
                <button
                  type="button"
                  onClick={() => setShowPhoneSettingsHint((v) => !v)}
                  className="text-[11px] font-semibold text-primary underline underline-offset-2"
                >
                  {STAY_IN_LOOP_COPY.openSettingsButton}
                </button>
                {showPhoneSettingsHint && (
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    Open your browser or phone Settings, select Notifications (or Site settings),
                    and allow notifications for NomOut.
                  </p>
                )}
              </div>
            ) : undefined
          }
        >
          <Switch
            aria-label={STAY_IN_LOOP_COPY.passAlertsTitle}
            checked={passAlertsOn}
            onCheckedChange={async (next) => {
              const on = await toggleNotifications(next);
              if (next && !on) {
                toast(
                  notifications === "denied"
                    ? STAY_IN_LOOP_COPY.deniedHeading
                    : "Notifications were not enabled.",
                );
              } else {
                toast(on ? "Pass alerts turned on." : "Pass alerts turned off.");
              }
              await recordConsentUpdate(on, offersDrops);
            }}
          />
        </SettingRow>

        <SettingRow
          icon={<Megaphone className="h-5 w-5" />}
          title={STAY_IN_LOOP_COPY.offersTitle}
          text={STAY_IN_LOOP_COPY.offersLine}
        >
          <Switch
            aria-label={STAY_IN_LOOP_COPY.offersTitle}
            checked={offersDrops}
            onCheckedChange={async (next) => {
              setOffersDrops(next);
              localStorage.setItem(MARKETING_KEY, String(next));
              await recordConsentUpdate(passAlertsOn, next);
              toast(next ? "Offers & drops turned on." : "Offers & drops turned off.");
            }}
          />
        </SettingRow>
      </div>

      <div className="px-5 mt-5 flex gap-4 text-xs">
        <a
          href="/terms"
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold underline underline-offset-2"
        >
          Terms of Service
        </a>
        <a
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="text-gold underline underline-offset-2"
        >
          Privacy Policy
        </a>
      </div>

      <div className="flex-1" />

      <div className="p-5 space-y-3">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" className="w-full text-destructive">
              <Trash2 className="h-4 w-4" /> Delete account
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="bg-surface border-border">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete your account?</AlertDialogTitle>
              <AlertDialogDescription>
                This removes your profile and personal data. Active passes will be cancelled and an
                active NomOut+ plan will stop renewing. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep my account</AlertDialogCancel>
              <AlertDialogAction onClick={onDeleteAccount}>Delete account</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <Button variant="glass" size="lg" className="w-full" onClick={onBack}>
          Done
        </Button>
      </div>
    </div>
  );
};

const SettingRow = ({
  icon,
  title,
  text,
  extra,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  extra?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div className="rounded-2xl bg-surface border border-border p-4 flex items-start gap-4">
    <div className="text-primary mt-0.5">{icon}</div>
    <div className="flex-1 min-w-0">
      <p className="font-semibold text-sm">{title}</p>
      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{text}</p>
      {extra}
    </div>
    {children}
  </div>
);
