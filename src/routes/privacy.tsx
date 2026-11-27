import { createFileRoute } from "@tanstack/react-router";
import Legal from "@/components/Legal";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | NomOut" },
      { name: "description", content: "NomOut Privacy Policy." },
      { property: "og:title", content: "Privacy Policy | NomOut" },
      { property: "og:description", content: "NomOut Privacy Policy." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <Legal kind="privacy" />,
});
