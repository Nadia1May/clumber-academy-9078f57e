import { useState } from "react";
import { ChevronDown, Download, Heart, Lightbulb, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { WorksheetBlock } from "@/lib/worksheet-types";

function Shell({ children, dim }: { children: React.ReactNode; dim?: boolean | undefined }) {
  return (
    <section
      className={`rounded-lg border border-primary/10 bg-card p-6 transition-opacity sm:p-8 ${dim ? "opacity-25" : "opacity-100"}`}
    >
      {children}
    </section>
  );
}

function ConceptBlock({ block }: { block: Extract<WorksheetBlock, { kind: "concept" }> }) {
  return (
    <>
      {block.title && <h2 className="font-display text-2xl font-bold">{block.title}</h2>}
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
      {block.title && <h2 className="font-display text-2xl font-bold">{block.title}</h2>}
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
      <h2 className="mt-3 font-display text-2xl font-bold">{block.question}</h2>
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
      {block.title && <h2 className="font-display text-2xl font-bold">{block.title}</h2>}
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
            <span className="mt-2 block font-semibold">{flipped.includes(index) ? card.definition : card.term}</span>
          </button>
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
        <h2 className="mt-2 font-display text-2xl font-bold">{block.title}</h2>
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

export function BlockRenderer({ block, dim }: { block: WorksheetBlock; dim?: boolean | undefined }) {
  return (
    <Shell dim={dim}>
      {block.kind === "concept" && <ConceptBlock block={block} />}
      {block.kind === "reveal" && <RevealBlock block={block} />}
      {block.kind === "selfcheck" && <SelfCheckBlock block={block} />}
      {block.kind === "flashcards" && <FlashcardBlock block={block} />}
      {block.kind === "download" && <DownloadBlock block={block} />}
    </Shell>
  );
}

export function WorksheetBlocks({ blocks, focusMode }: { blocks: WorksheetBlock[]; focusMode: boolean }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-5">
      {blocks.map((block, index) => (
        <div key={block.id} onMouseEnter={() => focusMode && setActive(index)} onFocusCapture={() => focusMode && setActive(index)}>
          <BlockRenderer block={block} dim={focusMode && index !== active} />
        </div>
      ))}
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
