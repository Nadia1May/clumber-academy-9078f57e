import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EXAM_BOARDS, HUB_LEVELS, STAGE_YEARS, stageHasBoard, type HubLevel } from "@/lib/worksheet-taxonomy";
import {
  BREAK_DURATION_OPTIONS,
  CHECK_IN_INTERVAL_OPTIONS,
  DEFAULT_BREAK_MINUTES,
  DEFAULT_CHECK_IN_MINUTES,
  EXTRA_TIME_OPTIONS,
  writeStudentProfile,
  type StudentProfile,
} from "@/lib/student-profile";

const normalizeDraft = (profile: StudentProfile | null): StudentProfile => ({
  level: profile?.level ?? "GCSE Science",
  year: profile?.year ?? "",
  board: profile?.board ?? "All Boards",
  extraTime: profile?.extraTime ?? "none",
  checkInMinutes: profile?.checkInMinutes ?? DEFAULT_CHECK_IN_MINUTES,
  breakMinutes: profile?.breakMinutes ?? DEFAULT_BREAK_MINUTES,
  ...(profile?.course ? { course: profile.course } : {}),
});

/** A private, browser-only profile. Set once, and every lesson quietly fits the student. */
export function StudentProfileCard({
  profile,
  onClose,
  initialEditing = false,
}: {
  profile: StudentProfile | null;
  onClose?: () => void;
  initialEditing?: boolean;
}) {
  const [editing, setEditing] = useState(initialEditing);
  const [draft, setDraft] = useState<StudentProfile>(() => normalizeDraft(profile));

  useEffect(() => {
    setDraft(normalizeDraft(profile));
  }, [profile]);

  const open = editing || !profile;
  const pace = EXTRA_TIME_OPTIONS.find((o) => o.value === profile?.extraTime)?.label;
  const checkInMins = profile?.checkInMinutes ?? DEFAULT_CHECK_IN_MINUTES;
  const breakMins = profile?.breakMinutes ?? DEFAULT_BREAK_MINUTES;

  const years = STAGE_YEARS[draft.level as HubLevel] ?? [];
  const setLevel = (level: string) =>
    setDraft({
      ...draft,
      level,
      year: (STAGE_YEARS[level as HubLevel] ?? []).includes(draft.year) ? draft.year : "",
      board: stageHasBoard(level) ? draft.board : "All Boards",
    });

  const pick = (key: keyof StudentProfile, options: readonly string[], labels?: Record<string, string>) => (
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((option) => (
        <Button
          key={option}
          type="button"
          size="sm"
          variant={draft[key] === option ? "default" : "ghost"}
          aria-pressed={draft[key] === option}
          onClick={() =>
            key === "level" ? setLevel(option) : setDraft({ ...draft, [key]: option })
          }
        >
          {labels?.[option] ?? option}
        </Button>
      ))}
    </div>
  );

  const pickNumber = (
    key: "checkInMinutes" | "breakMinutes",
    options: readonly number[],
    suffix: string,
  ) => (
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((value) => (
        <Button
          key={value}
          type="button"
          size="sm"
          variant={(draft[key] ?? (key === "checkInMinutes" ? DEFAULT_CHECK_IN_MINUTES : DEFAULT_BREAK_MINUTES)) === value ? "default" : "ghost"}
          aria-pressed={(draft[key] ?? (key === "checkInMinutes" ? DEFAULT_CHECK_IN_MINUTES : DEFAULT_BREAK_MINUTES)) === value}
          onClick={() => setDraft({ ...draft, [key]: value })}
        >
          {value} {suffix}
        </Button>
      ))}
    </div>
  );

  const handleSave = () => {
    const cleaned: StudentProfile = {
      ...(stageHasBoard(draft.level) ? draft : { ...draft, board: "All Boards" }),
      checkInMinutes: draft.checkInMinutes ?? DEFAULT_CHECK_IN_MINUTES,
      breakMinutes: draft.breakMinutes ?? DEFAULT_BREAK_MINUTES,
    };
    writeStudentProfile(cleaned);
    setEditing(false);
    onClose?.();
  };

  const handleCancel = () => {
    setDraft(normalizeDraft(profile));
    setEditing(false);
    onClose?.();
  };

  return (
    <section aria-labelledby="my-profile" className="rounded-2xl border border-primary/15 bg-card p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <UserRound className="mt-1 size-5 text-secondary" />
          <div>
            <h2 id="my-profile" className="font-display text-xl font-bold">
              My learning profile
            </h2>
            {profile && !open ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {[
                  profile.level,
                  profile.year,
                  stageHasBoard(profile.level) ? profile.board : "",
                  pace,
                  `Check-ins: ${checkInMins}m`,
                  `Break: ${breakMins}m`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            ) : (
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Set your defaults once. It stays private on this device, and you can choose how you use it each day.
              </p>
            )}
          </div>
        </div>
        {profile && !open && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(true)}>
            Change
          </Button>
        )}
      </div>

      {open && (
        <div className="mt-4 grid gap-5">
          {!profile?.course && (
            <div>
              <p className="text-sm font-semibold">My stage</p>
              {pick("level", HUB_LEVELS)}
            </div>
          )}

          {years.length > 0 && (
            <div>
              <p className="text-sm font-semibold">My year (optional)</p>
              {pick("year", ["", ...years], { "": "Skip, any year" })}
              <p className="mt-1 text-sm text-muted-foreground">Just a guide, pick whatever fits you.</p>
            </div>
          )}

          {!profile?.course && stageHasBoard(draft.level) && (
            <div>
              <p className="text-sm font-semibold">My exam board</p>
              {pick("board", EXAM_BOARDS)}
            </div>
          )}

          <div>
            <p className="text-sm font-semibold">Task timers & extra time</p>
            <p className="text-sm text-muted-foreground">
              Reading never has a timer. Choose standard timing, extra time on timed tasks, or no countdowns at all.
            </p>
            {pick(
              "extraTime",
              EXTRA_TIME_OPTIONS.map((o) => o.value),
              Object.fromEntries(EXTRA_TIME_OPTIONS.map((o) => [o.value, o.label])),
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm font-semibold">Time between check-ins</p>
              <p className="text-sm text-muted-foreground">Used when check-ins are turned on for your session.</p>
              {pickNumber("checkInMinutes", CHECK_IN_INTERVAL_OPTIONS, "mins")}
            </div>

            <div>
              <p className="text-sm font-semibold">Break timer length</p>
              <p className="text-sm text-muted-foreground">Counts down when you take a break at a check-in.</p>
              {pickNumber("breakMinutes", BREAK_DURATION_OPTIONS, "mins")}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="brand" onClick={handleSave}>
              Save my profile
            </Button>
            {(profile || onClose) && (
              <Button type="button" variant="ghost" onClick={handleCancel}>
                Cancel
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
