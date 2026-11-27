import { createFileRoute } from "@tanstack/react-router";
import { createSessionToken, getAuthenticatedUser, toPublicUser } from "@/server/session";

export const Route = createFileRoute("/api/auth/me")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const user = getAuthenticatedUser(request);
        if (!user) {
          return Response.json({ authenticated: false, user: null });
        }

        return Response.json({
          authenticated: true,
          user: toPublicUser(user),
          token: createSessionToken(user.id),
        });
      },
    },
  },
});
