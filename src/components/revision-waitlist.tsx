import { Link } from "@tanstack/react-router";
import { ArrowLeft, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListSignup } from "@/components/list-signup";
import { REVISION_LIST } from "@/lib/course-catalogue";

/** The public Revision & Labs holding card while those resources are being built. */
export function RevisionWaitlist() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-10 sm:px-6 md:py-16">
      <section aria-labelledby="revision-waitlist-title" className="rounded-3xl bg-primary p-7 text-primary-foreground shadow-lg sm:p-10">
        <FlaskConical className="size-9 text-secondary-tint" aria-hidden="true" />
        <p className="mt-5 text-sm font-semibold text-secondary-tint">Coming soon</p>
        <h1 id="revision-waitlist-title" className="mt-3 font-extrabold">Free Revision &amp; Labs are still in the workshop</h1>
        <p className="mt-5 text-lg leading-relaxed text-primary-foreground/85">We are building calm flashcards, RAG checklists and interactive labs. Join the waitlist and we will email you as soon as they are ready.</p>
        <div className="mt-8 rounded-2xl bg-card p-5 text-card-foreground sm:p-6">
          <ListSignup
            list={REVISION_LIST}
            offerUpdates
            buttonLabel="Join the waitlist"
            thanks="You are on the list! We will email you as soon as Revision & Labs open."
          />
        </div>
        <Button asChild variant="outline" className="mt-6 border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
          <Link to="/"><ArrowLeft /> Back to home</Link>
        </Button>
      </section>
    </div>
  );
}
