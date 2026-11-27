export const NOTIFICATION_CONSENT_VERSION = "stay-in-loop-v3";

export const STAY_IN_LOOP_COPY = {
  heading: "Never miss your table",
  body: "We'll send your member code and a reminder before your booking. Choose what else you'd like to hear about and set your location. You can change this anytime in Settings.",
  offersTitle: "Offers & drops",
  offersLine: "Flash deals and new restaurant drops near you.",
  passAlertsTitle: "Pass alerts",
  passAlertsLine: "Your member code, confirmation and arrival reminders.",
  locationTitle: "Your location",
  locationLine: "Enter your area manually or use your current location for nearby offers.",
  turnOnButton: "Turn on",
  notRightNowButton: "Not right now",
  // NOTE: Have a lawyer review and approve this consent wording before launch.
  footerPrefix: "By continuing you agree to our ",
  footerLinkLabel: "Privacy Policy",
  footerSuffix: ". Booking emails are always sent.",
  deniedHeading: "Notifications are off on your phone",
  openSettingsButton: "Open phone settings",
} as const;

export const STAY_IN_LOOP_EXACT_WORDING = [
  STAY_IN_LOOP_COPY.heading,
  STAY_IN_LOOP_COPY.body,
  `${STAY_IN_LOOP_COPY.offersTitle}: ${STAY_IN_LOOP_COPY.offersLine}`,
  `${STAY_IN_LOOP_COPY.passAlertsTitle}: ${STAY_IN_LOOP_COPY.passAlertsLine}`,
  `${STAY_IN_LOOP_COPY.footerPrefix}${STAY_IN_LOOP_COPY.footerLinkLabel}${STAY_IN_LOOP_COPY.footerSuffix}`,
].join(" | ");

export type NotificationConsentAction = "turn_on" | "not_right_now" | "denied" | "settings_update";

export interface NotificationConsentRecord {
  passAlerts: boolean;
  offersAndDrops: boolean;
  action: NotificationConsentAction;
  recordedAt: string;
  wordingVersion: string;
  exactWording: string;
}
