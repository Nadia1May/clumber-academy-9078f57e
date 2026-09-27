import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Brain, Check, FlaskConical, HeartHandshake, Home, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import nadiaPortrait from "@/assets/nadia-portrait.jpg.asset.json";
import { coverFor } from "@/lib/blog-fallbacks";
import { listPublishedPosts } from "@/lib/blog.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Clumber Academy | Online KS3 & GCSE Science Tutor" },
      { name: "description", content: "Supportive online KS3 and GCSE Science tuition for neurodivergent learners, with A-Level Biology and study skills support." },
      { property: "og:title", content: "Clumber Academy | Your Path, Your pace." },
      { property: "og:description", content: "Personalised online science tuition designed around neurodivergent learners." },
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

function Index() {
  const posts = Route.useLoaderData({ select: (data) => data?.posts ?? [] });
  return (
    <div>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6 md:py-16">
        <div className="grid gap-4 md:grid-cols-12">
          <div className="animate-rise flex min-h-[430px] flex-col justify-end rounded-lg bg-primary p-7 text-primary-foreground md:col-span-12 md:p-12">
            <p className="mb-auto text-xs text-primary-foreground/65">Online science tuition · KS3 · GCSE · A-Level Biology</p>
            <h1 className="max-w-4xl text-4xl font-extrabold leading-[1.02] sm:text-5xl md:text-6xl">Online Biology Tutor & Study Support for <span className="text-secondary">Neurodivergent Learners</span></h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-primary-foreground/80">Supportive, personalised biology tuition from an experienced tutor with 5 years' experience supporting neurodivergent learners and students who struggle in mainstream education</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="brand" size="lg"><Link to="/contact">Book a Free Consultation <ArrowRight /></Link></Button>
              <Button asChild variant="inverse" size="lg"><Link to="/student-hub">Explore Interactive Tools</Link></Button>
            </div>
          </div>


          <InfoCard icon={<Brain />} eyebrow="Primary focus" title="KS3 & GCSE Science">Biology, Chemistry and Physics taught in clear, manageable steps.</InfoCard>
          <InfoCard icon={<FlaskConical />} eyebrow="Specialist support" title="A-Level Biology">Personalised help with challenging topics and exam preparation.</InfoCard>
          <div className="rounded-lg bg-secondary p-7 text-secondary-foreground md:col-span-4">
            <Sparkles className="size-6" />
            <h2 className="mt-8 text-2xl font-bold">A calmer way to learn</h2>
            <p className="mt-3 leading-relaxed text-secondary-foreground/85">No pressure scores or comparison. Choose a small activity, work in your own way and pause whenever you need.</p>
            <Button asChild variant="inverse" className="mt-6"><Link to="/student-hub">Visit Student Hub <ArrowRight /></Link></Button>
          </div>
        </div>
      </section>

      <section className="bg-primary py-20 text-primary-foreground">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div>
            <p className="text-xs text-secondary">Meet Nadia</p>
            <h2 className="mt-3 max-w-3xl text-4xl font-extrabold">Support that starts with understanding</h2>
          </div>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <img src={nadiaPortrait.url} alt="Nadia, online biology tutor at Clumber Academy" width={512} height={512} className="w-48 rounded-lg border border-primary/15 object-cover shadow-sm sm:w-56 lg:w-full lg:max-w-xs" />
            <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-primary-foreground/80"><p>Hi, I'm Nadia.</p><p>I'm a Biology graduate currently completing an MRes in Cancer Biology. Over the past five years I’ve supported neurodivergent learners and students who have struggled to access mainstream education through both online tutoring and alternative provision settings.</p><p>My goal is to create a supportive learning environment where students feel understood, capable and confident in their abilities.</p></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6">
        <SectionHeading label="Who I support" title="Learning shaped around the student" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <Feature accent="green" icon={<Brain />} title="Neurodivergent Learners">Students with ADHD, Autism, Dyslexia and other learning differences who benefit from a personalised, flexible and supportive approach to learning.</Feature>
          <Feature accent="green" icon={<Home />} title="Home-Educated Students">Tailored Biology tuition and study support for home-educated learners preparing for GCSEs and beyond.</Feature>
          <Feature accent="green" icon={<HeartHandshake />} title="Students Struggling in Mainstream">Supportive online sessions for learners experiencing anxiety, school avoidance, alternative provision placements, or difficulties accessing traditional classrooms.</Feature>
        </div>
      </section>

      <section className="border-y border-primary/10 bg-card py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <SectionHeading label="How I can help" title="Practical support, without the overwhelm" />
          <div className="mt-10 grid gap-4 md:grid-cols-12">
            <Feature wide icon={<FlaskConical />} title="Biology Tuition">Personalised GCSE and A-Level Biology support tailored to your learning style, goals and confidence level.</Feature>
            <Feature wide icon={<BookOpen />} title="Study Skills & Organisation">Support with revision planning, time management, organisation, accountability and developing effective study habits.</Feature>
            <Feature wide icon={<Sparkles />} title="Confidence & Academic Mindset">Helping students build confidence, reduce overwhelm and develop a positive relationship with learning.</Feature>
          </div>
          <Button asChild size="lg" className="mt-8"><Link to="/tuition">Explore tuition and pricing <ArrowRight /></Link></Button>
        </div>
      </section>

      <section className="bg-secondary/10 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <SectionHeading label="What parents & students say" title="Thoughtful support that makes a difference" />
        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {[
            ["My daughter said she learnt more in a 50-minute session with Nadia than she did during the entire time she worked with a previous face-to-face tutor. The level Nadia teaches at is perfect for her.", "Parent of KS3 Student"],
            ["Nadia’s work with my daughter has been superb. Within a matter of weeks she assessed her confidence levels, identified areas where she needed support and encouragement, and made an incredible difference. I wouldn’t hesitate to recommend her services.", "Parent of GCSE Student"],
            ["My son is quite shy, but he really enjoyed his lessons with Nadia. She is engaging, understanding and adapts her teaching to suit each student.", "Parent of Secondary Student"],
          ].map(([quote, person]) => <blockquote key={person} className="flex flex-col rounded-lg border border-primary/10 border-t-2 border-t-secondary bg-card p-7 shadow-sm"><div className="flex gap-1 text-secondary" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-4 fill-current" aria-hidden="true" />)}</div><p className="mt-5 text-lg leading-relaxed">“{quote}”</p><footer className="mt-6 text-xs text-muted-foreground">{person}</footer></blockquote>)}
          </div>
        </div>
      </section>

      <section className="bg-muted py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="flex items-end justify-between gap-6"><SectionHeading label="From the blog" title="Ideas for calmer learning" /><Button asChild variant="calm"><Link to="/blog">View all articles</Link></Button></div>
          <div className="mt-10 grid gap-5 md:grid-cols-2">{posts.map((post) => { const cover = coverFor(post.slug, post.cover_image, post.cover_alt); return <Link key={post.slug} to="/blog/$slug" params={{ slug: post.slug }} className="group overflow-hidden rounded-lg bg-card shadow-sm transition hover:-translate-y-1">{cover && <img src={cover.src} alt={cover.alt} width={1200} height={688} loading="lazy" className="aspect-[16/8] w-full object-cover"/>}<div className="p-6"><p className="inline-block rounded-full bg-secondary/15 px-3 py-1 text-xs font-semibold text-secondary">{post.category}</p><h3 className="mt-3 text-2xl font-bold group-hover:text-secondary">{post.title}</h3><p className="mt-3 text-muted-foreground">{post.excerpt}</p></div></Link>; })}</div>
        </div>
      </section>
    </div>
  );
}

function InfoCard({ icon, eyebrow, title, children }: { icon: React.ReactNode; eyebrow: string; title: string; children: React.ReactNode }) {
  return <div className="rounded-lg bg-card p-7 shadow-sm md:col-span-4"><div className="flex items-center justify-between gap-4"><span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-secondary/15 text-secondary">{icon}</span><span className="text-xs text-muted-foreground">{eyebrow}</span></div><h2 className="mt-8 text-2xl font-bold">{title}</h2><p className="mt-3 leading-relaxed text-muted-foreground">{children}</p></div>;
}

function Feature({ icon, title, children, wide = false, accent = "orange" }: { icon: React.ReactNode; title: string; children: React.ReactNode; wide?: boolean; accent?: "green" | "orange" }) {
  const chip = accent === "green" ? "bg-primary/10 text-primary" : "bg-secondary/15 text-secondary";
  return <article className={`rounded-lg border border-primary/10 bg-background p-7 shadow-sm ${wide ? "md:col-span-4" : ""}`}><span className={`flex size-12 items-center justify-center rounded-lg ${chip}`}>{icon}</span><h3 className="mt-6 text-xl font-bold">{title}</h3><p className="mt-3 leading-relaxed text-muted-foreground">{children}</p></article>;
}

function SectionHeading({ label, title }: { label: string; title: string }) {
  return <div><p className="flex items-center gap-2 text-xs font-semibold text-secondary"><span className="size-2 rounded-full bg-secondary" aria-hidden="true" />{label}</p><h2 className="mt-3 max-w-2xl text-3xl font-extrabold sm:text-4xl">{title}</h2></div>;
}
