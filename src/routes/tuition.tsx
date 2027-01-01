import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/tuition")({
  head: () => ({ meta: [
    { title: "Online Science Tuition & Pricing | Clumber Academy" },
    { name: "description", content: "KS3 and GCSE Science tuition, and A-Level Biology tuition with Nadia, tailored for neurodivergent and home-educated learners." },
    { property: "og:title", content: "Tuition & Pricing | Clumber Academy" },
    { property: "og:description", content: "Strictly limited one-to-one science tuition from £45 per session." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "/tuition" }] }),
  component: TuitionPage,
});

const services = [
  { icon: FlaskConical, badge: "Strictly limited availability", title: "KS3 and GCSE Science", price: "£45 per session", text: "Specialist 1-on-1 tuition covering Biology, Chemistry, and Physics. Designed for neurodivergent and home-educated learners who thrive with visual explanations, calm pacing, and zero pressure. Includes practical executive function support: revision schedules, note organisation, and gentle study routines tailored to how your brain works." },
  { icon: BookOpen, badge: "Postgraduate Specialist", title: "A-Level Biology Tuition", price: "£85 per session", text: "Targeted support with complex biochemical pathways, required practicals, and mark-scheme essay technique, led by Nadia May (MRes in Cancer Biology). Includes advanced study mentoring: active recall systems, time management, and anxiety-free exam preparation." },
];

function TuitionPage() {
  return <div><section className="px-3 pt-4 sm:px-6"><div className="mx-auto max-w-7xl rounded-3xl bg-primary px-6 py-12 text-primary-foreground shadow-lg sm:px-10"><p className="text-sm text-secondary-tint">Tuition & services</p><h1 className="mt-4 max-w-4xl font-extrabold">Clear, personalised support <span className="text-secondary-tint">for science and study.</span></h1><p className="mt-5 max-w-2xl text-lg leading-relaxed text-primary-foreground/85">Sessions adapt to the individual learner, with space to ask questions, revisit ideas and build understanding at a manageable pace.</p></div></section><section className="mx-auto max-w-7xl px-5 py-16 sm:px-6"><div className="grid gap-5 lg:grid-cols-2">{services.map(({ icon: Icon, badge, title, price, text }, index) => <article key={title} className={`flex flex-col rounded-lg p-7 ${index === 0 ? "border-2 border-secondary/60 bg-card shadow-card" : "card-surface"}`}><div className="flex flex-wrap items-center gap-3"><Icon className="size-7 shrink-0 text-secondary" aria-hidden="true"/><span className="rounded-full bg-secondary/15 px-3 py-1 text-sm font-semibold text-secondary">{badge}</span></div><h3 className="mt-6 font-bold">{title}</h3><p className="mt-2 font-display text-3xl font-extrabold text-secondary">{price}</p><p className="mt-5 flex-1 leading-relaxed text-muted-foreground">{text}</p><Button asChild variant={index === 0 ? "brand" : "default"} className="mt-8"><Link to="/contact">Book your Free Consultation <ArrowRight /></Link></Button></article>)}</div></section></div>;
}
