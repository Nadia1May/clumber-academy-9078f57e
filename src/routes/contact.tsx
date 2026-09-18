import { createFileRoute } from "@tanstack/react-router";
import { Mail, MessageCircle, Video } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [
    { title: "Book a Free Consultation | Clumber Academy" },
    { name: "description", content: "Contact Nadia at Clumber Academy to discuss online KS3, GCSE Science, A-Level Biology or study skills support." },
    { property: "og:title", content: "Book a Free Consultation | Clumber Academy" },
    { property: "og:description", content: "Tell Nadia what support would help and arrange a free consultation." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "/contact" }] }),
  component: ContactPage,
});

function ContactPage() { return <section className="mx-auto max-w-7xl px-5 py-16 sm:px-6 md:py-24"><div className="grid gap-5 md:grid-cols-12"><div className="flex min-h-[420px] flex-col justify-between rounded-lg bg-primary p-8 text-primary-foreground md:col-span-7 md:p-12"><div><p className="font-mono text-xs uppercase text-secondary">Book your Free Consultation</p><h1 className="mt-4 text-4xl font-extrabold sm:text-6xl">Let’s find the right kind of support.</h1><p className="mt-6 max-w-xl text-lg leading-relaxed text-primary-foreground/75">Share the learner’s age, subject and what currently feels difficult. There is no pressure to decide anything before we talk.</p></div><Button asChild variant="brand" size="lg" className="mt-10 w-fit"><a href="mailto:clumberacademy@gmail.com?subject=Free%20consultation%20enquiry"><Mail /> Email Nadia</a></Button></div><aside className="rounded-lg bg-card p-8 md:col-span-5"><h2 className="text-2xl font-bold">What happens next?</h2><ol className="mt-8 space-y-7">{[[MessageCircle,"Send a short email","Tell me what kind of support you are looking for."],[Video,"Have a free consultation","We can discuss needs, preferences and whether I’m the right fit."],[Mail,"Choose what suits you","If you would like to continue, we can arrange a first online session."]].map(([Icon,title,text],i) => { const C = Icon as typeof Mail; return <li key={String(title)} className="grid grid-cols-[auto_1fr] gap-4"><span className="grid size-11 place-items-center rounded-md bg-muted"><C className="size-5"/></span><div><p className="font-display text-lg font-bold">{i+1}. {String(title)}</p><p className="mt-1 text-muted-foreground">{String(text)}</p></div></li>})}</ol><a href="mailto:clumberacademy@gmail.com" className="mt-10 block break-all font-display text-xl font-bold text-secondary">clumberacademy@gmail.com</a></aside></div></section>; }