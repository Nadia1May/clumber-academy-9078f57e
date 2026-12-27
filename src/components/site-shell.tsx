import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { BookOpen, Home, LayoutDashboard, Menu, Sparkles, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { StudentHubDoor } from "@/components/student-hub-door";
import { GentleCheckIn } from "@/components/gentle-check-in";
import { TargetReachedModal, type SessionMilestoneReason } from "@/components/target-reached-modal";
import { IGCSE_FIRST_LESSON_ID } from "@/lib/course-pricing";
import {
  readStudySession,
  STUDY_SESSION_EVENT,
  updateStudySession,
  type StudySession,
} from "@/lib/study-session";
import leafLogo from "@/assets/leaf-logo.png.asset.json";

export type HubRoom = "dashboard" | "course" | "revision";
export const HUB_ROOM_EVENT = "clumber-hub-room";

const links = [
  { to: "/", label: "Home" },
  { to: "/courses", label: "Courses & pricing" },
  { to: "/revision", label: "Revision & Labs" },
  { to: "/tuition", label: "1:1 tuition" },
  { to: "/blog", label: "Blog" },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [hubOpen, setHubOpen] = useState(false);
  const [activeRoom, setActiveRoom] = useState<HubRoom>("dashboard");
  const [session, setSession] = useState<StudySession | null>(null);
  const [milestoneOpen, setMilestoneOpen] = useState(false);
  const [milestoneReason, setMilestoneReason] = useState<SessionMilestoneReason>("lessons");

  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isStudentHub = pathname.startsWith("/student-hub");

  useEffect(() => {
    setOpen(false);
    setHubOpen(false);
  }, [isStudentHub, pathname]);

  useEffect(() => {
    const evaluateSession = () => {
      const current = readStudySession();
      setSession(current);

      const hitLessons =
        current.lessonTarget !== null &&
        current.lessonTarget > 0 &&
        current.targetReachedShown &&
        current.completedLessonIds.length >= current.lessonTarget;

      const timeElapsedMs =
        current.timeTargetMinutes !== null &&
        current.timeTargetMinutes > 0 &&
        current.sessionStartedAt !== null
          ? Date.now() - current.sessionStartedAt
          : 0;

      const hitTime =
        current.timeTargetMinutes !== null &&
        current.timeTargetMinutes > 0 &&
        current.sessionStartedAt !== null &&
        timeElapsedMs >= current.timeTargetMinutes * 60_000;

      if (hitLessons) {
        setMilestoneReason("lessons");
        setMilestoneOpen(true);
        return;
      }

      if (hitTime && !current.timeAnchorShown) {
        updateStudySession({ timeAnchorShown: true });
        setMilestoneReason("time");
        setMilestoneOpen(true);
        return;
      }

      if (!hitLessons && !hitTime) {
        setMilestoneOpen(false);
      }
    };

    evaluateSession();
    const interval = window.setInterval(evaluateSession, 15_000);
    window.addEventListener(STUDY_SESSION_EVENT, evaluateSession);
    window.addEventListener("storage", evaluateSession);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener(STUDY_SESSION_EVENT, evaluateSession);
      window.removeEventListener("storage", evaluateSession);
    };
  }, []);

  useEffect(() => {
    const onRoom = (event: Event) => {
      const custom = event as CustomEvent<{ room?: HubRoom }>;
      if (custom.detail?.room) {
        setActiveRoom(custom.detail.room);
      }
    };
    window.addEventListener(HUB_ROOM_EVENT, onRoom);
    return () => window.removeEventListener(HUB_ROOM_EVENT, onRoom);
  }, []);

  const selectRoom = (room: HubRoom) => {
    setActiveRoom(room);
    setHubOpen(false);
    window.dispatchEvent(new CustomEvent(HUB_ROOM_EVENT, { detail: { room } }));
  };

  const resetCurrentMilestone = () => {
    if (milestoneReason === "time") {
      updateStudySession({
        timeTargetMinutes: null,
        sessionStartedAt: null,
        timeAnchorShown: false,
      });
    } else {
      updateStudySession({
        lessonTarget: null,
        completedLessonIds: [],
        targetReachedShown: false,
      });
    }
    setMilestoneOpen(false);
  };

  const handleResetAndContinue = () => {
    resetCurrentMilestone();
  };

  const handleGoToDashboard = () => {
    resetCurrentMilestone();
    void navigate({ to: "/student-hub" });
    window.dispatchEvent(new CustomEvent(HUB_ROOM_EVENT, { detail: { room: "dashboard" } }));
  };

  const brandContent = (
    <>
      <img
        src={leafLogo.url}
        alt="Clumber Academy leaf logo"
        width={290}
        height={369}
        className="h-10 w-auto shrink-0"
      />
      <span className="min-w-0">
        <span className="block font-display text-base font-extrabold leading-tight sm:text-xl">
          Clumber Academy
        </span>
        <span className="mt-1 hidden text-xs text-muted-foreground sm:block">
          Your Path, Your Pace.
        </span>
      </span>
    </>
  );

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-primary/15 bg-card">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
          {isStudentHub ? (
            <button
              type="button"
              onClick={() => selectRoom("dashboard")}
              className="flex min-w-0 items-center gap-2 text-left"
            >
              {brandContent}
            </button>
          ) : (
            <Link
              to="/"
              className="flex min-w-0 items-center gap-2"
              onClick={() => setOpen(false)}
            >
              {brandContent}
            </Link>
          )}

          <div className="relative flex shrink-0 items-center gap-2">
            {isStudentHub ? (
              <>
                <Link
                  to="/"
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
                >
                  <Home className="size-4 shrink-0" />
                  <span>Main website</span>
                </Link>

                <Button
                  type="button"
                  variant="outline"
                  aria-expanded={hubOpen}
                  aria-controls="hub-header-menu"
                  aria-label={hubOpen ? "Close Student Hub menu" : "Open Student Hub menu"}
                  onClick={() => setHubOpen((prev) => !prev)}
                  className="min-h-10 rounded-xl border-primary/20 bg-card px-3.5"
                >
                  {hubOpen ? <X className="size-4" /> : <Menu className="size-4" />}
                  <span className="ml-1.5 text-sm font-medium">Rooms</span>
                </Button>

                {hubOpen && (
                  <nav
                    id="hub-header-menu"
                    aria-label="Student Hub rooms"
                    className="absolute right-0 top-12 z-50 w-56 rounded-2xl border border-primary/15 bg-card p-2 shadow-lg"
                  >
                    <button
                      type="button"
                      onClick={() => selectRoom("dashboard")}
                      aria-current={activeRoom === "dashboard" ? "page" : undefined}
                      className={`flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                        activeRoom === "dashboard"
                          ? "bg-primary text-primary-foreground hover:bg-primary/90"
                          : "text-foreground hover:bg-primary/10"
                      }`}
                    >
                      <LayoutDashboard className="size-4 shrink-0" />
                      <span>Dashboard</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => selectRoom("course")}
                      aria-current={activeRoom === "course" ? "page" : undefined}
                      className={`mt-1 flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                        activeRoom === "course"
                          ? "bg-primary text-primary-foreground hover:bg-primary/90"
                          : "text-foreground hover:bg-primary/10"
                      }`}
                    >
                      <BookOpen className="size-4 shrink-0" />
                      <span>Course Room</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => selectRoom("revision")}
                      aria-current={activeRoom === "revision" ? "page" : undefined}
                      className={`mt-1 flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                        activeRoom === "revision"
                          ? "bg-primary text-primary-foreground hover:bg-primary/90"
                          : "text-foreground hover:bg-primary/10"
                      }`}
                    >
                      <Sparkles className="size-4 shrink-0" />
                      <span>Revision Room</span>
                    </button>
                  </nav>
                )}
              </>
            ) : (
              <>
                <Button asChild variant="calm" className="hidden md:inline-flex">
                  <Link to="/worksheets/$id" params={{ id: IGCSE_FIRST_LESSON_ID }}>
                    Try free lesson
                  </Link>
                </Button>
                <StudentHubDoor>
                  {(start) => (
                    <Button variant="brand" className="hidden sm:inline-flex" onClick={start}>
                      Student Hub
                    </Button>
                  )}
                </StudentHubDoor>
                <Button
                  variant="outline"
                  aria-expanded={open}
                  aria-controls="site-menu"
                  onClick={() => setOpen(!open)}
                >
                  {open ? <X /> : <Menu />}
                  <span>Menu</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {!isStudentHub && open && (
        <div className="fixed inset-0 z-[60]">
          <button
            type="button"
            aria-label="Dismiss menu"
            className="absolute inset-0 bg-primary/40"
            onClick={() => setOpen(false)}
          />
          <nav
            id="site-menu"
            aria-label="Mobile navigation"
            className="absolute right-0 top-0 flex h-full w-80 max-w-[85vw] flex-col gap-3 overflow-y-auto bg-card p-6 shadow-lg"
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="font-display text-xl font-extrabold">Menu</p>
              <Button variant="ghost" size="icon" aria-label="Close menu" onClick={() => setOpen(false)}>
                <X />
              </Button>
            </div>
            {links.map((link) => (
              <MobileNavigationLink key={link.label} link={link} close={() => setOpen(false)} />
            ))}
            <StudentHubDoor onNavigate={() => setOpen(false)}>
              {(start) => (
                <Button variant="brand" size="lg" className="mt-auto" onClick={start}>
                  Student Hub
                </Button>
              )}
            </StudentHubDoor>
          </nav>
        </div>
      )}

      <main>{children}</main>

      <GentleCheckIn />

      <TargetReachedModal
        open={milestoneOpen}
        reason={milestoneReason}
        lessonTarget={session?.lessonTarget ?? 1}
        completedCount={session?.completedLessonIds.length ?? 0}
        timeTargetMinutes={session?.timeTargetMinutes ?? null}
        onResetAndContinue={handleResetAndContinue}
        onGoToDashboard={handleGoToDashboard}
      />

      <footer className="bg-primary text-primary-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-2 md:items-end">
          <div>
            <p className="font-display text-3xl font-extrabold">Your Path, Your Pace.</p>
            <p className="mt-3 max-w-md text-primary-foreground/75">
              Calm, interactive science courses with optional personal support, built around the individual learner.
            </p>
          </div>
          <div className="md:text-right">
            <p className="text-sm text-primary-foreground/65">Course enrolment and enquiries</p>
            <a
              className="mt-3 inline-block break-all font-display text-xl font-semibold hover:text-secondary-tint"
              href="mailto:clumberacademy@gmail.com"
            >
              clumberacademy@gmail.com
            </a>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 border-t border-primary-foreground/15 px-6 py-5">
          <Link
            to="/student-hub"
            className="inline-flex min-h-11 items-center text-sm text-primary-foreground/75 hover:text-secondary-tint"
          >
            Student Hub
          </Link>
          <Link
            to="/admin"
            className="inline-flex min-h-11 items-center text-sm text-primary-foreground/75 hover:text-secondary-tint"
          >
            Admin log in
          </Link>
        </div>
      </footer>
    </div>
  );
}

type NavigationItem = (typeof links)[number];

function MobileNavigationLink({ link, close }: { link: NavigationItem; close: () => void }) {
  const className =
    "flex min-h-12 items-center rounded-xl border-2 border-primary/20 px-4 font-semibold transition hover:border-primary/60";
  return (
    <Link
      to={link.to}
      onClick={close}
      className={className}
      activeProps={{ className: "border-secondary bg-secondary text-secondary-foreground" }}
    >
      {link.label}
    </Link>
  );
}
