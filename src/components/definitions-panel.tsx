import { useMemo, useState } from "react";
import { Check, ChevronDown, Eye, RotateCcw, SlidersHorizontal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export type DefinitionPart =
  | string
  | {
      blank: string;
    };

export type DefinitionItemType = "key_terms" | "missing_definition" | "gap_fill";

export type DefinitionEntry = {
  id: string;
  unit: string;
  /** "key_terms" = term + definition with missing key terms;
   *  "missing_definition" = term given, definition has blanks/prompt;
   *  "gap_fill" = standalone sentence/statement with blanks */
  kind?: DefinitionItemType;
  term: string;
  parts: DefinitionPart[];
};

export const SAMPLE_DEFINITIONS: DefinitionEntry[] = [
  {
    id: "def-diffusion",
    unit: "Cells and tissues",
    kind: "key_terms",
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
    kind: "missing_definition",
    term: "Osmosis",
    parts: [
      "The net movement of ",
      { blank: "water" },
      " molecules across a ",
      { blank: "partially permeable" },
      " membrane from a dilute to a more concentrated solution.",
    ],
  },
  {
    id: "def-active-transport",
    unit: "Cells and tissues",
    kind: "gap_fill",
    term: "Active transport",
    parts: [
      "Particles move against a concentration gradient using ",
      { blank: "energy" },
      " from ",
      { blank: "respiration" },
      ".",
    ],
  },
];

const blankKey = (entryId: string, partIndex: number) => `${entryId}:${partIndex}`;

const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const kindBadgeLabel: Record<DefinitionItemType, string> = {
  key_terms: "Key terms",
  missing_definition: "Definition",
  gap_fill: "Gap fill",
};

export function DefinitionsPanel({
  entries = SAMPLE_DEFINITIONS,
}: {
  entries?: DefinitionEntry[];
}) {
  const [unit, setUnit] = useState("All units");
  const [kindFilter, setKindFilter] = useState<"all" | DefinitionItemType>("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const [showWordBank, setShowWordBank] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, "ok" | "nudge">>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const units = useMemo(
    () => [...new Set(entries.map((e) => e.unit).filter(Boolean))].sort(),
    [entries],
  );

  const visible = useMemo(
    () =>
      entries.filter((e) => {
        const unitOk = unit === "All units" || e.unit === unit;
        const kind = e.kind ?? "key_terms";
        const kindOk = kindFilter === "all" || kind === kindFilter;
        return unitOk && kindOk;
      }),
    [entries, unit, kindFilter],
  );

  const wordBank = useMemo(() => {
    const words: string[] = [];
    for (const entry of visible) {
      for (const part of entry.parts) {
        if (typeof part !== "string") words.push(part.blank);
      }
    }
    return [...new Set(words)].sort((a, b) => a.localeCompare(b));
  }, [visible]);

  const allBlankKeys = useMemo(() => {
    const keys: string[] = [];
    for (const entry of visible) {
      entry.parts.forEach((part, idx) => {
        if (typeof part !== "string") keys.push(blankKey(entry.id, idx));
      });
    }
    return keys;
  }, [visible]);

  const checkAll = () => {
    const nextChecked: Record<string, "ok" | "nudge"> = {};
    for (const entry of visible) {
      entry.parts.forEach((part, idx) => {
        if (typeof part === "string") return;
        const key = blankKey(entry.id, idx);
        const guess = normalizeText(values[key] ?? "");
        if (!guess) return;
        nextChecked[key] = guess === normalizeText(part.blank) ? "ok" : "nudge";
      });
    }
    setChecked(nextChecked);
  };

  const revealAll = () => {
    const next: Record<string, boolean> = { ...revealed };
    for (const key of allBlankKeys) next[key] = true;
    setRevealed(next);
  };

  const clearAll = () => {
    setValues({});
    setChecked({});
    setRevealed({});
  };

  const nudgeCount = Object.values(checked).filter((s) => s === "nudge").length;
  const okCount = Object.values(checked).filter((s) => s === "ok").length;

  return (
    <div className="space-y-4">
      {/* Top bar: Word bank toggle (off by default) + Menu for unit & mix filter */}
      <div className="rounded-2xl border border-primary/15 bg-card p-3.5 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-foreground">{unit}</span>
            <span className="text-muted-foreground">
              · {kindFilter === "all" ? "Mixed practice" : kindBadgeLabel[kindFilter]}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {wordBank.length > 0 && (
              <Button
                type="button"
                variant={showWordBank ? "default" : "calm"}
                size="sm"
                aria-pressed={showWordBank}
                onClick={() => setShowWordBank((v) => !v)}
              >
                {showWordBank ? "Hide word bank" : "Word bank"}
              </Button>
            )}

            <Button
              type="button"
              variant="calm"
              size="sm"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
              className="gap-1.5"
            >
              <SlidersHorizontal className="size-3.5" />
              Menu
              <ChevronDown className={`size-4 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
            </Button>
          </div>
        </div>

        {menuOpen && (
          <div className="mt-4 space-y-4 border-t border-primary/15 pt-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Activity mix
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(
                  [
                    ["all", "All mix"],
                    ["key_terms", "Missing key terms"],
                    ["missing_definition", "Definitions"],
                    ["gap_fill", "Gap fills"],
                  ] as const
                ).map(([key, label]) => (
                  <Button
                    key={key}
                    size="sm"
                    variant={kindFilter === key ? "default" : "ghost"}
                    aria-pressed={kindFilter === key}
                    onClick={() => setKindFilter(key)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>

            {units.length > 0 && (
              <div className="border-t border-primary/10 pt-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Unit
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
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
          </div>
        )}
      </div>

      {/* Collapsible word bank at the top (toggled on/off) */}
      {showWordBank && wordBank.length > 0 && (
        <div className="rounded-2xl border border-primary/15 bg-[#EFE3C2]/65 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Word bank
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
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

      {/* Calm two-column chart with clean inline blanks */}
      {visible.length === 0 ? (
        <div className="rounded-2xl border border-primary/10 bg-chapter p-6 text-center text-muted-foreground">
          No items match this filter yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-sm">
          <div className="hidden grid-cols-[13rem_1fr] border-b border-primary/15 bg-primary/5 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:grid">
            <span>Term / Type</span>
            <span>Complete the gaps</span>
          </div>

          <ul className="divide-y divide-primary/10">
            {visible.map((entry) => {
              const kind = entry.kind ?? "key_terms";

              return (
                <li
                  key={entry.id}
                  className="grid gap-2.5 px-4 py-4 sm:grid-cols-[13rem_1fr] sm:items-baseline sm:gap-5 sm:px-5"
                >
                  <div className="space-y-1">
                    <p className="font-display font-bold text-[#123524]">{entry.term}</p>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-[#BF5600]/12 px-2 py-0.5 text-[11px] font-semibold text-[#BF5600]">
                        {kindBadgeLabel[kind]}
                      </span>
                      {unit === "All units" && (
                        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                          {entry.unit}
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="leading-8 text-foreground">
                    {entry.parts.map((part, idx) => {
                      if (typeof part === "string") {
                        return <span key={idx}>{part}</span>;
                      }

                      const key = blankKey(entry.id, idx);
                      if (revealed[key]) {
                        return (
                          <span
                            key={key}
                            className="mx-1 inline-block rounded-md border border-[#123524]/30 bg-[#123524]/10 px-2.5 py-0.5 text-sm font-semibold leading-normal text-[#123524]"
                          >
                            {part.blank}
                          </span>
                        );
                      }

                      const status = checked[key];
                      const inputWidth =
                        part.blank.length > 14 ? "w-44" : part.blank.length > 8 ? "w-32" : "w-24";

                      return (
                        <input
                          key={key}
                          type="text"
                          aria-label={`Blank for ${entry.term}`}
                          value={values[key] ?? ""}
                          onChange={(e) => {
                            const next = e.target.value;
                            setValues((prev) => ({ ...prev, [key]: next }));
                            if (checked[key]) {
                              setChecked((prev) => {
                                const copy = { ...prev };
                                delete copy[key];
                                return copy;
                              });
                            }
                          }}
                          className={`mx-1 inline-block ${inputWidth} rounded-md border px-2 py-0.5 text-sm leading-normal font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BF5600] ${
                            status === "ok"
                              ? "border-[#123524] bg-[#123524]/10 text-[#123524]"
                              : status === "nudge"
                                ? "border-[#BF5600] bg-[#BF5600]/10 text-foreground"
                                : "border-primary/25 bg-[#FAF7EE] text-foreground"
                          }`}
                        />
                      );
                    })}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Single calm footer bar for checking, revealing, or clearing */}
      {allBlankKeys.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-sm text-muted-foreground">
            {okCount > 0 && (
              <span className="mr-3 inline-flex items-center gap-1 font-medium text-[#123524]">
                <Check className="size-4" /> {okCount} matched
              </span>
            )}
            {nudgeCount > 0 && (
              <span className="inline-flex items-center gap-1 font-medium text-[#BF5600]">
                <Sparkles className="size-4" /> {nudgeCount} to check again
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="brand" size="sm" onClick={checkAll}>
              Check answers
            </Button>
            <Button type="button" variant="calm" size="sm" onClick={revealAll} className="gap-1.5">
              <Eye className="size-3.5" />
              Reveal answers
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={clearAll} className="gap-1.5">
              <RotateCcw className="size-3.5" />
              Clear
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
