import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { FreeStudySpace } from "@/components/free-study-space";
import { Button } from "@/components/ui/button";
import { listPublishedWorksheets } from "@/lib/worksheets.functions";
import { listPublishedRevisionCards } from "@/lib/revision-cards.functions";
import { listPublishedInteractiveLabs } from "@/lib/interactive-labs.functions";

export const Route = createFileRoute("/revision")({
  head: () => ({ meta: [
    { title: "Free Revision & Labs | Clumber Academy" },
    { name: "description", content: "Free science revision cards, a RAG sheet with a personal revision menu, and interactive labs. No sign-up needed." },
    { property: "og:title", content: "Free Revision & Labs | Clumber Academy" },
    { property: "og:description", content: "Free revision cards, a personal revision menu and interactive labs, at your own pace." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ], links: [{ rel: "canonical", href: "/revision" }] }),
  validateSearch: (search: Record<string, unknown>): { tab?: "rag" | "labs" } => {
    const tab = search["tab"];
    return tab === "rag" || tab === "labs" ? { tab } : {};
  },
  loader: async () => {
    const [worksheets, cards, labs] = await Promise.all([
      listPublishedWorksheets(),
      listPublishedRevisionCards().catch(() => []),
      listPublishedInteractiveLabs().catch(() => []),
    ]);
    return { worksheets, cards, labs };
  },
  errorComponent: ({ error }: ErrorComponentProps) => <div className="mx-auto max-w-3xl px-5 py-16"><h1 className="font-extrabold">Revision could not load</h1><p className="mt-3 text-muted-foreground">{error instanceof Error && error.message ? error.message : "Please try again in a moment."}</p><Button asChild className="mt-6"><Link to="/">Back to home</Link></Button></div>,
  notFoundComponent: () => <div className="mx-auto max-w-3xl px-5 py-16"><h1 className="font-extrabold">Page not found</h1><Button asChild className="mt-6"><Link to="/">Back to home</Link></Button></div>,
  component: Revision,
});

function Revision() {
  const { worksheets, cards, labs } = Route.useLoaderData();
  const tab = Route.useSearch().tab;
  return <FreeStudySpace worksheets={worksheets} cards={cards} labs={labs} initialTab={tab ?? "revision"} />;
}
