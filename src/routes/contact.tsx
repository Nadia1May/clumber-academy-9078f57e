import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Mail, MessageCircle, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useServerFn } from "@tanstack/react-start";
import { submitConsultationEnquiry } from "@/lib/enquiries.functions";

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): { plan?: string } => ({
    ...(typeof search["plan"] === "string" && search["plan"].length < 160 ? { plan: search["plan"] } : {}),
  }),
  head: () => ({ meta: [
    { title: "Book a Free Consultation | Clumber Academy" },
    { name: "description", content: "Contact Nadia at Clumber Academy to discuss online KS3, GCSE Science, A-Level Biology or study skills support." },
    { property: "og:title", content: "Book a Free Consultation | Clumber Academy" },
    { property: "og:description", content: "Tell Nadia what support would help and arrange a free consultation." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "/contact" }] }),
  component: ContactPage,
});

const steps = [
  [MessageCircle, "Send your details", "Tell me what kind of support you are looking for."],
  [Video, "Have a free consultation", "We can discuss needs, preferences and whether I’m the right fit."],
  [Mail, "Choose what suits you", "If you would like to continue, we can arrange a first online session."],
] as const;

function ContactPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const { plan } = Route.useSearch();
  const sendEnquiry = useServerFn(submitConsultationEnquiry);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    setStatus("sending");
    try {
      await sendEnquiry({
        data: {
          name: text("name"),
          email: text("email"),
          phone: text("phone") || undefined,
          learnerStage: text("learner_stage") || undefined,
          subjectFocus: text("subject_focus") || undefined,
          preferredTimes: text("preferred_times") || undefined,
          targetExamMonth: text("target_exam_month"),
          message: text("message"),
        },
      });
    } catch {
      setStatus("error");
      return;
    }
    form.reset();
    setStatus("sent");
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 sm:px-6 md:py-24">
      <div className="grid gap-5 md:grid-cols-12">
        <div className="flex flex-col justify-between rounded-lg bg-primary p-8 text-primary-foreground md:col-span-7 md:p-12">
          <div>
            <p className="text-sm text-secondary-tint">{plan ? "Course enrolment" : "Book your free consultation"}</p>
            <h1 className="mt-4 font-extrabold">{plan ? "Let's get your course place sorted." : "Let's find the right kind of support."}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-primary-foreground/75">
              {plan ? "Send your request to Nadia. She will reply with the payment details, then create your personal student link and access code after payment." : "Share the learner's age, subject and what currently feels difficult. There is no pressure to decide anything before we talk."}
            </p>
          </div>

          {status === "sent" ? (
            <div className="mt-10 rounded-md bg-primary-foreground/10 p-6">
              <CheckCircle2 className="size-7 text-secondary-tint" />
              <p className="mt-3 font-display text-xl font-bold">Thank you, your {plan ? "enrolment request" : "enquiry"} is with Nadia.</p>
              <p className="mt-2 text-primary-foreground/75">You will usually hear back within a couple of days. If it is easier, you can also email clumberacademy@gmail.com directly.</p>
              <Button variant="brand" className="mt-6" onClick={() => setStatus("idle")}>Send another enquiry</Button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-10 grid gap-5" noValidate={false}>
              {plan && <p className="rounded-xl border border-primary-foreground/20 bg-primary-foreground/10 p-4 text-primary-foreground/85">Your enquiry is for <strong className="text-primary-foreground">{plan}</strong>. Nadia will reply with the next steps, and nothing is unlocked before payment.</p>}
              <div className="grid gap-5 sm:grid-cols-2">
                <Field id="name" label="Your name" required />
                <Field id="email" label="Email address" type="email" required />
                <Field id="phone" label="Phone (optional)" type="tel" />
                <Field id="learner_stage" label="Year group or level" placeholder="e.g. Year 9, GCSE, A-Level" />
              </div>
              <Field id="subject_focus" label="Course or area of focus" placeholder="e.g. GCSE Biology, study skills" defaultValue={plan ?? ""} />
              <Field id="preferred_times" label="Days or times that usually work" placeholder="e.g. weekday evenings" />
              <Field id="target_exam_month" label="Target exam month and year (optional)" type="month" />
              <div className="grid gap-2">
                <Label htmlFor="message" className="text-primary-foreground/85">What would you like help with?</Label>
                <Textarea id="message" name="message" required rows={5}
                  defaultValue={plan ? `I'd like to ask about ${plan}. Please send me the enrolment details.` : ""}
                  placeholder="Tell me a little about the learner and what currently feels difficult."
                  className="border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground placeholder:text-primary-foreground/45" />
              </div>
              {status === "error" && (
                <p className="text-secondary-tint">Sorry, that did not send. Please try again, or email clumberacademy@gmail.com.</p>
              )}
              <Button type="submit" variant="brand" size="lg" className="w-fit" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : plan ? "Send my enrolment request" : "Send my enquiry"}
              </Button>
              <p className="text-sm text-primary-foreground/60">Your details are only used to reply to your enquiry.</p>
            </form>
          )}
        </div>

        <aside className="card-surface rounded-lg p-8 md:col-span-5">
          <h2 className="font-bold">What happens next?</h2>
          <ol className="mt-8 space-y-7">
            {steps.map(([Icon, title, text], i) => (
              <li key={title} className="grid grid-cols-[auto_1fr] gap-4">
                <span className="grid size-11 place-items-center rounded-md bg-muted"><Icon className="size-5" /></span>
                <div>
                  <p className="font-display text-lg font-bold">{i + 1}. {title}</p>
                  <p className="mt-1 text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
          <a href="mailto:clumberacademy@gmail.com" className="mt-10 block break-all font-display text-xl font-bold text-secondary">clumberacademy@gmail.com</a>
        </aside>
      </div>
    </section>
  );
}

function Field({ id, label, type = "text", required, placeholder, defaultValue = "" }: { id: string; label: string; type?: string; required?: boolean; placeholder?: string; defaultValue?: string }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id} className="text-primary-foreground/85">{label}</Label>
      <Input id={id} name={id} type={type} required={required} placeholder={placeholder} defaultValue={defaultValue}
        className="border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground placeholder:text-primary-foreground/45" />
    </div>
  );
}
