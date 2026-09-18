import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, FlaskConical, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/tuition")({
  head: () => ({ meta: [
    { title: "Online Science Tuition & Pricing | Clumber Academy" },
    { name: "description", content: "KS3 and GCSE Science tuition, A-Level Biology tuition, and supportive study skills sessions with Nadia." },
    { property: "og:title", content: "Tuition & Pricing | Clumber Academy" },
    { property: "og:description", content: "Personalised online science tuition from £30 per hour." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "/tuition" }] }),
  component: TuitionPage,
});

const services = [
  { icon: FlaskConical, title: "KS3 and GCSE Tuition", price: "£30/hour", text: "Personalised online Biology tuition tailored to individual learning style, confidence level and goals. Sessions can support school learning, GCSE preparation, home education and students who benefit from a more flexible approach to learning. Full combined science (including Chemistry and Physics) tuition also included." },
  { icon: BookOpen, title: "A-Level Biology Tuition", price: "£55/hour", text: "Support with challenging Biology topics, exam preparation and developing a deeper understanding of the subject. Sessions are tailored to the individual learner and their academic goals." },
  { icon: ListChecks, title: "Study Skills & Academic Support", price: "£30/hour", text: "Support with organisation, revision planning, time management, exam preparation and building confidence in learning. Particularly suitable for neurodivergent learners and students who feel overwhelmed by traditional approaches to studying." },
];

function TuitionPage() {
  return <div><section className="bg-primary py-20 text-primary-foreground"><div className="mx-auto max-w-7xl px-5 sm:px-6"><p className="font-mono text-xs uppercase text-secondary">Tuition & services</p><h1 className="mt-4 max-w-4xl text-4xl font-extrabold sm:text-6xl">Clear, personalised support for science and study</h1><p className="mt-6 max-w-2xl text-lg leading-relaxed text-primary-foreground/75">Sessions adapt to the individual learner, with space to ask questions, revisit ideas and build understanding at a manageable pace.</p></div></section><section className="mx-auto max-w-7xl px-5 py-16 sm:px-6"><div className="grid gap-5 lg:grid-cols-3">{services.map(({ icon: Icon, title, price, text }, index) => <article key={title} className={`flex flex-col rounded-lg p-7 ${index === 0 ? "bg-secondary text-secondary-foreground" : "bg-card"}`}><Icon className="size-7"/><h2 className="mt-10 text-2xl font-bold">{title}</h2><p className="mt-2 font-display text-3xl font-extrabold">{price}</p><p className={`mt-5 flex-1 leading-relaxed ${index === 0 ? "text-secondary-foreground/85" : "text-muted-foreground"}`}>{text}</p><Button asChild variant={index === 0 ? "inverse" : "default"} className="mt-8"><Link to="/contact">Book your Free Consultation <ArrowRight /></Link></Button></article>)}</div></section></div>;
}