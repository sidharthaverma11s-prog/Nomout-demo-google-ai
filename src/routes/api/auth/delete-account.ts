import { createFileRoute } from "@tanstack/react-router";
import {
  buildClearSessionCookieHeader,
  getAuthenticatedUser,
  verifyCsrfRequest,
} from "@/server/session";
import { deleteUser } from "@/server/store";

export const Route = createFileRoute("/api/auth/delete-account")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!verifyCsrfRequest(request)) {
          return Response.json({ error: "Invalid request origin." }, { status: 403 });
        }

        const user = getAuthenticatedUser(request);
        if (user) {
          deleteUser(user.id);
        }

        return Response.json(
          { ok: true },
          {
            headers: {
              "Set-Cookie": buildClearSessionCookieHeader(request),
            },
          },
        );
      },
    },
  },
});
