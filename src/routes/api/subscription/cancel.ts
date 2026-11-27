import { createFileRoute } from "@tanstack/react-router";
import { getAuthenticatedUser, toPublicUser, verifyCsrfRequest } from "@/server/session";
import { cancelDemoSubscriptionForUser } from "@/server/subscription";

export const Route = createFileRoute("/api/subscription/cancel")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!verifyCsrfRequest(request)) {
          return Response.json({ error: "Invalid request origin." }, { status: 403 });
        }

        const user = getAuthenticatedUser(request);
        if (!user) {
          return Response.json(
            { error: "Please sign in to manage your subscription." },
            { status: 401 },
          );
        }

        const updated = cancelDemoSubscriptionForUser(user);
        if (!updated) {
          return Response.json(
            { error: "No active NomOut+ subscription was found to cancel." },
            { status: 400 },
          );
        }

        return Response.json({ user: toPublicUser(updated) });
      },
    },
  },
});
