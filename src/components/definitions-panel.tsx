import { useMemo, useState } from "react";
import { ChevronDown, Eye, EyeOff, RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

export type DefinitionPart =
  | string
  | {
      /** The missing keyword the student can tap to reveal */
      blank: string;
    };

export type DefinitionEntry = {
  id: string;
  unit: string;
  term: string;
  /** Split the definition into plain text strings and `{ blank: "keyword" }` objects */
  parts: DefinitionPart[];
};

/** Starter sample entries — replace or extend with your real course definitions */
export const SAMPLE_DEFINITIONS: DefinitionEntry[] = [
  {
    id: "def-diffusion",
    unit: "Cells and tissues",
    term: "Diffusion",
    parts: [
      "The net movement of particles from an area of ",
      { blank: "high" },
      " concentration to an area of ",
      { blank: "low" },
      " concentration down a concentration gradient.",
    ],
  },
  {
    id: "def-osmosis",
    unit: "Cells and tissues",
    term: "Osmosis",
    parts: [
      "The net movement of ",
      { blank: "water" },
      " molecules across a ",
      { blank: "partially permeable" },
      " membrane from a dilute solution to a more concentrated solution.",
    ],
  },
  {
    id: "def-active-transport",
    unit: "Cells and tissues",
    term: "Active transport",
    parts: [
      "The movement of particles against a concentration gradient, using ",
      { blank: "energy" },
      " released during ",
      { blank: "respiration" },
      ".",
    ],
  },
];

const blankKey = (entryId: string, partIndex: number) => `${entryId}:${partIndex}`;

export function DefinitionsPanel({
  entries = SAMPLE_DEFINITIONS,
}: {
  entries?: DefinitionEntry[];
}) {
  const [unit, setUnit] = useState("All units");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showWordBank, setShowWordBank] = useState(true);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const units = useMemo(
    () => [...new Set(entries.map((e) => e.unit).filter(Boolean))].sort(),
    [entries],
  );

  const visible = useMemo(
    () => (unit === "All units" ? entries : entries.filter((e) => e.unit === unit)),
    [entries, unit],
  );

  const allBlankKeys = useMemo(() => {
    const keys: string[] = [];
    for (const entry of visible) {
      entry.parts.forEach((part, idx) => {
        if (typeof part !== "string") keys.push(blankKey(entry.id, idx));
      });
    }
    return keys;
  }, [visible]);

  const wordBank = useMemo(() => {
    const words: string[] = [];
    for (const entry of visible) {
      for (const part of entry.parts) {
        if (typeof part !== "string") words.push(part.blank);
      }
    }
    // Simple deterministic alphabetical sort so it stays calm and predictable
    return [...new Set(words)].sort((a, b) => a.localeCompare(b));
  }, [visible]);

  const revealedCount = allBlankKeys.filter((k) => revealed[k]).length;
  const allRevealed = allBlankKeys.length > 0 && revealedCount === allBlankKeys.length;

  const toggleBlank = (key: string) => {
    setRevealed((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const revealAll = () => {
    const next: Record<string, boolean> = { ...revealed };
    for (const k of allBlankKeys) next[k] = true;
    setRevealed(next);
  };

  const hideAll = () => {
    const next: Record<string, boolean> = { ...revealed };
    for (const k of allBlankKeys) delete next[k];
    setRevealed(next);
  };

  return (
    <div className="space-y-4">
      {/* Compact menu bar matching Revision Cards */}
      <div className="rounded-2xl border border-primary/15 bg-card p-3.5 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-foreground">{unit}</span>
            <span className="text-muted-foreground tabular-nums">
              · {revealedCount} of {allBlankKeys.length} revealed
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="calm"
              size="sm"
              onClick={allRevealed ? hideAll : revealAll}
              className="gap-1.5"
            >
              {allRevealed ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              {allRevealed ? "Hide all" : "Reveal all"}
            </Button>

            <Button
              type="button"
              variant="calm"
              size="sm"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              className="gap-1.5"
            >
              <SlidersHorizontal className="size-3.5" />
              Definitions menu
              <ChevronDown className={`size-4 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
            </Button>
          </div>
        </div>

        {menuOpen && (
          <div className="mt-4 space-y-4 border-t border-primary/15 pt-4">
            {units.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Unit
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {["All units", ...units].map((u) => (
                    <Button
                      key={u}
                      size="sm"
                      variant={unit === u ? "default" : "ghost"}
                      aria-pressed={unit === u}
                      onClick={() => setUnit(u)}
                    >
                      {u}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-primary/10 pt-3">
              <p className="text-sm font-medium text-foreground">Show word bank above the chart</p>
              <Button
                type="button"
                size="sm"
                variant={showWordBank ? "default" : "ghost"}
                aria-pressed={showWordBank}
                onClick={() => setShowWordBank((v) => !v)}
              >
                {showWordBank ? "Word bank on" : "Word bank off"}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Optional Word Bank */}
      {showWordBank && wordBank.length > 0 && (
        <div className="rounded-2xl border border-primary/15 bg-[#EFE3C2]/55 px-4 py-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Word bank
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {wordBank.map((word) => (
              <span
                key={word}
                className="rounded-full border border-primary/15 bg-card px-3 py-1 text-sm font-medium text-foreground"
              >
                {word}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Two-column Definitions Chart */}
      {visible.length === 0 ? (
        <div className="rounded-2xl border border-primary/10 bg-chapter p-6 text-center text-muted-foreground">
          No definitions added for this unit yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-sm">
          <div className="hidden grid-cols-[1fr_2.2fr] border-b border-primary/15 bg-primary/5 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:grid">
            <span>Key term</span>
            <span>Definition (tap a gap to reveal)</span>
          </div>

          <ul className="divide-y divide-primary/10">
            {visible.map((entry) => (
              <li
                key={entry.id}
                className="grid gap-2 px-4 py-4 sm:grid-cols-[1fr_2.2fr] sm:items-start sm:gap-4 sm:px-5"
              >
                <div>
                  <p className="font-display font-bold text-[#123524]">{entry.term}</p>
                  {unit === "All units" && (
                    <span className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {entry.unit}
                    </span>
                  )}
                </div>

                <p className="leading-relaxed text-foreground">
                  {entry.parts.map((part, idx) => {
                    if (typeof part === "string") return <span key={idx}>{part}</span>;
                    const key = blankKey(entry.id, idx);
                    const isOpen = Boolean(revealed[key]);
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={isOpen}
                        onClick={() => toggleBlank(key)}
                        className={`mx-0.5 inline-flex min-w-20 items-center justify-center rounded-lg border px-2.5 py-0.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${
                          isOpen
                            ? "border-[#123524]/30 bg-[#123524]/10 text-[#123524]"
                            : "border-dashed border-[#BF5600]/60 bg-[#BF5600]/10 text-[#BF5600] hover:bg-[#BF5600]/20"
                        }`}
                      >
                        {isOpen ? part.blank : "Tap to reveal"}
                      </button>
                    );
                  })}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {revealedCount > 0 && (
        <div className="flex justify-end">
          <Button type="button" variant="ghost" size="sm" onClick={hideAll} className="gap-1.5">
            <RotateCcw className="size-3.5" />
            Reset blanks
          </Button>
        </div>
      )}
    </div>
  );
}
