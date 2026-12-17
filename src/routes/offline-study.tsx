import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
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
  readStudySession,
  removeManualChecklistItem,
  STUDY_SESSION_EVENT,
  toggleManualChecklistItem,
  updateStudySession,
  type ManualChecklistItem,
} from "@/lib/study-session";

export const Route = createFileRoute("/offline-study")({
  head: () => ({
    meta: [
      { title: "Offline Study Timer | Clumber Academy" },
      {
        name: "description",
        content: "A calm Pomodoro timer and manual checklist for offline revision.",
      },
    ],
  }),
  component: OfflineStudyPage,
});

type Phase = "focus" | "short_break" | "long_break";

function OfflineStudyPage() {
  // Customisable timer durations (defaults: 25 / 5 / 15 every 4)
  const [focusMins, setFocusMins] = useState(25);
  const [shortBreakMins, setShortBreakMins] = useState(5);
  const [longBreakMins, setLongBreakMins] = useState(15);

  const [phase, setPhase] = useState<Phase>("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);

  // Manual checklist
  const [checklist, setChecklist] = useState<ManualChecklistItem[]>([]);
  const [newItem, setNewItem] = useState("");

  useEffect(() => {
    const sync = () => {
      const session = readStudySession();
      setChecklist(session.manualChecklist ?? []);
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
      // Persist total completed offline focus blocks for future teacher reporting
      const current = readStudySession();
      updateStudySession({
        ...(current as Record<string, unknown>),
        // Optional field—safe even if not yet typed on StudySession
        offlinePomodoros: ((current as { offlinePomodoros?: number }).offlinePomodoros ?? 0) + 1,
      } as Parameters<typeof updateStudySession>[0]);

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
          // Trigger phase advance cleanly on next tick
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
    if (!newItem.trim()) return;
    addManualChecklistItem(newItem);
    setNewItem("");
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  const cyclePosition = completedPomodoros % 4;

  const phaseLabel =
    phase === "focus"
      ? "Focus time"
      : phase === "short_break"
        ? "Short break"
        : "Long break";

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
        {/* BIG POMODORO TIMER */}
        <section className="flex flex-col items-center rounded-3xl bg-primary px-6 py-10 text-center text-primary-foreground shadow-lg sm:px-10">
          <p className="text-sm font-semibold text-secondary-tint">Studying offline</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold sm:text-3xl">
            {phaseLabel}
          </h1>

          {/* Phase selector tabs */}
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
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Big Clock */}
          <div
            aria-live="polite"
            className="my-8 font-display text-7xl font-extrabold tracking-tight tabular-nums sm:text-8xl"
          >
            {minutes}:{seconds}
          </div>

          {/* Controls */}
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
              className="border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
            >
              <RotateCcw className="size-4" />
            </Button>

            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Skip to next phase"
              onClick={advancePhase}
              className="border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20"
            >
              <SkipForward className="size-4" />
            </Button>
          </div>

          {/* 4-Pomodoro cycle dots */}
          <div className="mt-8 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2.5" aria-label={`${cyclePosition} of 4 focus blocks completed`}>
              {[0, 1, 2, 3].map((dot) => {
                const filled = dot < cyclePosition;
                return (
                  <span
                    key={dot}
                    className={`size-3.5 rounded-full border transition-colors ${
                      filled
                        ? "border-secondary-tint bg-secondary-tint"
                        : "border-primary-foreground/40 bg-transparent"
                    }`}
                  />
                );
              })}
            </div>
            <p className="text-xs text-primary-foreground/80">
              {completedPomodoros === 0
                ? "Every 4 focus blocks earns a 15-minute long break."
                : `${completedPomodoros} focus ${completedPomodoros === 1 ? "block" : "blocks"} completed today.`}
            </p>
          </div>

          {/* Customisable durations */}
          <div className="mt-8 grid w-full max-w-sm grid-cols-3 gap-2.5 border-t border-primary-foreground/15 pt-5 text-left text-xs">
            <label className="grid gap-1">
              <span className="text-primary-foreground/80">Focus (m)</span>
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
                className="h-9 rounded-xl border border-primary-foreground/25 bg-primary-foreground/15 px-2.5 text-sm font-medium text-primary-foreground focus:border-secondary-tint focus:outline-none"
              />
            </label>
            <label className="grid gap-1">
              <span className="text-primary-foreground/80">Short (m)</span>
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
                className="h-9 rounded-xl border border-primary-foreground/25 bg-primary-foreground/15 px-2.5 text-sm font-medium text-primary-foreground focus:border-secondary-tint focus:outline-none"
              />
            </label>
            <label className="grid gap-1">
              <span className="text-primary-foreground/80">Long (m)</span>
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
                className="h-9 rounded-xl border border-primary-foreground/25 bg-primary-foreground/15 px-2.5 text-sm font-medium text-primary-foreground focus:border-secondary-tint focus:outline-none"
              />
            </label>
          </div>
        </section>

        {/* MANUAL CHECKLIST (No popups) */}
        <section className="flex flex-col rounded-3xl card-surface p-6 sm:p-7">
          <h2 className="font-display text-xl font-bold">Manual checklist</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            For notes, textbooks, or past papers. Tick items off whenever you&apos;re done—no popups.
          </p>

          <form onSubmit={handleAddChecklist} className="mt-5 flex gap-2">
            <input
              type="text"
              placeholder="e.g. Read enzyme notes"
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              className="h-10 flex-1 rounded-xl border border-primary/20 bg-background px-3.5 text-sm text-foreground focus:border-secondary focus:outline-none"
            />
            <Button type="submit" variant="brand" size="icon" aria-label="Add checklist item" className="size-10 shrink-0">
              <Plus className="size-4" />
            </Button>
          </form>

          {checklist.length === 0 ? (
            <p className="mt-6 rounded-2xl border border-dashed border-primary/20 p-5 text-center text-sm text-muted-foreground">
              No tasks added yet. Add anything you&apos;re working on offline.
            </p>
          ) : (
            <ul className="mt-5 space-y-2.5">
              {checklist.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3 rounded-2xl border border-primary/15 bg-background px-3.5 py-2.5"
                >
                  <button
                    type="button"
                    aria-pressed={item.done}
                    onClick={() => toggleManualChecklistItem(item.id)}
                    className={`flex size-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      item.done
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-primary/30 bg-card hover:border-secondary"
                    }`}
                  >
                    {item.done && <Check className="size-3.5" />}
                  </button>
                  <span
                    className={`flex-1 text-sm ${
                      item.done ? "text-muted-foreground line-through" : "text-foreground"
                    }`}
                  >
                    {item.label}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${item.label}`}
                    onClick={() => removeManualChecklistItem(item.id)}
                    className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-primary/10 hover:text-foreground"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
