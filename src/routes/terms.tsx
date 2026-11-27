import { createFileRoute } from "@tanstack/react-router";
import Legal from "@/components/Legal";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service | NomOut" },
      { name: "description", content: "NomOut Terms of Service." },
      { property: "og:title", content: "Terms of Service | NomOut" },
      { property: "og:description", content: "NomOut Terms of Service." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <Legal kind="terms" />,
});
