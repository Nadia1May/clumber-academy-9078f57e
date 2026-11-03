import { useEffect, useState } from "react";
import { Check, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  JAR_CAPACITY, JAR_EVENT, MENU, placeMarble, readJar, toggleDone, writeJar, type Energy, type JarState,
} from "@/lib/marble-jar";

const ENERGY: { value: Energy; label: string; note: string }[] = [
  { value: "low", label: "Low energy", note: "Tiny, gentle wins" },
  { value: "steady", label: "Steady energy", note: "A calm focused bit" },
  { value: "high", label: "High energy", note: "Ready for a full go" },
];
const marbleColour = ["bg-primary", "bg-secondary", "bg-secondary-bright"];

export function WeeklyMenu() {
  const [s, setS] = useState<JarState | null>(null);
  const [drop, setDrop] = useState(false);
  useEffect(() => {
    const sync = () => setS(readJar());
    sync();
    window.addEventListener(JAR_EVENT, sync);
    return () => window.removeEventListener(JAR_EVENT, sync);
  }, []);
  if (!s) return null;
  const save = (n: JarState) => { setS(n); writeJar(n); };
  const waiting = s.earned - s.placed;
  const add = (itemId: string) => save({ ...s, planned: [...s.planned, { key: `${itemId}-${Date.now()}`, itemId, done: false }] });
  const place = () => save(placeMarble(s));

  return <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
    <div className="grid gap-6">
      <section className="rounded-lg border border-primary/15 bg-card p-5">
        <h3 className="font-display font-bold">Revision menu</h3>
        <p className="mt-1 text-sm text-muted-foreground">No timetable. Pick whatever matches your energy today and add it to your week.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">{ENERGY.map((e) => <div key={e.value} className="rounded-md bg-background p-4">
          <p className="font-semibold">{e.label}</p><p className="text-sm text-muted-foreground">{e.note}</p>
          <ul className="mt-3 grid gap-2">{MENU.filter((m) => m.energy === e.value).map((m) => <li key={m.id}>
            <button type="button" onClick={() => add(m.id)} className="flex w-full items-start gap-2 rounded-md border border-primary/15 p-3 text-left hover:border-secondary/50">
              <Plus className="mt-0.5 size-4 shrink-0 text-secondary" /><span><span className="block text-sm font-semibold">{m.title}</span><span className="block text-sm text-muted-foreground">{m.note}</span></span>
            </button></li>)}</ul>
        </div>)}</div>
      </section>
      <section className="rounded-lg border border-primary/15 bg-card p-5">
        <h3 className="font-display font-bold">My week</h3>
        <p className="mt-1 text-sm text-muted-foreground">Anything you don't get to simply rolls over to next week. No catching up needed.</p>
        {s.planned.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Nothing picked yet. Choose one small thing from the menu.</p> :
          <ul className="mt-4 grid gap-2">{s.planned.map((p) => { const m = MENU.find((x) => x.id === p.itemId); return <li key={p.key} className="flex items-center gap-3 rounded-md bg-background p-3">
            <button type="button" aria-pressed={p.done} aria-label={p.done ? "Mark as not done" : "Mark as done"} onClick={() => save(toggleDone(s, p.key))}
              className={`flex size-7 shrink-0 items-center justify-center rounded-full border ${p.done ? "border-primary bg-primary text-primary-foreground" : "border-primary/30"}`}>{p.done && <Check className="size-4" />}</button>
            <span className={`flex-1 ${p.done ? "text-muted-foreground line-through" : ""}`}>{m?.title}</span>
            {!p.done && <button type="button" aria-label="Remove from my week" onClick={() => save({ ...s, planned: s.planned.filter((x) => x.key !== p.key) })} className="text-muted-foreground hover:text-secondary"><X className="size-4" /></button>}
          </li>; })}</ul>}
      </section>
    </div>

    <section className="rounded-lg border border-primary/15 bg-card p-5">
      <h3 className="font-display font-bold">My marble jar</h3>
      <p className="mt-1 text-sm text-muted-foreground">Every task you finish earns a marble. Drag it, or tap it, into your jar.</p>
      <div className="mt-4 flex min-h-12 flex-wrap gap-2" aria-label="Marbles waiting">
        {waiting === 0 ? <p className="text-sm text-muted-foreground">Finish a task to earn a marble.</p> :
          Array.from({ length: waiting }).map((_, i) => <button key={i} type="button" draggable aria-label="Place marble in jar"
            onDragStart={(e) => e.dataTransfer.setData("text/plain", "marble")} onClick={place}
            className={`size-9 cursor-grab rounded-full shadow-md ring-2 ring-background ${marbleColour[(s.placed + i) % 3]} transition-transform hover:-translate-y-1`} />)}
      </div>
      <div onDragOver={(e) => { e.preventDefault(); setDrop(true); }} onDragLeave={() => setDrop(false)}
        onDrop={(e) => { e.preventDefault(); setDrop(false); place(); }}
        className={`relative mx-auto mt-6 h-72 w-48 rounded-b-[3rem] rounded-t-lg border-4 border-t-0 bg-background/60 transition-colors ${drop ? "border-secondary" : "border-primary/40"}`}>
        <div className="absolute -top-3 left-1/2 h-4 w-40 -translate-x-1/2 rounded-md border-4 border-primary/40 bg-card" />
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap-reverse content-start justify-center gap-1">
          {Array.from({ length: Math.min(s.placed, JAR_CAPACITY * 3) }).map((_, i) => <span key={i} className={`marble-drop size-7 rounded-full shadow-sm ${marbleColour[i % 3]}`} />)}
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">{s.placed} {s.placed === 1 ? "marble" : "marbles"} in your jar. Look how far you've come.</p>
      {s.placed > 0 && <div className="mt-2 text-center"><Button variant="ghost" size="sm" onClick={() => { if (window.confirm("Empty your jar and start a fresh one?")) save({ ...s, earned: waiting, placed: 0 }); }}>Start a fresh jar</Button></div>}
    </section>
  </div>;
}
