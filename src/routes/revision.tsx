import { createFileRoute } from "@tanstack/react-router";
import { RevisionWaitlist } from "@/components/revision-waitlist";

export const Route = createFileRoute("/revision")({
  head: () => ({ meta: [
    { title: "Revision & Labs Coming Soon | Clumber Academy" },
    { name: "description", content: "Free science revision cards, RAG checklists and interactive labs are coming soon. Join the waitlist for the opening email." },
    { property: "og:title", content: "Revision & Labs Coming Soon | Clumber Academy" },
    { property: "og:description", content: "Join the waitlist for calm science flashcards, RAG checklists and interactive labs." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ], links: [{ rel: "canonical", href: "/revision" }] }),
  component: RevisionWaitlist,
});
