import { Button } from "@/components/ui/button";

export type SessionMilestoneReason = "lessons" | "time";

export function TargetReachedModal({
  open,
  reason = "lessons",
  lessonTarget,
  completedCount,
  timeTargetMinutes,
  onResetAndContinue,
  onGoToDashboard,
}: {
  open: boolean;
  reason?: SessionMilestoneReason;
  lessonTarget: number;
  completedCount: number;
  timeTargetMinutes?: number | null;
  onResetAndContinue: () => void;
  onGoToDashboard: () => void;
}) {
  if (!open) return null;

  const isTime = reason === "time";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="target-reached-title"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-primary/65 p-4 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-lg rounded-3xl border border-primary/20 bg-card p-6 text-foreground shadow-xl sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-secondary">
          {isTime
            ? `Time anchor reached · ${timeTargetMinutes ?? 0} mins`
            : `Target reached · ${completedCount} of ${lessonTarget}`}
        </p>
        <h2 id="target-reached-title" className="mt-2 font-display text-2xl font-bold leading-snug">
          {isTime
            ? "You reached your study time for today! No rush, take a breather or wrap up whenever you're ready."
            : "You hit your target! Well done for this session, see you next time."}
        </h2>
        <p className="mt-3 text-sm text-muted-foreground">
          You can wrap up here and rest your brain, or clear today&apos;s goal if you want to keep going.
        </p>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <Button type="button" variant="brand" onClick={onResetAndContinue}>
            Reset the goal and continue
          </Button>
          <Button type="button" variant="outline" onClick={onGoToDashboard}>
            Go back to the dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
