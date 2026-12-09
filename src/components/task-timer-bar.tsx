import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Check, Pause, Play, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { jumpToLesson } from "@/components/worksheet-blocks";

export type TimerTask = { id: string; title: string; minutes: number };

/* Brand palette progression, forest green through sage, gold and terracotta.
   All dark enough for cream text to pass WCAG AA. */
const TASK_BACKGROUNDS = [
  "var(--task-1)",
  "var(--task-2)",
  "var(--task-3)",
  "var(--task-4)",
  "var(--task-5)",
];

const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** A soft dual-sine chime, never jarring. Sound is a bonus, never an error. */
function chime() {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    [523.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + i * 0.28;
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.12, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.5);
    });
    window.setTimeout(() => void ctx.close(), 3500);
  } catch {
    /* stay silent */
  }
}

export function TaskTimerBar({
  tasks,
  activeId,
  onStartTask,
  hasReading = false,
}: {
  tasks: TimerTask[];
  activeId: string | null;
  onStartTask: (id: string) => void;
  hasReading?: boolean;
}) {
  const activeIndex = tasks.findIndex((task) => task.id === activeId);
  const activeTask = activeIndex >= 0 ? tasks[activeIndex] : undefined;
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!activeTask) return;
    setSecondsLeft(Math.max(1, Math.round(activeTask.minutes * 60)));
    setRunning(true);
    // The timer resets whenever the student (or teacher preview) picks a task.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  const finished = activeTask !== undefined && secondsLeft <= 0 && !running;

  useEffect(() => {
    if (!running) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      chime();
      return;
    }
    const timer = window.setTimeout(() => setSecondsLeft((current) => current - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [running, secondsLeft]);

  if (tasks.length === 0) return null;

  const startAndJump = (id: string) => {
    onStartTask(id);
    jumpToLesson(`[data-lesson-block="${CSS.escape(id)}"]`);
  };

  const total = tasks.reduce((sum, task) => sum + task.minutes, 0);
  const nextTask = activeIndex >= 0 ? tasks[activeIndex + 1] : undefined;
  const background = activeTask ? TASK_BACKGROUNDS[activeIndex % TASK_BACKGROUNDS.length] : undefined;

  return (
    <div
      aria-live="polite"
      className="rounded-xl border border-primary/15 shadow-sm transition-colors duration-700"
      style={activeTask && !finished ? { backgroundColor: background, color: "var(--primary-foreground)" } : undefined}
    >
      {!activeTask && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-card px-2 py-2 sm:px-5 sm:py-4">
          {hasReading && <p className="hidden w-full text-sm font-medium sm:block">Start with the reading and diagrams below, at your own pace. Start the tasks when you are ready.</p>}
          <p className="hidden items-center gap-2 text-sm sm:flex">
            <Timer className="size-4 text-secondary" />
            This lesson has {tasks.length} gentle {tasks.length === 1 ? "task" : "tasks"}, about {Math.round(total)} minutes in total.
          </p>
          <div className="flex w-full gap-2 sm:w-auto sm:flex-wrap">
            {hasReading && <Button variant="outline" className="flex-1 px-3 sm:flex-none sm:px-4" onClick={() => jumpToLesson("[data-lesson-reading]")}><BookOpen /> Read first<span className="hidden sm:inline">, no timer</span></Button>}
            <Button variant="brand" className="flex-1 px-3 sm:flex-none sm:px-4" onClick={() => { const first = tasks[0]; if (first) startAndJump(first.id); }}>
              <Play /> {hasReading && <span className="hidden sm:inline">I've read, start first task</span>}<span className={hasReading ? "sm:hidden" : undefined}>{hasReading ? "Start first task" : "Start the first task"}</span>
            </Button>
          </div>
        </div>
      )}

      {activeTask && !finished && (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-3 py-1.5 sm:px-5 sm:py-4">
          <p className="min-w-0">
            <span className="hidden text-xs opacity-80 sm:block">Active task</span>
            <span className="block truncate font-display text-base font-bold sm:text-lg">{activeTask.title}</span>
          </p>
          <div className="flex items-center gap-3">
            <span className="font-display text-xl font-extrabold tabular-nums sm:text-2xl">{formatTime(secondsLeft)}</span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={running ? "Pause the timer" : "Resume the timer"}
              className="min-h-11 min-w-11 border border-current/30 text-current hover:bg-white/10"
              onClick={() => setRunning((current) => !current)}
            >
              {running ? <Pause /> : <Play />}
            </Button>
          </div>
        </div>
      )}

      {finished && activeTask && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-card px-3 py-2 sm:gap-3 sm:px-5 sm:py-4">
          <p className="flex items-center gap-2 text-sm sm:text-base">
            <Check className="size-5 text-primary" />
            <span>
              <span className="font-semibold">Task complete, lovely work.</span>{" "}
              <span className="hidden text-muted-foreground sm:inline">{nextTask ? "Ready for the next task when you are." : "That was the last task, well done."}</span>
            </span>
          </p>
          {nextTask && (
            <Button variant="brand" onClick={() => startAndJump(nextTask.id)}>
              Start next task <ArrowRight />
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
