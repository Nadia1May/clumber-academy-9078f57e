import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CalendarCheck, FlaskConical, Layers, MessagesSquare, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CoursePricing, SectionHeading } from "@/components/course-pricing";
import { courseById } from "@/lib/courses";

import { IGCSE_FIRST_LESSON_ID } from "@/lib/course-pricing";

export const Route = createFileRoute("/courses/igcse-human-biology")({
  head: () => ({
    meta: [
      { title: "iGCSE Human Biology course and prices | Clumber Academy" },
      { name: "description", content: "Pearson Edexcel iGCSE Human Biology in six calm modules. See what is covered, compare self-paced, supported and small pod options, and check prices." },
      { property: "og:title", content: "iGCSE Human Biology course and prices | Clumber Academy" },
      { property: "og:description", content: "Pearson Edexcel iGCSE Human Biology in six calm modules. Choose self-paced study, supported study or a weekly small pod." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/courses/igcse-human-biology" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/courses/igcse-human-biology" }],
  }),
  component: CoursePage,
});

const courseFacts = [
  [PenLine, "Written exams only", "No practical lab endorsement."],
  [CalendarCheck, "No live deadlines", "Study when it suits you."],
  [Layers, "6 structured modules", "Buy one, two or all six."],
] as const;

function CoursePage() {
  const modules = courseById("igcse-human-biology")?.modules ?? [];
  return (
    <div>
      <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-6 md:pt-16">
        <Link to="/courses" className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-primary/20 px-4 font-semibold hover:border-primary/60"><ArrowLeft className="size-4" aria-hidden="true" /> All courses</Link>

        <article className="card-surface mt-6 rounded-3xl border-t-4 border-t-secondary-bright p-7 md:p-10">
          <div className="flex items-center justify-between gap-4">
            <span className="rounded-full bg-secondary/15 px-4 py-2 text-sm font-semibold text-secondary">Enrolling now</span>
            <FlaskConical className="size-8 text-secondary" aria-hidden="true" />
          </div>
          <h1 className="mt-6 font-extrabold">Pearson Edexcel iGCSE Human Biology</h1>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">The complete 4HB1 specification for home-educated students and adults returning to science. You sit the written papers as a private candidate.</p>
          <ul className="mt-8 grid gap-3 border-t border-primary/15 pt-7 sm:grid-cols-3">
            {courseFacts.map(([Icon, title, text]) => (
              <li key={title} className="flex items-center gap-3 rounded-2xl border border-primary/15 bg-background p-4"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-secondary/15"><Icon className="size-5 text-secondary" aria-hidden="true" /></span><span><span className="block font-semibold">{title}</span><span className="mt-0.5 block text-sm text-muted-foreground">{text}</span></span></li>
            ))}
          </ul>
          <h2 className="mt-8 text-xl font-bold">What you will cover</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {modules.map((module, index) => (
              <li key={module.title} className="rounded-2xl border border-primary/15 bg-background p-4"><p className="text-sm font-semibold text-secondary">Module {index + 1}</p><h3 className="mt-1 font-bold">{module.title}</h3><ul className="mt-3 flex flex-wrap gap-2">{module.topics.map((topic) => <li key={topic} className="rounded-full border border-primary/15 bg-card px-3 py-1.5 text-sm">{topic}</li>)}</ul></li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild variant="brand" size="lg" className="h-auto min-h-12 whitespace-normal py-3"><Link to="/worksheets/$id" params={{ id: IGCSE_FIRST_LESSON_ID }}>Try iGCSE Lesson 1.1 free <ArrowRight /></Link></Button>
            <Button asChild variant="calm" size="lg"><a href="#prices">See prices &amp; enrol</a></Button>
          </div>
        </article>

      </section>

      <CoursePricing />

      <section className="mx-auto max-w-7xl px-5 pb-12 sm:px-6">
        <SectionHeading label="Your way to learn" title="Need an option that isn't here? Speak to Nadia" />
        <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">Weekly one-to-one, an adult fast-track or a different mix of modules? Tell Nadia what would work and she will reply with availability and a quote.</p>
        <Button asChild variant="brand" size="lg" className="mt-6"><Link to="/contact">Speak to Nadia <ArrowRight /></Link></Button>
      </section>

      <section className="border-y border-primary/10 bg-card py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <SectionHeading label="Additional one-to-one support" title="Specialist tuition, when only individual time will do" />
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">Bespoke online tuition for GCSE Science and A-Level Biology, with strictly limited availability.</p>
            <Button asChild variant="calm" size="lg" className="mt-7"><Link to="/tuition">Explore one-to-one tuition <ArrowRight /></Link></Button>
          </div>
          <div className="rounded-2xl bg-primary p-7 text-primary-foreground shadow-card">
            <div className="flex items-center gap-3"><MessagesSquare className="size-7 text-secondary-tint" aria-hidden="true" /><h3 className="font-bold">One-to-one rates</h3></div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <p className="rounded-xl border border-primary-foreground/20 p-4"><span className="block text-sm text-primary-foreground/75">GCSE Science</span><strong className="mt-1 block font-display text-2xl">£45 per session</strong></p>
              <p className="rounded-xl border border-primary-foreground/20 p-4"><span className="block text-sm text-primary-foreground/75">A-Level Biology</span><strong className="mt-1 block font-display text-2xl">£85 per session</strong></p>
            </div>
            <p className="mt-5 text-sm text-primary-foreground/75">Strictly limited availability. Join the waitlist through the tuition page.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
