import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Check, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { billingOptions, supportAllowances, type BillingKey } from "@/lib/course-pricing";

const features = [
  { label: "All lessons, labs and revision cards", values: ["Included", "Included", "Included"] },
  { label: "Email support from Nadia", values: ["Included", "Included", "Included"] },
  { label: "Monthly live Q&A", values: ["Included", "Included", "Included"] },
  { label: "Free 20-minute consultation", values: [supportAllowances.pure.consultationMinutes ? "Included" : null, supportAllowances.supported.consultationMinutes ? "Included" : null, supportAllowances.pod.consultationMinutes ? "Included" : null] },
  { label: "20-minute one-to-one per module", values: [supportAllowances.pure.checkInMinutesPerModule ? "Included" : null, supportAllowances.supported.checkInMinutesPerModule ? "Included" : null, supportAllowances.pod.checkInMinutesPerModule ? "Included" : null] },
  { label: "Personal check-ins", values: [null, "Included", "Included"] },
  { label: "Personal roadmap to your exam date", values: [null, "Included", "Included"] },
  { label: "Weekly 1-hour live group clinic", values: [null, null, supportAllowances.pod.weeklyGroupMinutes ? "Included" : null] },
] as const;

const enrolSteps = [
  ["Send an enrolment enquiry", "Pick your option and tell Nadia a little about you."],
  ["Get the details by email", "Nadia replies with everything you need, including bank transfer details."],
  ["Start learning", "Once payment arrives, your personal code unlocks your course."],
] as const;

/** The ways-to-learn price comparison, with its own module, term and full course switch. */
export function CoursePricing() {
  const [billing, setBilling] = useState<BillingKey>("module");
  const selected = billingOptions[billing];
  return (
    <section id="prices" className="mx-auto max-w-7xl scroll-mt-28 px-5 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div><SectionHeading label="Ways to learn" title="Choose the support that fits your life" /><p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">Every option includes the same complete course content.</p></div>
        </div>

        <ol aria-label="How enrolment works" className="mt-8 grid gap-3 sm:grid-cols-3">
          {enrolSteps.map(([title, text], index) => (
            <li key={title} className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-card p-4"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary font-display font-bold text-secondary-foreground" aria-hidden="true">{index + 1}</span><div><p className="font-semibold">{title}</p><p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p></div></li>
          ))}
        </ol>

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
            description="The complete course with email help."
            price={selected.pure.price}
            priceNote={selected.pure.saving}
            buttonLabel={selected.pure.action}
            plan={`${selected.label}: Pure Self-Paced · ${selected.pure.price}`}
            planIndex={0}
          />
          <PricingCard
            title="Supported Self-Paced"
            description="Everything in Pure, plus one-to-one check-ins and a personal plan."
            price={selected.supported.price}
            priceNote={selected.supported.saving}
            buttonLabel={selected.supported.action}
            plan={`${selected.label}: Supported Self-Paced · ${selected.supported.price}`}
            planIndex={1}
            featured
          />
          <PricingCard
            title="Weekly Small Pod"
            description="A calm live group of up to four, meeting weekly."
            price={selected.pod.price}
            priceNote={selected.pod.saving}
            buttonLabel={selected.pod.action}
            plan={`${selected.label}: Weekly Small Pod · ${selected.pod.price}`}
            planIndex={2}
            footer="Next cohorts: January 2027, with separate under-18 and adult nursing or Access to HE groups."
          />
        </div>
        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">Course fees cover learning and support only. Exam centre fees and exam entries are separate. Clumber Academy does not assess, grant or provide exam access arrangements.</p>
    </section>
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
          return <li key={feature.label} className="grid grid-cols-[1fr_auto] items-start gap-4 border-b border-primary/10 py-3"><span className="leading-relaxed">{feature.label}</span>{value ? <span className="flex items-center gap-1 text-right text-sm font-semibold text-primary"><Check className="size-5 shrink-0 text-secondary" aria-label="Included" /><span>{value === "Included" ? "" : value}</span></span> : <Minus className="size-5 text-muted-foreground/60" aria-label="Not included" />}</li>;
        })}
      </ul>
      {footer && <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{footer}</p>}
      <Button asChild variant={featured ? "brand" : "default"} size="lg" className="mt-7 h-auto min-h-12 w-full whitespace-normal px-4 py-3 text-center"><Link to="/contact" search={{ plan }}>{buttonLabel} <ArrowRight /></Link></Button>
    </article>
  );
}

export function SectionHeading({ label, title, inverse = false }: { label: string; title: string; inverse?: boolean }) {
  return <div><p className={`flex items-center gap-2 text-sm font-semibold ${inverse ? "text-secondary-tint" : "text-secondary"}`}><span className="size-2 rounded-full bg-secondary-bright" aria-hidden="true" />{label}</p><h2 className="mt-3 max-w-2xl font-extrabold">{title}</h2></div>;
}
