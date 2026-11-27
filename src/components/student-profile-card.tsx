import { useState } from "react";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EXAM_BOARDS, HUB_LEVELS, STAGE_YEARS, stageHasBoard, type HubLevel } from "@/lib/worksheet-taxonomy";
import { EXTRA_TIME_OPTIONS, writeStudentProfile, type StudentProfile } from "@/lib/student-profile";


/** A private, browser-only profile. Set once, and every lesson quietly fits the student. */
export function StudentProfileCard({ profile }: { profile: StudentProfile | null }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<StudentProfile>(
    profile ?? { level: "GCSE Science", year: "", board: "All Boards", extraTime: "none" },
  );
  const open = editing || !profile;
  const pace = EXTRA_TIME_OPTIONS.find((o) => o.value === profile?.extraTime)?.label;

  const years = STAGE_YEARS[draft.level as HubLevel] ?? [];
  const setLevel = (level: string) =>
    setDraft({ ...draft, level, year: (STAGE_YEARS[level as HubLevel] ?? []).includes(draft.year) ? draft.year : "", board: stageHasBoard(level) ? draft.board : "All Boards" });
  const pick = (key: keyof StudentProfile, options: readonly string[], labels?: Record<string, string>) => (
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((option) => (
        <Button key={option} size="sm" variant={draft[key] === option ? "default" : "ghost"} aria-pressed={draft[key] === option} onClick={() => (key === "level" ? setLevel(option) : setDraft({ ...draft, [key]: option }))}>
          {labels?.[option] ?? option}
        </Button>
      ))}
    </div>
  );

  return (
    <section aria-labelledby="my-profile" className="rounded-xl border border-primary/15 bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <UserRound className="mt-1 size-5 text-secondary" />
          <div>
            <h2 id="my-profile" className="font-display text-xl font-bold">My learning profile</h2>
            {profile && !open ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {[profile.level, profile.year, stageHasBoard(profile.level) ? profile.board : "", pace].filter(Boolean).join(", ")}
              </p>
            ) : (
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Set this once and every lesson fits you. It stays private on this device, nobody else sees it.
              </p>
            )}
          </div>
        </div>
        {profile && !open && <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>Change</Button>}
      </div>
      {open && (
        <div className="mt-4 grid gap-4">
          {!profile?.course && <div><p className="text-sm font-semibold">My stage</p>{pick("level", HUB_LEVELS)}</div>}
          {years.length > 0 && <div><p className="text-sm font-semibold">My year (optional)</p>{pick("year", ["", ...years], { "": "Skip, any year" })}<p className="mt-1 text-sm text-muted-foreground">Just a guide, pick whatever fits you.</p></div>}
          {!profile?.course && stageHasBoard(draft.level) && <div><p className="text-sm font-semibold">My exam board</p>{pick("board", EXAM_BOARDS)}</div>}
          <div>
            <p className="text-sm font-semibold">How I like my time</p>
            <p className="text-sm text-muted-foreground">Reading never has a timer. Activities can match your access arrangements, or have no countdown at all.</p>
            {pick("extraTime", EXTRA_TIME_OPTIONS.map((o) => o.value), Object.fromEntries(EXTRA_TIME_OPTIONS.map((o) => [o.value, o.label])))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="brand" onClick={() => { writeStudentProfile(stageHasBoard(draft.level) ? draft : { ...draft, board: "All Boards" }); setEditing(false); }}>Save my profile</Button>
            {profile && <Button variant="ghost" onClick={() => { setDraft(profile); setEditing(false); }}>Cancel</Button>}
          </div>
        </div>
      )}
    </section>
  );
}
