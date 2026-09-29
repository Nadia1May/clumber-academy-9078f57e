import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, BookOpen, Brain, Check, FlaskConical, HeartHandshake, Home, Sparkles, Star } from "lucide-react";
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
<div className="animate-rise flex min-h-[430px] flex-col justify-center rounded-lg bg-primary p-7 text-primary-foreground md:col-span-7 md:p-12">
            <p className="mb-8 text-xs text-primary-foreground/65">Online science tuition · KS3 · GCSE · A-Level Biology</p>
             <h1 className="max-w-4xl font-extrabold leading-[1.08]">Online Science & Biology Tutor for <span className="text-secondary-tint">Neurodivergent Learners</span></h1>
             <p className="mt-6 max-w-2xl text-lg leading-relaxed text-primary-foreground/80">Supportive, personalised science tuition from an experienced tutor with background across mainstream and alternative provision settings. Learn on your own path, at your own pace. </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild variant="brand" size="lg"><Link to="/contact">Book a Free Consultation <ArrowRight /></Link></Button>
              <Button asChild variant="inverse" size="lg"><Link to="/student-hub">Explore Interactive Tools</Link></Button>
            </div>
          </div>


          <div className="flex flex-col gap-4 md:col-span-5">
            <article className="card-surface flex flex-1 flex-col rounded-lg p-7">
              <div className="flex flex-wrap items-center gap-3">
                <FlaskConical className="size-7 shrink-0 text-secondary" aria-hidden="true" />
                <span className="rounded-full bg-secondary/15 px-3 py-1 text-sm font-semibold text-secondary">Live Tuition</span>
              </div>
              <h3 className="mt-6 font-bold">One-to-One Online Tuition</h3>
              <p className="mt-4 flex-1 leading-relaxed text-muted-foreground">Calm, individualised support for KS3, GCSE, and A-Level.</p>
              <Button asChild variant="brand" className="mt-8"><Link to="/tuition">Explore Services & Fees <ArrowRight /></Link></Button>
            </article>
            <article className="card-surface flex flex-1 flex-col rounded-lg p-7">
              <div className="flex flex-wrap items-center gap-3">
                <Sparkles className="size-7 shrink-0 text-secondary" aria-hidden="true" />
                <span className="rounded-full bg-secondary/15 px-3 py-1 text-sm font-semibold text-secondary">Interactive Learning</span>
              </div>
              <h3 className="mt-6 font-bold">The Student Hub</h3>
              <p className="mt-4 flex-1 leading-relaxed text-muted-foreground">Low-pressure retrieval tasks, interactive tools, and revision resources.</p>
              <Button asChild variant="brand" className="mt-8"><Link to="/student-hub">Visit Student Hub <ArrowRight /></Link></Button>
            </article>
          </div>

        </div>
      </section>

      <section className="bg-primary py-20 text-primary-foreground">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div>
            <p className="text-xs text-secondary-tint">Meet Nadia</p>
             <h2 className="mt-3 max-w-3xl font-extrabold">Specialist science tuition grounded in research & empathy </h2>
          </div>

          <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <figure className="max-w-xs">
              <img src={nadiaPortrait.url} alt="Nadia, online biology tutor at Clumber Academy" width={512} height={512} className="w-48 rounded-lg border border-primary/15 object-cover shadow-sm sm:w-56 lg:w-full" />
              <figcaption className="mt-3 text-sm leading-relaxed text-primary-foreground/80">Nadia May (MRes)<span className="mt-1 block">Online Science &amp; Biology Specialist | Enhanced DBS Checked</span></figcaption>
            </figure>

            <div className="max-w-2xl space-y-5 text-lg leading-relaxed text-primary-foreground/80">
              <p>Science belongs to everyone. It shouldn't be gatekept behind confusing language, crowded classrooms, or high-pressure environments. I provide calm, supportive online tutoring built on the belief that every learner deserves access to science in a way that genuinely works for their brain. My tutoring is designed to help learners rediscover their confidence and learn at their own pace.</p>
              <p>I have a Master's degree (MRes) in Cancer Biology and have been tutoring online since 2021. Additional to one-to-one tutoring, I have worked across both mainstream secondary schools and alternative provisions. That experience showed me how easily bright learners, especially those with additional needs such as ADHD, autism, dyslexia, or school anxiety get shut out by traditional teaching settings.</p>
              <p>My sessions break down KS3 and GCSE Science, along with A-Level Biology into clear, visual, bite-sized steps. Sessions are low simulation with no pressure and no shame in getting things wrong or not knowing. Just a patient and encouraging space where learners can actually enjoy learning and feel ready for their exams.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-6">
        <SectionHeading label="Who I support" title="Learning shaped around the student" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
           <Feature accent="green" icon={<Brain />} title="Neurodivergent Learners">Students with ADHD, Autism, Dyslexia or processing differences who benefit from a calm, flexible approach free from sensory overload. </Feature>
           <Feature accent="green" icon={<Home />} title="Home-Educated Students">Structured science support for home-educated families preparing for GCSEs and iGCSEs, bridging the gap between independent study and exam readiness. </Feature>
           <Feature accent="green" icon={<HeartHandshake />} title="Students Struggling in Mainstream">Supportive online one-to-one sessions for learners experiencing school anxiety, burnout, or attendance barriers, rebuilding their confidence one step at a time.</Feature>
        </div>
      </section>

      <section className="border-y border-primary/10 bg-card py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <SectionHeading label="How I can help" title="Practical support, without the overwhelm" />
          <div className="mt-10 grid gap-4 md:grid-cols-12">
             <Feature wide icon={<FlaskConical />} title="Tailored Science Tuition">Specialist one-to-one support for KS3 and GCSE Science, along with A-Level Biology. Concepts are broken down into visual steps that match your learning needs. </Feature>
             <Feature wide icon={<BookOpen />} title="Executive Function & Study Skills ">Gentle support with revision planning, task breakdown, and organisation habits that actually work with neurodivergent working memory.</Feature>
             <Feature wide icon={<Sparkles />} title="Confidence & Shame-Free Learning">Rebuilding academic self-belief in a patient, low-pressure space. No comparisons and no shame in getting things wrong or not knowing. </Feature>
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
          ].map(([quote, person]) => <blockquote key={person} className="card-surface flex flex-col rounded-lg border-t-2 border-t-secondary p-7"><div className="flex gap-1 text-secondary" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-4 fill-current" aria-hidden="true" />)}</div><p className="mt-5 text-lg leading-relaxed">“{quote}”</p><footer className="mt-6 text-xs text-muted-foreground">{person}</footer></blockquote>)}
          </div>
        </div>
      </section>

      <section className="bg-muted py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-6">
          <div className="flex items-end justify-between gap-6"><SectionHeading label="From the blog" title="Ideas for calmer learning" /><Button asChild variant="calm"><Link to="/blog">View all articles</Link></Button></div>
          <div className="mt-10 grid gap-5 md:grid-cols-2">{posts.map((post) => { const cover = coverFor(post.slug, post.cover_image, post.cover_alt); return <Link key={post.slug} to="/blog/$slug" params={{ slug: post.slug }} className="card-surface group overflow-hidden rounded-lg transition hover:-translate-y-1">{cover && <img src={cover.src} alt={cover.alt} width={1200} height={688} loading="lazy" className="aspect-[16/8] w-full object-cover"/>}<div className="p-6"><p className="inline-block rounded-full bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary">{post.category}</p><h3 className="mt-3 font-bold group-hover:text-secondary">{post.title}</h3><p className="mt-3 text-muted-foreground">{post.excerpt}</p></div></Link>; })}</div>
        </div>
      </section>
    </div>
  );
}


function Feature({ icon, title, children, wide = false, accent = "orange" }: { icon: React.ReactNode; title: string; children: React.ReactNode; wide?: boolean; accent?: "green" | "orange" }) {
  const chip = accent === "green" ? "bg-primary/10 text-primary" : "bg-secondary/15 text-secondary";
  return <article className={`card-surface rounded-lg p-7 ${wide ? "md:col-span-4" : ""}`}><span className={`flex size-12 items-center justify-center rounded-lg ${chip}`}>{icon}</span><h3 className="mt-6 font-bold">{title}</h3><p className="mt-3 leading-relaxed text-muted-foreground">{children}</p></article>;
}

function SectionHeading({ label, title }: { label: string; title: string }) {
  return <div><p className="flex items-center gap-2 text-xs font-semibold text-secondary"><span className="size-2 rounded-full bg-secondary-bright" aria-hidden="true" />{label}</p><h2 className="mt-3 max-w-2xl font-extrabold">{title}</h2></div>;
}
