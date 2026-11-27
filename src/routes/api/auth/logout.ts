import { createFileRoute } from "@tanstack/react-router";
import { buildClearSessionCookieHeader, verifyCsrfRequest } from "@/server/session";

export const Route = createFileRoute("/api/auth/logout")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!verifyCsrfRequest(request)) {
          return Response.json({ error: "Invalid request origin." }, { status: 403 });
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
