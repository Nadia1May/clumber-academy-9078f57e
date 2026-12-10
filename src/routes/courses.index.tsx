import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListSignup } from "@/components/list-signup";
import { COURSE_CATALOGUE, UPDATES_LIST } from "@/lib/course-catalogue";

export const Route = createFileRoute("/courses/")({
  head: () => ({
    meta: [
      { title: "Courses | Clumber Academy" },
      { name: "description", content: "Pearson Edexcel iGCSE science courses for home education and adult learners. iGCSE Human Biology is enrolling now, with waiting lists for the next courses." },
      { property: "og:title", content: "Courses | Clumber Academy" },
      { property: "og:description", content: "Calm, written-exam-only Pearson Edexcel iGCSE science courses. See what is enrolling now and join a waiting list." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/courses" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "/courses" }],
  }),
  component: CoursesPage,
});

function CoursesPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6 md:py-16">
      <h1 className="font-extrabold">Courses</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted-foreground">Pearson Edexcel iGCSEs, chosen because they are written exams only.</p>

      <ul className="mt-8 grid gap-5 md:grid-cols-2">
        {COURSE_CATALOGUE.map((course) => course.status === "open" ? (
          <li key={course.id} className="card-surface flex flex-col rounded-3xl border-t-4 border-t-secondary-bright p-6 sm:p-7">
            <span className="w-fit rounded-full bg-secondary px-4 py-1.5 text-sm font-semibold text-secondary-foreground">Enrolling now</span>
            <h2 className="mt-5 text-xl font-extrabold">{course.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Pearson Edexcel · {course.code}</p>
            <p className="mt-3 flex-1 leading-relaxed">{course.summary}</p>
            <Button asChild variant="brand" size="lg" className="mt-6 h-auto min-h-12 w-full whitespace-normal py-3"><Link to="/courses/igcse-human-biology">Course details, prices &amp; enrolment <ArrowRight /></Link></Button>
          </li>
        ) : (
          <li key={course.id} className="flex flex-col rounded-3xl border-2 border-dashed border-primary/25 bg-muted p-6 sm:p-7">
            <span className="w-fit rounded-full border border-primary/30 px-4 py-1.5 text-sm font-semibold">Coming soon</span>
            <h2 className="mt-5 text-xl font-extrabold">{course.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Pearson Edexcel · {course.code}</p>
            <p className="mt-3 flex-1 leading-relaxed">{course.summary}</p>
            <div className="mt-6"><ListSignup list={course.id} buttonLabel="Join the waiting list" thanks="You are on the waiting list. Nadia will email you when this course opens." /></div>
          </li>
        ))}
      </ul>

      <section className="card-surface mt-10 rounded-3xl p-6 sm:p-8">
        <h2 className="text-xl font-extrabold">Keep up to date</h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">An email only when a new course opens, a blog post goes live or something changes.</p>
        <div className="mt-5 max-w-xl"><ListSignup list={UPDATES_LIST} buttonLabel="Join the mailing list" thanks="Thank you, you are on the mailing list." /></div>
      </section>

      <p className="mt-8 leading-relaxed text-muted-foreground">At school and need revision help? <Link to="/revision" className="font-semibold text-primary underline underline-offset-4">Join the Revision &amp; Labs waitlist</Link>. Looking for one-to-one? <Link to="/tuition" className="font-semibold text-primary underline underline-offset-4">See tuition</Link>.</p>
    </div>
  );
}
