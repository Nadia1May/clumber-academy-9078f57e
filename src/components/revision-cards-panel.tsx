import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, RotateCcw, SkipForward } from "lucide-react";
import { finishCard, skipCard } from "@/lib/card-deck";
import { CARD_CONFIDENCE_EVENT, readCardConfidence, setCardConfidence, type Confidence } from "@/lib/card-confidence";
import type { RevisionCard } from "@/lib/revision-cards.functions";
import { EXAM_BOARDS, GCSE_SCIENCE_FILTERS, HUB_LEVELS, KS3_YEARS, LEVEL_SUBJECTS, type HubLevel } from "@/lib/worksheet-taxonomy";

const RATINGS: { value: Confidence; label: string; className: string }[] = [
  { value: "red", label: "Not yet", className: "bg-secondary" },
  { value: "amber", label: "Getting there", className: "bg-secondary-tint" },
  { value: "green", label: "Feeling good", className: "bg-primary" },
];

function FlipCard({ card, rating, onRate }: { card: RevisionCard; rating: Confidence | undefined; onRate: (rating: Confidence) => void }) {
  const [flipped, setFlipped] = useState(false);
  const [hint, setHint] = useState(false);
  return <article className="min-w-0">
    <div className="flip-scene">
      <div className={`flip-inner h-[min(240px,45vh)] sm:h-[min(280px,50vh)] ${flipped ? "is-flipped" : ""}`}>
        <div className="flip-face card-surface flex flex-col rounded-lg p-4 sm:p-5" aria-hidden={flipped} inert={flipped}>
          <p className="border-b border-primary/15 pb-2 text-sm text-secondary">Question</p>
          <div className="min-h-0 flex-1 overflow-y-auto py-3 text-center">
            <p className="whitespace-pre-line break-words font-display text-lg font-bold">{card.front}</p>
            {card.image && <img src={card.image} alt="" className="mx-auto mt-3 max-h-28 max-w-full rounded-lg object-contain" />}
            {card.hint && (hint ? <p className="mt-3 text-sm text-muted-foreground">Hint: {card.hint}</p> : <Button variant="calm" size="sm" className="mt-3" onClick={() => setHint(true)}>Show a gentle hint</Button>)}
          </div>
          <Button variant="calm" size="sm" className="self-center" onClick={() => setFlipped(true)}>Show the answer</Button>
        </div>
        <div className="flip-face flip-back card-surface flex flex-col rounded-lg p-4 sm:p-5" aria-hidden={!flipped} inert={!flipped}>
          <p className="border-b border-primary/15 pb-2 text-sm text-secondary">Answer</p>
          <div className="min-h-0 flex-1 overflow-y-auto py-3 text-center"><p className="whitespace-pre-line break-words">{card.back || "No answer written yet."}</p></div>
          <Button variant="calm" size="sm" className="self-center" onClick={() => setFlipped(false)}>Show the front</Button>
        </div>
      </div>
    </div>
    <div role="group" aria-label="How confident do you feel?" className="mt-3 flex flex-wrap justify-center gap-1">
      {RATINGS.map((r) => <Button key={r.value} variant="calm" title={r.label} aria-pressed={rating === r.value} onClick={() => onRate(r.value)} className={`min-h-11 border-transparent px-3 text-sm ${rating === r.value ? "border-primary/25 bg-primary/5" : ""}`}><span className={`size-2.5 shrink-0 rounded-full ${r.className}`} aria-hidden="true" />{r.label}</Button>)}
    </div>
    <div className="mt-3 flex flex-wrap justify-center gap-2 text-sm">
      {card.higher_only && <span className="rounded-full bg-secondary px-2 py-1 font-semibold text-secondary-foreground">Higher Tier</span>}
      {card.triple_only && <span className="rounded-full bg-primary px-2 py-1 font-semibold text-primary-foreground">Triple Science</span>}
      {card.topics.map((t) => <span key={t} className="rounded-full border border-primary/15 px-2 py-1">{t}</span>)}
    </div>
  </article>;
}

function CardDeck({ cards, ratings }: { cards: RevisionCard[]; ratings: Record<string, Confidence> }) {
  const [queue, setQueue] = useState(() => cards.map((card) => card.id));
  const [skipped, setSkipped] = useState<string[]>([]);
  const card = cards.find((item) => item.id === queue[0]);
  if (!card) return <div className="py-10 text-center"><p className="font-display text-xl font-bold">This round is complete.</p><Button variant="calm" className="mt-4 min-h-11" onClick={() => { setQueue(cards.map((item) => item.id)); setSkipped([]); }}><RotateCcw />Review again</Button></div>;
  const advance = () => { setQueue(finishCard); setSkipped((ids) => ids.filter((id) => id !== card.id)); };
  return <div className="mx-auto mt-4 max-w-lg">
    <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm text-muted-foreground" role="status"><span>{queue.length} {queue.length === 1 ? "card" : "cards"} remaining</span>{skipped.includes(card.id) && <span>Back to a skipped card</span>}</div>
    <FlipCard key={card.id} card={card} rating={ratings[card.id]} onRate={(value) => { setCardConfidence(card.id, value); advance(); }} />
    <div className="mt-3 flex flex-wrap justify-between gap-2">
      <Button variant="calm" className="min-h-11" disabled={queue.length < 2} onClick={() => { setQueue(skipCard); setSkipped((ids) => ids.includes(card.id) ? ids : [...ids, card.id]); }}><SkipForward />Skip</Button>
      <Button variant="calm" className="min-h-11" onClick={advance}>{queue.length === 1 ? "Finish round" : "Next card"}<ArrowRight /></Button>
    </div>
  </div>;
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
      : <CardDeck key={shown.map((c) => c.id).join(",")} cards={shown} ratings={ratings} />}
  </div>;
}
