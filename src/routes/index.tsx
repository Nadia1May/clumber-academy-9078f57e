import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { ArrowRight, BookOpen, Brain, Check, Coffee, FlaskConical, GraduationCap, HeartHandshake, Home, MessagesSquare, Minus, MousePointer2, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import nadiaPortrait from "@/assets/nadia-portrait.jpg.asset.json";
import { coverFor } from "@/lib/blog-fallbacks";
import { listPublishedPosts } from "@/lib/blog.functions";
import { billingOptions, POD_PRICE, type BillingKey } from "@/lib/course-pricing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Calm iGCSE Science Courses | Clumber Academy" },
      { name: "description", content: "Calm, bite-sized iGCSE Human Biology courses for neurodivergent learners, home-educated students and adults returning to science." },
      { property: "og:title", content: "Calm, bite-sized science courses | Clumber Academy" },
      { property: "og:description", content: "Learn at your own pace, with interactive lessons, revision tools and optional live support from Nadia." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  loader: async () => ({ posts: await listPublishedPosts() }),
  errorComponent: Index,
  component: Index,
});

const lessonSteps = [
  { icon: BookOpen, title: "Read without a timer", text: "Clear concept chunks and custom diagrams give ideas space to make sense." },
  { icon: MousePointer2, title: "Learn by doing", text: "Drag, connect, sort and hunt for answers, with tiered tasks and no shame in trying." },
  { icon: Coffee, title: "Take a real breather", text: "A built-in stretch break invites learners to step away and return when they are ready." },
  { icon: GraduationCap, title: "Revisit and apply", text: "Flashcards and real exam questions build recall and confidence with command words." },
] as const;

const features = [
  { label: "Interactive lessons, labs, revision cards and student portal", values: ["Included", "Included", "Included"] },
  { label: "Direct email support from Nadia", values: ["Included", "Included", "Included"] },
  { label: "Monthly learner and parent live Q&A", values: ["Included", "Included", "Included"] },
  { label: "Personal 20-minute one-to-one check-in", values: [null, "1 per module", "Included before starting"] },
  { label: "Weekly one-hour live exam and study skills clinic", values: [null, null, "6 weekly clinics"] },
] as const;

function Index() {
  const posts = Route.useLoaderData({ select: (data) => data?.posts ?? [] });
  const [billing, setBilling] = useState<BillingKey>("module");
  const selected = billingOptions[billing];
  const podPlan = `Weekly Small Pod · ${POD_PRICE} for a 6-week module block`;

  return (
    <div>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6 md:py-16">
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="animate-rise flex min-h-[430px] flex-col justify-center rounded-3xl bg-primary p-7 text-primary-foreground md:p-12 lg:col-span-7">
            <p className="flex items-center gap-2 text-sm font-semibold text-secondary-tint"><Sparkles className="size-5" aria-hidden="true" />Science that works with your brain</p>
            <h1 className="mt-6 max-w-3xl font-extrabold leading-[1.08]">Calm, bite-sized science courses.</h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-primary-foreground/85">Structured iGCSE Human Biology for neurodivergent learners, home-educated families and adults returning to science for nursing or Access to HE. Learn on your own path, at your own pace.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild variant="brand" size="lg"><Link to="/worksheets/$id" params={{ id: "230e554b-522e-4ae2-88e2-3bc48e932d21" }}>Try a free lesson, no sign-up <ArrowRight /></Link></Button>
              <Button asChild variant="inverse" size="lg"><Link to="/" hash="course">Explore module 1</Link></Button>
            </div>
            <p className="mt-5 text-sm text-primary-foreground/70">The first lesson of every course, all revision cards and all interactive labs are free to try.</p>
          </div>

          <article className="card-surface flex flex-col rounded-3xl border-t-4 border-t-secondary-bright p-7 md:p-9 lg:col-span-5">
            <div className="flex items-center justify-between gap-4">
              <span className="rounded-full bg-secondary/15 px-4 py-2 text-sm font-semibold text-secondary">Start here</span>
              <FlaskConical className="size-8 text-secondary" aria-hidden="true" />
            </div>
            <h2 className="mt-8 font-extrabold">Pearson Edexcel iGCSE Human Biology</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">A complete 4HB1 course, divided into six manageable modules with no live lessons required.</p>
            <dl className="mt-7 grid gap-4 border-t border-primary/15 pt-6">
              <div className="flex items-start gap-3"><Check className="mt-1 size-5 shrink-0 text-secondary" aria-hidden="true" /><div><dt className="font-semibold">Six focused modules</dt><dd className="mt-1 text-sm text-muted-foreground">Buy one module, a term pass or the full course.</dd></div></div>
              <div className="flex items-start gap-3"><Check className="mt-1 size-5 shrink-0 text-secondary" aria-hidden="true" /><div><dt className="font-semibold">Progress you can see</dt><dd className="mt-1 text-sm text-muted-foreground">A personal portal and lesson ticks, with printable reports available from Nadia.</dd></div></div>
              <div className="flex items-start gap-3"><Check className="mt-1 size-5 shrink-0 text-secondary" aria-hidden="true" /><div><dt className="font-semibold">Support when you want it</dt><dd className="mt-1 text-sm text-muted-foreground">Choose pure self-paced, supported study or a small weekly pod.</dd></div></div>
            </dl>
            <Button asChild variant="calm" className="mt-8 w-fit"><Link to="/student-hub">Browse the Student Hub <ArrowRight /></Link></Button>
          </article>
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

      <section id="course" className="mx-auto max-w-7xl scroll-mt-28 px-5 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div><SectionHeading label="Ways to learn" title="Choose the support that fits your life" /><p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">Every option includes the same complete course content. Add personal or live group support only when it is useful to you.</p></div>
          <p className="max-w-sm rounded-2xl border border-primary/15 bg-card px-5 py-4 text-sm leading-relaxed text-muted-foreground">Enrolment starts with a request to Nadia. Your course opens after payment, with a personal link and access code.</p>
        </div>

        <div className="mt-9 rounded-2xl border border-primary/15 bg-card p-2 shadow-card" role="group" aria-label="Choose course length">
          <div className="grid gap-2 sm:grid-cols-3">
            {(Object.keys(billingOptions) as BillingKey[]).map((key) => {
              const option = billingOptions[key];
              return <button key={key} type="button" aria-pressed={billing === key} onClick={() => setBilling(key)} className={`min-h-14 cursor-pointer rounded-xl px-4 py-3 font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${billing === key ? "bg-secondary text-secondary-foreground shadow-md" : "bg-background text-primary hover:bg-muted"}`}><span className="block">{option.label}</span><span className="mt-0.5 block text-sm font-normal opacity-80">{option.shortLabel}</span></button>;
            })}
          </div>
        </div>

        <div className="mt-5 grid items-stretch gap-5 lg:grid-cols-3">
          <PricingCard
            title="Pure Self-Paced"
            description="Complete course access and email help, with no scheduled calls."
            price={selected.pure.price}
            priceNote={selected.pure.saving}
            buttonLabel={selected.pure.action}
            plan={`${selected.label}: Pure Self-Paced · ${selected.pure.price}`}
            planIndex={0}
          />
          <PricingCard
            title="Supported Self-Paced"
            description="Everything in Pure, plus personal time with Nadia in your corner."
            price={selected.supported.price}
            priceNote={`${selected.supported.saving} · ${selected.supported.calls}`}
            buttonLabel={selected.supported.action}
            plan={`${selected.label}: Supported Self-Paced · ${selected.supported.price}`}
            planIndex={1}
            featured
          />
          <PricingCard
            title="Weekly Small Pod"
            description="A calm live group with a maximum of four learners."
            price={POD_PRICE}
            priceNote={billing === "module" ? "One 6-week module block · £25 per week" : "Pods are booked one 6-week module block at a time"}
            buttonLabel={`Join a 6-week pod · ${POD_PRICE}`}
            plan={podPlan}
            planIndex={2}
            footer="Next cohorts: January 2027, with separate under-18 and adult nursing or Access to HE groups."
          />
        </div>
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">Course fees cover learning and support only. Exam centre fees and exam entries are separate. Clumber Academy does not assess, grant or provide exam access arrangements.</p>
      </section>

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

      <section id="about" className="mx-auto max-w-7xl scroll-mt-28 px-5 py-16 sm:px-6 sm:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <figure className="mx-auto max-w-xs lg:mx-0">
            <img src={nadiaPortrait.url} alt="Nadia May, founder of Clumber Academy" width={512} height={512} className="w-48 rounded-2xl border border-primary/15 object-cover shadow-card sm:w-56 lg:w-full" />
            <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">Nadia May, MRes in Cancer Biology<span className="mt-1 block">Science specialist and enhanced DBS checked</span></figcaption>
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

      <section className="bg-secondary/10 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <SectionHeading label="Who learns here" title="A course community with more than one starting point" />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <Feature icon={<Brain />} title="Neurodivergent learners">Calm, flexible learning for students with ADHD, autism, dyslexia or processing differences, without sensory overload.</Feature>
            <Feature icon={<Home />} title="Home-educated students">Structured specification coverage, independent study tools and clear learning records for families who need them.</Feature>
            <Feature icon={<HeartHandshake />} title="Adults returning to science">A respectful route into Human Biology for nursing, Access to HE and other science or healthcare ambitions.</Feature>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-6 sm:py-20">
        <SectionHeading label="What parents and students say" title="Thoughtful support that makes a difference" />
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {[
            ["My daughter said she learnt more in a 50-minute session with Nadia than she did during the entire time she worked with a previous face-to-face tutor. The level Nadia teaches at is perfect for her.", "Parent of KS3 student"],
            ["Nadia's work with my daughter has been superb. Within a matter of weeks she assessed her confidence levels, identified areas where she needed support and encouragement, and made an incredible difference.", "Parent of GCSE student"],
            ["My son is quite shy, but he really enjoyed his lessons with Nadia. She is engaging, understanding and adapts her teaching to suit each student.", "Parent of secondary student"],
          ].map(([quote, person]) => <blockquote key={person} className="card-surface flex flex-col rounded-2xl border-t-2 border-t-secondary-bright p-7"><div className="flex gap-1 text-secondary" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-4 fill-current" aria-hidden="true" />)}</div><p className="mt-5 flex-1 leading-relaxed">“{quote}”</p><footer className="mt-6 text-sm text-muted-foreground">{person}</footer></blockquote>)}
        </div>
      </section>

      <section className="bg-muted py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><SectionHeading label="From the blog" title="For every route back into science" /><p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">Practical ideas for neurodivergent learners, home-ed families and adult returners preparing for nursing, science and healthcare degrees.</p></div><Button asChild variant="calm" className="w-fit"><Link to="/blog">View all articles <ArrowRight /></Link></Button></div>
          <div className="mt-10 grid gap-5 md:grid-cols-2">{posts.slice(0, 2).map((post) => { const cover = coverFor(post.slug, post.cover_image, post.cover_alt); return <Link key={post.slug} to="/blog/$slug" params={{ slug: post.slug }} className="card-surface group overflow-hidden rounded-2xl transition hover:-translate-y-1">{cover && <img src={cover.src} alt={cover.alt} width={1200} height={688} loading="lazy" className="aspect-[16/8] w-full object-cover" />}<div className="p-6"><p className="inline-block rounded-full bg-secondary/10 px-3 py-1 text-sm font-semibold text-secondary">{post.category}</p><h3 className="mt-3 font-bold group-hover:text-secondary">{post.title}</h3><p className="mt-3 text-muted-foreground">{post.excerpt}</p></div></Link>; })}</div>
        </div>
      </section>
    </div>
  );
}

function PricingCard({ title, description, price, priceNote, buttonLabel, plan, planIndex, featured = false, footer }: { title: string; description: string; price: string; priceNote: string; buttonLabel: string; plan: string; planIndex: 0 | 1 | 2; featured?: boolean; footer?: string }) {
  return (
    <article className={`flex flex-col rounded-2xl p-6 sm:p-7 ${featured ? "border-2 border-secondary bg-card shadow-lg" : "card-surface"}`}>
      {featured && <p className="mb-4 w-fit rounded-full bg-secondary/15 px-3 py-1 text-sm font-semibold text-secondary">A little more personal support</p>}
      <h3 className="font-extrabold">{title}</h3>
      <p className="mt-3 min-h-12 leading-relaxed text-muted-foreground">{description}</p>
      <p className="mt-6 font-display text-4xl font-extrabold text-secondary">{price}</p>
      <p className="mt-2 min-h-10 text-sm leading-relaxed text-muted-foreground">{priceNote}</p>
      <ul className="mt-6 flex-1 border-t border-primary/15">
        {features.map((feature) => {
          const value = feature.values[planIndex];
          return <li key={feature.label} className="grid grid-cols-[1fr_auto] items-start gap-4 border-b border-primary/10 py-4"><span className="leading-relaxed">{feature.label}</span>{value ? <span className="flex items-center gap-1 text-right text-sm font-semibold text-primary"><Check className="size-5 shrink-0 text-secondary" aria-label="Included" /><span>{value === "Included" ? "" : value}</span></span> : <Minus className="size-5 text-muted-foreground/60" aria-label="Not included" />}</li>;
        })}
      </ul>
      {footer && <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{footer}</p>}
      <Button asChild variant={featured ? "brand" : "default"} size="lg" className="mt-7 h-auto min-h-12 w-full whitespace-normal px-4 py-3 text-center"><Link to="/contact" search={{ plan }}>{buttonLabel} <ArrowRight /></Link></Button>
    </article>
  );
}

function Feature({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return <article className="card-surface rounded-2xl p-7"><span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">{icon}</span><h3 className="mt-6 font-bold">{title}</h3><p className="mt-3 leading-relaxed text-muted-foreground">{children}</p></article>;
}

function SectionHeading({ label, title, inverse = false }: { label: string; title: string; inverse?: boolean }) {
  return <div><p className={`flex items-center gap-2 text-sm font-semibold ${inverse ? "text-secondary-tint" : "text-secondary"}`}><span className="size-2 rounded-full bg-secondary-bright" aria-hidden="true" />{label}</p><h2 className="mt-3 max-w-2xl font-extrabold">{title}</h2></div>;
}
