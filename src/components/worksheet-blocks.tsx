import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  Download,
  Heart,
  Lightbulb,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  Wind,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { removeSavedRag, writeSavedRag } from "@/lib/rag-saved";
import { blockMinutes, type WorksheetBlock } from "@/lib/worksheet-types";

export type WorksheetRef = { id: string; title: string };

function Shell({
  children,
  dim,
  active,
  onSelect,
}: {
  children: React.ReactNode;
  dim?: boolean | undefined;
  active?: boolean | undefined;
  onSelect?: (() => void) | undefined;
}) {
  return (
    <section
      onClick={onSelect}
      className={`card-surface rounded-lg p-6 transition-opacity sm:p-8 ${
        dim ? "opacity-25" : "opacity-100"
      } ${active ? "ring-2 ring-primary/50" : ""} ${onSelect ? "cursor-pointer" : ""}`}
    >
      {children}
    </section>
  );
}

function TaskBadge({ number, minutes }: { number: number; minutes: number }) {
  const label = minutes < 1 ? `${Math.round(minutes * 60)} seconds` : `${minutes} min`;
  return (
    <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-secondary/40 bg-secondary/10 px-3 py-1 text-xs font-semibold text-secondary">
      Task {number} · {label}
    </p>
  );
}

function BlockImage({ src, alt, className }: { src: string; alt?: string; className?: string }) {
  if (!src) return null;
  return (
    <img
      src={src}
      alt={alt ?? ""}
      className={`max-h-48 w-auto rounded-lg border border-primary/10 object-contain ${className ?? ""}`}
    />
  );
}

function ConceptBlock({ block }: { block: Extract<WorksheetBlock, { kind: "concept" }> }) {
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      {block.text && <p className="mt-3 max-w-2xl whitespace-pre-line leading-relaxed text-foreground/85">{block.text}</p>}
      {block.callout && (
        <div className="mt-5 flex gap-3 rounded-lg border border-secondary/30 bg-secondary/10 p-4">
          <Sparkles className="mt-0.5 size-5 shrink-0 text-secondary" />
          <p className="whitespace-pre-line">{block.callout}</p>
        </div>
      )}
    </>
  );
}

function RevealBlock({ block }: { block: Extract<WorksheetBlock, { kind: "reveal" }> }) {
  const [open, setOpen] = useState<number[]>([]);
  const toggle = (index: number) =>
    setOpen((current) => (current.includes(index) ? current.filter((i) => i !== index) : [...current, index]));
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      <p className="mt-2 text-sm text-muted-foreground">Open one step at a time, in any order that suits you.</p>
      <div className="mt-5 grid gap-3">
        {block.steps.map((step, index) => (
          <div key={index} className="rounded-lg border border-primary/10 bg-background">
            <button
              type="button"
              onClick={() => toggle(index)}
              aria-expanded={open.includes(index)}
              className="flex min-h-14 w-full items-center justify-between gap-4 px-4 py-3 text-left font-semibold"
            >
              <span>{step.label || `Step ${index + 1}`}</span>
              <ChevronDown className={`size-5 shrink-0 transition-transform ${open.includes(index) ? "rotate-180" : ""}`} />
            </button>
            {open.includes(index) && (
              <p className="whitespace-pre-line border-t border-primary/10 px-4 py-4 leading-relaxed">{step.text}</p>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function SelfCheckBlock({ block }: { block: Extract<WorksheetBlock, { kind: "selfcheck" }> }) {
  const [picked, setPicked] = useState<number | null>(null);
  const chosen = picked === null ? null : block.options[picked];
  return (
    <>
      <p className="text-xs text-secondary">Gentle self check</p>
      <h2 className="mt-3 font-display font-bold">{block.question}</h2>
      <div className="mt-5 grid gap-3">
        {block.options.map((option, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setPicked(index)}
            className={`min-h-14 rounded-lg border px-4 py-3 text-left transition-colors ${
              picked === index
                ? option.correct
                  ? "border-primary bg-primary/10"
                  : "border-secondary bg-secondary/10"
                : "border-primary/15 bg-background hover:border-primary/40"
            }`}
          >
            {option.text}
          </button>
        ))}
      </div>
      {chosen && (
        <div aria-live="polite" className="mt-5 flex gap-3 rounded-lg border border-primary/15 bg-background p-4">
          {chosen.correct ? <Heart className="mt-0.5 size-5 shrink-0 text-primary" /> : <Lightbulb className="mt-0.5 size-5 shrink-0 text-secondary" />}
          <div>
            <p className="font-semibold">{chosen.correct ? "Yes, that is the idea." : "Good thinking, let us look again."}</p>
            <p className="mt-1 text-foreground/85">{chosen.feedback || block.support || "There is no penalty here, try another option whenever you are ready."}</p>
          </div>
        </div>
      )}
    </>
  );
}

function FlashcardBlock({ block }: { block: Extract<WorksheetBlock, { kind: "flashcards" }> }) {
  const [flipped, setFlipped] = useState<number[]>([]);
  const toggle = (index: number) =>
    setFlipped((current) => (current.includes(index) ? current.filter((i) => i !== index) : [...current, index]));
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      <p className="mt-2 text-sm text-muted-foreground">Tap a card to see the meaning, tap again to hide it.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {block.cards.map((card, index) => (
          <button
            key={index}
            type="button"
            onClick={() => toggle(index)}
            className={`min-h-28 rounded-lg border p-5 text-left transition-colors ${
              flipped.includes(index) ? "border-primary/30 bg-primary text-primary-foreground" : "border-primary/15 bg-background"
            }`}
          >
            <span className="block text-xs opacity-70">{flipped.includes(index) ? "Meaning" : "Key term"}</span>
            {flipped.includes(index) ? (
              <span className="mt-2 block font-semibold">{card.definition}</span>
            ) : card.image ? (
              <BlockImage src={card.image} alt={card.term || "Card image"} className="mt-2" />
            ) : (
              <span className="mt-2 block font-semibold">{card.term}</span>
            )}
          </button>
        ))}
      </div>
    </>
  );
}

function ScavengerBlock({ block }: { block: Extract<WorksheetBlock, { kind: "scavenger" }> }) {
  const [found, setFound] = useState<number[]>([]);
  const [hints, setHints] = useState<number[]>([]);
  const toggleFound = (index: number) =>
    setFound((current) => (current.includes(index) ? current.filter((i) => i !== index) : [...current, index]));
  const toggleHint = (index: number) =>
    setHints((current) => (current.includes(index) ? current.filter((i) => i !== index) : [...current, index]));
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      {block.intro && <p className="mt-3 max-w-2xl whitespace-pre-line leading-relaxed text-foreground/85">{block.intro}</p>}
      {block.sources.length > 0 && (
        <div className="mt-5 rounded-lg border border-primary/10 bg-background p-4">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <Search className="size-4 text-secondary" /> Where to look
          </p>
          <ul className="mt-2 grid gap-1 text-sm text-foreground/85">
            {block.sources.map((source, index) => (
              <li key={index}>
                {source.label}
                {source.detail ? `, ${source.detail}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-5 grid gap-3">
        {block.items.map((item, index) => {
          const isFound = found.includes(index);
          return (
            <div
              key={index}
              className={`rounded-lg border p-4 transition-colors ${
                isFound ? "border-primary/40 bg-primary/10" : "border-primary/10 bg-background"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className={isFound ? "font-medium" : ""}>{item.text}</p>
                <div className="flex gap-2">
                  {item.hint && (
                    <Button variant="ghost" size="sm" onClick={() => toggleHint(index)}>
                      <Lightbulb /> {hints.includes(index) ? "Hide hint" : "Hint"}
                    </Button>
                  )}
                  <Button variant={isFound ? "brand" : "ghost"} size="sm" aria-pressed={isFound} onClick={() => toggleFound(index)}>
                    {isFound ? "Found it" : "Mark as found"}
                  </Button>
                </div>
              </div>
              {item.hint && hints.includes(index) && (
                <p className="mt-2 border-t border-primary/10 pt-2 text-sm text-muted-foreground">{item.hint}</p>
              )}
            </div>
          );
        })}
      </div>
      {found.length === block.items.length && block.items.length > 0 && (
        <p aria-live="polite" className="mt-4 rounded-lg border border-primary/20 bg-primary/10 p-4 font-medium">
          Everything found, brilliant hunting. Take a breath before the next task.
        </p>
      )}
    </>
  );
}

function BreatherBlock({ block }: { block: Extract<WorksheetBlock, { kind: "breather" }> }) {
  return (
    <div className="py-4 text-center">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-primary/20 bg-primary/10">
        <Wind className="size-6 text-primary motion-safe:animate-pulse" />
      </span>
      <h2 className="mt-4 font-display font-bold">{block.title || "A short breather"}</h2>
      {block.text && <p className="mx-auto mt-3 max-w-md whitespace-pre-line leading-relaxed text-foreground/85">{block.text}</p>}
    </div>
  );
}

function OddOneOutBlock({ block }: { block: Extract<WorksheetBlock, { kind: "oddoneout" }> }) {
  const [picked, setPicked] = useState<number | null>(null);
  const chosen = picked === null ? null : block.items[picked];
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      {block.question && <p className="mt-3 max-w-2xl leading-relaxed text-foreground/85">{block.question}</p>}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {block.items.map((item, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setPicked(index)}
            className={`flex min-h-14 items-center justify-center rounded-lg border px-4 py-3 text-center font-semibold transition-colors ${
              picked === index
                ? item.odd
                  ? "border-primary bg-primary/10"
                  : "border-secondary bg-secondary/10"
                : "border-primary/15 bg-background hover:border-primary/40"
            }`}
          >
            {item.image ? <BlockImage src={item.image} alt={item.text || "Option image"} /> : item.text}
          </button>
        ))}
      </div>
      {chosen && (
        <div aria-live="polite" className="mt-5 flex gap-3 rounded-lg border border-primary/15 bg-background p-4">
          {chosen.odd ? <Heart className="mt-0.5 size-5 shrink-0 text-primary" /> : <Lightbulb className="mt-0.5 size-5 shrink-0 text-secondary" />}
          <p className="whitespace-pre-line text-foreground/85">
            {chosen.odd
              ? block.note || "Yes, that is the odd one out."
              : "Not quite, that one belongs with the group. Try another whenever you are ready."}
          </p>
        </div>
      )}
    </>
  );
}

function TrueFalseBlock({ block }: { block: Extract<WorksheetBlock, { kind: "truefalse" }> }) {
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      <p className="mt-2 text-sm text-muted-foreground">Answer each one, there is no score and nothing is timed by anyone but you.</p>
      <div className="mt-5 grid gap-3">
        {block.statements.map((statement, index) => {
          const answered = index in answers;
          const correct = answered && answers[index] === statement.answer;
          return (
            <div
              key={index}
              className={`rounded-lg border p-4 transition-colors ${
                answered ? (correct ? "border-primary/40 bg-primary/10" : "border-secondary/40 bg-secondary/10") : "border-primary/10 bg-background"
              }`}
            >
              <p className="font-medium">{statement.text}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {([true, false] as const).map((value) => (
                  <button
                    key={String(value)}
                    type="button"
                    onClick={() => setAnswers((current) => ({ ...current, [index]: value }))}
                    className={`min-h-11 rounded-lg border px-5 py-2 text-sm font-semibold transition-colors ${
                      answered && answers[index] === value
                        ? correct
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-secondary bg-secondary text-secondary-foreground"
                        : "border-primary/15 bg-card hover:border-primary/40"
                    }`}
                  >
                    {value ? "True" : "False"}
                  </button>
                ))}
                {answered && (
                  <span aria-live="polite" className="text-sm text-foreground/85">
                    {correct ? "Yes, exactly." : "Actually, it is the other way."} {statement.note}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function McqBlock({ block }: { block: Extract<WorksheetBlock, { kind: "mcq" }> }) {
  const [picked, setPicked] = useState<number | null>(null);
  const chosen = picked === null ? null : block.options[picked];
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      {block.question && <p className="mt-3 max-w-2xl leading-relaxed">{block.question}</p>}
      {block.image && <BlockImage src={block.image} alt="Question diagram" className="mt-4" />}
      <div className="mt-5 grid gap-3">
        {block.options.map((option, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setPicked(index)}
            className={`min-h-14 rounded-lg border px-4 py-3 text-left transition-colors ${
              picked === index
                ? option.correct
                  ? "border-primary bg-primary/10"
                  : "border-secondary bg-secondary/10"
                : "border-primary/15 bg-background hover:border-primary/40"
            }`}
          >
            {option.text}
          </button>
        ))}
      </div>
      {chosen && (
        <div aria-live="polite" className="mt-5 flex gap-3 rounded-lg border border-primary/15 bg-background p-4">
          {chosen.correct ? <Heart className="mt-0.5 size-5 shrink-0 text-primary" /> : <Lightbulb className="mt-0.5 size-5 shrink-0 text-secondary" />}
          <div>
            <p className="font-semibold">{chosen.correct ? "Yes, that is the idea." : "Good thinking, let us look again."}</p>
            <p className="mt-1 text-foreground/85">{chosen.feedback || block.support || "There is no penalty here, try another option whenever you are ready."}</p>
          </div>
        </div>
      )}
    </>
  );
}

/** Deterministic shuffle so server and client render the same order. */
const seededOrder = (seed: string, length: number) => {
  let h = 2166136261;
  for (const char of seed) h = (h ^ char.charCodeAt(0)) * 16777619;
  const order = Array.from({ length }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i -= 1) {
    h = (h * 1103515245 + 12345) % 2147483648;
    const j = h % (i + 1);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  return order;
};

function MatchingBlock({ block }: { block: Extract<WorksheetBlock, { kind: "matching" }> }) {
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [matched, setMatched] = useState<Record<number, number>>({});
  const [missed, setMissed] = useState(false);
  const rightOrder = useMemo(() => seededOrder(block.id, block.pairs.length), [block.id, block.pairs.length]);
  const allDone = block.pairs.length > 0 && Object.keys(matched).length === block.pairs.length;

  const pickRight = (rightIndex: number) => {
    if (selectedLeft === null) return;
    if (rightIndex === selectedLeft) {
      setMatched((current) => ({ ...current, [selectedLeft]: rightIndex }));
      setMissed(false);
    } else {
      setMissed(true);
    }
    setSelectedLeft(null);
  };

  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      <p className="mt-2 text-sm text-muted-foreground">
        {block.intro || "Tap an item on the left, then tap its partner on the right. Correct pairs lock in gently."}
      </p>
      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        <div className="grid content-start gap-3">
          {block.pairs.map((pair, index) => {
            const isMatched = index in matched;
            return (
              <button
                key={index}
                type="button"
                disabled={isMatched}
                onClick={() => setSelectedLeft(index)}
                className={`flex min-h-14 items-center justify-center rounded-lg border px-4 py-3 text-center font-semibold transition-colors ${
                  isMatched
                    ? "border-primary/40 bg-primary/10 opacity-60"
                    : selectedLeft === index
                      ? "border-secondary bg-secondary/15"
                      : "border-primary/15 bg-background hover:border-primary/40"
                }`}
              >
                {pair.leftImage ? <BlockImage src={pair.leftImage} alt={pair.left || "Match item"} /> : pair.left}
              </button>
            );
          })}
        </div>
        <div className="grid content-start gap-3">
          {rightOrder.map((pairIndex) => {
            const pair = block.pairs[pairIndex]!;
            const isMatched = Object.values(matched).includes(pairIndex);
            return (
              <button
                key={pairIndex}
                type="button"
                disabled={isMatched}
                onClick={() => pickRight(pairIndex)}
                className={`min-h-14 rounded-lg border px-4 py-3 text-center transition-colors ${
                  isMatched
                    ? "border-primary/40 bg-primary/10 opacity-60"
                    : "border-primary/15 bg-background hover:border-primary/40"
                }`}
              >
                {pair.right}
              </button>
            );
          })}
        </div>
      </div>
      {missed && (
        <p aria-live="polite" className="mt-4 rounded-lg border border-secondary/30 bg-secondary/10 p-3 text-sm">
          Not a pair, no penalty. Try another combination.
        </p>
      )}
      {allDone && (
        <p aria-live="polite" className="mt-4 rounded-lg border border-primary/20 bg-primary/10 p-4 font-medium">
          Every pair matched, lovely work.
        </p>
      )}
    </>
  );
}

function ErrorReasoningBlock({ block }: { block: Extract<WorksheetBlock, { kind: "errormath" }> }) {
  const [hints, setHints] = useState<number[]>([]);
  const [answers, setAnswers] = useState<number[]>([]);
  const toggle = (list: number[], setter: (next: number[]) => void, index: number) =>
    setter(list.includes(index) ? list.filter((i) => i !== index) : [...list, index]);
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      {block.scenario && (
        <div className="mt-5 rounded-lg border border-dashed border-secondary/50 bg-secondary/5 p-5">
          <p className="text-xs font-semibold text-secondary">A student's working</p>
          <p className="mt-2 whitespace-pre-line leading-relaxed">{block.scenario}</p>
        </div>
      )}
      <div className="mt-5 grid gap-3">
        {block.questions.map((question, index) => (
          <div key={index} className="rounded-lg border border-primary/10 bg-background p-4">
            <p className="font-medium">{question.text}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {question.hint && (
                <Button variant="ghost" size="sm" onClick={() => toggle(hints, setHints, index)}>
                  <Lightbulb /> {hints.includes(index) ? "Hide hint" : "Need a hint?"}
                </Button>
              )}
              {question.answer && (
                <Button variant="ghost" size="sm" onClick={() => toggle(answers, setAnswers, index)}>
                  <ChevronDown /> {answers.includes(index) ? "Hide the answer" : "Reveal the answer"}
                </Button>
              )}
            </div>
            {question.hint && hints.includes(index) && (
              <p className="mt-3 border-t border-primary/10 pt-3 text-sm text-muted-foreground">{question.hint}</p>
            )}
            {question.answer && answers.includes(index) && (
              <p className="mt-3 whitespace-pre-line border-t border-primary/10 pt-3 text-sm leading-relaxed">{question.answer}</p>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function SolutionsBlock({ block }: { block: Extract<WorksheetBlock, { kind: "solutions" }> }) {
  const [open, setOpen] = useState<number[]>([]);
  const toggle = (index: number) =>
    setOpen((current) => (current.includes(index) ? current.filter((i) => i !== index) : [...current, index]));
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      <p className="mt-2 text-sm text-muted-foreground">
        {block.intro || "Only open these after you have tried each task yourself, checking early robs your brain of the practice."}
      </p>
      <div className="mt-5 grid gap-3">
        {block.items.map((item, index) => (
          <div key={index} className="rounded-lg border border-primary/10 bg-background">
            <button
              type="button"
              onClick={() => toggle(index)}
              aria-expanded={open.includes(index)}
              className="flex min-h-14 w-full items-center justify-between gap-4 px-4 py-3 text-left font-semibold"
            >
              <span>{item.label || `Answer ${index + 1}`}</span>
              <ChevronDown className={`size-5 shrink-0 transition-transform ${open.includes(index) ? "rotate-180" : ""}`} />
            </button>
            {open.includes(index) && (
              <p className="whitespace-pre-line border-t border-primary/10 px-4 py-4 leading-relaxed">{item.text}</p>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function DownloadBlock({ block }: { block: Extract<WorksheetBlock, { kind: "download" }> }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-5">
      <div>
        <p className="text-xs text-secondary">Printable resource</p>
        <h2 className="mt-2 font-display font-bold">{block.title}</h2>
        {block.description && <p className="mt-2 max-w-xl text-foreground/85">{block.description}</p>}
      </div>
      {block.url && (
        <Button asChild variant="brand" size="lg">
          <a href={block.url} target="_blank" rel="noreferrer">
            <Download /> {block.label || "Download the PDF"}
          </a>
        </Button>
      )}
    </div>
  );
}

function EmbedBlock({ block }: { block: Extract<WorksheetBlock, { kind: "embed" }> }) {
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const [autoHeight, setAutoHeight] = useState(320);

  const doc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  :root { color-scheme: light; }
  html, body { margin:0; padding:0; background:#EFE3C2; color:#123524;
    font-family: Figtree, ui-sans-serif, system-ui, sans-serif; line-height:1.6; }
  body { padding:16px; }
  a { color:#8F3F00; }
  button, input, select, textarea { font: inherit; }
  button { min-height:44px; border-radius:8px; border:1px solid rgba(18,53,36,.2); background:#123524; color:#EFE3C2; padding:0 16px; cursor:pointer; }
  * { box-sizing: border-box; }
</style></head><body>
${block.code}
<script>
  function post(){ parent.postMessage({ type:'clumber-embed-height', id:${JSON.stringify(block.id)}, height: document.documentElement.scrollHeight }, '*'); }
  window.addEventListener('load', post);
  setInterval(post, 600);
<\/script>
</body></html>`;

  useEffect(() => {
    if (block.height !== "auto") return;
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; id?: string; height?: number } | null;
      if (!data || data.type !== "clumber-embed-height" || data.id !== block.id) return;
      const next = Math.min(Math.max(Number(data.height) || 0, 160), 1400);
      setAutoHeight((current) => (Math.abs(current - next) > 4 ? next : current));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [block.id, block.height]);

  const height = block.height === "auto" ? autoHeight : Number(block.height);

  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      {block.description && <p className="mt-2 max-w-2xl text-foreground/85">{block.description}</p>}
      {block.code.trim() ? (
        <div className="mt-4 overflow-hidden rounded-lg border border-primary/15 bg-[#EFE3C2]">
          <iframe
            ref={frameRef}
            title={block.title || "Interactive activity"}
            srcDoc={doc}
            sandbox="allow-scripts allow-popups allow-forms"
            loading="lazy"
            style={{ height }}
            className="w-full border-0 bg-[#EFE3C2]"
          />
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">This activity has not been added yet.</p>
      )}
    </>
  );
}

const ragChoices = [
  { key: "red", label: "Not yet", classes: "border-secondary bg-secondary text-secondary-foreground" },
  { key: "amber", label: "Getting there", classes: "border-secondary-bright/60 bg-secondary-bright/15 text-secondary" },
  { key: "green", label: "Feeling good", classes: "border-primary/60 bg-primary/15 text-primary" },
] as const;

type RagValue = (typeof ragChoices)[number]["key"];

function RagBlock({ block, worksheet }: { block: Extract<WorksheetBlock, { kind: "rag" }>; worksheet?: WorksheetRef | undefined }) {
  const storageKey = `clumber-rag-${block.id}`;
  const [values, setValues] = useState<Record<number, RagValue>>({});
  const [note, setNote] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return;
    try {
      setValues(JSON.parse(raw) as Record<number, RagValue>);
    } catch {
      /* ignore */
    }
  }, [storageKey]);

  const save = () => {
    if (typeof window !== "undefined") window.localStorage.setItem(storageKey, JSON.stringify(values));
    if (worksheet) {
      const counts = { red: 0, amber: 0, green: 0 };
      Object.values(values).forEach((value) => {
        counts[value] += 1;
      });
      writeSavedRag({
        blockId: block.id,
        worksheetId: worksheet.id,
        worksheetTitle: worksheet.title,
        blockTitle: block.title || "Confidence checklist",
        savedAt: new Date().toISOString(),
        counts,
      });
      setNote("Saved on this device, and added to your saved checklists in the Student Hub.");
    } else {
      setNote("Saved on this device, just for you.");
    }
  };
  const reset = () => {
    setValues({});
    if (typeof window !== "undefined") window.localStorage.removeItem(storageKey);
    removeSavedRag(block.id);
    setNote("Cleared, start again whenever you like.");
  };

  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      <p className="mt-2 max-w-2xl text-foreground/85">
        {block.intro || "Tap how you feel about each statement. There is no score and nothing is being timed."}
      </p>
      <div className="mt-5 grid gap-3">
        {block.statements.map((statement, index) => (
          <div key={index} className="rounded-lg border border-primary/10 bg-background p-4">
            <p className="font-medium">{statement.text}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {ragChoices.map((choice) => {
                const selected = values[index] === choice.key;
                return (
                  <button
                    key={choice.key}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setValues((current) => ({ ...current, [index]: choice.key }));
                      setNote("");
                    }}
                    className={`min-h-11 rounded-lg border px-4 py-2 text-sm transition-colors ${
                      selected ? `${choice.classes} font-semibold` : "border-primary/15 bg-card hover:border-primary/40"
                    }`}
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button variant="brand" onClick={save}>
          <Save /> Save checklist
        </Button>
        <Button variant="ghost" onClick={reset}>
          <RefreshCw /> Reset checklist
        </Button>
        {note && <span aria-live="polite" className="text-sm text-muted-foreground">{note}</span>}
      </div>
    </>
  );
}

export function BlockRenderer({
  block,
  dim,
  active,
  taskNumber,
  onSelect,
  worksheet,
}: {
  block: WorksheetBlock;
  dim?: boolean | undefined;
  active?: boolean | undefined;
  taskNumber?: number | undefined;
  onSelect?: (() => void) | undefined;
  worksheet?: WorksheetRef | undefined;
}) {
  const minutes = blockMinutes(block);
  return (
    <Shell dim={dim} active={active} onSelect={onSelect}>
      {taskNumber !== undefined && minutes > 0 && <TaskBadge number={taskNumber} minutes={minutes} />}
      {block.kind === "concept" && <ConceptBlock block={block} />}
      {block.kind === "reveal" && <RevealBlock block={block} />}
      {block.kind === "selfcheck" && <SelfCheckBlock block={block} />}
      {block.kind === "flashcards" && <FlashcardBlock block={block} />}
      {block.kind === "download" && <DownloadBlock block={block} />}
      {block.kind === "embed" && <EmbedBlock block={block} />}
      {block.kind === "rag" && <RagBlock block={block} worksheet={worksheet} />}
      {block.kind === "scavenger" && <ScavengerBlock block={block} />}
      {block.kind === "breather" && <BreatherBlock block={block} />}
      {block.kind === "oddoneout" && <OddOneOutBlock block={block} />}
      {block.kind === "truefalse" && <TrueFalseBlock block={block} />}
      {block.kind === "mcq" && <McqBlock block={block} />}
      {block.kind === "matching" && <MatchingBlock block={block} />}
      {block.kind === "errormath" && <ErrorReasoningBlock block={block} />}
      {block.kind === "solutions" && <SolutionsBlock block={block} />}
    </Shell>
  );
}

export function WorksheetBlocks({
  blocks,
  focusMode,
  worksheet,
  activeTaskId,
  onTaskClick,
}: {
  blocks: WorksheetBlock[];
  focusMode: boolean;
  worksheet?: WorksheetRef | undefined;
  activeTaskId?: string | null | undefined;
  onTaskClick?: ((id: string) => void) | undefined;
}) {
  const [active, setActive] = useState(0);
  const taskNumbers = useMemo(() => {
    const map = new Map<string, number>();
    let next = 1;
    blocks.forEach((block) => {
      if (blockMinutes(block) > 0) {
        map.set(block.id, next);
        next += 1;
      }
    });
    return map;
  }, [blocks]);

  return (
    <div className="grid gap-5">
      {blocks.map((block, index) => {
        const taskNumber = taskNumbers.get(block.id);
        const isTask = taskNumber !== undefined;
        const taskActive = activeTaskId !== null && activeTaskId !== undefined && block.id === activeTaskId;
        const taskDimmed = activeTaskId != null && isTask && !taskActive;
        return (
          <div key={block.id} onMouseEnter={() => focusMode && setActive(index)} onFocusCapture={() => focusMode && setActive(index)}>
            <BlockRenderer
              block={block}
              dim={(focusMode && index !== active) || taskDimmed}
              active={taskActive}
              taskNumber={taskNumber}
              onSelect={isTask && onTaskClick ? () => onTaskClick(block.id) : undefined}
              worksheet={worksheet}
            />
          </div>
        );
      })}
    </div>
  );
}

export function ResetButton({ onReset }: { onReset: () => void }) {
  return (
    <Button variant="ghost" onClick={onReset}>
      <RefreshCw /> Reset page
    </Button>
  );
}
