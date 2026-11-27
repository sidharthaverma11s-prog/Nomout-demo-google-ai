import { createFileRoute } from "@tanstack/react-router";
import {
  buildSessionCookieHeader,
  createSessionToken,
  toPublicUser,
  verifyCsrfRequest,
} from "@/server/session";
import { verifyOtpAndGetUser } from "@/server/store";

export const Route = createFileRoute("/api/auth/verify-otp")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!verifyCsrfRequest(request)) {
          return Response.json({ error: "Invalid request origin." }, { status: 403 });
        }

        let body: { phone?: unknown; code?: unknown };
        try {
          body = (await request.json()) as { phone?: unknown; code?: unknown };
        } catch {
          return Response.json({ error: "Invalid JSON body." }, { status: 400 });
        }

        if (typeof body.phone !== "string" || typeof body.code !== "string") {
          return Response.json(
            { error: "Phone number and 6-digit code are required." },
            { status: 400 },
          );
        }

        const result = verifyOtpAndGetUser(body.phone, body.code);
        if (!result.ok) {
          return Response.json({ error: result.error }, { status: result.status });
        }

        const token = createSessionToken(result.user.id);
        return Response.json(
          { user: toPublicUser(result.user), token },
          {
            status: 200,
            headers: {
              "Set-Cookie": buildSessionCookieHeader(request, result.user.id),
            },
          },
        );
      },
    },
  },
});
