import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { CARD_CONFIDENCE_EVENT, readCardConfidence, setCardConfidence, type Confidence } from "@/lib/card-confidence";
import type { RevisionCard } from "@/lib/revision-cards.functions";
import { EXAM_BOARDS, GCSE_SCIENCE_FILTERS, HUB_LEVELS, KS3_YEARS, LEVEL_SUBJECTS, type HubLevel } from "@/lib/worksheet-taxonomy";

const RATINGS: { value: Confidence; label: string; className: string }[] = [
  { value: "red", label: "Not yet", className: "border-secondary bg-secondary text-secondary-foreground" },
  { value: "amber", label: "Getting there", className: "border-secondary-bright/60 bg-secondary-bright/20 text-secondary" },
  { value: "green", label: "Feeling good", className: "border-primary bg-primary text-primary-foreground" },
];

function FlipCard({ card, rating }: { card: RevisionCard; rating: Confidence | undefined }) {
  const [flipped, setFlipped] = useState(false);
  const [hint, setHint] = useState(false);
  return <article className="card-surface flex flex-col gap-4 rounded-lg p-5">
    <button type="button" onClick={() => setFlipped((f) => !f)} aria-label={flipped ? "Show the front" : "Show the answer"} className="min-h-32 rounded-lg border border-primary/15 bg-background p-4 text-left">
      <p className="text-sm text-secondary">{flipped ? "Answer" : "Question"}</p>
      {flipped ? <p className="mt-2 whitespace-pre-line">{card.back || "No answer written yet."}</p> : <>
        <p className="mt-2 whitespace-pre-line font-display text-xl font-bold">{card.front}</p>
        {card.image && <img src={card.image} alt="" className="mt-3 max-h-40 w-auto rounded-lg object-contain" />}
      </>}
      <p className="mt-3 text-sm text-muted-foreground">{flipped ? "Tap to see the question" : "Tap to flip"}</p>
    </button>
    {card.hint && !flipped && (hint ? <p className="text-sm text-muted-foreground">Hint: {card.hint}</p> : <Button variant="ghost" size="sm" className="self-start" onClick={() => setHint(true)}>Show a gentle hint</Button>)}
    <div className="flex flex-wrap gap-2 text-sm">
      {card.higher_only && <span className="rounded-full bg-secondary px-2 py-1 font-semibold text-secondary-foreground">Higher Tier</span>}
      {card.triple_only && <span className="rounded-full bg-primary px-2 py-1 font-semibold text-primary-foreground">Triple Science</span>}
      {card.topics.map((t) => <span key={t} className="rounded-full border border-primary/15 px-2 py-1">{t}</span>)}
    </div>
    <div><p className="text-sm font-semibold">How confident do you feel?</p>
      <div className="mt-2 flex flex-wrap gap-2">{RATINGS.map((r) => <button key={r.value} type="button" aria-pressed={rating === r.value} onClick={() => setCardConfidence(card.id, r.value)} className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-opacity ${r.className} ${rating && rating !== r.value ? "opacity-40" : ""}`}>{r.label}</button>)}</div>
    </div>
  </article>;
}

export function RevisionCardsPanel({ cards }: { cards: RevisionCard[] }) {
  const [level, setLevel] = useState<HubLevel>("GCSE Science");
  const [science, setScience] = useState("All sciences");
  const [year, setYear] = useState("All years");
  const [board, setBoard] = useState("All Boards");
  const [topic, setTopic] = useState("All topics");
  const [higher, setHigher] = useState(false);
  const [triple, setTriple] = useState(false);
  const [focus, setFocus] = useState<"all" | Confidence | "unrated">("all");
  const [ratings, setRatings] = useState<Record<string, Confidence>>({});

  useEffect(() => {
    const sync = () => setRatings(readCardConfidence());
    sync();
    window.addEventListener(CARD_CONFIDENCE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener(CARD_CONFIDENCE_EVENT, sync); window.removeEventListener("storage", sync); };
  }, []);

  const scoped = useMemo(() => cards.filter((c) => {
    const levelOk = c.subjects.some((s) => LEVEL_SUBJECTS[level].includes(s));
    const scienceOk = level !== "GCSE Science" || science === "All sciences" || c.subjects.includes(`GCSE ${science}`);
    const yearOk = level !== "KS3 Science" || year === "All years" || !c.year_group || c.year_group === year;
    const boardOk = board === "All Boards" || c.exam_boards.length === 0 || c.exam_boards.includes("All Boards") || c.exam_boards.includes(board);
    const scopeOk = level !== "GCSE Science" || ((higher || !c.higher_only) && (triple || !c.triple_only));
    return levelOk && scienceOk && yearOk && boardOk && scopeOk;
  }), [cards, level, science, year, board, higher, triple]);

  const topics = useMemo(() => [...new Set(scoped.flatMap((c) => c.topics))].sort(), [scoped]);
  const inTopic = topic === "All topics" ? scoped : scoped.filter((c) => c.topics.includes(topic));
  const count = (r: Confidence) => inTopic.filter((c) => ratings[c.id] === r).length;
  const shown = inTopic.filter((c) => focus === "all" || (focus === "unrated" ? !ratings[c.id] : ratings[c.id] === focus));

  return <div>
    <div className="border-y border-primary/15 py-6">
      <p className="text-sm font-semibold">Choose your level</p>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-2">{HUB_LEVELS.map((tab) => <Button key={tab} size="lg" variant={level === tab ? "default" : "ghost"} className="shrink-0" aria-pressed={level === tab} onClick={() => { setLevel(tab); setScience("All sciences"); setYear("All years"); setTopic("All topics"); }}>{tab}</Button>)}</div>
      {level === "KS3 Science" && <><p className="mt-5 text-sm font-semibold">Choose your year</p><div className="mt-3 flex flex-wrap gap-2">{["All years", ...KS3_YEARS].map((o) => <Button key={o} size="sm" variant={year === o ? "default" : "ghost"} aria-pressed={year === o} onClick={() => setYear(o)}>{o}</Button>)}</div></>}
      {level === "GCSE Science" && <>
        <p className="mt-5 text-sm font-semibold">Narrow to a science (optional)</p>
        <div className="mt-3 flex flex-wrap gap-2">{GCSE_SCIENCE_FILTERS.map((o) => <Button key={o} size="sm" variant={science === o ? "default" : "ghost"} aria-pressed={science === o} onClick={() => setScience(o)}>{o}</Button>)}</div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button size="sm" variant={higher ? "brand" : "ghost"} aria-pressed={higher} onClick={() => setHigher((v) => !v)}>{higher ? "Higher Tier cards: on" : "Include Higher Tier cards"}</Button>
          <Button size="sm" variant={triple ? "default" : "ghost"} aria-pressed={triple} onClick={() => setTriple((v) => !v)}>{triple ? "Triple Science cards: on" : "Include Triple Science cards"}</Button>
        </div>
      </>}
      <p className="mt-5 text-sm font-semibold">Exam board (optional)</p>
      <div className="mt-3 flex flex-wrap gap-2">{EXAM_BOARDS.map((o) => <Button key={o} size="sm" variant={board === o ? "brand" : "ghost"} aria-pressed={board === o} onClick={() => setBoard(o)}>{o}</Button>)}</div>
      {topics.length > 0 && <><p className="mt-5 text-sm font-semibold">Topic</p><div className="mt-3 flex flex-wrap gap-2">{["All topics", ...topics].map((o) => <Button key={o} size="sm" variant={topic === o ? "default" : "ghost"} aria-pressed={topic === o} onClick={() => setTopic(o)}>{o}</Button>)}</div></>}
    </div>
    {inTopic.length > 0 && <div className="mt-6 flex flex-wrap gap-2">
      {([["all", `All (${inTopic.length})`], ["red", `Not yet (${count("red")})`], ["amber", `Getting there (${count("amber")})`], ["green", `Feeling good (${count("green")})`], ["unrated", "Not rated"]] as const).map(([v, label]) => <Button key={v} size="sm" variant={focus === v ? "default" : "ghost"} aria-pressed={focus === v} onClick={() => setFocus(v)}>{label}</Button>)}
    </div>}
    {shown.length === 0 ? <p className="mt-8 rounded-lg border border-primary/10 bg-chapter p-6 text-muted-foreground">{inTopic.length === 0 ? "Revision cards for this selection are being written. Try another topic or board." : "No cards here right now. Pick another group above."}</p>
      : <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((c) => <FlipCard key={c.id} card={c} rating={ratings[c.id]} />)}</div>}
    <p className="mt-6 text-sm text-muted-foreground">Your confidence ratings stay private on this device. Tap a rating again to clear it.</p>
  </div>;
}
