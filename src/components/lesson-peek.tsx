import { useState } from "react";
import { Check, Coffee } from "lucide-react";

const parts = [
  { name: "Nucleus", text: "Holds the genetic material (DNA) and controls the cell's activities.", left: "47%", top: "48%" },
  { name: "Mitochondria", text: "Where aerobic respiration releases energy for the cell.", left: "73%", top: "36%" },
  { name: "Cell membrane", text: "Controls what enters and leaves the cell.", left: "13%", top: "30%" },
] as const;

const tabs = ["Label the cell", "Quick check", "Stretch break"] as const;
const answers = ["Nucleus", "Cell membrane", "Mitochondria"] as const;
const pill = "min-h-11 rounded-full border-2 px-4 text-sm font-semibold transition focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring";
const chosen = "border-secondary bg-secondary text-secondary-foreground";
const idle = "border-primary/25 bg-card text-primary hover:border-primary/60";

/** A small working sample of a lesson screen for the homepage, with no saved state. */
export function LessonPeek() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Label the cell");
  const [part, setPart] = useState<(typeof parts)[number] | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  return (
    <div className="rounded-3xl border-4 border-primary bg-card p-4 shadow-card sm:p-6">
      <p className="text-sm font-semibold text-secondary">Lesson 1.1 · Cells and tissues</p>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Parts of the sample lesson">
        {tabs.map((name) => <button key={name} type="button" aria-pressed={tab === name} onClick={() => setTab(name)} className={`${pill} ${tab === name ? chosen : idle}`}>{name}</button>)}
      </div>

      {tab === "Label the cell" && <div className="mt-4">
        <div className="relative mx-auto max-w-md">
          <svg viewBox="0 0 320 220" role="img" aria-label="Diagram of an animal cell" className="w-full">
            <ellipse cx="160" cy="110" rx="140" ry="92" className="fill-background stroke-primary" strokeWidth="5" />
            <circle cx="150" cy="105" r="34" className="fill-primary/80" />
            <circle cx="158" cy="98" r="10" className="fill-primary" />
            {[[235, 80, -25], [92, 152, 20], [228, 150, 30]].map(([x, y, turn]) => <ellipse key={`${x}`} cx={x} cy={y} rx="22" ry="11" transform={`rotate(${turn} ${x} ${y})`} className="fill-secondary-bright stroke-secondary" strokeWidth="2" />)}
            {[[80, 95], [110, 70], [200, 120], [185, 170], [130, 165], [250, 115], [200, 55]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" className="fill-primary/40" />)}
          </svg>
          {parts.map((item, index) => <button key={item.name} type="button" aria-label={`Show label ${index + 1}`} aria-pressed={part === item} onClick={() => setPart(item)} style={{ left: item.left, top: item.top }} className={`absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 font-display font-bold shadow-md transition focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring ${part === item ? chosen : "border-primary bg-card text-primary"}`}>{index + 1}</button>)}
        </div>
        <p aria-live="polite" className="mt-3 min-h-20 rounded-2xl bg-background p-4 leading-relaxed">
          {part ? <><strong>{part.name}:</strong> {part.text}</> : "Tap a numbered pin to reveal its label."}
        </p>
      </div>}

      {tab === "Quick check" && <div className="mt-4 rounded-2xl bg-background p-4">
        <p className="font-semibold">Which part controls what enters and leaves the cell?</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {answers.map((name) => <button key={name} type="button" aria-pressed={answer === name} onClick={() => setAnswer(name)} className={`${pill} ${answer === name ? chosen : idle}`}>{name}</button>)}
        </div>
        <p aria-live="polite" className="mt-4 flex min-h-12 items-start gap-2 leading-relaxed">
          {answer === "Cell membrane" && <><Check className="mt-1 size-5 shrink-0 text-secondary" aria-hidden="true" />Yes, the cell membrane controls what goes in and out.</>}
          {answer && answer !== "Cell membrane" && "Not quite, and that is fine. Have another go."}
        </p>
      </div>}

      {tab === "Stretch break" && <div className="mt-4 flex items-start gap-4 rounded-2xl bg-background p-5">
        <Coffee className="size-8 shrink-0 text-secondary" aria-hidden="true" />
        <div><p className="font-semibold">Time for a breather</p><p className="mt-2 leading-relaxed text-muted-foreground">Every lesson has a built-in pause. Stretch, get a drink and come back when you are ready. Your place is saved.</p></div>
      </div>}
    </div>
  );
}
