import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, Heart, Lightbulb, RefreshCw, Save, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { removeSavedRag, writeSavedRag } from "@/lib/rag-saved";
import type { WorksheetBlock } from "@/lib/worksheet-types";

export type WorksheetRef = { id: string; title: string };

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

function EmbedBlock({ block }: { block: Extract<WorksheetBlock, { kind: "embed" }> }) {
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const [autoHeight, setAutoHeight] = useState(320);

  const doc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  :root { color-scheme: light; }
  html, body { margin:0; padding:0; background:#EFE3C2; color:#123524;
    font-family: Figtree, ui-sans-serif, system-ui, sans-serif; line-height:1.6; }
  body { padding:16px; }
  a { color:#BF5600; }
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
      {block.title && <h2 className="font-display text-2xl font-bold">{block.title}</h2>}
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
  { key: "red", label: "Not yet", classes: "border-rose-300 bg-rose-100 text-rose-900" },
  { key: "amber", label: "Getting there", classes: "border-amber-300 bg-amber-100 text-amber-900" },
  { key: "green", label: "Feeling good", classes: "border-emerald-300 bg-emerald-100 text-emerald-900" },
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
      {block.title && <h2 className="font-display text-2xl font-bold">{block.title}</h2>}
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

export function BlockRenderer({ block, dim, worksheet }: { block: WorksheetBlock; dim?: boolean | undefined; worksheet?: WorksheetRef | undefined }) {
  return (
    <Shell dim={dim}>
      {block.kind === "concept" && <ConceptBlock block={block} />}
      {block.kind === "reveal" && <RevealBlock block={block} />}
      {block.kind === "selfcheck" && <SelfCheckBlock block={block} />}
      {block.kind === "flashcards" && <FlashcardBlock block={block} />}
      {block.kind === "download" && <DownloadBlock block={block} />}
      {block.kind === "embed" && <EmbedBlock block={block} />}
      {block.kind === "rag" && <RagBlock block={block} worksheet={worksheet} />}
    </Shell>
  );
}

export function WorksheetBlocks({ blocks, focusMode, worksheet }: { blocks: WorksheetBlock[]; focusMode: boolean; worksheet?: WorksheetRef | undefined }) {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-5">
      {blocks.map((block, index) => (
        <div key={block.id} onMouseEnter={() => focusMode && setActive(index)} onFocusCapture={() => focusMode && setActive(index)}>
          <BlockRenderer block={block} dim={focusMode && index !== active} worksheet={worksheet} />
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
