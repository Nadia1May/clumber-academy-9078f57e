import { RevisionMenu } from "@/components/revision-menu";
import { matchesLab, matchesStudy } from "@/lib/free-study";
import { CurriculumTree } from "@/components/curriculum-tree";
import { learningObjectives } from "@/lib/worksheet-objectives";
import { curriculumChapters, lessonSections } from "@/lib/curriculum-structure";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, Clock3, Eye, ListChecks, Lock, Trash2 } from "lucide-react";
import { enrolledCourseIds, greetingForHour, lessonUnlocked } from "@/lib/lesson-access";
import { readStudentAccount, STUDENT_ACCOUNT_EVENT } from "@/lib/student-account";
import { Button } from "@/components/ui/button";
import { RAG_SAVED_EVENT, readSavedRag, removeSavedRag, type SavedRag } from "@/lib/rag-saved";
import {
  EXAM_BOARDS,
  GCSE_SCIENCE_FILTERS,
  HUB_LEVELS,
  isHigherOnly,
  isTripleOnly,
  KS3_YEARS,
  LEVEL_SUBJECTS,
  type HubLevel,
} from "@/lib/worksheet-taxonomy";
import { readWorksheetProgress, type LessonState } from "@/lib/worksheet-progress";
import { listCurriculumTopics, listPublishedWorksheets } from "@/lib/worksheets.functions";
import { listPublishedRevisionCards } from "@/lib/revision-cards.functions";
import { RevisionCardsPanel } from "@/components/revision-cards-panel";
import { ConfidenceTracker, FocusCards } from "@/components/spec-confidence";
import { StudentProfileCard } from "@/components/student-profile-card";
import { StudentCodeBox } from "@/components/student-code-box";
import { InteractiveLabsPanel } from "@/components/interactive-labs-panel";
import { listPublishedInteractiveLabs } from "@/lib/interactive-labs.functions";
import { COURSES, chapterInSection, courseById, profileForCourse, type CourseSection } from "@/lib/courses";
import { readRecentLessons, RESUME_EVENT, resumeTrail } from "@/lib/resume-lesson";
import { PROFILE_EVENT, readStudentProfile, writeStudentProfile, type StudentProfile } from "@/lib/student-profile";

export const Route = createFileRoute("/student-hub")({
  head: () => ({ meta: [
    { title: "Student Hub: Lessons, Revision and Labs | Clumber Academy" },
    { name: "description", content: "Explore calm, interactive science lessons by level, subject and exam board." },
    { property: "og:title", content: "Science Curriculum Roadmap | Clumber Academy" },
    { property: "og:description", content: "A calm curriculum roadmap with interactive science lessons at your pace." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ], links: [{ rel: "canonical", href: "/student-hub" }] }),
  validateSearch: (search: Record<string, unknown>): { tab?: "confidence" | "labs"; code?: string } => {
    const tab = search["tab"];
    const code = search["code"];
    return { ...(tab === "confidence" || tab === "labs" ? { tab } : {}), ...(typeof code === "string" && code ? { code: code.slice(0, 60) } : {}) };
  },
  loader: async () => {
    const [worksheets, cards, topics, labs] = await Promise.all([
      listPublishedWorksheets(),
      listPublishedRevisionCards().catch(() => []),
      listCurriculumTopics(),
      listPublishedInteractiveLabs().catch(() => []),
    ]);
    return { worksheets, cards, topics, labs };
  },
  errorComponent: StudentHub,
  component: StudentHub,
});


function StudentHub() {
  const worksheets = Route.useLoaderData({ select: (data) => data?.worksheets ?? [] });
  const cards = Route.useLoaderData({ select: (data) => data?.cards ?? [] });
  const topics = Route.useLoaderData({ select: (data) => data?.topics ?? [] });
  const labs = Route.useLoaderData({ select: (data) => data?.labs ?? [] });
  const searchTab = Route.useSearch().tab;
  const linkCode = Route.useSearch().code;
  const navigate = Route.useNavigate();
  const [hubTab, setHubTab] = useState<"roadmap" | "revision" | "labs">(searchTab === "confidence" ? "revision" : searchTab ?? "roadmap");
  const [level, setLevel] = useState<HubLevel>("GCSE Science");
  const [science, setScience] = useState<string>("All sciences");
  const [year, setYear] = useState<string>("All years");
  const [board, setBoard] = useState<string>("All Boards");
  const [includeHigher, setIncludeHigher] = useState(false);
  const [includeTriple, setIncludeTriple] = useState(false);
  const [progress, setProgress] = useState<Record<string, LessonState>>({});
  const [savedChecklists, setSavedChecklists] = useState<SavedRag[]>([]);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [ready, setReady] = useState(false);
  const [picking, setPicking] = useState(false);
  // Visitors without a code get a plain free study space: no course choice and no learning profile.
  const [hasCode, setHasCode] = useState(false);
  const course = hasCode ? courseById(profile?.course) : undefined;
  const showPicker = ready && hasCode && (!course || picking);

  useEffect(() => {
    const apply = () => {
      const saved = readStudentProfile();
      setProfile(saved);
      setReady(true);
      if (!saved) return;
      const chosen = courseById(saved.course);
      if (chosen) { setIncludeTriple(chosen.triple); setScience("All sciences"); }
      if ((HUB_LEVELS as readonly string[]).includes(saved.level)) setLevel(saved.level as HubLevel);
      setBoard(saved.level === "KS3 Science" ? "All Boards" : saved.board || "All Boards");
      setYear((KS3_YEARS as readonly string[]).includes(saved.year) ? saved.year : "All years");
    };
    apply();
    window.addEventListener(PROFILE_EVENT, apply);
    return () => window.removeEventListener(PROFILE_EVENT, apply);
  }, []);

  const [enrolled, setEnrolled] = useState<string[]>([]);
  const [firstName, setFirstName] = useState("");
  const [greeting, setGreeting] = useState("");
  const ownCourses = enrolledCourseIds(enrolled);
  useEffect(() => {
    const sync = () => {
      const account = readStudentAccount();
      const modules = account?.modules ?? [];
      setHasCode(Boolean(account));
      setEnrolled(modules);
      setFirstName(account?.firstName ?? "");
      setGreeting(greetingForHour(new Date().getHours()));
      // A student's code opens their own course, so the hub settles on it.
      const own = enrolledCourseIds(modules);
      const saved = readStudentProfile();
      const target = courseById(own[0]);
      if (target && !own.includes(saved?.course ?? "")) writeStudentProfile(profileForCourse(target, saved));
    };
    sync();
    window.addEventListener(STUDENT_ACCOUNT_EVENT, sync);
    return () => window.removeEventListener(STUDENT_ACCOUNT_EVENT, sync);
  }, []);

  useEffect(() => {
    const sync = () => setProgress(readWorksheetProgress());
    const syncRag = () => setSavedChecklists(readSavedRag());
    sync();
    syncRag();
    window.addEventListener("storage", sync);
    window.addEventListener("clumber-worksheet-progress", sync);
    window.addEventListener("storage", syncRag);
    window.addEventListener(RAG_SAVED_EVENT, syncRag);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("clumber-worksheet-progress", sync);
      window.removeEventListener("storage", syncRag);
      window.removeEventListener(RAG_SAVED_EVENT, syncRag);
    };
  }, []);

  const visible = useMemo(() => worksheets.filter((sheet) => {
    const subjects = sheet.subjects.length ? sheet.subjects : [sheet.subject];
    const levelOk = subjects.some((item) => LEVEL_SUBJECTS[level].includes(item));
    const scienceOk = level !== "GCSE Science" || science === "All sciences" || subjects.includes(`GCSE ${science}`);
    const yearOk = level !== "KS3 Science" || year === "All years" || sheet.year_group === year;
    const boards = sheet.exam_boards;
    const boardOk = board === "All Boards" || boards.length === 0 || boards.includes("All Boards") || boards.includes(board);
    const scopeOk =
      level !== "GCSE Science" ||
      ((includeHigher || !isHigherOnly(sheet.tiers)) && (includeTriple || !isTripleOnly(sheet.science_types)));
    return levelOk && scienceOk && yearOk && boardOk && scopeOk;
  }), [worksheets, level, science, year, board, includeHigher, includeTriple]);

  const chapters = useMemo(() => curriculumChapters(visible, topics, board), [visible, topics, board]);
  const [recentLessons, setRecentLessons] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setRecentLessons(readRecentLessons());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(RESUME_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(RESUME_EVENT, sync);
    };
  }, []);
  const resume = useMemo(() => resumeTrail(chapters.flatMap((chapter) => chapter.lessons), recentLessons), [chapters, recentLessons]);
  const [picked, setPicked] = useState<CourseSection | null>(null);
  const overviewScroll = useRef(0);
  const sectionHeading = useRef<HTMLHeadingElement>(null);
  const focus = picked?.courseId === course?.id && !showPicker ? picked : null;
  const shownChapters = focus ? chapters.filter((chapter) => chapterInSection(chapter, focus)) : chapters;
  const overviewCards = Boolean(course?.modules || course?.years);
  const showSection = (section: Omit<CourseSection, "courseId">) => {
    if (!course) return;
    overviewScroll.current = window.scrollY;
    setPicked({ ...section, courseId: course.id });
  };
  const closeSection = () => {
    setPicked(null);
    requestAnimationFrame(() => window.scrollTo({ top: overviewScroll.current, behavior: "instant" }));
  };
  useEffect(() => {
    if (!focus) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    sectionHeading.current?.focus({ preventScroll: true });
  }, [focus]);

  // The hub is for enrolled learners only; visitors use the free study page at /revision.
  const visitor = ready && !hasCode && !linkCode;
  useEffect(() => {
    if (visitor && searchTab) void navigate({ to: "/revision", search: { tab: searchTab === "labs" ? "labs" : "rag" }, replace: true });
  }, [visitor, searchTab, navigate]);
  if (visitor) return <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6">
    <p className="font-semibold text-secondary">Student Hub</p>
    <h1 className="mt-3 font-extrabold">Your course lives here.</h1>
    <p className="mt-4 text-muted-foreground">Enter the access code from your welcome email to open your lessons, revision and progress. Free Revision &amp; Labs are still in the workshop, but you can join the waitlist.</p>
    <div className="mt-6"><StudentCodeBox /></div>
    <div className="mt-6 flex flex-wrap gap-3"><Button asChild variant="brand"><Link to="/revision">Revision &amp; Labs waitlist</Link></Button><Button asChild variant="outline"><Link to="/courses">Explore courses</Link></Button></div>
  </div>;

  const courseFilters = { level, board, year };
  const courseCards = cards.filter(card => matchesStudy(card, courseFilters));
  const courseLabs = labs.filter(lab => matchesLab(lab, courseFilters));

  return <div>
    {!focus && <section className="px-3 pt-4 sm:px-6"><div className="mx-auto max-w-7xl rounded-3xl bg-primary px-6 py-12 text-primary-foreground shadow-lg sm:px-10"><p className="text-sm text-secondary-tint">Student Hub</p>
      {showPicker ? <><h1 className="mt-4 max-w-4xl font-extrabold">Which course are you studying?</h1><p className="mt-5 max-w-2xl text-lg leading-relaxed text-primary-foreground/85">Pick one and this page will remember it on this device. No account needed, and you can switch whenever you like.</p></>
      : course ? <><h1 className="mt-4 max-w-4xl font-extrabold">{firstName && greeting ? `${greeting} ${firstName}, welcome to ` : "Welcome to "}<span className="text-secondary-tint">{course.title}</span></h1><p className="mt-5 max-w-2xl text-lg leading-relaxed text-primary-foreground/85">{course.subtitle}</p>{ownCourses.length !== 1 && <Button variant="brand" className="mt-6" onClick={() => setPicking(true)}>Switch course</Button>}</>
      : <><h1 className="mt-4 max-w-4xl font-extrabold">Free revision, labs and lessons, <span className="text-secondary-tint">one calm step at a time.</span></h1><p className="mt-5 max-w-2xl text-lg leading-relaxed text-primary-foreground/85">Flip revision cards, explore the interactive labs and try a sample lesson. No sign-up needed, and your progress stays private on this device.</p></>}
    </div></section>}
    {ready && !focus && <section aria-label="Your access code" className="mx-auto max-w-7xl px-5 pt-8 sm:px-6"><StudentCodeBox {...(linkCode ? { linkCode } : {})} onLinked={() => { if (linkCode) void navigate({ to: ".", search: ({ code: _code, ...rest }) => rest, replace: true }); }} /></section>}
    {showPicker && <section aria-label="Choose your course" className="mx-auto max-w-7xl px-5 py-10 sm:px-6">
      <div className="grid gap-5 md:grid-cols-3">{COURSES.filter((option) => !ownCourses.length || ownCourses.includes(option.id)).map((option) => <button key={option.id} type="button" aria-pressed={course?.id === option.id} onClick={() => { writeStudentProfile(profileForCourse(option, profile)); setPicking(false); setPicked(null); setShowFilters(false); setHubTab("roadmap"); }} className="group flex flex-col rounded-3xl card-surface p-6 text-left transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary">
        <h2 className="font-display text-xl font-bold">{option.title}</h2>
        <p className="mt-2 flex-1 text-muted-foreground">{option.blurb}</p>
        <span className="mt-5 inline-flex min-h-11 items-center self-start rounded-full bg-secondary px-5 text-sm font-semibold text-secondary-foreground shadow-md group-hover:bg-secondary/90">{course?.id === option.id ? "Keep this course" : "Choose this course"}</span>
      </button>)}</div>
    </section>}
    {ready && !showPicker && <>
    {!focus && resume && <section aria-labelledby="resume-lesson" className="mx-auto max-w-7xl px-5 pt-8 sm:px-6">
      <div className="rounded-3xl border-l-4 border-l-secondary-bright card-surface p-5 sm:p-7">
        <h2 id="resume-lesson" className="text-sm font-semibold text-secondary">Resume where you left off</h2>
        <p className="mt-2 font-display text-xl font-bold">{resume.current.lesson_number ? `${resume.current.lesson_number} ` : ""}{resume.current.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{[resume.current.chapter_title, `${resume.current.estimated_minutes} mins`].filter(Boolean).join(", ")}</p>
        <Button asChild variant="brand" className="mt-4"><Link to="/worksheets/$id" params={{ id: resume.current.id }}>Resume lesson <ArrowRight /></Link></Button>
        {(resume.previous || resume.next) && <div className="mt-5 grid gap-2 border-t border-primary/15 pt-4 text-sm sm:grid-cols-2">
          {resume.previous ? <Link to="/worksheets/$id" params={{ id: resume.previous.id }} className="inline-flex min-w-0 items-center gap-2 text-muted-foreground underline-offset-4 hover:text-secondary hover:underline"><ArrowLeft className="size-4 shrink-0" /><span className="min-w-0"><span className="sr-only">Lesson before: </span>{resume.previous.title}</span></Link> : <span />}
          {resume.next && <Link to="/worksheets/$id" params={{ id: resume.next.id }} className="inline-flex min-w-0 items-center gap-2 text-muted-foreground underline-offset-4 hover:text-secondary hover:underline sm:justify-self-end sm:text-right"><span className="min-w-0"><span className="sr-only">Lesson after: </span>{resume.next.title}</span><ArrowRight className="size-4 shrink-0" /></Link>}
        </div>}
      </div>
    </section>}
    {!focus && <>{hasCode && <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-6"><StudentProfileCard key={profile ? JSON.stringify(profile) : "new"} profile={profile} /></div>}
    <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-6"><div role="tablist" aria-label="Student Hub sections" className="flex flex-wrap gap-3">
      <Button role="tab" size="lg" className="hub-tab" aria-selected={hubTab === "roadmap"} variant={hubTab === "roadmap" ? "default" : "ghost"} onClick={() => setHubTab("roadmap")}>Lessons &amp; curriculum</Button>
      <Button role="tab" size="lg" className="hub-tab" aria-selected={hubTab === "revision"} variant={hubTab === "revision" ? "default" : "ghost"} onClick={() => setHubTab("revision")}>Revision</Button>
      <Button role="tab" size="lg" className="hub-tab" aria-selected={hubTab === "labs"} variant={hubTab === "labs" ? "default" : "ghost"} onClick={() => setHubTab("labs")}>Interactive Labs</Button>
    </div></div></>}
    {hubTab === "revision" ? <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6">
      <h2 className="font-display font-extrabold">Revision</h2>
      <p className="mt-2 mb-6 max-w-2xl text-muted-foreground">One small step at a time. Everything here stays private on this device.</p>
      <h3 className="mb-4 font-display font-bold">Where to focus next</h3>
      <FocusCards lessons={visible} />
      <div className="mt-10"><RevisionMenu lessons={visible} board={level === "GCSE Science" ? board : "none"} courseLabel={course?.title ?? level} lessonLinks /></div>
      <h3 className="mt-12 font-display font-bold">Revision cards</h3>
      <p className="mt-2 mb-6 max-w-2xl text-muted-foreground">Flip a card, then rate how you feel about it. Come back to your red and amber cards whenever you like.</p>
      <RevisionCardsPanel cards={courseCards} lessons={visible} progress={progress} studyProfile={profile ?? { level, board, year, extraTime: "none" }} />
      <details className="group mt-12 rounded-2xl card-surface">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-display text-xl font-bold"><span>My RAG sheet</span><ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" /></summary>
        <div className="px-4 pb-5 sm:px-5"><p className="mb-6 max-w-2xl text-muted-foreground">Every point in your course. Tap how each one feels today, and change it whenever you like.</p><ConfidenceTracker level={level} board={level === "KS3 Science" ? "" : board} year={year} publishedIds={visible.map((w) => w.id)} lessons={visible} /></div>
      </details>
    </section> : hubTab === "labs" ? <section className="mx-auto max-w-7xl px-5 py-10 sm:px-6"><h2 className="font-display font-extrabold">Interactive Labs</h2><div className="mt-2"><InteractiveLabsPanel labs={courseLabs} /></div></section> :
    <section className="mx-auto max-w-7xl px-5 py-14 sm:px-6">
      {focus ? <>
        <Button variant="outline" onClick={closeSection}><ArrowLeft />{focus.year ? `Back to ${focus.year} topics` : "Back to all modules"}</Button>
        <p className="mt-8 text-sm font-semibold text-secondary">{course?.title}</p>
        <h1 ref={sectionHeading} tabIndex={-1} className="mt-2 font-display font-extrabold outline-none">{focus.year ? `${focus.year} ${focus.title}` : focus.title}</h1>
        <ul className="mt-5 grid list-disc gap-2 pl-5 text-muted-foreground">{focus.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
        <h2 className="mt-10 font-display font-bold">Lessons</h2>
      </> : <>
      <h2 className="font-display font-extrabold">Lessons &amp; curriculum</h2>
      {course?.modules && <div className="mt-8 grid gap-4 md:grid-cols-3">{course.modules.map((module, index) => <Button key={module.title} variant="outline" onClick={() => showSection({ year: "", title: `Module ${index + 1}: ${module.title}`, topics: module.topics })} className="card-surface h-auto min-w-0 flex-col items-start justify-start whitespace-normal rounded-2xl p-5 text-left"><span className="text-sm font-semibold text-secondary">Module {index + 1}</span><span className="mt-1 font-display text-xl font-bold">{module.title}</span><span className="mt-3 mb-4 grid gap-1 text-sm font-normal text-muted-foreground">{module.topics.map((topic) => <span key={topic}>{topic}</span>)}</span><span className="mt-auto rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground">Open module</span></Button>)}</div>}
      {course?.years && <div className="mt-8 grid gap-8">{course.years.filter((group) => !KS3_YEARS.includes(year as (typeof KS3_YEARS)[number]) || group.year === year).map((group) => <div key={group.year}><h3 className="font-display font-bold">{group.year}</h3><div className="mt-3 grid gap-4 md:grid-cols-3">{group.sciences.map((item) => <Button key={item.title} variant="outline" aria-label={`Open ${group.year} ${item.title}`} onClick={() => showSection({ year: group.year, title: item.title, topics: item.topics })} className="card-surface h-auto min-w-0 flex-col items-start justify-start whitespace-normal rounded-2xl p-5 text-left"><span className="text-sm font-semibold text-secondary">{group.year}</span><span className="mt-1 font-display text-xl font-bold">{item.title}</span><span className="mt-3 mb-4 grid gap-1 text-sm font-normal text-muted-foreground">{item.topics.map((topic) => <span key={topic}>{topic}</span>)}</span><span className="mt-auto rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground">Open lessons</span></Button>)}</div></div>)}</div>}
      {profile && !showFilters && !course?.modules && <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-l-4 border-l-secondary-bright card-surface px-5 py-4">
        <p className="text-sm"><span className="font-semibold">Showing:</span> {[level, level === "KS3 Science" ? year : science, level !== "KS3 Science" ? board : ""].filter((v) => v && v !== "All years" && v !== "All sciences").join(", ")}</p>
        <Button variant="ghost" size="sm" aria-expanded={false} onClick={() => setShowFilters(true)}>Change filters</Button>
      </div>}
      {(!profile || showFilters) && !course?.modules && <div className="mt-7 border-y border-primary/15 py-6">
        {profile && <div className="mb-4 flex justify-end"><Button variant="ghost" size="sm" aria-expanded onClick={() => setShowFilters(false)}>Hide filters</Button></div>}
        {!course && <><p className="text-sm font-semibold">Choose your level</p>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2">{HUB_LEVELS.map((tab) => <Button key={tab} size="lg" variant={level === tab ? "default" : "ghost"} className="shrink-0" aria-pressed={level === tab} onClick={() => { setLevel(tab); setScience("All sciences"); setYear("All years"); if (tab === "KS3 Science") setBoard("All Boards"); }}>{tab}</Button>)}</div></>}
        {level === "KS3 Science" && <>
          <p className="mt-5 text-sm font-semibold">Choose your year</p>
          <div className="mt-3 flex flex-wrap gap-2">{["All years", ...KS3_YEARS].map((option) => <Button key={option} variant={year === option ? "default" : "ghost"} size="sm" aria-pressed={year === option} onClick={() => setYear(option)}>{option}</Button>)}</div>
        </>}
        {level === "GCSE Science" && <>
          <p className="mt-5 text-sm font-semibold">Narrow to a science (optional)</p>
          <div className="mt-3 flex flex-wrap gap-2">{GCSE_SCIENCE_FILTERS.map((option) => <Button key={option} variant={science === option ? "default" : "ghost"} size="sm" aria-pressed={science === option} onClick={() => setScience(option)}>{option}</Button>)}</div>
          <div className="mt-6 rounded-lg border border-primary/15 bg-card p-4">
            <p className="text-sm font-semibold">Studying Higher Tier or Triple (Separate) Science?</p>
            <p className="mt-1 text-sm text-muted-foreground">The calm core view shows Combined Science, Foundation tier. Switch these on to reveal your extension topics, clearly badged so you always know what is extra.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant={includeHigher ? "brand" : "ghost"} size="sm" aria-pressed={includeHigher} onClick={() => setIncludeHigher((on) => !on)}>
                {includeHigher ? "Higher Tier content: on" : "Include Higher Tier content"}
              </Button>
              <Button variant={includeTriple ? "default" : "ghost"} size="sm" aria-pressed={includeTriple} onClick={() => setIncludeTriple((on) => !on)}>
                {includeTriple ? "Triple Science content: on" : "Include Triple Science content"}
              </Button>
            </div>
          </div>
        </>}
        {!course && level !== "KS3 Science" && <><p className="mt-5 text-sm font-semibold">Exam board (optional, leave on All Boards if unsure)</p>
        <div className="mt-3 flex flex-wrap gap-2">{EXAM_BOARDS.map((option) => <Button key={option} variant={board === option ? "brand" : "ghost"} size="sm" aria-pressed={board === option} onClick={() => setBoard(option)}>{option}</Button>)}</div></>}
      </div>}
      </>}
      {(focus || !overviewCards) && <div id="roadmap-lessons" className="scroll-mt-6">

      {shownChapters.length === 0 ? <p className="mt-8 rounded-lg border border-primary/10 bg-chapter p-6 text-muted-foreground">{focus ? "Lessons for this section are being written. They will appear here soon." : course?.modules ? "Lessons for this course are being written. They will appear here, module by module." : "Lessons for this specification are being crafted! In the meantime, explore our core topics above."}</p> : <div className="mt-8"><CurriculumTree key={focus ? `${focus.year} ${focus.title}` : "all"} hideGroupHeaders={Boolean(focus)} chapters={shownChapters} renderLessons={(chapter, chapterIndex) => <div className="grid gap-5">
        {lessonSections(chapter.lessons).map((section) => <div key={section.title} className="grid gap-2">
          {section.title && <h4 className="border-b border-primary/20 py-3 text-lg font-bold">{section.title}</h4>}
          {section.lessons.map((sheet) => {
            const lessonIndex = chapter.lessons.indexOf(sheet);
            const state = progress[sheet.id];
            const lessonNumber = sheet.lesson_number || `${chapterIndex + 1}.${lessonIndex + 1}`;
              const objectives = learningObjectives(sheet.description);
            return <Link key={sheet.id} to="/worksheets/$id" params={{ id: sheet.id }} className="group grid gap-3 rounded-2xl border-2 border-primary/15 bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-secondary/50 hover:shadow-md sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
              <div className="min-w-0"><div className="flex items-start gap-3"><span className="shrink-0 font-display text-lg font-bold text-secondary">{lessonNumber}</span><div><h3 className="font-display font-bold group-hover:text-secondary">{sheet.title}</h3>{objectives.length > 0 && <ul className="mt-2 grid list-disc gap-1 pl-5 text-base text-muted-foreground">{objectives.map((objective, index) => <li key={`${sheet.id}-${index}`} className="break-words">{objective}</li>)}</ul>}</div></div><div className="mt-3 flex flex-wrap items-center gap-2 pl-0 text-xs text-muted-foreground sm:pl-11"><span className="inline-flex items-center gap-1 rounded-full border border-primary/15 px-2 py-1"><Clock3 className="size-3.5" /> {sheet.estimated_minutes} mins</span>{isHigherOnly(sheet.tiers) && <span className="rounded-full bg-secondary px-2 py-1 font-semibold text-secondary-foreground">Higher Tier</span>}{isTripleOnly(sheet.science_types) && <span className="rounded-full bg-leaf-plum px-2 py-1 font-semibold text-primary-foreground">Triple Science</span>}{(sheet.exam_boards.length ? sheet.exam_boards : ["All Boards"]).map((tag) => <span key={tag} className="rounded-full border border-primary/15 px-2 py-1">{tag}</span>)}</div></div>
              <span className={`inline-flex min-h-11 items-center gap-2 justify-self-start rounded-full px-5 text-sm font-semibold shadow-md transition-colors ${state ? "bg-primary text-primary-foreground group-hover:bg-primary/90" : "bg-secondary text-secondary-foreground group-hover:bg-secondary/90"}`}>{state === "completed" ? <><CheckCircle2 className="size-4" /> Completed</> : state === "viewed" ? <><Eye className="size-4" /> Viewed</> : lessonUnlocked(sheet, enrolled) ? "Open lesson" : <><Lock className="size-4" /> Needs your code</>}</span>
            </Link>;
          })}
        </div>)}
      </div>} /></div>}
      </div>}


      {!focus && savedChecklists.length > 0 && (
        <section aria-labelledby="saved-checklists" className="mt-12">
          <div className="flex items-center gap-3">
            <ListChecks className="size-5 text-secondary" />
            <h2 id="saved-checklists" className="font-display font-extrabold">Your saved checklists</h2>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Confidence checklists you saved from worksheets, kept privately on this device. Open one to see it again or update it.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {savedChecklists.map((entry) => (
              <div key={entry.blockId} className="flex flex-col gap-3 rounded-lg border border-primary/10 bg-card p-5">
                <div>
                  <p className="text-xs text-muted-foreground">{entry.worksheetTitle}</p>
                  <h3 className="mt-1 font-display font-bold">{entry.blockTitle}</h3>
                  <p className="mt-2 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full border border-primary/40 bg-primary/15 px-2 py-1 text-primary">{entry.counts.green} feeling good</span>
                    <span className="rounded-full border border-secondary-bright/50 bg-secondary-bright/15 px-2 py-1 text-secondary">{entry.counts.amber} getting there</span>
                    <span className="rounded-full border border-secondary bg-secondary px-2 py-1 text-secondary-foreground">{entry.counts.red} not yet</span>
                  </p>
                </div>
                <div className="mt-auto flex flex-wrap gap-2">
                  <Button asChild variant="brand" size="sm">
                    <Link to="/worksheets/$id" params={{ id: entry.worksheetId }}>Open worksheet</Link>
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => removeSavedRag(entry.blockId)}>
                    <Trash2 /> Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </section>}
    </>}
  </div>;
}
