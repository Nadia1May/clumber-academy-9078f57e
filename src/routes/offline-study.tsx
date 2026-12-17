import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SkipForward,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  addManualChecklistItem,
  incrementManualChecklistPomodoro,
  readStudySession,
  removeManualChecklistItem,
  STUDY_SESSION_EVENT,
  toggleManualChecklistItem,
  updateStudySession,
  type ManualChecklistItem,
} from "@/lib/study-session";
import { readStudentProfile } from "@/lib/student-profile";

export const Route = createFileRoute("/offline-study")({
  head: () => ({
    meta: [
      { title: "Outside the Hub | Clumber Academy" },
      {
        name: "description",
        content: "A calm Pomodoro timer and subject checklist for studying outside the hub.",
      },
    ],
  }),
  component: OutsideTheHubPage,
});

type Phase = "focus" | "short_break" | "long_break";

const PHASE_STYLES: Record<
  Phase,
  {
    cardClass: string;
    label: string;
    pillActive: string;
  }
> = {
  focus: {
    cardClass: "bg-primary text-primary-foreground",
    label: "Focus time",
    pillActive: "bg-secondary text-secondary-foreground",
  },
  short_break: {
    cardClass: "bg-secondary text-secondary-foreground",
    label: "Short break",
    pillActive: "bg-primary text-primary-foreground",
  },
  long_break: {
    cardClass: "bg-[#2B5B54] text-[#FAF7EE]",
    label: "Long break",
    pillActive: "bg-[#E6B85C] text-[#123524]",
  },
};

function OutsideTheHubPage() {
  const [focusMins, setFocusMins] = useState(25);
  const [shortBreakMins, setShortBreakMins] = useState(5);
  const [longBreakMins, setLongBreakMins] = useState(15);

  const [phase, setPhase] = useState<Phase>("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);

  // Subject + task + Pomodoro guess checklist
  const [checklist, setChecklist] = useState<ManualChecklistItem[]>([]);
  const [subjectInput, setSubjectInput] = useState(() => {
    const prof = readStudentProfile();
    return prof?.level || "Human Biology";
  });
  const [taskInput, setTaskInput] = useState("");
  const [guessInput, setGuessInput] = useState("");
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>("All");

  useEffect(() => {
    const sync = () => {
      const session = readStudySession();
      setChecklist(session.manualChecklist ?? []);
      setCompletedPomodoros(session.offlinePomodoros ?? 0);
    };
    sync();
    window.addEventListener(STUDY_SESSION_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STUDY_SESSION_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const durationForPhase = (p: Phase) => {
    if (p === "focus") return focusMins * 60;
    if (p === "short_break") return shortBreakMins * 60;
    return longBreakMins * 60;
  };

  const advancePhase = () => {
    setRunning(false);
    if (phase === "focus") {
      const nextCount = completedPomodoros + 1;
      setCompletedPomodoros(nextCount);
      updateStudySession({ offlinePomodoros: nextCount });

      const nextPhase: Phase = nextCount % 4 === 0 ? "long_break" : "short_break";
      setPhase(nextPhase);
      setSecondsLeft(durationForPhase(nextPhase));
    } else {
      setPhase("focus");
      setSecondsLeft(focusMins * 60);
    }
  };

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          window.setTimeout(advancePhase, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  });

  const handleReset = () => {
    setRunning(false);
    setSecondsLeft(durationForPhase(phase));
  };

  const switchPhase = (next: Phase) => {
    setRunning(false);
    setPhase(next);
    setSecondsLeft(durationForPhase(next));
  };

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    const parsedGuess = guessInput.trim() ? Math.max(1, Math.floor(Number(guessInput))) : null;
    addManualChecklistItem(
      taskInput,
      subjectInput,
      parsedGuess && !Number.isNaN(parsedGuess) ? parsedGuess : null,
    );
    setTaskInput("");
    setGuessInput("");
  };

  const subjects = useMemo(() => {
    const unique = Array.from(new Set(checklist.map((item) => item.subject || "General")));
    return ["All", ...unique];
  }, [checklist]);

  const visibleChecklist = useMemo(() => {
    if (selectedSubjectFilter === "All") return checklist;
    return checklist.filter((item) => (item.subject || "General") === selectedSubjectFilter);
  }, [checklist, selectedSubjectFilter]);

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  const cyclePosition = completedPomodoros % 4;
  const currentStyle = PHASE_STYLES[phase];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <Button asChild variant="ghost" size="sm">
          <Link to="/student-hub">
            <ArrowLeft className="size-4" /> Back to Student Hub
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        {/* POMODORO TIMER */}
        <section
          className={`flex flex-col items-center rounded-3xl px-6 py-10 text-center shadow-lg transition-colors duration-300 sm:px-10 ${currentStyle.cardClass}`}
        >
          <p className="text-sm font-semibold opacity-85">Outside the hub</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
            {currentStyle.label}
          </h1>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {(
              [
                { id: "focus", label: `Focus (${focusMins}m)` },
                { id: "short_break", label: `Break (${shortBreakMins}m)` },
                { id: "long_break", label: `Long break (${longBreakMins}m)` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchPhase(tab.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  phase === tab.id
                    ? currentStyle.pillActive
                    : "bg-black/15 text-current hover:bg-black/25"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div
            aria-live="polite"
            className="my-8 font-display text-7xl font-extrabold tracking-tight tabular-nums sm:text-8xl"
          >
            {minutes}:{seconds}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              variant="brand"
              size="lg"
              onClick={() => setRunning((r) => !r)}
              className="min-w-36"
            >
              {running ? (
                <>
                  <Pause className="size-4" /> Pause
                </>
              ) : (
                <>
                  <Play className="size-4" /> Start
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Reset timer"
              onClick={handleReset}
              className="border-current/25 bg-black/10 text-current hover:bg-black/20"
            >
              <RotateCcw className="size-4" />
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Skip to next phase"
              onClick={advancePhase}
              className="border-current/25 bg-black/10 text-current hover:bg-black/20"
            >
              <SkipForward className="size-4" />
            </Button>
          </div>

          <div className="mt-8 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2.5" aria-label={`${cyclePosition} of 4 focus blocks completed`}>
              {[0, 1, 2, 3].map((dot) => {
                const filled = dot < cyclePosition;
                return (
                  <span
                    key={dot}
                    className={`size-3.5 rounded-full border transition-colors ${
                      filled
                        ? "border-current bg-current"
                        : "border-current/40 bg-transparent"
                    }`}
                  />
                );
              })}
            </div>
            <p className="text-xs opacity-85">
              {completedPomodoros === 0
                ? "Every 4 focus blocks earns a 15-minute long break."
                : `${completedPomodoros} focus ${completedPomodoros === 1 ? "block" : "blocks"} completed today.`}
            </p>
          </div>

          <div className="mt-8 grid w-full max-w-sm grid-cols-3 gap-2.5 border-t border-current/15 pt-5 text-left text-xs">
            <label className="grid gap-1">
              <span className="opacity-85">Focus (m)</span>
              <input
                type="number"
                min={1}
                max={120}
                value={focusMins}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(120, Math.floor(Number(e.target.value) || 25)));
                  setFocusMins(val);
                  if (phase === "focus" && !running) setSecondsLeft(val * 60);
                }}
                className="h-9 rounded-xl border border-current/25 bg-black/15 px-2.5 text-sm font-medium text-current focus:border-current focus:outline-none"
              />
            </label>
            <label className="grid gap-1">
              <span className="opacity-85">Short (m)</span>
              <input
                type="number"
                min={1}
                max={60}
                value={shortBreakMins}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(60, Math.floor(Number(e.target.value) || 5)));
                  setShortBreakMins(val);
                  if (phase === "short_break" && !running) setSecondsLeft(val * 60);
                }}
                className="h-9 rounded-xl border border-current/25 bg-black/15 px-2.5 text-sm font-medium text-current focus:border-current focus:outline-none"
              />
            </label>
            <label className="grid gap-1">
              <span className="opacity-85">Long (m)</span>
              <input
                type="number"
                min={1}
                max={60}
                value={longBreakMins}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(60, Math.floor(Number(e.target.value) || 15)));
                  setLongBreakMins(val);
                  if (phase === "long_break" && !running) setSecondsLeft(val * 60);
                }}
                className="h-9 rounded-xl border border-current/25 bg-black/15 px-2.5 text-sm font-medium text-current focus:border-current focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* SUBJECT + TASK + POMODORO GUESS CHECKLIST */}
        <section className="flex flex-col rounded-3xl card-surface p-6 sm:p-7">
          <h2 className="font-display text-xl font-bold">Checklist</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            For videos, external past papers, notes, or textbooks. Tick items off whenever you&apos;re done—no popups.
          </p>

          <form onSubmit={handleAddChecklist} className="mt-5 grid gap-2.5">
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                aria-label="Subject"
                placeholder="Subject (e.g. Biology)"
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
                className="h-10 rounded-xl border border-primary/20 bg-background px-3 text-sm text-foreground focus:border-secondary focus:outline-none"
              />
              <input
                type="number"
                min={1}
                max={50}
                aria-label="Estimated pomodoros"
                placeholder="Guess pomodoros (optional)"
                value={guessInput}
                onChange={(e) => setGuessInput(e.target.value)}
                className="h-10 rounded-xl border border-primary/20 bg-background px-3 text-sm text-foreground focus:border-secondary focus:outline-none"
              />
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                aria-label="Task"
                placeholder="Task (e.g. Watch video or past paper)"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                className="h-10 flex-1 rounded-xl border border-primary/20 bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
              />
              <Button
                type="submit"
                variant="brand"
                size="icon"
                aria-label="Add task"
                className="size-10 shrink-0"
              >
                <Plus className="size-4" />
              </Button>
            </div>
          </form>

          {subjects.length > 2 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {subjects.map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSelectedSubjectFilter(subj)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    selectedSubjectFilter === subj
                      ? "bg-primary text-primary-foreground"
                      : "bg-primary/10 text-foreground hover:bg-primary/20"
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          )}

          {visibleChecklist.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed border-primary/20 p-5 text-center text-sm text-muted-foreground">
              No tasks added yet. Add a subject and task you&apos;re working on outside the hub.
            </p>
          ) : (
            <ul className="mt-5 space-y-2.5">
              {visibleChecklist.map((item) => {
                const tallyLabel = item.estimatedPomodoros
                  ? `${item.completedPomodoros}/${item.estimatedPomodoros}`
                  : `${item.completedPomodoros}`;

                return (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 rounded-2xl border border-primary/15 bg-background px-3.5 py-2.5"
                  >
                    <button
                      type="button"
                      aria-pressed={item.done}
                      onClick={() => toggleManualChecklistItem(item.id)}
                      className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        item.done
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-primary/30 bg-card hover:border-secondary"
                      }`}
                    >
                      {item.done && <Check className="size-3.5" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-block rounded-full bg-secondary/15 px-2.5 py-0.5 text-[11px] font-semibold text-secondary">
                          {item.subject || "General"}
                        </span>
                        {(item.estimatedPomodoros || item.completedPomodoros > 0) && (
                          <span className="inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary tabular-nums">
                            {tallyLabel} pomodoros
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-1 text-sm ${
                          item.done ? "text-muted-foreground line-through" : "text-foreground"
                        }`}
                      >
                        {item.label}
                      </p>
                    </div>

                    <button
                      type="button"
                      aria-label={`Log 1 pomodoro for ${item.label}`}
                      onClick={() => incrementManualChecklistPomodoro(item.id)}
                      className="rounded-lg border border-primary/20 bg-card px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
                    >
                      +1
                    </button>

                    <button
                      type="button"
                      aria-label={`Remove ${item.label}`}
                      onClick={() => removeManualChecklistItem(item.id)}
                      className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-foreground"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
