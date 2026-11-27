import { createFileRoute } from "@tanstack/react-router";
import { verifyCsrfRequest } from "@/server/session";
import { issueOtpChallenge } from "@/server/store";

export const Route = createFileRoute("/api/auth/send-otp")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!verifyCsrfRequest(request)) {
          return Response.json({ error: "Invalid request origin." }, { status: 403 });
        }

        let body: { phone?: unknown };
        try {
          body = (await request.json()) as { phone?: unknown };
        } catch {
          return Response.json({ error: "Invalid JSON body." }, { status: 400 });
        }

        if (typeof body.phone !== "string") {
          return Response.json({ error: "Phone number is required." }, { status: 400 });
        }

        const challenge = issueOtpChallenge(body.phone);
        if (!challenge) {
          return Response.json(
            { error: "Enter a valid 10-digit Canada/US phone number." },
            { status: 400 },
          );
        }

        const hasSmsProvider = Boolean(
          process.env["TWILIO_ACCOUNT_SID"] &&
          process.env["TWILIO_AUTH_TOKEN"] &&
          process.env["TWILIO_FROM_NUMBER"],
        );

        // When no SMS gateway is configured, return the preview code so users can complete sign-in in preview.
        return Response.json({
          ok: true,
          phone: challenge.display,
          ...(hasSmsProvider ? {} : { previewCode: challenge.code }),
        });
      },
    },
  },
});
