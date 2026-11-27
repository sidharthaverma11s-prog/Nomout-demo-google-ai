import {
  NOTIFICATION_CONSENT_VERSION,
  STAY_IN_LOOP_EXACT_WORDING,
  type NotificationConsentAction,
} from "@/lib/notification-consent";
import { getAuthenticatedUser, toPublicUser, verifyCsrfRequest } from "@/server/session";

const ALLOWED_ACTIONS: ReadonlySet<NotificationConsentAction> = new Set([
  "turn_on",
  "not_right_now",
  "denied",
  "settings_update",
]);

export async function handleNotificationPreferencesRequest(request: Request): Promise<Response> {
  if (!verifyCsrfRequest(request)) {
    return Response.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const user = getAuthenticatedUser(request);
  if (!user) {
    return Response.json({ error: "Please sign in first." }, { status: 401 });
  }

  let body: {
    passAlerts?: unknown;
    offersAndDrops?: unknown;
    action?: unknown;
    wordingVersion?: unknown;
    exactWording?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof body.passAlerts !== "boolean" || typeof body.offersAndDrops !== "boolean") {
    return Response.json(
      { error: "Notification preferences must be boolean values." },
      { status: 400 },
    );
  }

  const action =
    typeof body.action === "string" && ALLOWED_ACTIONS.has(body.action as NotificationConsentAction)
      ? (body.action as NotificationConsentAction)
      : null;
  if (!action) {
    return Response.json({ error: "Invalid consent action." }, { status: 400 });
  }

  const wordingVersion =
    typeof body.wordingVersion === "string" && body.wordingVersion.trim().length > 0
      ? body.wordingVersion.trim().slice(0, 64)
      : NOTIFICATION_CONSENT_VERSION;

  const exactWording =
    typeof body.exactWording === "string" && body.exactWording.trim().length > 0
      ? body.exactWording.trim().slice(0, 1000)
      : STAY_IN_LOOP_EXACT_WORDING;

  user.marketingOptIn = body.offersAndDrops;
  user.notificationConsent = {
    passAlerts: body.passAlerts,
    offersAndDrops: body.offersAndDrops,
    action,
    recordedAt: new Date().toISOString(),
    wordingVersion,
    exactWording,
  };

  return Response.json({ user: toPublicUser(user) });
}
