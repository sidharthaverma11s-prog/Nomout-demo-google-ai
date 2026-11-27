import { createFileRoute } from "@tanstack/react-router";
import { getAuthenticatedUser, toPublicUser, verifyCsrfRequest } from "@/server/session";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const Route = createFileRoute("/api/auth/profile")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!verifyCsrfRequest(request)) {
          return Response.json({ error: "Invalid request origin." }, { status: 403 });
        }

        const user = getAuthenticatedUser(request);
        if (!user) {
          return Response.json({ error: "Please sign in first." }, { status: 401 });
        }

        let body: {
          name?: unknown;
          email?: unknown;
          birth?: unknown;
          anniv?: unknown;
          optIn?: unknown;
        };
        try {
          body = (await request.json()) as typeof body;
        } catch {
          return Response.json({ error: "Invalid JSON body." }, { status: 400 });
        }

        const name = typeof body.name === "string" ? body.name.trim() : "";
        const email = typeof body.email === "string" ? body.email.trim() : "";

        if (name.length < 1 || name.length > 100) {
          return Response.json({ error: "Please enter your name." }, { status: 400 });
        }
        if (!EMAIL_RE.test(email) || email.length > 254) {
          return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
        }

        user.name = name;
        user.email = email;
        if (typeof body.birth === "string" && /^\d{2}-\d{2}$/.test(body.birth)) {
          user.birth = body.birth;
        }
        if (typeof body.anniv === "string" && /^\d{2}-\d{2}$/.test(body.anniv)) {
          user.anniv = body.anniv;
        }
        if (typeof body.optIn === "boolean") {
          user.marketingOptIn = body.optIn;
        }

        return Response.json({ user: toPublicUser(user) });
      },
    },
  },
});
