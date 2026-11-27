import { useState } from "react";
import { Bell, Check, MapPin, Navigation, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveNotificationPreferences, type PublicUser } from "@/lib/api";
import {
  NOTIFICATION_CONSENT_VERSION,
  STAY_IN_LOOP_COPY,
  STAY_IN_LOOP_EXACT_WORDING,
} from "@/lib/notification-consent";
import type { PermissionState } from "@/hooks/usePermissions";

interface Props {
  open?: boolean;
  initialLocationLabel?: string;
  requestNotifications: () => Promise<PermissionState>;
  requestLocation?: () => Promise<boolean>;
  onLocationSet?: (label: string) => void;
  onUserUpdated: (user: PublicUser) => void;
  onComplete: () => void;
}

export const StayInLoopScreen = ({
  open = true,
  initialLocationLabel,
  requestNotifications,
  requestLocation,
  onLocationSet,
  onUserUpdated,
  onComplete,
}: Props) => {
  const [offersSelected, setOffersSelected] = useState(false);
  const [passAlertsSelected, setPassAlertsSelected] = useState(true);
  const [manualLocation, setManualLocation] = useState("");
  const [savedLocation, setSavedLocation] = useState<string | null>(
    initialLocationLabel && initialLocationLabel !== "Location not set"
      ? initialLocationLabel
      : null,
  );
  const [locationError, setLocationError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [phoneDenied, setPhoneDenied] = useState(false);
  const [showSettingsSteps, setShowSettingsSteps] = useState(false);

  if (!open) return null;

  const hasSelection = offersSelected || passAlertsSelected;

  const commitLocationIfTyped = () => {
    const trimmed = manualLocation.trim();
    if (trimmed.length >= 2) {
      setSavedLocation(trimmed);
      setLocationError(null);
      onLocationSet?.(trimmed);
      return true;
    }
    return false;
  };

  const handleSetManualLocation = () => {
    const trimmed = manualLocation.trim();
    if (trimmed.length < 2) {
      setLocationError("Enter at least 2 characters for your area or postal code.");
      return;
    }
    setSavedLocation(trimmed);
    setManualLocation("");
    setLocationError(null);
    onLocationSet?.(trimmed);
  };

  const handleUseCurrentLocation = async () => {
    setLocationError(null);
    if (!requestLocation) return;
    const ok = await requestLocation();
    if (ok) {
      setSavedLocation("Current location");
      onLocationSet?.("Current location");
    } else {
      setLocationError("Location access was blocked. Enter your area manually below.");
    }
  };

  const persistChoice = async (
    passAlerts: boolean,
    offersAndDrops: boolean,
    action: "turn_on" | "not_right_now" | "denied",
  ) => {
    try {
      const res = await saveNotificationPreferences({
        passAlerts,
        offersAndDrops,
        action,
        wordingVersion: NOTIFICATION_CONSENT_VERSION,
        exactWording: STAY_IN_LOOP_EXACT_WORDING,
      });
      onUserUpdated(res.user);
    } catch {
      // Proceed smoothly in the flow even if recording encounters a transient network error.
    }
  };

  const handleTurnOn = async () => {
    if (!hasSelection || saving) return;
    commitLocationIfTyped();
    setSaving(true);
    try {
      const result = await requestNotifications();
      if (result === "granted") {
        await persistChoice(passAlertsSelected, offersSelected, "turn_on");
        onComplete();
      } else {
        await persistChoice(false, false, "denied");
        setPhoneDenied(true);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleNotRightNow = async () => {
    if (saving) return;
    commitLocationIfTyped();
    setSaving(true);
    try {
      // Do NOT invoke the phone prompt and do NOT set the once-only asked flag.
      await persistChoice(false, false, "not_right_now");
      onComplete();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Stay in the loop"
      className="absolute inset-0 z-50 flex items-end sm:items-center justify-center bg-background/80 backdrop-blur-sm p-3 sm:p-4"
    >
      <div className="w-full max-h-[92dvh] md:max-h-[800px] overflow-y-auto rounded-3xl bg-surface border border-border shadow-elegant p-5 sm:p-6 flex flex-col animate-float-up">
        <div className="flex flex-col items-start">
          <div className="h-11 w-11 rounded-2xl bg-primary/15 border border-primary/30 grid place-items-center text-primary">
            <Bell className="h-5 w-5" />
          </div>
          <h2 className="font-display text-2xl font-black mt-4 leading-tight">
            {STAY_IN_LOOP_COPY.heading}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-2 leading-relaxed">
            {STAY_IN_LOOP_COPY.body}
          </p>
        </div>

        <div className="mt-5 space-y-2.5">
          <ChoiceCard
            title={STAY_IN_LOOP_COPY.offersTitle}
            description={STAY_IN_LOOP_COPY.offersLine}
            checked={offersSelected}
            disabled={phoneDenied}
            onToggle={() => setOffersSelected((prev) => !prev)}
          />
          <ChoiceCard
            title={STAY_IN_LOOP_COPY.passAlertsTitle}
            description={STAY_IN_LOOP_COPY.passAlertsLine}
            checked={passAlertsSelected}
            disabled={phoneDenied}
            onToggle={() => setPassAlertsSelected((prev) => !prev)}
          />
        </div>

        {/* Location update (manual + optional device location) */}
        <div className="mt-4 rounded-2xl border border-border bg-background/70 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary shrink-0" />
              <span className="font-display font-bold text-sm text-foreground">
                {STAY_IN_LOOP_COPY.locationTitle}
              </span>
            </div>
            {savedLocation && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-success">
                <Check className="h-3 w-3" /> {savedLocation}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {STAY_IN_LOOP_COPY.locationLine}
          </p>
          <div className="flex gap-2">
            <input
              aria-label="Enter location manually"
              value={manualLocation}
              onChange={(e) => {
                setManualLocation(e.target.value);
                setLocationError(null);
              }}
              placeholder="Area, city or postal code"
              className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-surface border border-border text-xs sm:text-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="h-10 px-3 shrink-0"
              disabled={manualLocation.trim().length < 2}
              onClick={handleSetManualLocation}
            >
              Set
            </Button>
          </div>
          {requestLocation && (
            <button
              type="button"
              onClick={() => void handleUseCurrentLocation()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
            >
              <Navigation className="h-3.5 w-3.5" /> Use current location
            </button>
          )}
          {locationError && <p className="text-[11px] text-destructive">{locationError}</p>}
        </div>

        {phoneDenied && (
          <div className="mt-4 rounded-2xl border border-border bg-background p-4 space-y-2.5">
            <p className="font-display font-bold text-sm text-foreground">
              {STAY_IN_LOOP_COPY.deniedHeading}
            </p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your member code is still always visible in the app. You can enable notifications
              anytime from your device settings.
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => setShowSettingsSteps(true)}
            >
              <Settings className="h-4 w-4" />
              {STAY_IN_LOOP_COPY.openSettingsButton}
            </Button>
            {showSettingsSteps && (
              <p className="text-xs text-muted-foreground leading-relaxed">
                Open your browser or phone Settings, select Notifications (or Site settings), and
                allow notifications for NomOut.
              </p>
            )}
          </div>
        )}

        <div className="mt-5 space-y-2.5">
          {phoneDenied ? (
            <Button
              type="button"
              variant="hero"
              size="lg"
              className="w-full"
              onClick={() => {
                commitLocationIfTyped();
                onComplete();
              }}
            >
              Continue
            </Button>
          ) : (
            <>
              {hasSelection && (
                <Button
                  type="button"
                  variant="hero"
                  size="lg"
                  className="w-full"
                  disabled={saving}
                  onClick={() => void handleTurnOn()}
                >
                  {saving ? "Turning on..." : STAY_IN_LOOP_COPY.turnOnButton}
                </Button>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleNotRightNow()}
                className="w-full py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {STAY_IN_LOOP_COPY.notRightNowButton}
              </button>
            </>
          )}

          <p className="text-[11px] text-muted-foreground text-center leading-relaxed pt-1">
            {STAY_IN_LOOP_COPY.footerPrefix}
            <a
              href="/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary font-semibold underline"
            >
              {STAY_IN_LOOP_COPY.footerLinkLabel}
            </a>
            {STAY_IN_LOOP_COPY.footerSuffix}
          </p>
        </div>
      </div>
    </div>
  );
};

const ChoiceCard = ({
  title,
  description,
  checked,
  disabled,
  onToggle,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    disabled={disabled}
    onClick={onToggle}
    className={`w-full rounded-2xl border p-3.5 flex items-start gap-3 text-left transition-all ${
      checked
        ? "border-primary bg-primary/10"
        : "border-border bg-background hover:border-primary/40"
    } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
  >
    <span
      className={`mt-0.5 h-5 w-5 rounded-md border grid place-items-center flex-shrink-0 transition-colors ${
        checked ? "bg-primary border-primary" : "border-border bg-surface"
      }`}
    >
      {checked && <Check className="h-3.5 w-3.5 text-primary-foreground" />}
    </span>
    <span className="flex-1 min-w-0">
      <span className="block font-display font-bold text-sm text-foreground">{title}</span>
      <span className="block text-xs text-muted-foreground mt-0.5 leading-relaxed">
        {description}
      </span>
    </span>
  </button>
);
