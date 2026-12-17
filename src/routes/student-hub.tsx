import { CELLS_AND_TISSUES_DEFINITIONS, DefinitionsPanel } from "@/components/definitions-panel";
import { RevisionMenu } from "@/components/revision-menu";
import { matchesStudy } from "@/lib/free-study";
import { CurriculumTree } from "@/components/curriculum-tree";
import { learningObjectives } from "@/lib/worksheet-objectives";
import { curriculumChapters, lessonSections } from "@/lib/curriculum-structure";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Eye,
  ListChecks,
  Lock,
  Settings,
  Shuffle,
  Sparkles,
  Trash2,
} from "lucide-react";
import { HUB_ROOM_EVENT, type HubRoom } from "@/components/site-shell";
import { enrolledCourseIds, greetingForHour, lessonUnlocked } from "@/lib/lesson-access";
import { readStudentAccount, STUDENT_ACCOUNT_EVENT } from "@/lib/student-account";
import { Button } from "@/components/ui/button";
import { RAG_SAVED_EVENT, readSavedRag, removeSavedRag, type SavedRag } from "@/lib/rag-saved";
import { readWorksheetProgress, type LessonState } from "@/lib/worksheet-progress";
import { listCurriculumTopics, listPublishedWorksheets } from "@/lib/worksheets.functions";
import { listPublishedRevisionCards } from "@/lib/revision-cards.functions";
import { RevisionCardsPanel } from "@/components/revision-cards-panel";
import { DefinitionsPanel } from "@/components/definitions-panel";
import { ConfidenceTracker, FocusCards } from "@/components/spec-confidence";
import { StudentProfileCard } from "@/components/student-profile-card";
import { StudentCodeBox } from "@/components/student-code-box";
import { beginCheckIn, CHECK_IN_EVENT, readCheckInSession, writeCheckInSession } from "@/lib/check-in-session";
import { readStudySession, STUDY_SESSION_EVENT, updateStudySession } from "@/lib/study-session";
import type { HubLevel } from "@/lib/worksheet-taxonomy";
import { COURSES, chapterInSection, courseById, profileForCourse, type CourseSection } from "@/lib/courses";
import { readRecentLessons, RESUME_EVENT, resumeTrail } from "@/lib/resume-lesson";
import {
  DEFAULT_BREAK_MINUTES,
  DEFAULT_CHECK_IN_MINUTES,
  PROFILE_EVENT,
  readStudentProfile,
  writeStudentProfile,
  type StudentProfile,
} from "@/lib/student-profile";

export const Route = createFileRoute("/student-hub")({
  head: () => ({
    meta: [
      { title: "Student Hub: Course & Revision | Clumber Academy" },
      { name: "description", content: "Explore calm, interactive science lessons and revision tools at your own pace." },
      { property: "og:title", content: "Student Hub | Clumber Academy" },
      { property: "og:description", content: "A calm course and revision space with interactive science lessons at your pace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/student-hub" }],
  }),
  validateSearch: (search: Record<string, unknown>): { tab?: "confidence" | "labs"; code?: string } => {
    const tab = search["tab"];
    const code = search["code"];
    return {
      ...(tab === "confidence" || tab === "labs" ? { tab } : {}),
      ...(typeof code === "string" && code ? { code: code.slice(0, 60) } : {}),
    };
  },
  loader: async () => {
    const [worksheets, cards, topics] = await Promise.all([
      listPublishedWorksheets(),
      listPublishedRevisionCards().catch(() => []),
      listCurriculumTopics(),
    ]);
    return { worksheets, cards, topics };
  },
  errorComponent: StudentHub,
  component: StudentHub,
});

function StudentHub() {
  const worksheets = Route.useLoaderData({ select: (data) => data?.worksheets ?? [] });
  const cards = Route.useLoaderData({ select: (data) => data?.cards ?? [] });
  const topics = Route.useLoaderData({ select: (data) => data?.topics ?? [] });
  const searchTab = Route.useSearch().tab;
  const linkCode = Route.useSearch().code;
  const navigate = Route.useNavigate();

  const [hubSection, setHubSection] = useState<HubRoom>(searchTab === "confidence" ? "revision" : "dashboard");
  const [revisionTool, setRevisionTool] = useState<"cards" | "definitions">("cards");
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  // Optional session setup inside the welcome banner (skippable)
  const [sessionSetupOpen, setSessionSetupOpen] = useState(false);
  const [checkInsToday, setCheckInsToday] = useState(false);
  const [lessonTarget, setLessonTarget] = useState<number | null>(null);
  const [timeTargetMinutes, setTimeTargetMinutes] = useState<number | null>(null);

  // Draft values while editing inside Today's setup
  const [draftMinutes, setDraftMinutes] = useState<string>("");
  const [draftLessons, setDraftLessons] = useState<string>("");

  const [progress, setProgress] = useState<Record<string, LessonState>>({});
  const [savedChecklists, setSavedChecklists] = useState<SavedRag[]>([]);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [ready, setReady] = useState(false);
  const [picking, setPicking] = useState(false);
  const [hasCode, setHasCode] = useState(false);

  const course = hasCode ? courseById(profile?.course) : undefined;
  const showPicker = ready && hasCode && (!course || picking);
  const checkInIntervalMins = profile?.checkInMinutes ?? DEFAULT_CHECK_IN_MINUTES;
  const breakDurationMins = profile?.breakMinutes ?? DEFAULT_BREAK_MINUTES;

  useEffect(() => {
    const sync = () => setCheckInsToday(Boolean(readCheckInSession()));
    sync();
    window.addEventListener(CHECK_IN_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CHECK_IN_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const turnCheckIns = (on: boolean) =>
    writeCheckInSession(on ? beginCheckIn(Date.now(), checkInIntervalMins) : null);

  useEffect(() => {
    const sync = () => {
      const current = readStudySession();
      setLessonTarget(current.lessonTarget);
      setTimeTargetMinutes(current.timeTargetMinutes);
    };
    sync();
    window.addEventListener(STUDY_SESSION_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STUDY_SESSION_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(HUB_ROOM_EVENT, { detail: { room: hubSection } }));
  }, [hubSection]);

  useEffect(() => {
    const onRoom = (event: Event) => {
      const custom = event as CustomEvent<{ room?: HubRoom }>;
      if (custom.detail?.room) {
        setHubSection(custom.detail.room);
        if (custom.detail.room !== "course") setPicked(null);
      }
    };
    window.addEventListener(HUB_ROOM_EVENT, onRoom);
    return () => window.removeEventListener(HUB_ROOM_EVENT, onRoom);
  }, []);

  useEffect(() => {
    const apply = () => {
      const saved = readStudentProfile();
      setProfile(saved);
      setReady(true);
    };
    apply();
    window.addEventListener(PROFILE_EVENT, apply);
    return () => window.removeEventListener(PROFILE_EVENT, apply);
  }, []);

  const [enrolled, setEnrolled] = useState<string[]>([]);
  const [firstName, setFirstName] = useState("");
  const [greeting, setGreeting] = useState("");
  const ownCourses = enrolledCourseIds(enrolled);
  const hasMultipleCourses = ownCourses.length > 1;

  useEffect(() => {
    if (!hasMultipleCourses) setSwitcherOpen(false);
  }, [hasMultipleCourses]);

  useEffect(() => {
    const sync = () => {
      const account = readStudentAccount();
      const modules = account?.modules ?? [];
      setHasCode(Boolean(account));
      setEnrolled(modules);
      setFirstName(account?.firstName ?? "");
      setGreeting(greetingForHour(new Date().getHours()));
      const own = enrolledCourseIds(modules);
      const saved = readStudentProfile();
      const target = courseById(own[0]);
      if (target && !own.includes(saved?.course ?? "")) {
        writeStudentProfile(profileForCourse(target, saved));
      }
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

  const visible = useMemo(() => {
    if (!course) return worksheets;
    return worksheets.filter((sheet) => {
      const subjects = sheet.subjects.length ? sheet.subjects : [sheet.subject];
      return subjects.some((item) => item.toLowerCase().includes("igcse") || item.toLowerCase().includes("biology"));
    });
  }, [worksheets, course]);

  const activeBoard = profile?.board || "All Boards";
  const chapters = useMemo(() => curriculumChapters(visible, topics, activeBoard), [visible, topics, activeBoard]);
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

  const allLessons = useMemo(() => chapters.flatMap((chapter) => chapter.lessons), [chapters]);
  const resume = useMemo(() => resumeTrail(allLessons, recentLessons), [allLessons, recentLessons]);

  const completedCount = useMemo(
    () => allLessons.filter((lesson) => progress[lesson.id] === "completed").length,
    [allLessons, progress],
  );
  const remainingCount = Math.max(allLessons.length - completedCount, 0);
  const pastHalfway = allLessons.length > 0 && completedCount >= allLessons.length / 2;

  const [picked, setPicked] = useState<CourseSection | null>(null);
  const overviewScroll = useRef(0);
  const sectionHeading = useRef<HTMLHeadingElement>(null);
  const focus = picked?.courseId === course?.id && !showPicker ? picked : null;
  const shownChapters = focus ? chapters.filter((chapter) => chapterInSection(chapter, focus)) : chapters;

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

  const visitor = ready && !hasCode && !linkCode;
  useEffect(() => {
    if (visitor && searchTab) {
      void navigate({ to: "/revision", search: { tab: searchTab === "labs" ? "labs" : "rag" }, replace: true });
    }
  }, [visitor, searchTab, navigate]);

  if (visitor) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-12 sm:px-6">
        <p className="font-semibold text-secondary">Student Hub</p>
        <h1 className="mt-3 font-extrabold">Your course lives here.</h1>
        <p className="mt-4 text-muted-foreground">
          Enter the access code from your welcome email to open your lessons and revision space.
        </p>
        <div className="mt-6">
          <StudentCodeBox />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild variant="brand">
            <Link to="/courses">Explore courses</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/">Back to home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const courseFilters = {
    level: (profile?.level || "iGCSE Human Biology") as HubLevel,
    board: activeBoard,
    year: profile?.year || "",
  };
  const courseCards = cards.filter((card) => matchesStudy(card, courseFilters));

  const openSection = (next: HubRoom) => {
    setHubSection(next);
    if (next !== "course") setPicked(null);
  };

  const formatTimeTarget = (mins: number) => {
    if (mins < 60) return `${mins} ${mins === 1 ? "min" : "mins"}`;
    const hours = mins / 60;
    return Number.isInteger(hours) ? `${hours} ${hours === 1 ? "hour" : "hours"}` : `${hours.toFixed(1)} hours`;
  };

  const toggleSessionSetup = () => {
    setSessionSetupOpen((prev) => {
      const next = !prev;
      if (next) {
        setDraftMinutes(timeTargetMinutes ? String(timeTargetMinutes) : "");
        setDraftLessons(lessonTarget ? String(lessonTarget) : "");
      }
      return next;
    });
  };

  const handleSaveTodayPlan = () => {
    const trimmedMins = draftMinutes.trim();
    const parsedMins = trimmedMins ? Math.max(1, Math.min(1440, Math.floor(Number(trimmedMins)))) : null;
    const nextMins = parsedMins && !Number.isNaN(parsedMins) ? parsedMins : null;

    const trimmedLessons = draftLessons.trim();
    const parsedLessons = trimmedLessons ? Math.max(1, Math.min(99, Math.floor(Number(trimmedLessons)))) : null;
    const nextLessons = parsedLessons && !Number.isNaN(parsedLessons) ? parsedLessons : null;

    const current = readStudySession();
    const timeChanged = nextMins !== current.timeTargetMinutes;
    const lessonsChanged = nextLessons !== current.lessonTarget;

    setTimeTargetMinutes(nextMins);
    setLessonTarget(nextLessons);

    updateStudySession({
      timeTargetMinutes: nextMins,
      sessionStartedAt: nextMins ? (timeChanged || !current.sessionStartedAt ? Date.now() : current.sessionStartedAt) : null,
      timeAnchorShown: timeChanged ? false : current.timeAnchorShown,
      lessonTarget: nextLessons,
      completedLessonIds: lessonsChanged ? [] : current.completedLessonIds,
      targetReachedShown: lessonsChanged ? false : current.targetReachedShown,
    });

    setSessionSetupOpen(false);
  };

  const clearTodayPlan = () => {
    setDraftMinutes("");
    setDraftLessons("");
    setTimeTargetMinutes(null);
    setLessonTarget(null);
    turnCheckIns(false);
    updateStudySession({
      timeTargetMinutes: null,
      sessionStartedAt: null,
      timeAnchorShown: false,
      lessonTarget: null,
      completedLessonIds: [],
      targetReachedShown: false,
    });
  };

  const sessionSummaryParts = [
    timeTargetMinutes ? formatTimeTarget(timeTargetMinutes) : "",
    lessonTarget ? `${lessonTarget} ${lessonTarget === 1 ? "lesson" : "lessons"}` : "",
    checkInsToday ? `Check-ins every ${checkInIntervalMins}m` : "",
  ].filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="space-y-8">
        {ready && hasMultipleCourses && !showPicker && !focus && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/15 bg-card px-4 py-2.5">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shuffle className="size-4 text-secondary" />
              <span>
                Enrolled in {ownCourses.length} courses
                {course ? ` · Active: ${course.title}` : ""}
              </span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={switcherOpen}
              onClick={() => setSwitcherOpen((open) => !open)}
            >
              <Shuffle className="mr-1.5 size-3.5" />
              {switcherOpen ? "Hide switcher" : "Switch course"}
            </Button>
          </div>
        )}

        {ready && hasMultipleCourses && switcherOpen && !focus && (
          <div className="rounded-2xl border border-primary/15 bg-card p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Choose a course
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {COURSES.filter((option) => ownCourses.includes(option.id)).map((option) => (
                <Button
                  key={option.id}
                  type="button"
                  size="sm"
                  variant={course?.id === option.id ? "default" : "outline"}
                  onClick={() => {
                    writeStudentProfile(profileForCourse(option, profile));
                    setPicked(null);
                    setSwitcherOpen(false);
                  }}
                >
                  {option.title}
                </Button>
              ))}
            </div>
          </div>
        )}

        {ready && !focus && (
          <section aria-label="Your access code">
            <StudentCodeBox
              {...(linkCode ? { linkCode } : {})}
              onLinked={() => {
                if (linkCode) {
                  void navigate({ to: ".", search: ({ code: _code, ...rest }) => rest, replace: true });
                }
              }}
            />
          </section>
        )}

        {showPicker && (
          <section aria-label="Choose your course" className="py-4">
            <div className="rounded-3xl bg-primary px-6 py-8 text-primary-foreground shadow-md sm:px-8">
              <p className="text-sm text-secondary-tint">Student Hub</p>
              <h1 className="mt-2 font-extrabold">Which course are you studying?</h1>
              <p className="mt-2 max-w-2xl text-primary-foreground/85">
                Choose your course to open your lessons and revision space.
              </p>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {COURSES.filter((option) => !ownCourses.length || ownCourses.includes(option.id)).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={course?.id === option.id}
                  onClick={() => {
                    writeStudentProfile(profileForCourse(option, profile));
                    setPicking(false);
                    setPicked(null);
                    setHubSection("dashboard");
                  }}
                  className="group flex flex-col rounded-3xl card-surface p-6 text-left transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                >
                  <h2 className="font-display text-xl font-bold">{option.title}</h2>
                  <p className="mt-2 flex-1 text-muted-foreground">{option.blurb}</p>
                  <span className="mt-5 inline-flex min-h-11 items-center self-start rounded-full bg-secondary px-5 text-sm font-semibold text-secondary-foreground shadow-md group-hover:bg-secondary/90">
                    {course?.id === option.id ? "Keep this course" : "Choose this course"}
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {ready && !showPicker && (
          <>
            {hubSection === "dashboard" && (
              <div className="space-y-8">
                <section className="rounded-3xl bg-primary px-6 py-10 text-primary-foreground shadow-lg sm:px-10">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm text-secondary-tint">Student Hub</p>

                    {hasCode && (
                      <button
                        type="button"
                        aria-label="Open learning profile settings"
                        aria-expanded={profileOpen}
                        aria-pressed={profileOpen}
                        onClick={() => setProfileOpen((open) => !open)}
                        className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          profileOpen
                            ? "border-secondary-tint bg-secondary text-secondary-foreground"
                            : "border-primary-foreground/20 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
                        }`}
                      >
                        <Settings className="size-4" />
                      </button>
                    )}
                  </div>

                  {hasCode && profileOpen && (
                    <div className="mt-5 mb-6 text-foreground">
                      <StudentProfileCard
                        key={`${profile ? JSON.stringify(profile) : "new"}-banner`}
                        profile={profile}
                        initialEditing
                        onClose={() => setProfileOpen(false)}
                      />
                    </div>
                  )}

                  <div>
                    <h1 className="mt-2 font-extrabold">
                      {firstName && greeting ? `${greeting}, ${firstName}. ` : "Welcome back. "}
                      {course ? (
                        <>
                          Welcome to <span className="text-secondary-tint">{course.title}</span>.
                        </>
                      ) : (
                        "Ready when you are."
                      )}
                    </h1>
                    <p className="mt-4 text-lg leading-relaxed text-primary-foreground/85">
                      Pick up where you left off, or explore at your own pace. Head to the Course Room for lessons and topics, or the Revision Room for flashcards and confidence check-ins.
                    </p>
                  </div>

                  <div className="mt-6 border-t border-primary-foreground/15 pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        aria-expanded={sessionSetupOpen}
                        onClick={toggleSessionSetup}
                        className="inline-flex items-center gap-2 text-left text-sm font-medium text-primary-foreground/90 underline-offset-4 hover:text-secondary-tint hover:underline"
                      >
                        <span>
                          {sessionSummaryParts.length > 0
                            ? `Today's setup: ${sessionSummaryParts.join(" · ")}`
                            : "Set up study time (optional)"}
                        </span>
                        <ChevronDown
                          className={`size-4 transition-transform ${sessionSetupOpen ? "rotate-180" : ""}`}
                        />
                      </button>

                      {sessionSummaryParts.length > 0 && (
                        <button
                          type="button"
                          onClick={clearTodayPlan}
                          className="text-xs font-medium text-primary-foreground/75 underline-offset-4 hover:text-secondary-tint hover:underline"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    {sessionSetupOpen && (
                      <div className="mt-4 grid gap-4 rounded-2xl bg-primary-foreground/10 p-4 text-sm sm:grid-cols-2 sm:p-5">
                        <label className="grid gap-1.5">
                          <span className="font-semibold text-primary-foreground">
                            How long do you want to study for? (mins)
                          </span>
                          <input
                            type="number"
                            min={1}
                            max={1440}
                            inputMode="numeric"
                            placeholder="Optional, e.g. 10"
                            value={draftMinutes}
                            onChange={(e) => setDraftMinutes(e.target.value)}
                            className="h-10 rounded-xl border border-primary-foreground/25 bg-primary-foreground/15 px-3.5 text-sm font-medium text-primary-foreground placeholder:text-primary-foreground/60 focus:border-secondary-tint focus:outline-none"
                          />
                        </label>

                        <label className="grid gap-1.5">
                          <span className="font-semibold text-primary-foreground">
                            How many lessons do you want to complete?
                          </span>
                          <input
                            type="number"
                            min={1}
                            max={99}
                            inputMode="numeric"
                            placeholder="Optional, e.g. 2"
                            value={draftLessons}
                            onChange={(e) => setDraftLessons(e.target.value)}
                            className="h-10 rounded-xl border border-primary-foreground/25 bg-primary-foreground/15 px-3.5 text-sm font-medium text-primary-foreground placeholder:text-primary-foreground/60 focus:border-secondary-tint focus:outline-none"
                          />
                        </label>

                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-primary-foreground/15 pt-3 sm:col-span-2">
                          <div>
                            <p className="font-semibold text-primary-foreground">Gentle check-ins today?</p>
                            <p className="text-xs text-primary-foreground/75">
                              Every {checkInIntervalMins} mins with a {breakDurationMins}-min break timer option.
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-pressed={checkInsToday}
                            onClick={() => turnCheckIns(!checkInsToday)}
                            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                              checkInsToday
                                ? "bg-secondary text-secondary-foreground"
                                : "bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25"
                            }`}
                          >
                            {checkInsToday ? "Check-ins on today" : "Turn on for today"}
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 border-t border-primary-foreground/15 pt-3 sm:col-span-2">
                          <Button type="button" variant="brand" onClick={handleSaveTodayPlan}>
                            Save changes
                          </Button>
                          <button
                            type="button"
                            onClick={() => setSessionSetupOpen(false)}
                            className="px-3 py-2 text-xs font-medium text-primary-foreground/80 underline-offset-4 hover:text-secondary-tint hover:underline"
                          >
                            Cancel
                          </button>
                          <Link
                            to="/offline-study"
                            className="ml-auto text-xs font-medium text-primary-foreground/85 underline underline-offset-4 hover:text-secondary-tint"
                          >
                            Working outside the hub?
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </section>

                {resume && (
                  <section aria-labelledby="continue-course-heading">
                    <div className="rounded-3xl border-l-4 border-l-secondary-bright card-surface p-5 sm:p-7">
                      <h2 id="continue-course-heading" className="text-sm font-semibold text-secondary">
                        Continue your course
                      </h2>
                      <p className="mt-2 font-display text-xl font-bold">
                        {resume.current.lesson_number ? `${resume.current.lesson_number} ` : ""}
                        {resume.current.title}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {[resume.current.chapter_title, `${resume.current.estimated_minutes} mins`].filter(Boolean).join(", ")}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <Button asChild variant="brand">
                          <Link to="/worksheets/$id" params={{ id: resume.current.id }}>
                            Continue lesson <ArrowRight />
                          </Link>
                        </Button>
                        <Button type="button" variant="outline" onClick={() => openSection("course")}>
                          Browse all modules
                        </Button>
                      </div>
                      {(resume.previous || resume.next) && (
                        <div className="mt-5 grid gap-2 border-t border-primary/15 pt-4 text-sm sm:grid-cols-2">
                          {resume.previous ? (
                            <Link
                              to="/worksheets/$id"
                              params={{ id: resume.previous.id }}
                              className="inline-flex min-w-0 items-center gap-2 text-muted-foreground underline-offset-4 hover:text-secondary hover:underline"
                            >
                              <ArrowLeft className="size-4 shrink-0" />
                              <span className="min-w-0">
                                <span className="sr-only">Lesson before: </span>
                                {resume.previous.title}
                              </span>
                            </Link>
                          ) : (
                            <span />
                          )}
                          {resume.next && (
                            <Link
                              to="/worksheets/$id"
                              params={{ id: resume.next.id }}
                              className="inline-flex min-w-0 items-center gap-2 text-muted-foreground underline-offset-4 hover:text-secondary hover:underline sm:justify-self-end sm:text-right"
                            >
                              <span className="min-w-0">
                                <span className="sr-only">Lesson after: </span>
                                {resume.next.title}
                              </span>
                              <ArrowRight className="size-4 shrink-0" />
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </section>
                )}

                <section aria-label="Choose a room" className="grid gap-5 md:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => openSection("course")}
                    className="group flex flex-col rounded-3xl card-surface p-6 text-left transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:p-7"
                  >
                    <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <BookOpen className="size-5" />
                    </span>
                    <h2 className="mt-4 font-display text-2xl font-bold group-hover:text-secondary">
                      Course Room
                    </h2>
                    <p className="mt-2 flex-1 text-muted-foreground">
                      Explore modules, sub-topics, learning objectives, and bite-sized lessons at your own pace.
                    </p>
                    <span className="mt-6 inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-secondary px-5 text-sm font-semibold text-secondary-foreground shadow-md group-hover:bg-secondary/90">
                      Enter Course Room <ArrowRight className="size-4" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openSection("revision")}
                    className="group flex flex-col rounded-3xl card-surface p-6 text-left transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:p-7"
                  >
                    <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-secondary/15 text-secondary">
                      <Sparkles className="size-5" />
                    </span>
                    <h2 className="mt-4 font-display text-2xl font-bold group-hover:text-secondary">
                      Revision Room
                    </h2>
                    <p className="mt-2 flex-1 text-muted-foreground">
                      Revisit topics you flagged, practise with waterfall flashcards, and check your confidence ratings.
                    </p>
                    <span className="mt-6 inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-md group-hover:bg-primary/90">
                      Enter Revision Room <ArrowRight className="size-4" />
                    </span>
                  </button>
                </section>
              </div>
            )}

            {hubSection === "revision" && (
              <section className="space-y-8 py-2">
                <div>
                  <Button type="button" variant="ghost" size="sm" onClick={() => openSection("dashboard")} className="mb-3">
                    <ArrowLeft className="size-4" /> Back to Dashboard
                  </Button>
                  <h1 className="font-display font-extrabold">Revision Room</h1>
                  <p className="mt-2 max-w-2xl text-muted-foreground">
                    One calm step at a time. Everything here stays private on this device.
                  </p>
                </div>

                <div>
                  <div className="mb-5 grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      aria-pressed={revisionTool === "cards"}
                      onClick={() => setRevisionTool("cards")}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        revisionTool === "cards"
                          ? "border-[#123524] bg-[#123524]/10 shadow-sm"
                          : "border-primary/15 bg-card hover:border-secondary/50"
                      }`}
                    >
                      <p className="font-display text-base font-bold text-[#123524]">Revision cards</p>
                      <p className="mt-1 text-sm text-muted-foreground">Quick recall and tricky bits</p>
                    </button>

                    <button
                      type="button"
                      aria-pressed={revisionTool === "definitions"}
                      onClick={() => setRevisionTool("definitions")}
                      className={`rounded-2xl border p-4 text-left transition-all ${
                        revisionTool === "definitions"
                          ? "border-[#123524] bg-[#123524]/10 shadow-sm"
                          : "border-primary/15 bg-card hover:border-secondary/50"
                      }`}
                    >
                      <p className="font-display text-base font-bold text-[#123524]">Definitions</p>
                      <p className="mt-1 text-sm text-muted-foreground">Easy, medium, or hard recall</p>
                    </button>
                  </div>

                  {revisionTool === "cards" ? (
                    <RevisionCardsPanel
                      cards={courseCards}
                      lessons={visible}
                      progress={progress}
                      studyProfile={profile ?? { level: "iGCSE Human Biology", board: activeBoard, year: "", extraTime: "none" }}
                    />
                  ) : (
                    <DefinitionsPanel />
                  )}
                </div>

                <div className="space-y-3 pt-2">
                  <details className="group rounded-2xl card-surface">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-display text-lg font-bold">
                      <span>Where to focus next</span>
                      <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="px-4 pb-5 sm:px-5">
                      <FocusCards lessons={visible} />
                    </div>
                  </details>

                  <details className="group rounded-2xl card-surface">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-display text-lg font-bold">
                      <span>Browse revision menu</span>
                      <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="px-4 pb-5 sm:px-5">
                      <RevisionMenu
                        lessons={visible}
                        board={activeBoard}
                        courseLabel={course?.title ?? "iGCSE Human Biology"}
                        lessonLinks
                      />
                    </div>
                  </details>

                  <details className="group rounded-2xl card-surface">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-display text-lg font-bold">
                      <span>My Confidence Sheet</span>
                      <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="px-4 pb-5 sm:px-5">
                      <p className="mb-6 max-w-2xl text-muted-foreground">
                        Every point in your course. Rate each objective from 1 to 3 stars, and your topic and unit averages update automatically.
                      </p>
                      <ConfidenceTracker
                        level={profile?.level || "iGCSE Human Biology"}
                        board={activeBoard}
                        year={profile?.year || ""}
                        publishedIds={visible.map((w) => w.id)}
                        lessons={visible}
                      />
                    </div>
                  </details>
                </div>

                {savedChecklists.length > 0 && (
                  <section aria-labelledby="saved-checklists">
                    <div className="flex items-center gap-3">
                      <ListChecks className="size-5 text-secondary" />
                      <h2 id="saved-checklists" className="font-display text-xl font-bold">
                        Your saved checklists
                      </h2>
                    </div>
                    <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                      Confidence checklists you saved from worksheets, kept privately on this device.
                    </p>
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {savedChecklists.map((entry) => (
                        <div
                          key={entry.blockId}
                          className="flex flex-col gap-3 rounded-lg border border-primary/10 bg-card p-5"
                        >
                          <div>
                            <p className="text-xs text-muted-foreground">{entry.worksheetTitle}</p>
                            <h3 className="mt-1 font-display font-bold">{entry.blockTitle}</h3>
                            <p className="mt-2 flex flex-wrap gap-2 text-xs">
                              <span className="rounded-full border border-primary/40 bg-primary/15 px-2 py-1 text-primary">
                                {entry.counts.green} solid
                              </span>
                              <span className="rounded-full border border-secondary-bright/50 bg-secondary-bright/15 px-2 py-1 text-secondary">
                                {entry.counts.amber} getting closer
                              </span>
                              <span className="rounded-full border border-secondary bg-secondary px-2 py-1 text-secondary-foreground">
                                {entry.counts.red} need to revisit
                              </span>
                            </p>
                          </div>
                          <div className="mt-auto flex flex-wrap gap-2">
                            <Button asChild variant="brand" size="sm">
                              <Link to="/worksheets/$id" params={{ id: entry.worksheetId }}>
                                Open worksheet
                              </Link>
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
              </section>
            )}

            {hubSection === "course" && (
              <section className="py-2">
                {focus ? (
                  <>
                    <Button variant="outline" onClick={closeSection}>
                      <ArrowLeft />
                      Back to all modules
                    </Button>
                    <p className="mt-6 text-sm font-semibold text-secondary">{course?.title}</p>
                    <h1 ref={sectionHeading} tabIndex={-1} className="mt-2 font-display font-extrabold outline-none">
                      {focus.title}
                    </h1>
                    <ul className="mt-5 grid list-disc gap-2 pl-5 text-muted-foreground">
                      {focus.topics.map((topic) => (
                        <li key={topic}>{topic}</li>
                      ))}
                    </ul>
                    <h2 className="mt-10 font-display font-bold">Lessons</h2>
                  </>
                ) : (
                  <>
                    <Button type="button" variant="ghost" size="sm" onClick={() => openSection("dashboard")} className="mb-3">
                      <ArrowLeft className="size-4" /> Back to Dashboard
                    </Button>
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <h1 className="font-display font-extrabold">Course Room</h1>
                        <p className="mt-2 text-muted-foreground">
                          {allLessons.length > 0
                            ? pastHalfway
                              ? `You have ${remainingCount} ${remainingCount === 1 ? "lesson" : "lessons"} to go.`
                              : `You have completed ${completedCount} ${completedCount === 1 ? "lesson" : "lessons"}.`
                            : "Select a module below to explore its topics and lessons."}
                        </p>
                      </div>
                    </div>

                    {course?.modules && (
                      <div className="mt-8 grid gap-4 md:grid-cols-3">
                        {course.modules.map((moduleItem, index) => (
                          <Button
                            key={moduleItem.title}
                            variant="outline"
                            onClick={() =>
                              showSection({
                                year: "",
                                title: `Module ${index + 1}: ${moduleItem.title}`,
                                topics: moduleItem.topics,
                              })
                            }
                            className="card-surface h-auto min-w-0 flex-col items-start justify-start whitespace-normal rounded-2xl p-5 text-left"
                          >
                            <span className="text-sm font-semibold text-secondary">Module {index + 1}</span>
                            <span className="mt-1 font-display text-xl font-bold">{moduleItem.title}</span>
                            <span className="mt-3 mb-4 grid gap-1 text-sm font-normal text-muted-foreground">
                              {moduleItem.topics.map((topic) => (
                                <span key={topic}>{topic}</span>
                              ))}
                            </span>
                            <span className="mt-auto rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground">
                              Open module
                            </span>
                          </Button>
                        ))}
                      </div>
                    )}
                  </>
                )}

                <div id="roadmap-lessons" className="scroll-mt-6">
                  {shownChapters.length === 0 ? (
                    <p className="mt-8 rounded-lg border border-primary/10 bg-chapter p-6 text-muted-foreground">
                      {focus
                        ? "Lessons for this section are being written. They will appear here soon."
                        : "Lessons for this course are being written. They will appear here, module by module."}
                    </p>
                  ) : (
                    <div className="mt-8">
                      <CurriculumTree
                        key={focus ? focus.title : "all"}
                        hideGroupHeaders={Boolean(focus)}
                        chapters={shownChapters}
                        renderLessons={(chapter, chapterIndex) => (
                          <div className="grid gap-5">
                            {lessonSections(chapter.lessons).map((section) => (
                              <div key={section.title} className="grid gap-2">
                                {section.title && (
                                  <h4 className="border-b border-primary/20 py-3 text-lg font-bold">{section.title}</h4>
                                )}
                                {section.lessons.map((sheet) => {
                                  const lessonIndex = chapter.lessons.indexOf(sheet);
                                  const state = progress[sheet.id];
                                  const lessonNumber = sheet.lesson_number || `${chapterIndex + 1}.${lessonIndex + 1}`;
                                  const objectives = learningObjectives(sheet.description).slice(0, 3);
                                  return (
                                    <Link
                                      key={sheet.id}
                                      to="/worksheets/$id"
                                      params={{ id: sheet.id }}
                                      className="group grid gap-3 rounded-2xl border-2 border-primary/15 bg-card p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-secondary/50 hover:shadow-md sm:grid-cols-[1fr_auto] sm:items-center sm:p-5"
                                    >
                                      <div className="min-w-0">
                                        <div className="flex items-start gap-3">
                                          <span className="shrink-0 font-display text-lg font-bold text-secondary">
                                            {lessonNumber}
                                          </span>
                                          <div>
                                            <h3 className="font-display font-bold group-hover:text-secondary">
                                              {sheet.title}
                                            </h3>
                                            {objectives.length > 0 && (
                                              <ul className="mt-2 grid list-disc gap-1 pl-5 text-base text-muted-foreground">
                                                {objectives.map((objective, index) => (
                                                  <li key={`${sheet.id}-${index}`} className="break-words">
                                                    {objective}
                                                  </li>
                                                ))}
                                              </ul>
                                            )}
                                          </div>
                                        </div>
                                        <div className="mt-3 flex flex-wrap items-center gap-2 pl-0 text-xs text-muted-foreground sm:pl-11">
                                          <span className="inline-flex items-center gap-1 rounded-full border border-primary/15 px-2 py-1">
                                            <Clock3 className="size-3.5" /> {sheet.estimated_minutes} mins
                                          </span>
                                        </div>
                                      </div>
                                      <span
                                        className={`inline-flex min-h-11 items-center gap-2 justify-self-start rounded-full px-5 text-sm font-semibold shadow-md transition-colors ${
                                          state
                                            ? "bg-primary text-primary-foreground group-hover:bg-primary/90"
                                            : "bg-secondary text-secondary-foreground group-hover:bg-secondary/90"
                                        }`}
                                      >
                                        {state === "completed" ? (
                                          <>
                                            <CheckCircle2 className="size-4" /> Completed
                                          </>
                                        ) : state === "viewed" ? (
                                          <>
                                            <Eye className="size-4" /> Viewed
                                          </>
                                        ) : lessonUnlocked(sheet, enrolled) ? (
                                          "Open lesson"
                                        ) : (
                                          <>
                                            <Lock className="size-4" /> Needs your code
                                          </>
                                        )}
                                      </span>
                                    </Link>
                                  );
                                })}
                              </div>
                            ))}
                          </div>
                        )}
                      />
                    </div>
                  )}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
