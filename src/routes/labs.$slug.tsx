import { createFileRoute } from "@tanstack/react-router";
import { RevisionWaitlist } from "@/components/revision-waitlist";

export const Route = createFileRoute("/labs/$slug")({
  head: () => ({ meta: [
    { title: "Interactive Labs Coming Soon | Clumber Academy" },
    { name: "description", content: "Clumber Academy interactive science labs are coming soon. Join the Revision & Labs waitlist for the opening email." },
    { name: "robots", content: "noindex" },
    { property: "og:title", content: "Interactive Labs Coming Soon | Clumber Academy" },
    { property: "og:description", content: "Join the waitlist for interactive science labs from Clumber Academy." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: RevisionWaitlist,
});
