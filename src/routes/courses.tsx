import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, FlaskConical, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CoursePricing, SectionHeading } from "@/components/course-pricing";
import { courseById } from "@/lib/courses";

const FREE_LESSON_ID = "230e554b-522e-4ae2-88e2-3bc48e932d21";

export const Route = createFileRoute("/courses")({
  head: () => ({
    meta: [
      { title: "Courses and Prices | Clumber Academy" },
      { name: "description", content: "Pearson Edexcel iGCSE Human Biology in six calm modules. See what is covered, compare self-paced, supported and small pod options, and check prices." },
      { property: "og:title", content: "Courses and prices | Clumber Academy" },
      { property: "og:description", content: "See what each course covers and choose self-paced study, supported study or a weekly small pod." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/courses" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/courses" }],
  }),
  component: CoursesPage,
});

const courseFacts = [
  ["Six manageable modules", "Buy one module, a two-module term pass or the full course."],
  ["Written exams only", "No practical lab endorsement, so it suits private candidates and home education."],
  ["No live lessons required", "Study when it suits you, with a personal portal that keeps your place."],
] as const;

function CoursesPage() {
  const topics = courseById("igcse-human-biology")?.modules?.flatMap((module) => module.topics) ?? [];
  return (
    <div>
      <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-6 md:pt-16">
        <SectionHeading label="Courses" title="Choose your course, then the support that fits" />
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">The first lesson of every course is free to try, with no sign-up. Prices are further down this page.</p>

        <article className="card-surface mt-9 rounded-3xl border-t-4 border-t-secondary-bright p-7 md:p-10">
          <div className="flex items-center justify-between gap-4">
            <span className="rounded-full bg-secondary/15 px-4 py-2 text-sm font-semibold text-secondary">Enrolling now</span>
            <FlaskConical className="size-8 text-secondary" aria-hidden="true" />
          </div>
          <h1 className="mt-6 font-extrabold">Pearson Edexcel iGCSE Human Biology</h1>
          <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">The complete 4HB1 specification for home-educated students and adults returning to science for nursing or Access to HE. You sit the written papers as a private candidate at an exam centre.</p>
          <div className="mt-8 grid gap-8 border-t border-primary/15 pt-7 lg:grid-cols-2">
            <dl className="grid content-start gap-4">
              {courseFacts.map(([title, text]) => (
                <div key={title} className="flex items-start gap-3"><Check className="mt-1 size-5 shrink-0 text-secondary" aria-hidden="true" /><div><dt className="font-semibold">{title}</dt><dd className="mt-1 text-sm text-muted-foreground">{text}</dd></div></div>
              ))}
            </dl>
            <div>
              <h2 className="text-xl font-bold">What you will cover</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {topics.map((topic) => <li key={topic} className="rounded-full border border-primary/15 bg-background px-3 py-1.5 text-sm">{topic}</li>)}
              </ul>
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild variant="brand" size="lg"><Link to="/worksheets/$id" params={{ id: FREE_LESSON_ID }}>Try the first lesson free <ArrowRight /></Link></Button>
            <Button asChild variant="calm" size="lg"><Link to="/courses" hash="prices">See prices</Link></Button>
          </div>
        </article>

        <article className="mt-5 flex flex-col gap-5 rounded-2xl border border-primary/15 bg-card p-6 sm:flex-row sm:items-center sm:justify-between md:p-8">
          <div>
            <h2 className="text-xl font-bold">KS3 Science</h2>
            <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">Biology, chemistry and physics for Years 7, 8 and 9 in short, calm lessons. Browse the topics and try the first lesson free in the Student Hub.</p>
          </div>
          <Button asChild variant="calm" className="w-fit shrink-0"><Link to="/student-hub">Open the Student Hub <ArrowRight /></Link></Button>
        </article>
      </section>

      <CoursePricing />

      <section className="border-y border-primary/10 bg-card py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <SectionHeading label="Additional one-to-one support" title="Specialist tuition, when only individual time will do" />
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">Bespoke online tuition for KS3 and GCSE Science, and A-Level Biology. Availability is strictly limited so courses and small pods remain Nadia's main teaching focus.</p>
            <Button asChild variant="calm" size="lg" className="mt-7"><Link to="/tuition">Explore one-to-one tuition <ArrowRight /></Link></Button>
          </div>
          <div className="rounded-2xl bg-primary p-7 text-primary-foreground shadow-card">
            <div className="flex items-center gap-3"><MessagesSquare className="size-7 text-secondary-tint" aria-hidden="true" /><h3 className="font-bold">One-to-one rates</h3></div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <p className="rounded-xl border border-primary-foreground/20 p-4"><span className="block text-sm text-primary-foreground/75">KS3 and GCSE Science</span><strong className="mt-1 block font-display text-2xl">£45 per hour</strong></p>
              <p className="rounded-xl border border-primary-foreground/20 p-4"><span className="block text-sm text-primary-foreground/75">A-Level Biology</span><strong className="mt-1 block font-display text-2xl">£55 per hour</strong></p>
            </div>
            <p className="mt-5 text-sm text-primary-foreground/75">Strictly limited availability. Join the waitlist through the tuition page.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
