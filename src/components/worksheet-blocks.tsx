import { useEffect, useMemo, useRef, useState } from "react";
import { RichText } from "@/components/rich-text";
import { hasReadingHtml, lessonReadingHtml, lessonTableHtml, splitConceptReading, tablePictureIndices } from "@/lib/lesson-table";
import { pictureLayoutClass, type PictureAlign as PictureAlignOf, type PictureSize as PictureSizeOf } from "@/lib/picture-layout";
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
import { Textarea } from "@/components/ui/textarea";
import { keepReferenceVisible } from "@/lib/worksheet-focus";
import { removeSavedRag, writeSavedRag } from "@/lib/rag-saved";
import { blockMinutes, isReadingBlock, type WorksheetBlock } from "@/lib/worksheet-types";
import { labelledPinIndices, markLabels } from "@/lib/diagram-labelling";
import { scaledMinutes, type ExtraTime } from "@/lib/student-profile";
import { useQuery } from "@tanstack/react-query";
import { listPublishedRevisionCards } from "@/lib/revision-cards.functions";
import { LessonCardDeck } from "@/components/revision-cards-panel";
import { ReasoningActivity } from "@/components/reasoning-activities";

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

function TaskBadge({ number, minutes, reading }: { number?: number | undefined; minutes: number | null; reading?: boolean }) {
  const label = minutes === null ? "your own pace" : minutes < 1 ? `${Math.round(minutes * 60)} seconds` : `${minutes} min`;
  return (
    <p className="mb-3 inline-flex flex-wrap items-center gap-2 rounded-full border border-secondary/40 bg-secondary/10 px-3 py-1 text-sm font-semibold text-secondary">
      {reading ? `Read and explore · about ${label}, no timer` : `Task ${number} · ${label}`}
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

/** Reading text is shown as HTML when it holds HTML tags; older plain-text lessons keep their light markers. */
function ReadingText({ text, className }: { text: string; className: string }) {
  return hasReadingHtml(text)
    ? <div className={`lesson-html ${className}`} dangerouslySetInnerHTML={{ __html: lessonReadingHtml(text) }} />
    : <RichText className={className} text={text} />;
}

function ConceptBlock({ block }: { block: Extract<WorksheetBlock, { kind: "concept" }> }) {
  const images = block.images ?? [];
  const segments = splitConceptReading(block.text ?? "");
  const placed = new Set(segments.flatMap((segment) => segment.type === "picture" ? [segment.index] : segment.type === "table" ? tablePictureIndices(segment.html) : []));
  const pictureClass = (picture: { size?: PictureSizeOf; align?: PictureAlignOf }) => `mt-5 rounded-lg border border-primary/10 ${pictureLayoutClass(picture.size, picture.align)}`;
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      {segments.map((segment, i) => {
        if (segment.type === "table") return <div key={i} className="lesson-table mt-4 w-full" tabIndex={0} role="region" aria-label="Table, slide sideways to see every column" dangerouslySetInnerHTML={{ __html: lessonTableHtml(segment.html, images) }} />;
        if (segment.type === "text") return <ReadingText key={i} className="mt-3 max-w-2xl leading-relaxed text-foreground/85" text={segment.text} />;
        const picture = images[segment.index];
        return picture?.src ? <img key={i} src={picture.src} alt={picture.alt} loading="lazy" className={pictureClass(picture)} /> : null;
      })}
      {images.map((picture, i) => picture.src && !placed.has(i) ? <img key={`extra-${i}`} src={picture.src} alt={picture.alt} loading="lazy" className={pictureClass(picture)} /> : null)}
      {block.image && (
        <img src={block.image} alt={block.image_alt ?? ""} className="mt-5 max-h-96 w-auto max-w-full rounded-lg border border-primary/10 object-contain" />
      )}
      {block.callout && (
        <div className="mt-5 flex gap-3 rounded-lg border border-secondary/30 bg-secondary/10 p-4">
          <Sparkles className="mt-0.5 size-5 shrink-0 text-secondary" />
          <ReadingText className="" text={block.callout} />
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
              <RichText className="border-t border-primary/10 px-4 py-4 leading-relaxed" text={step.text} />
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
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState<number[]>([]);
  const toggleFound = (index: number) =>
    setFound((current) => (current.includes(index) ? current.filter((i) => i !== index) : [...current, index]));
  const toggleHint = (index: number) =>
    setHints((current) => (current.includes(index) ? current.filter((i) => i !== index) : [...current, index]));
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      <p className="mt-3 max-w-2xl leading-relaxed text-foreground">
        Look back at the reading and diagrams above to find each answer. Write a short note or a few keywords, then check your answer. This is not a memory test, you can look back as often as you like.
      </p>
      {block.intro && <RichText className="mt-3 max-w-2xl leading-relaxed text-foreground/85" text={block.intro} />}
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
                <label htmlFor={`${block.id}-note-${index}`} className="font-medium">{item.text}</label>
                <div className="flex flex-wrap gap-2">
                  {item.hint && (
                    <Button variant="outline" size="sm" aria-expanded={hints.includes(index)} onClick={() => toggleHint(index)}>
                      <Lightbulb /> {hints.includes(index) ? "Hide hint" : "Hint"}
                    </Button>
                  )}
                </div>
              </div>
              {item.hint && hints.includes(index) && (
                <p className="mt-2 border-t border-primary/10 pt-2 text-sm text-muted-foreground">{item.hint}</p>
              )}
              <Textarea
                id={`${block.id}-note-${index}`}
                className="mt-3 min-h-24"
                rows={3}
                placeholder="Your answer or keywords (optional)"
                value={notes[index] ?? ""}
                onChange={(event) => setNotes((current) => ({ ...current, [index]: event.target.value }))}
              />
              <Button variant="outline" size="sm" className="mt-3" aria-expanded={revealed.includes(index)} onClick={() => setRevealed((current) => current.includes(index) ? current.filter((i) => i !== index) : [...current, index])}>
                {revealed.includes(index) ? "Hide self-check" : item.answer?.trim() ? "Check answer" : "Self-check with the reading"}
              </Button>
              {revealed.includes(index) && (
                <div className="mt-3 border-t border-primary/20 pt-3" aria-live="polite">
                  {item.answer?.trim() ? (
                    <>
                      <p className="font-semibold text-primary">Model answer</p>
                      <RichText className="mt-2 leading-relaxed text-primary" text={item.answer} />
                      <p className="mt-2 text-sm text-muted-foreground">Your words can be different. Check that you have the same scientific idea, and edit your note if you need to.</p>
                    </>
                  ) : (
                    <p className="leading-relaxed">Look back at the reading or diagram and compare your note with the fact you found. You can use the hint to find the right part. There is no model answer for this question yet.</p>
                  )}
                  <Button variant={isFound ? "brand" : "outline"} size="sm" className="mt-3" aria-pressed={isFound} onClick={() => toggleFound(index)}>
                    {isFound ? "Answer checked" : "I've checked my answer"}
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">{found.length} of {block.items.length} answers checked</p>
      {found.length === block.items.length && block.items.length > 0 && (
        <p aria-live="polite" className="mt-4 rounded-lg border border-primary/20 bg-primary/10 p-4 font-medium">
          You have checked every answer. Take a breath before the next task.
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
      {block.text && <RichText className="mx-auto mt-3 max-w-md leading-relaxed text-foreground/85" text={block.text} />}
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
  // Keep the hash an unsigned 32-bit integer so indices are never negative or fractional.
  let h = 2166136261;
  for (const char of seed) h = Math.imul(h ^ char.charCodeAt(0), 16777619) >>> 0;
  const order = Array.from({ length }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i -= 1) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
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
          <RichText className="mt-2 leading-relaxed" text={block.scenario} />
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
              <RichText className="mt-3 border-t border-primary/10 pt-3 text-sm leading-relaxed" text={question.answer} />
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function ExamBlock({ block }: { block: Extract<WorksheetBlock, { kind: "exam" }> }) {
  const [hints, setHints] = useState<number[]>([]);
  const [schemes, setSchemes] = useState<number[]>([]);
  const toggle = (list: number[], setter: (next: number[]) => void, index: number) =>
    setter(list.includes(index) ? list.filter((i) => i !== index) : [...list, index]);
  const total = block.questions.reduce((sum, q) => sum + q.marks, 0);
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      <p className="mt-2 text-sm text-muted-foreground">Have a go on paper first, then open the mark scheme to check. {total > 0 && `${total} marks in total.`}</p>
      <div className="mt-5 grid gap-3">
        {block.questions.map((question, index) => (
          <div key={index} className="rounded-lg border border-primary/10 bg-background p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex gap-3"><span className="font-display font-bold text-secondary">{index + 1}.</span><RichText className="leading-relaxed" text={question.text} /></div>
              <span className="shrink-0 rounded-full border border-primary/15 px-2 py-0.5 text-sm">{question.marks} {question.marks === 1 ? "mark" : "marks"}</span>
            </div>
            {question.image && <img src={question.image} alt="" className="mt-3 max-h-72 max-w-full rounded-lg object-contain" />}
            <div className="mt-3 flex flex-wrap gap-2">
              {question.hint && (
                <Button variant="ghost" size="sm" onClick={() => toggle(hints, setHints, index)}>
                  <Lightbulb /> {hints.includes(index) ? "Hide hint" : "Need a hint?"}
                </Button>
              )}
              {question.markscheme && (
                <Button variant="ghost" size="sm" onClick={() => toggle(schemes, setSchemes, index)}>
                  <ChevronDown /> {schemes.includes(index) ? "Hide the mark scheme" : "Show the mark scheme"}
                </Button>
              )}
            </div>
            {question.hint && hints.includes(index) && <p className="mt-3 border-t border-primary/10 pt-3 text-sm text-muted-foreground">{question.hint}</p>}
            {question.markscheme && schemes.includes(index) && (
              <div className="mt-3 border-t border-primary/10 pt-3"><p className="text-sm font-semibold">Mark scheme</p><RichText className="mt-1 text-sm leading-relaxed" text={question.markscheme} /></div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function LinkedCardsBlock({ block }: { block: Extract<WorksheetBlock, { kind: "linkedcards" }> }) {
  const { data, isLoading } = useQuery({ queryKey: ["revision-cards", "published"], queryFn: () => listPublishedRevisionCards() });
  const cards = (data ?? []).filter((c) => block.card_ids.includes(c.id)).sort((a, b) => block.card_ids.indexOf(a.id) - block.card_ids.indexOf(b.id));
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      {block.intro && <RichText className="mt-2 text-muted-foreground" text={block.intro} />}
      {isLoading ? <p className="mt-4 text-sm text-muted-foreground">Loading your cards…</p> : cards.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">No cards linked yet.</p> : <LessonCardDeck cards={cards} />}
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
              <RichText className="border-t border-primary/10 px-4 py-4 leading-relaxed" text={item.text} />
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

type AnnotatorData = Extract<WorksheetBlock, { kind: "annotator" }>;

function AnnotatorBlock({ block }: { block: AnnotatorData }) {
  const [view, setView] = useState<"explore" | "label">(block.mode === "label" ? "label" : "explore");
  const showing = block.mode === "both" ? view : block.mode;
  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      {block.mode === "both" && (
        <div role="group" aria-label="Choose how to use this diagram" className="mt-4 flex flex-wrap gap-2">
          {(
            [
              ["explore", "Explore the labels"],
              ["label", "Label it yourself"],
            ] as const
          ).map(([value, text]) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              onClick={() => setView(value)}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition-colors ${
                view === value
                  ? "border-secondary bg-secondary text-secondary-foreground"
                  : "border-primary/30 bg-card text-foreground hover:bg-primary/10"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      )}
      {showing === "label" ? <AnnotatorLabel block={block} /> : <AnnotatorExplore block={block} />}
    </>
  );
}

function AnnotatorLabel({ block }: { block: AnnotatorData }) {
  const pinIndices = useMemo(() => labelledPinIndices(block.pins), [block.pins]);
  const bankOrder = useMemo(
    () => seededOrder(`${block.id}-labels`, pinIndices.length).map((position) => pinIndices[position]!),
    [block.id, pinIndices],
  );
  const [placed, setPlaced] = useState<Record<number, number>>({});
  const [locked, setLocked] = useState<number[]>([]);
  const [activePin, setActivePin] = useState<number | null>(null);
  const [activeLabel, setActiveLabel] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");

  const usedLabels = Object.values(placed);
  const allPlaced = pinIndices.length > 0 && pinIndices.every((pinIndex) => pinIndex in placed);
  const allCorrect = pinIndices.length > 0 && locked.length === pinIndices.length;

  const place = (pinIndex: number, labelIndex: number) => {
    setPlaced((current) => {
      const next: Record<number, number> = {};
      for (const [key, value] of Object.entries(current)) {
        if (value !== labelIndex) next[Number(key)] = value;
      }
      next[pinIndex] = labelIndex;
      return next;
    });
    setActivePin(null);
    setActiveLabel(null);
    setFeedback("");
  };

  const tapPin = (pinIndex: number) => {
    if (locked.includes(pinIndex)) return;
    if (activeLabel !== null) place(pinIndex, activeLabel);
    else setActivePin(activePin === pinIndex ? null : pinIndex);
  };

  const tapLabel = (labelIndex: number) => {
    if (activePin !== null) place(activePin, labelIndex);
    else setActiveLabel(activeLabel === labelIndex ? null : labelIndex);
  };

  const check = () => {
    const { correct, retry } = markLabels(block.pins, placed);
    setLocked(correct);
    setPlaced((current) => {
      const next = { ...current };
      for (const pinIndex of retry) delete next[pinIndex];
      return next;
    });
    setFeedback(
      retry.length === 0
        ? "Every label is in the right place, lovely work."
        : `${correct.length} of ${pinIndices.length} in the right place. The others are back in the word bank, have another go when you are ready.`,
    );
  };

  const startAgain = () => {
    setPlaced({});
    setLocked([]);
    setActivePin(null);
    setActiveLabel(null);
    setFeedback("");
  };

  if (!block.image) return <p className="mt-4 text-sm text-muted-foreground">This diagram has not been added yet.</p>;

  const pinTone = (pinIndex: number) => {
    if (locked.includes(pinIndex)) return "border-primary bg-primary text-primary-foreground";
    if (pinIndex in placed) return "border-primary bg-card text-foreground";
    return "border-secondary bg-secondary text-secondary-foreground hover:bg-secondary/90";
  };

  return (
    <>
      <p className="mt-2 text-sm text-muted-foreground">
        {(block.mode === "label" && block.intro) ||
          "Tap a numbered pin, then tap its name in the word bank. Take your time, you can change any label before you check."}
      </p>
      <div className="relative mt-5 inline-block max-w-full">
        <img
          src={block.image}
          alt={block.title || "Diagram to label"}
          className="max-h-[70vh] w-auto max-w-full rounded-lg border border-primary/10"
        />
        {pinIndices.map((pinIndex) => {
          const pin = block.pins[pinIndex]!;
          const chosen = placed[pinIndex];
          const chosenText = chosen === undefined ? "" : block.pins[chosen]?.label ?? "";
          return (
            <button
              key={pinIndex}
              type="button"
              aria-pressed={activePin === pinIndex}
              aria-label={`Pin ${pinIndex + 1}${chosenText ? `, labelled ${chosenText}` : ", not labelled yet"}`}
              onClick={() => tapPin(pinIndex)}
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              className={`absolute z-10 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-sm font-bold shadow-sm transition-colors ${pinTone(
                pinIndex,
              )} ${activePin === pinIndex ? "ring-3 ring-ring ring-offset-2 ring-offset-background" : ""}`}
            >
              {pinIndex + 1}
            </button>
          );
        })}
      </div>

      {!allCorrect && (
        <div className="mt-5">
          <h3 className="font-display font-bold">Word bank</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {bankOrder
              .filter((labelIndex) => !usedLabels.includes(labelIndex))
              .map((labelIndex) => (
                <button
                  key={labelIndex}
                  type="button"
                  aria-pressed={activeLabel === labelIndex}
                  onClick={() => tapLabel(labelIndex)}
                  className={`min-h-11 rounded-full border px-4 font-semibold transition-colors ${
                    activeLabel === labelIndex
                      ? "border-secondary bg-secondary text-secondary-foreground"
                      : "border-primary/30 bg-card text-foreground hover:bg-primary/10"
                  }`}
                >
                  {block.pins[labelIndex]!.label}
                </button>
              ))}
          </div>
        </div>
      )}

      <ol className="mt-5 grid gap-2 sm:grid-cols-2">
        {pinIndices.map((pinIndex) => {
          const chosen = placed[pinIndex];
          const chosenText = chosen === undefined ? "" : block.pins[chosen]?.label ?? "";
          const isLocked = locked.includes(pinIndex);
          const note = block.pins[pinIndex]!.note;
          return (
            <li key={pinIndex}>
              <button
                type="button"
                disabled={isLocked}
                aria-pressed={activePin === pinIndex}
                onClick={() => tapPin(pinIndex)}
                className={`grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                  isLocked
                    ? "border-primary/30 bg-primary/10"
                    : activePin === pinIndex
                      ? "border-secondary bg-card ring-3 ring-ring"
                      : "border-primary/15 bg-card hover:bg-primary/10"
                }`}
              >
                <span className={`flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${pinTone(pinIndex)}`}>
                  {pinIndex + 1}
                </span>
                <span className="min-w-0">
                  {chosenText ? (
                    <span className="font-semibold">{chosenText}</span>
                  ) : (
                    <span className="text-sm text-muted-foreground">Not labelled yet</span>
                  )}
                  {isLocked && <span className="ml-2 text-sm text-foreground/85">Correct</span>}
                </span>
              </button>
              {isLocked && note && <RichText className="mt-1 px-3 text-sm text-foreground/85" text={note} />}
            </li>
          );
        })}
      </ol>

      {feedback && (
        <p aria-live="polite" className="mt-4 rounded-lg border border-primary/20 bg-primary/10 p-4 font-medium">
          {feedback}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!allCorrect && (
          <Button variant="brand" onClick={check} disabled={!allPlaced}>
            Check my labels
          </Button>
        )}
        {(usedLabels.length > 0 || locked.length > 0) && (
          <Button variant="ghost" onClick={startAgain}>
            <RefreshCw /> Start again
          </Button>
        )}
        {!allPlaced && !allCorrect && (
          <span className="text-sm text-muted-foreground">Label every pin, then check them together.</span>
        )}
      </div>
    </>
  );
}

function AnnotatorExplore({ block }: { block: AnnotatorData }) {
  const [openPin, setOpenPin] = useState<number | null>(null);
  const [revealed, setRevealed] = useState<number[]>([]);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Tapping anywhere off the diagram, or pressing Escape, puts the open label away.
  useEffect(() => {
    if (openPin === null) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && stageRef.current?.contains(target)) return;
      setOpenPin(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenPin(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openPin]);

  return (
    <>
      <p className="mt-2 text-sm text-muted-foreground">
        {block.intro || "Tap each numbered pin on the diagram to reveal its label. Take them in any order."}
      </p>
      {block.image ? (
        <div ref={stageRef} className="relative mt-5 inline-block max-w-full">
          <img
            src={block.image}
            alt={block.title || "Diagram to label"}
            className="max-h-[70vh] w-auto max-w-full rounded-lg border border-primary/10"
          />
          {block.pins.map((p, index) => {
            const isOpen = openPin === index;
            const placeLeft = p.x > 55;
            const placeAbove = p.y > 65;
            const placeBelow = p.y < 25;
            return (
              <div
                key={index}
                className={`absolute -translate-x-1/2 -translate-y-1/2 ${isOpen ? "z-30" : "z-10"}`}
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-label={`Pin ${index + 1}${revealed.includes(index) ? `, ${p.label}` : ""}`}
                  onClick={() => {
                    setOpenPin(isOpen ? null : index);
                    setRevealed((current) => (current.includes(index) ? current : [...current, index]));
                  }}
                  className={`flex size-9 items-center justify-center rounded-full border text-sm font-bold shadow-sm transition-colors ${
                    revealed.includes(index)
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-secondary bg-secondary text-secondary-foreground hover:bg-secondary/90"
                  }`}
                >
                  {index + 1}
                </button>
                {isOpen && (
                  <div
                    role="status"
                    className={`absolute z-40 w-52 max-w-[60vw] rounded-lg border border-primary/15 bg-card p-3 text-left shadow-card ${
                      placeLeft ? "right-full mr-3" : "left-full ml-3"
                    } ${placeAbove ? "bottom-0" : placeBelow ? "top-0" : "top-1/2 -translate-y-1/2"}`}
                  >
                    <p className="font-semibold">{p.label || `Pin ${index + 1}`}</p>
                    {p.note && <RichText className="mt-1 text-sm text-foreground/85" text={p.note} />}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 text-sm text-muted-foreground">This diagram has not been added yet.</p>
      )}
      {block.pins.length > 0 && revealed.length === block.pins.length && (
        <p aria-live="polite" className="mt-4 rounded-lg border border-primary/20 bg-primary/10 p-4 font-medium">
          Every label revealed, lovely exploring.
        </p>
      )}
    </>
  );
}

function CategorySortBlock({ block }: { block: Extract<WorksheetBlock, { kind: "categorysort" }> }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [placed, setPlaced] = useState<Record<number, number>>({});
  const [missed, setMissed] = useState(false);
  const itemOrder = useMemo(() => seededOrder(`${block.id}-items`, block.items.length), [block.id, block.items.length]);
  const allDone = block.items.length > 0 && Object.keys(placed).length === block.items.length;

  const pickBin = (binIndex: number) => {
    if (selected === null) return;
    if (block.items[selected]!.bin === binIndex) {
      setPlaced((current) => ({ ...current, [selected]: binIndex }));
      setMissed(false);
    } else {
      setMissed(true);
    }
    setSelected(null);
  };

  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      <p className="mt-2 text-sm text-muted-foreground">
        {block.intro || "Tap an item, then tap the group it belongs to. There is no penalty for trying."}
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {itemOrder.map((itemIndex) => {
          const item = block.items[itemIndex];
          if (!item || itemIndex in placed) return null;
          return (
            <button
              key={itemIndex}
              type="button"
              onClick={() => setSelected(selected === itemIndex ? null : itemIndex)}
              aria-pressed={selected === itemIndex}
              className={`flex min-h-14 items-center justify-center rounded-lg border px-4 py-3 text-center font-semibold transition-colors ${
                selected === itemIndex ? "border-secondary bg-secondary/15" : "border-primary/15 bg-background hover:border-primary/40"
              }`}
            >
              {item.image ? <BlockImage src={item.image} alt={item.text || "Sort item"} /> : item.text}
            </button>
          );
        })}
      </div>
      <div className={`mt-5 grid gap-3 ${block.bins.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {block.bins.map((bin, binIndex) => (
          <div key={binIndex} className="rounded-lg border border-primary/10 bg-background p-4">
            <button
              type="button"
              onClick={() => pickBin(binIndex)}
              className={`min-h-12 w-full rounded-lg border px-3 py-2 text-center font-semibold transition-colors ${
                selected !== null ? "border-secondary bg-secondary/10 hover:bg-secondary/20" : "border-primary/15 bg-card"
              }`}
            >
              {bin.name || `Group ${binIndex + 1}`}
            </button>
            <div className="mt-3 grid gap-2">
              {Object.entries(placed)
                .filter(([, b]) => b === binIndex)
                .map(([itemIndex]) => {
                  const item = block.items[Number(itemIndex)];
                  if (!item) return null;
                  return (
                    <p key={itemIndex} className="rounded-lg border border-primary/20 bg-primary/10 px-3 py-2 text-sm">
                      {item.text || "Image card"}
                    </p>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
      {missed && (
        <p aria-live="polite" className="mt-4 rounded-lg border border-secondary/30 bg-secondary/10 p-3 text-sm">
          Not that group, no penalty. Have another think and try a different one.
        </p>
      )}
      {allDone && (
        <p aria-live="polite" className="mt-4 rounded-lg border border-primary/20 bg-primary/10 p-4 font-medium">
          Everything sorted into the right groups, brilliant.
        </p>
      )}
    </>
  );
}

function SequenceBlock({ block }: { block: Extract<WorksheetBlock, { kind: "sequence" }> }) {
  const [placement, setPlacement] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const order = useMemo(() => seededOrder(`${block.id}-seq`, block.items.length), [block.id, block.items.length]);
  const placedCount = Object.keys(placement).length;
  const allPlaced = block.items.length > 0 && placedCount === block.items.length;
  const correctCount = block.items.filter((_, index) => placement[index] === index + 1).length;
  const allCorrect = allPlaced && correctCount === block.items.length;

  const tap = (itemIndex: number) => {
    setChecked(false);
    setPlacement((current) => {
      if (itemIndex in current) {
        const next = { ...current };
        delete next[itemIndex];
        return next;
      }
      const used = Object.values(current);
      let position = 1;
      while (used.includes(position)) position += 1;
      return { ...current, [itemIndex]: position };
    });
  };

  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      <p className="mt-2 text-sm text-muted-foreground">
        {block.intro || "Tap the cards in the order you think they happen. Tap a numbered card again to change your mind."}
      </p>
      <div className="mt-5 grid gap-3">
        {order.map((itemIndex) => {
          const position = placement[itemIndex];
          return (
            <button
              key={itemIndex}
              type="button"
              onClick={() => tap(itemIndex)}
              className={`flex min-h-14 items-center gap-4 rounded-lg border px-4 py-3 text-left transition-colors ${
                position !== undefined
                  ? checked && position === itemIndex + 1
                    ? "border-primary/40 bg-primary/10"
                    : "border-secondary/40 bg-secondary/10"
                  : "border-primary/15 bg-background hover:border-primary/40"
              }`}
            >
              <span
                className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${
                  position !== undefined ? "border-secondary bg-secondary text-secondary-foreground" : "border-primary/20 text-muted-foreground"
                }`}
              >
                {position ?? "·"}
              </span>
              <span className="font-medium">{block.items[itemIndex]!.text}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button variant="brand" disabled={!allPlaced} onClick={() => setChecked(true)}>
          Check my order
        </Button>
        {checked && !allCorrect && (
          <Button variant="ghost" onClick={() => { setPlacement({}); setChecked(false); }}>
            <RefreshCw /> Start the order again
          </Button>
        )}
      </div>
      {checked && (
        <p
          aria-live="polite"
          className={`mt-4 rounded-lg border p-4 font-medium ${
            allCorrect ? "border-primary/20 bg-primary/10" : "border-secondary/30 bg-secondary/10"
          }`}
        >
          {allCorrect
            ? "That is exactly the right order, well done."
            : `${correctCount} of ${block.items.length} in the right place. No penalty, adjust and check again whenever you like.`}
        </p>
      )}
    </>
  );
}

const normaliseWord = (word: string) => word.toLowerCase().replace(/[^a-z0-9-]/g, "");

function WordTapBlock({ block }: { block: Extract<WorksheetBlock, { kind: "wordtap" }> }) {
  const [tapped, setTapped] = useState<Record<number, number[]>>({});
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  const [placements, setPlacements] = useState<Record<number, Record<number, string>>>({});
  const [missed, setMissed] = useState(false);

  if (block.mode === "gap") {
    const allAnswers = block.sentences.flatMap((sentence) => sentence.targets);
    const bankWords = block.bank.length ? block.bank : allAnswers;
    const bankOrder = seededOrder(`${block.id}-bank`, bankWords.length);
    const usedWords = Object.values(placements).flatMap((sentence) => Object.values(sentence));
    const totalBlanks = allAnswers.length;
    const filledBlanks = usedWords.length;
    const allFilled = totalBlanks > 0 && filledBlanks === totalBlanks;

    const placeWord = (sentenceIndex: number, blankIndex: number) => {
      const existing = placements[sentenceIndex]?.[blankIndex];
      if (existing) {
        setPlacements((current) => {
          const next = { ...current, [sentenceIndex]: { ...current[sentenceIndex] } };
          delete next[sentenceIndex]![blankIndex];
          return next;
        });
        return;
      }
      if (selectedWord === null) return;
      if (block.sentences[sentenceIndex]!.targets[blankIndex] === selectedWord) {
        setPlacements((current) => ({
          ...current,
          [sentenceIndex]: { ...current[sentenceIndex], [blankIndex]: selectedWord },
        }));
        setMissed(false);
      } else {
        setMissed(true);
      }
      setSelectedWord(null);
    };

    return (
      <>
        {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
        <p className="mt-2 text-sm text-muted-foreground">
          {block.intro || "Tap a word from the bank, then tap the gap where it belongs. Tap a placed word to move it back."}
        </p>
        <div className="mt-5 grid gap-4">
          {block.sentences.map((sentence, sentenceIndex) => {
            const parts = sentence.text.split("___");
            return (
              <p key={sentenceIndex} className="rounded-lg border border-primary/10 bg-background p-4 leading-loose">
                {parts.map((part, partIndex) => (
                  <span key={partIndex}>
                    {part}
                    {partIndex < parts.length - 1 && (
                      <button
                        type="button"
                        onClick={() => placeWord(sentenceIndex, partIndex)}
                        className={`mx-1 inline-flex min-h-11 min-w-20 items-center justify-center rounded-lg border px-3 align-middle font-semibold transition-colors ${
                          placements[sentenceIndex]?.[partIndex]
                            ? "border-primary/40 bg-primary/10"
                            : selectedWord !== null
                              ? "border-dashed border-secondary bg-secondary/10 hover:bg-secondary/20"
                              : "border-dashed border-primary/30 bg-card"
                        }`}
                      >
                        {placements[sentenceIndex]?.[partIndex] ?? "gap"}
                      </button>
                    )}
                  </span>
                ))}
              </p>
            );
          })}
        </div>
        <div className="mt-5 rounded-lg border border-primary/10 bg-background p-4">
          <p className="text-sm font-semibold">Word bank</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {bankOrder.map((bankIndex) => {
              const word = bankWords[bankIndex]!;
              const usedCount = usedWords.filter((used) => used === word).length;
              const availableCount = bankWords.filter((candidate) => candidate === word).length;
              if (usedCount >= availableCount) return null;
              return (
                <button
                  key={bankIndex}
                  type="button"
                  aria-pressed={selectedWord === word}
                  onClick={() => setSelectedWord(selectedWord === word ? null : word)}
                  className={`min-h-11 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                    selectedWord === word ? "border-secondary bg-secondary/15" : "border-primary/15 bg-card hover:border-primary/40"
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>
        </div>
        {missed && (
          <p aria-live="polite" className="mt-4 rounded-lg border border-secondary/30 bg-secondary/10 p-3 text-sm">
            That word belongs somewhere else, no penalty. Try a different gap.
          </p>
        )}
        {allFilled && (
          <p aria-live="polite" className="mt-4 rounded-lg border border-primary/20 bg-primary/10 p-4 font-medium">
            Every gap filled correctly, lovely recall.
          </p>
        )}
      </>
    );
  }

  const totalTargets = block.sentences.reduce((sum, sentence) => sum + sentence.targets.length, 0);
  const foundCount = block.sentences.reduce(
    (sum, sentence, sentenceIndex) =>
      sum +
      (tapped[sentenceIndex] ?? []).filter((wordIndex) =>
        sentence.targets.some((target) => normaliseWord(target) === normaliseWord(sentence.text.split(/\s+/)[wordIndex] ?? "")),
      ).length,
    0,
  );

  return (
    <>
      {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
      <p className="mt-2 text-sm text-muted-foreground">
        {block.intro || "Tap the key words hiding in each sentence. There is no penalty for a wrong tap."}
      </p>
      <div className="mt-5 grid gap-4">
        {block.sentences.map((sentence, sentenceIndex) => (
          <p key={sentenceIndex} className="rounded-lg border border-primary/10 bg-background p-4 leading-loose">
            {sentence.text.split(/\s+/).map((word, wordIndex) => {
              const isTapped = (tapped[sentenceIndex] ?? []).includes(wordIndex);
              const isTarget = sentence.targets.some((target) => normaliseWord(target) === normaliseWord(word));
              return (
                <button
                  key={wordIndex}
                  type="button"
                  onClick={() =>
                    setTapped((current) => ({
                      ...current,
                      [sentenceIndex]: (current[sentenceIndex] ?? []).includes(wordIndex)
                        ? current[sentenceIndex]!
                        : [...(current[sentenceIndex] ?? []), wordIndex],
                    }))
                  }
                  className={`mx-0.5 inline-flex min-h-11 items-center rounded-lg border px-2 align-middle transition-colors ${
                    isTapped
                      ? isTarget
                        ? "border-primary/40 bg-primary/15 font-semibold"
                        : "border-transparent bg-secondary/10"
                      : "border-transparent hover:bg-primary/5"
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </p>
        ))}
      </div>
      <p aria-live="polite" className="mt-4 text-sm text-muted-foreground">
        {foundCount} of {totalTargets} key words found
      </p>
      {totalTargets > 0 && foundCount === totalTargets && (
        <p aria-live="polite" className="mt-3 rounded-lg border border-primary/20 bg-primary/10 p-4 font-medium">
          Every key word found, sharp eyes.
        </p>
      )}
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
  extraTime = "none",
}: {
  block: WorksheetBlock;
  dim?: boolean | undefined;
  active?: boolean | undefined;
  taskNumber?: number | undefined;
  onSelect?: (() => void) | undefined;
  worksheet?: WorksheetRef | undefined;
  extraTime?: ExtraTime | undefined;
}) {
  const minutes = blockMinutes(block);
  const reading = isReadingBlock(block);
  return (
    <Shell dim={dim} active={active} onSelect={onSelect}>
      {minutes > 0 && reading && <TaskBadge reading minutes={extraTime === "self" ? null : minutes} />}
      {taskNumber !== undefined && minutes > 0 && !reading && <TaskBadge number={taskNumber} minutes={scaledMinutes(minutes, extraTime)} />}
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
      {block.kind === "annotator" && <AnnotatorBlock block={block} />}
      {block.kind === "categorysort" && <CategorySortBlock block={block} />}
      {block.kind === "sequence" && <SequenceBlock block={block} />}
      {block.kind === "wordtap" && <WordTapBlock block={block} />}
      {block.kind === "exam" && <ExamBlock block={block} />}
      {block.kind === "linkedcards" && <LinkedCardsBlock block={block} />}
      {(block.kind === "ripple" || block.kind === "mystery" || block.kind === "evaluaterank" || block.kind === "examiner") && <ReasoningActivity key={block.id} block={block} />}
    </Shell>
  );
}

export function WorksheetBlocks({
  blocks,
  focusMode,
  worksheet,
  activeTaskId,
  onTaskClick,
  extraTime = "none",
}: {
  blocks: WorksheetBlock[];
  focusMode: boolean;
  worksheet?: WorksheetRef | undefined;
  activeTaskId?: string | null | undefined;
  onTaskClick?: ((id: string) => void) | undefined;
  extraTime?: ExtraTime | undefined;
}) {
  const [active, setActive] = useState(0);
  const taskNumbers = useMemo(() => {
    const map = new Map<string, number>();
    let next = 1;
    blocks.forEach((block) => {
      if (blockMinutes(block) > 0 && !isReadingBlock(block)) {
        map.set(block.id, next);
        next += 1;
      }
    });
    return map;
  }, [blocks]);

  const selectedIndex = activeTaskId != null ? blocks.findIndex((block) => block.id === activeTaskId) : focusMode ? active : -1;

  return (
    <div className="grid gap-5">
      {blocks.map((block, index) => {
        const taskNumber = taskNumbers.get(block.id);
        const isTask = taskNumber !== undefined;
        const taskActive = activeTaskId !== null && activeTaskId !== undefined && block.id === activeTaskId;
        const taskDimmed = activeTaskId != null && isTask && !taskActive;
        const reference = keepReferenceVisible(blocks, index, selectedIndex);
        return (
          <div key={block.id} data-lesson-reading={isReadingBlock(block) ? true : undefined} className="scroll-mt-64" onMouseEnter={() => focusMode && setActive(index)} onFocusCapture={() => focusMode && setActive(index)}>
            <BlockRenderer
              block={block}
              dim={!reference && ((focusMode && index !== active) || taskDimmed)}
              active={taskActive}
              taskNumber={taskNumber}
              onSelect={isTask && onTaskClick ? () => onTaskClick(block.id) : undefined}
              worksheet={worksheet}
              extraTime={extraTime}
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
