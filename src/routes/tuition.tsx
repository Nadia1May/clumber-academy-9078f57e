import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, FlaskConical, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/tuition")({
  head: () => ({ meta: [
    { title: "Online Science Tuition & Pricing | Clumber Academy" },
    { name: "description", content: "KS3 and GCSE Science tuition, and A-Level Biology tuition with Nadia, tailored for neurodivergent and home-educated learners." },
    { property: "og:title", content: "Tuition & Pricing | Clumber Academy" },
    { property: "og:description", content: "Personalised online science tuition from £40 per hour." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "/tuition" }] }),
  component: TuitionPage,
});

const services = [
  { icon: FlaskConical, title: "KS3 and GCSE Science", price: "£40/hour", text: "Specialist 1-on-1 tuition covering Biology, Chemistry, and Physics. Designed for neurodivergent and home-educated learners who thrive with visual explanations, calm pacing, and zero pressure. Includes practical executive function support: revision schedules, note organisation, and gentle study routines tailored to how your brain works." },
  { icon: BookOpen, title: "A-Level Biology Tuition", price: "£55/hour", text: "Targeted support with complex biochemical pathways, required practicals, and mark-scheme essay technique, led by Nadia May (MRes in Cancer Biology). Includes advanced study mentoring: active recall systems, time management, and anxiety-free exam preparation." },
  { icon: ListChecks, title: "Study Skills & Academic Support", price: "£30/hour", text: "Support with organisation, revision planning, time management, exam preparation and building confidence in learning. Particularly suitable for neurodivergent learners and students who feel overwhelmed by traditional approaches to studying." },
];

function TuitionPage() {
  return <div><section className="border-b border-primary/10 bg-chapter py-20"><div className="mx-auto max-w-7xl px-5 sm:px-6"><p className="text-xs text-secondary">Tuition & services</p><h1 className="mt-4 max-w-4xl font-extrabold text-primary">Clear, personalised support for science and study</h1><p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">Sessions adapt to the individual learner, with space to ask questions, revisit ideas and build understanding at a manageable pace.</p></div></section><section className="mx-auto max-w-7xl px-5 py-16 sm:px-6"><div className="grid gap-5 lg:grid-cols-3">{services.map(({ icon: Icon, title, price, text }, index) => <article key={title} className={`flex flex-col rounded-lg p-7 ${index === 0 ? "border-2 border-secondary/60 bg-card shadow-card" : "card-surface"}`}><Icon className="size-7 text-secondary"/><h3 className="mt-10 font-bold">{title}</h3><p className="mt-2 font-display text-3xl font-extrabold text-secondary">{price}</p><p className="mt-5 flex-1 leading-relaxed text-muted-foreground">{text}</p><Button asChild variant={index === 0 ? "brand" : "default"} className="mt-8"><Link to="/contact">Book your Free Consultation <ArrowRight /></Link></Button></article>)}</div></section></div>;
}