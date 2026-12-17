import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Settings,
  SkipForward,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  addManualChecklistItem,
  addManualSubject,
  decrementManualChecklistPomodoro,
  incrementManualChecklistPomodoro,
  readStudySession,
  removeManualChecklistItem,
  removeManualSubject,
  setManualSubjectColor,
  STUDY_SESSION_EVENT,
  toggleManualChecklistItem,
  updateStudySession,
  type ManualChecklistItem,
  type RainbowColor,
} from "@/lib/study-session";
import { readStudentProfile } from "@/lib/student-profile";

export const Route = createFileRoute("/offline-study")({
  head: () => ({
    meta: [
      { title: "Outside the Hub | Clumber Academy" },
      {
        name: "description",
        content: "A calm Pomodoro timer and subject cards for studying outside the hub.",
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

const RAINBOW_COLORS: {
  id: RainbowColor;
  label: string;
  swatchClass: string;
  accentBorder: string;
}[] = [
  { id: "red", label: "Red", swatchClass: "bg-[#C85A53]", accentBorder: "border-l-4 border-l-[#C85A53]" },
  { id: "orange", label: "Orange", swatchClass: "bg-[#D47A36]", accentBorder: "border-l-4 border-l-[#D47A36]" },
  { id: "yellow", label: "Yellow", swatchClass: "bg-[#CFA335]", accentBorder: "border-l-4 border-l-[#CFA335]" },
  { id: "green", label: "Green", swatchClass: "bg-[#3E7B57]", accentBorder: "border-l-4 border-l-[#3E7B57]" },
  { id: "blue", label: "Blue", swatchClass: "bg-[#4676A8]", accentBorder: "border-l-4 border-l-[#4676A8]" },
  { id: "indigo", label: "Indigo", swatchClass: "bg-[#4B538A]", accentBorder: "border-l-4 border-l-[#4B538A]" },
  { id: "violet", label: "Violet", swatchClass: "bg-[#7B568E]", accentBorder: "border-l-4 border-l-[#7B568E]" },
];

function OutsideTheHubPage() {
  const [focusMins, setFocusMins] = useState(25);
  const [shortBreakMins, setShortBreakMins] = useState(5);
  const [longBreakMins, setLongBreakMins] = useState(15);

  const [phase, setPhase] = useState<Phase>("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);

  // Subject cards & tasks
  const [subjects, setSubjects] = useState<string[]>([]);
  const [subjectColors, setSubjectColors] = useState<Record<string, RainbowColor>>({});
  const [checklist, setChecklist] = useState<ManualChecklistItem[]>([]);
  const [activeSubject, setActiveSubject] = useState<string | null>(null);
  const [subjectSettingsOpen, setSubjectSettingsOpen] = useState(false);
  const [newSubjectInput, setNewSubjectInput] = useState("");
  const [taskInput, setTaskInput] = useState("");
  const [guessInput, setGuessInput] = useState("");
  const [showAllCompleted, setShowAllCompleted] = useState(false);

  useEffect(() => {
    const sync = () => {
      const session = readStudySession();
      const loadedSubjects = session.manualSubjects ?? [];
      if (loadedSubjects.length === 0) {
        const defaultSubject = readStudentProfile()?.level || "Human Biology";
        setSubjects([defaultSubject]);
      } else {
        setSubjects(loadedSubjects);
      }
      setSubjectColors(session.subjectColors ?? {});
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

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSubjectInput.trim();
    if (!trimmed) return;
    const nextColor = RAINBOW_COLORS[subjects.length % RAINBOW_COLORS.length].id;
    addManualSubject(trimmed, nextColor);
    setNewSubjectInput("");
    setActiveSubject(trimmed);
    setSubjectSettingsOpen(false);
    setShowAllCompleted(false);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSubject || !taskInput.trim()) return;
    const parsedGuess = guessInput.trim() ? Math.max(1, Math.floor(Number(guessInput))) : null;
    addManualChecklistItem(
      taskInput,
      activeSubject,
      parsedGuess && !Number.isNaN(parsedGuess) ? parsedGuess : null,
    );
    setTaskInput("");
    setGuessInput("");
  };

  const colorAccentClass = (subj: string) => {
    const colorId = subjectColors[subj] ?? "green";
    return RAINBOW_COLORS.find((c) => c.id === colorId)?.accentBorder ?? "border-l-4 border-l-[#3E7B57]";
  };

  const remainingSessionsForSubject = (subj: string) =>
    checklist
      .filter((i) => i.subject === subj && !i.done && i.estimatedPomodoros)
      .reduce(
        (sum, item) => sum + Math.max(0, (item.estimatedPomodoros ?? 0) - item.completedPomodoros),
        0,
      );

  const activeSubjectItems = useMemo(() => {
    if (!activeSubject) return { open: [], recentDone: [], olderDone: [] };
    const matching = checklist.filter((i) => i.subject === activeSubject);
    const open = matching.filter((i) => !i.done);
    const done = matching
      .filter((i) => i.done)
      .sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0));
    return {
      open,
      recentDone: done.slice(0, 3),
      olderDone: done.slice(3),
    };
  }, [checklist, activeSubject]);

  const activeRemainingSessions = activeSubject ? remainingSessionsForSubject(activeSubject) : 0;

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  const cyclePosition = completedPomodoros % 4;
  const currentStyle = PHASE_STYLES[phase];
  const currentSubjectColor = activeSubject ? (subjectColors[activeSubject] ?? "green") : "green";

  const renderTaskRow = (item: ManualChecklistItem) => {
    const tallyLabel = item.estimatedPomodoros
      ? `${item.completedPomodoros}/${item.estimatedPomodoros}`
      : `${item.completedPomodoros}`;

    return (
      <li
        key={item.id}
        className={`flex items-start gap-3 rounded-2xl border px-3.5 py-2.5 transition-colors ${
          item.done
            ? "border-[#123524]/30 bg-[#123524]/10"
            : "border-primary/15 bg-background"
        }`}
      >
        <button
          type="button"
          aria-pressed={item.done}
          onClick={() => toggleManualChecklistItem(item.id)}
          className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
            item.done
              ? "border-[#123524] bg-[#123524] text-[#FAF7EE]"
              : "border-primary/30 bg-card hover:border-secondary"
          }`}
        >
          {item.done && <Check className="size-3.5" />}
        </button>

        <div className="min-w-0 flex-1">
          <p
            className={`text-sm ${
              item.done ? "font-medium text-[#123524]/80 line-through" : "text-foreground"
            }`}
          >
            {item.label}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                item.done
                  ? "bg-[#123524]/15 text-[#123524]"
                  : "bg-primary/10 text-primary"
              }`}
            >
              {tallyLabel} pomodoros
            </span>
            {item.done && (
              <span className="inline-block rounded-full bg-[#123524] px-2 py-0.5 text-[11px] font-semibold text-[#FAF7EE]">
                Completed
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label={`Remove 1 pomodoro from ${item.label}`}
            disabled={item.completedPomodoros <= 0}
            onClick={() => decrementManualChecklistPomodoro(item.id)}
            className="inline-flex size-7 items-center justify-center rounded-lg border border-primary/20 bg-card text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus className="size-3.5" />
          </button>
          <button
            type="button"
            aria-label={`Log 1 pomodoro for ${item.label}`}
            onClick={() => incrementManualChecklistPomodoro(item.id)}
            className="inline-flex size-7 items-center justify-center rounded-lg border border-primary/20 bg-card text-primary transition-colors hover:bg-primary/10"
          >
            <Plus className="size-3.5" />
          </button>
        </div>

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
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <Button asChild variant="ghost" size="sm">
          <Link to="/student-hub">
            <ArrowLeft className="size-4" /> Back to Student Hub
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr]">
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

        {/* SUBJECT CARDS & TASK VIEW */}
        <section className="flex flex-col rounded-3xl card-surface p-6 sm:p-7">
          {!activeSubject ? (
            <>
              <h2 className="font-display text-xl font-bold">Your subjects</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                For videos, external past papers, notes, or textbooks. Tick items off whenever you&apos;re done—no popups.
              </p>

              <form onSubmit={handleAddSubject} className="mt-5 flex gap-2">
                <input
                  type="text"
                  placeholder="Add a subject (e.g. Chemistry)"
                  value={newSubjectInput}
                  onChange={(e) => setNewSubjectInput(e.target.value)}
                  className="h-10 flex-1 rounded-xl border border-primary/20 bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
                <Button
                  type="submit"
                  variant="brand"
                  size="icon"
                  aria-label="Add subject"
                  className="size-10 shrink-0"
                >
                  <Plus className="size-4" />
                </Button>
              </form>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {subjects.map((subj) => {
                  const items = checklist.filter((i) => i.subject === subj);
                  const openCount = items.filter((i) => !i.done).length;
                  const doneCount = items.filter((i) => i.done).length;
                  const remainingSessions = remainingSessionsForSubject(subj);

                  return (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => {
                        setActiveSubject(subj);
                        setSubjectSettingsOpen(false);
                        setShowAllCompleted(false);
                      }}
                      className={`group flex flex-col rounded-2xl border border-primary/15 bg-background p-4 text-left transition-all hover:border-secondary/60 hover:shadow-sm ${colorAccentClass(subj)}`}
                    >
                      <h3 className="font-display text-base font-bold group-hover:text-secondary">
                        {subj}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {openCount} to do · {doneCount} done
                      </p>
                      {remainingSessions > 0 && (
                        <span className="mt-2.5 inline-block w-fit rounded-full bg-secondary/15 px-2.5 py-0.5 text-[11px] font-semibold text-secondary tabular-nums">
                          {remainingSessions}{" "}
                          {remainingSessions === 1 ? "pomodoro session" : "pomodoro sessions"} remaining
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSubject(null);
                    setSubjectSettingsOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:underline"
                >
                  <ArrowLeft className="size-3.5" /> All subjects
                </button>

                <button
                  type="button"
                  aria-label="Subject settings"
                  aria-expanded={subjectSettingsOpen}
                  onClick={() => setSubjectSettingsOpen((prev) => !prev)}
                  className={`inline-flex size-8 items-center justify-center rounded-full border transition-colors ${
                    subjectSettingsOpen
                      ? "border-secondary bg-secondary text-secondary-foreground"
                      : "border-primary/20 bg-background text-foreground hover:bg-primary/10"
                  }`}
                >
                  <Settings className="size-4" />
                </button>
              </div>

              {subjectSettingsOpen && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/15 bg-background p-3.5">
                  <div>
                    <p className="text-xs font-semibold text-foreground">Subject colour</p>
                    <div className="mt-2 flex items-center gap-2">
                      {RAINBOW_COLORS.map((swatch) => {
                        const selected = currentSubjectColor === swatch.id;
                        return (
                          <button
                            key={swatch.id}
                            type="button"
                            aria-label={swatch.label}
                            aria-pressed={selected}
                            onClick={() => setManualSubjectColor(activeSubject, swatch.id)}
                            className={`size-6 rounded-full transition-transform ${swatch.swatchClass} ${
                              selected ? "scale-110 ring-2 ring-primary ring-offset-2 ring-offset-background" : "opacity-80 hover:opacity-100"
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {subjects.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Delete ${activeSubject}`}
                      onClick={() => {
                        const target = activeSubject;
                        setActiveSubject(null);
                        setSubjectSettingsOpen(false);
                        removeManualSubject(target);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-primary/20 bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-primary/10"
                    >
                      <Trash2 className="size-3.5" /> Delete
                    </button>
                  )}
                </div>
              )}

              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                <h2 className="font-display text-xl font-bold">{activeSubject}</h2>
                {activeRemainingSessions > 0 && (
                  <span className="inline-block rounded-full bg-secondary/15 px-2.5 py-0.5 text-xs font-semibold text-secondary tabular-nums">
                    {activeRemainingSessions}{" "}
                    {activeRemainingSessions === 1 ? "pomodoro session" : "pomodoro sessions"} remaining
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Add tasks below and guess how many pomodoros they&apos;ll take.
              </p>

              <form onSubmit={handleAddTask} className="mt-4 grid gap-2">
                <input
                  type="text"
                  aria-label="Task"
                  placeholder="Task (e.g. Watch video or past paper)"
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  className="h-10 rounded-xl border border-primary/20 bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    min={1}
                    max={50}
                    aria-label="Estimated pomodoros"
                    placeholder="Guess pomodoros (optional)"
                    value={guessInput}
                    onChange={(e) => setGuessInput(e.target.value)}
                    className="h-10 flex-1 rounded-xl border border-primary/20 bg-background px-3 text-sm text-foreground focus:border-secondary focus:outline-none"
                  />
                  <Button type="submit" variant="brand" className="h-10 shrink-0 px-4">
                    <Plus className="mr-1 size-4" /> Add
                  </Button>
                </div>
              </form>

              {/* Active tasks */}
              <div className="mt-5">
                {activeSubjectItems.open.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-primary/20 p-4 text-center text-sm text-muted-foreground">
                    No tasks left for {activeSubject}. Add one above whenever you&apos;re ready.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {activeSubjectItems.open.map(renderTaskRow)}
                  </ul>
                )}
              </div>

              {/* Last 3 completed tasks */}
              {activeSubjectItems.recentDone.length > 0 && (
                <div className="mt-6 border-t border-primary/15 pt-4">
                  <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Recently completed
                  </p>
                  <ul className="space-y-2">
                    {activeSubjectItems.recentDone.map(renderTaskRow)}
                  </ul>
                </div>
              )}

              {/* Grey tab for any older completed tasks beyond the last 3 */}
              {activeSubjectItems.olderDone.length > 0 && (
                <div className="mt-4">
                  <button
                    type="button"
                    aria-expanded={showAllCompleted}
                    onClick={() => setShowAllCompleted((prev) => !prev)}
                    className="flex w-full items-center justify-between rounded-xl bg-muted px-3.5 py-2 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted/80"
                  >
                    <span>Completed tasks ({activeSubjectItems.olderDone.length} more)</span>
                    <ChevronDown
                      className={`size-4 transition-transform ${showAllCompleted ? "rotate-180" : ""}`}
                    />
                  </button>

                  {showAllCompleted && (
                    <ul className="mt-2.5 space-y-2">
                      {activeSubjectItems.olderDone.map(renderTaskRow)}
                    </ul>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
