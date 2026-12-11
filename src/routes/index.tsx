import { createFileRoute, Link } from "@tanstack/react-router";
import { IGCSE_FIRST_LESSON_ID } from "@/lib/course-pricing";
import { ArrowRight, BookOpen, Coffee, FlaskConical, GraduationCap, MousePointer2, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/course-pricing";
import { LessonPeek } from "@/components/lesson-peek";
import nadiaPortrait from "@/assets/nadia-portrait.jpg.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Calm iGCSE Science Courses | Clumber Academy" },
      { name: "description", content: "Calm iGCSE Human Biology courses, one concept at a time, for neurodivergent learners, home-educated students and adults returning to science." },
      { property: "og:title", content: "Calm science learning, one concept at a time | Clumber Academy" },
      { property: "og:description", content: "Learn at your own pace, with interactive lessons, revision tools and optional live support from Nadia." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});

const lessonSteps = [
  { icon: BookOpen, title: "Read without a timer", text: "Clear concept chunks and custom diagrams." },
  { icon: MousePointer2, title: "Learn by doing", text: "Drag, connect, sort and hunt for answers." },
  { icon: Coffee, title: "Take a real breather", text: "A built-in stretch break, back when you are ready." },
  { icon: GraduationCap, title: "Revisit and apply", text: "Flashcards and real exam questions build recall." },
] as const;

function Index() {
  return (
    <div>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6 md:py-16">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="animate-rise flex flex-col justify-center rounded-lg bg-primary p-7 text-primary-foreground md:p-10">
          <p className="flex items-center gap-2 text-sm font-semibold text-secondary-tint"><Sparkles className="size-5" aria-hidden="true" />Science that works with your brain</p>
          <h1 className="mt-6 max-w-3xl font-extrabold leading-[1.08]">Calm science learning, <span className="text-secondary-tint">one concept at a time</span>.</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-primary-foreground/85">For neurodivergent learners, home-educated families and adults returning to study.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button asChild variant="brand" size="lg"><Link to="/worksheets/$id" params={{ id: IGCSE_FIRST_LESSON_ID }}>Try iGCSE Lesson 1.1 free <ArrowRight /></Link></Button>

          </div>
          <p className="mt-4 text-primary-foreground/80">No sign-up or card details needed.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <article className="card-surface flex flex-col rounded-lg border-t-4 border-t-secondary-bright p-6">
            <p className="flex items-center gap-2 font-semibold text-secondary"><GraduationCap className="size-5" aria-hidden="true" />Home educating or returning to study?</p>
            <h2 className="mt-3 font-bold">Pearson Edexcel iGCSE Human Biology</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">Six modules, written exams only. Study self-paced or with support from Nadia.</p>
            <Button asChild variant="brand" className="mt-5 h-auto min-h-12 w-full whitespace-normal py-3"><Link to="/courses/igcse-human-biology">Explore iGCSE course &amp; prices <ArrowRight /></Link></Button>
          </article>
          <article className="card-surface flex flex-col rounded-lg border-t-4 border-t-primary p-6">
            <p className="flex items-center gap-2 font-semibold text-secondary"><FlaskConical className="size-5" aria-hidden="true" />At school and need revision help?</p>
            <h2 className="mt-3 font-bold">Free GCSE &amp; KS3 revision &amp; labs</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">Revision cards, labs and RAG checklists are still in the workshop.</p>
            <Button asChild variant="brand" className="mt-5 h-auto min-h-12 w-full whitespace-normal py-3"><Link to="/revision">Join the Revision &amp; Labs waitlist <ArrowRight /></Link></Button>
          </article>
        </div>
        </div>
      </section>

      <section aria-label="Take a peek inside a lesson" className="mx-auto max-w-7xl px-5 pb-12 sm:px-6 md:pb-16">
        <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div>
            <SectionHeading label="Take a peek inside a lesson" title="See what a learner sees" />
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">Tap around this small sample. The real lesson works the same way.</p>
            <Button asChild variant="brand" size="lg" className="mt-6 h-auto min-h-12 whitespace-normal py-3"><Link to="/worksheets/$id" params={{ id: IGCSE_FIRST_LESSON_ID }}>Try the full Lesson 1.1 free <ArrowRight /></Link></Button>
          </div>
          <LessonPeek />
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <SectionHeading label="Inside every lesson" title="A calm rhythm, from new idea to exam confidence" inverse />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {lessonSteps.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="rounded-2xl border border-primary-foreground/20 bg-primary-foreground/10 p-6">
                <div className="flex items-center justify-between"><Icon className="size-7 text-secondary-tint" aria-hidden="true" /><span className="grid size-8 place-items-center rounded-full bg-primary-foreground font-display font-bold text-primary">{index + 1}</span></div>
                <h3 className="mt-6 font-bold">{title}</h3>
                <p className="mt-3 leading-relaxed text-primary-foreground/75">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="about" aria-label="Meet Nadia" className="scroll-mt-28 border-y border-primary/15 bg-card py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <figure className="mx-auto max-w-xs lg:mx-0">
            <img src={nadiaPortrait.url} alt="Nadia May, founder of Clumber Academy" width={512} height={512} className="w-48 rounded-2xl border border-primary/15 object-cover shadow-card sm:w-56 lg:w-full" />
            <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">Nadia May, MRes Cancer Biology<span className="mt-1 block">Science specialist and enhanced DBS checked</span></figcaption>
          </figure>
          <div>
            <SectionHeading label="Meet Nadia" title="Research-informed science, designed with neurodivergent learners in mind" />
            <div className="mt-6 max-w-2xl space-y-5 text-lg leading-relaxed text-muted-foreground">
              <p>I have a Master's degree in Cancer Biology and have supported learners online since 2021. My experience across mainstream secondary schools and Alternative Provision showed me how easily bright learners can be shut out by confusing language, crowded classrooms and high-pressure teaching.</p>
              <p>Clumber Academy turns that experience into a calmer way to learn. Every lesson breaks one idea into visual, manageable steps, with no shame in getting things wrong. The courses are designed for neurodivergent young people, home-educated students and adults building towards nursing, science or Access to HE.</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Testimonials" className="mx-auto max-w-7xl px-5 py-12 sm:px-6 sm:py-16">
        <SectionHeading label="What parents and students say" title="Thoughtful support that makes a difference" />
        <div className="mt-10 grid gap-4 xl:grid-cols-3">
          {[
            ["My daughter said she learnt more in a 50-minute session with Nadia than she did during the entire time she worked with a previous face-to-face tutor. The level Nadia teaches at is perfect for her.", "Parent of KS3 student"],
            ["Nadia's work with my daughter has been superb. Within a matter of weeks she assessed her confidence levels, identified areas where she needed support and encouragement, and made an incredible difference.", "Parent of GCSE student"],
            ["My son is quite shy, but he really enjoyed his lessons with Nadia. She is engaging, understanding and adapts her teaching to suit each student.", "Parent of secondary student"],
          ].map(([quote, person]) => <blockquote key={person} className="card-surface flex flex-col rounded-2xl border-t-2 border-t-secondary-bright p-7"><div className="flex gap-1 text-secondary" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-4 fill-current" aria-hidden="true" />)}</div><p className="mt-5 flex-1 leading-relaxed">“{quote}”</p><footer className="mt-6 text-sm text-muted-foreground">{person}</footer></blockquote>)}
        </div>
      </section>

    </div>
  );
}
