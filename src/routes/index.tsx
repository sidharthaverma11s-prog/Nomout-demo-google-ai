import { createFileRoute } from "@tanstack/react-router";
import NomOutApp from "@/components/NomOutApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NomOut - Premium Dining Passes" },
      { name: "description", content: "Discover premium restaurants and unlock exclusive dining discounts with NomOut." },
      { property: "og:title", content: "NomOut - Premium Dining Passes" },
      { property: "og:description", content: "Discover premium restaurants and unlock exclusive dining discounts with NomOut." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NomOutApp,
});
