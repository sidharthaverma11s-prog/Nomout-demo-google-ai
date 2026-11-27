import { createFileRoute } from "@tanstack/react-router";
import { handleNotificationPreferencesRequest } from "@/server/notification-consent";

export const Route = createFileRoute("/api/auth/notification-preferences")({
  server: {
    handlers: {
      POST: async ({ request }) => handleNotificationPreferencesRequest(request),
    },
  },
});
