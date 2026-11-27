import { createFileRoute } from "@tanstack/react-router";
import { getAuthenticatedUser, toPublicUser, verifyCsrfRequest } from "@/server/session";
import { parsePlan, subscribeDemoForUser } from "@/server/subscription";

export const Route = createFileRoute("/api/subscription/subscribe")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!verifyCsrfRequest(request)) {
          return Response.json({ error: "Invalid request origin." }, { status: 403 });
        }

        const user = getAuthenticatedUser(request);
        if (!user) {
          return Response.json(
            { error: "Please sign in before subscribing to NomOut+." },
            { status: 401 },
          );
        }

        let body: { plan?: unknown };
        try {
          body = (await request.json()) as { plan?: unknown };
        } catch {
          return Response.json({ error: "Invalid JSON body." }, { status: 400 });
        }

        const plan = parsePlan(body.plan);
        if (!plan) {
          return Response.json(
            { error: "Please select either the monthly or annual plan." },
            { status: 400 },
          );
        }

        const updated = subscribeDemoForUser(user, plan);
        return Response.json({ user: toPublicUser(updated) });
      },
    },
  },
});
