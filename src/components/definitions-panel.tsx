import { useMemo, useState } from "react";
import { Check, ChevronDown, Eye, RotateCcw, SlidersHorizontal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export type DefinitionPart =
  | string
  | {
      /** The missing keyword or short phrase */
      blank: string;
    };

export type DefinitionEntry = {
  id: string;
  unit: string;
  term: string;
  /** Split the definition into plain text strings and `{ blank: "keyword" }` objects */
  parts: DefinitionPart[];
};

type PracticeMode = "key_terms" | "full_definition";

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

const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const fullModelDefinition = (entry: DefinitionEntry) =>
  entry.parts
    .map((part) => (typeof part === "string" ? part : part.blank))
    .join("")
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim();

export function DefinitionsPanel({
  entries = SAMPLE_DEFINITIONS,
}: {
  entries?: DefinitionEntry[];
}) {
  const [unit, setUnit] = useState("All units");
  const [mode, setMode] = useState<PracticeMode>("key_terms");
  const [menuOpen, setMenuOpen] = useState(false);
  // Closed by default so students aren't greeted by answer words right away
  const [showWordBank, setShowWordBank] = useState(false);

  // Key-term mode state
  const [typedBlanks, setTypedBlanks] = useState<Record<string, string>>({});
  const [checkedBlanks, setCheckedBlanks] = useState<Record<string, "matched" | "nudge">>({});
  const [revealedBlanks, setRevealedBlanks] = useState<Record<string, boolean>>({});

  // Full-definition mode state
  const [typedFull, setTypedFull] = useState<Record<string, string>>({});
  const [revealedFull, setRevealedFull] = useState<Record<string, boolean>>({});

  const units = useMemo(
    () => [...new Set(entries.map((e) => e.unit).filter(Boolean))].sort(),
    [entries],
  );

  const visible = useMemo(
    () => (unit === "All units" ? entries : entries.filter((e) => e.unit === unit)),
    [entries, unit],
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

  const checkSingleBlank = (key: string, expected: string, currentInput: string) => {
    const cleanGuess = normalizeText(currentInput);
    const cleanExpected = normalizeText(expected);
    if (!cleanGuess) return;
    setCheckedBlanks((prev) => ({
      ...prev,
      [key]: cleanGuess === cleanExpected ? "matched" : "nudge",
    }));
  };

  const revealSingleBlank = (key: string) => {
    setRevealedBlanks((prev) => ({ ...prev, [key]: true }));
  };

  const resetCurrentMode = () => {
    if (mode === "key_terms") {
      setTypedBlanks({});
      setCheckedBlanks({});
      setRevealedBlanks({});
    } else {
      setTypedFull({});
      setRevealedFull({});
    }
  };

  return (
    <div className="space-y-4">
      {/* Compact bar with mode switch, word bank toggle, and unit menu */}
      <div className="rounded-2xl border border-primary/15 bg-card p-3.5 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={mode === "key_terms" ? "default" : "ghost"}
              aria-pressed={mode === "key_terms"}
              onClick={() => setMode("key_terms")}
            >
              Fill key terms
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === "full_definition" ? "default" : "ghost"}
              aria-pressed={mode === "full_definition"}
              onClick={() => setMode("full_definition")}
            >
              Full definition
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mode === "key_terms" && wordBank.length > 0 && (
              <Button
                type="button"
                variant="calm"
                size="sm"
                aria-pressed={showWordBank}
                onClick={() => setShowWordBank((v) => !v)}
              >
                {showWordBank ? "Hide word bank" : "Show word bank"}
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
              {unit === "All units" ? "All units" : unit}
              <ChevronDown className={`size-4 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
            </Button>
          </div>
        </div>

        {menuOpen && units.length > 0 && (
          <div className="mt-4 border-t border-primary/15 pt-4">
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
      </div>

      {/* Word bank is off by default and only shows when toggled on in Key terms mode */}
      {mode === "key_terms" && showWordBank && wordBank.length > 0 && (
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

      {/* Definitions Chart */}
      {visible.length === 0 ? (
        <div className="rounded-2xl border border-primary/10 bg-chapter p-6 text-center text-muted-foreground">
          No definitions added for this unit yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-sm">
          <div className="hidden grid-cols-[1fr_2.4fr] border-b border-primary/15 bg-primary/5 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:grid">
            <span>Key term</span>
            <span>
              {mode === "key_terms"
                ? "Definition — type the missing key terms"
                : "Write the full definition in your own words"}
            </span>
          </div>

          <ul className="divide-y divide-primary/10">
            {visible.map((entry) => {
              const modelAnswer = fullModelDefinition(entry);
              const fullOpen = Boolean(revealedFull[entry.id]);

              return (
                <li
                  key={entry.id}
                  className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_2.4fr] sm:items-start sm:gap-5 sm:px-5"
                >
                  <div>
                    <p className="font-display font-bold text-[#123524]">{entry.term}</p>
                    {unit === "All units" && (
                      <span className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {entry.unit}
                      </span>
                    )}
                  </div>

                  {mode === "key_terms" ? (
                    <div className="space-y-2.5">
                      <p className="leading-relaxed text-foreground">
                        {entry.parts.map((part, idx) => {
                          if (typeof part === "string") {
                            return <span key={idx}>{part}</span>;
                          }

                          const key = blankKey(entry.id, idx);
                          const isRevealed = Boolean(revealedBlanks[key]);
                          const status = checkedBlanks[key];
                          const val = typedBlanks[key] ?? "";

                          if (isRevealed) {
                            return (
                              <span
                                key={key}
                                className="mx-0.5 inline-flex items-center gap-1 rounded-lg border border-[#123524]/30 bg-[#123524]/10 px-2.5 py-0.5 text-sm font-semibold text-[#123524]"
                              >
                                <Check className="size-3.5" aria-hidden="true" />
                                {part.blank}
                              </span>
                            );
                          }

                          return (
                            <span key={key} className="mx-0.5 inline-flex flex-wrap items-center gap-1 align-baseline">
                              <input
                                type="text"
                                aria-label={`Missing key term for ${entry.term}`}
                                value={val}
                                placeholder="type keyword..."
                                onChange={(e) => {
                                  const next = e.target.value;
                                  setTypedBlanks((prev) => ({ ...prev, [key]: next }));
                                  if (checkedBlanks[key]) {
                                    setCheckedBlanks((prev) => {
                                      const copy = { ...prev };
                                      delete copy[key];
                                      return copy;
                                    });
                                  }
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    checkSingleBlank(key, part.blank, val);
                                  }
                                }}
                                className={`w-36 rounded-lg border px-2.5 py-0.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BF5600] ${
                                  status === "matched"
                                    ? "border-[#123524] bg-[#123524]/10 text-[#123524]"
                                    : status === "nudge"
                                      ? "border-[#BF5600] bg-[#BF5600]/10 text-foreground"
                                      : "border-primary/25 bg-[#FAF7EE] text-foreground"
                                }`}
                              />
                              <button
                                type="button"
                                onClick={() => checkSingleBlank(key, part.blank, val)}
                                className="rounded-md border border-primary/20 bg-card px-2 py-0.5 text-xs font-semibold text-foreground hover:border-primary/40"
                              >
                                Check
                              </button>
                              <button
                                type="button"
                                onClick={() => revealSingleBlank(key)}
                                aria-label={`Reveal keyword for ${entry.term}`}
                                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-[#BF5600] hover:bg-[#BF5600]/10"
                              >
                                <Eye className="size-3" />
                                Reveal
                              </button>
                              {status === "matched" && (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#123524]">
                                  <Check className="size-3.5" /> Spot on
                                </span>
                              )}
                              {status === "nudge" && (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#BF5600]">
                                  <Sparkles className="size-3.5" /> Try again or reveal
                                </span>
                              )}
                            </span>
                          );
                        })}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <textarea
                        rows={2}
                        aria-label={`Full definition for ${entry.term}`}
                        placeholder={`Write the full definition of ${entry.term.toLowerCase()}...`}
                        value={typedFull[entry.id] ?? ""}
                        onChange={(e) =>
                          setTypedFull((prev) => ({ ...prev, [entry.id]: e.target.value }))
                        }
                        className="w-full rounded-xl border border-primary/20 bg-[#FAF7EE] px-3.5 py-2.5 text-sm leading-relaxed text-foreground focus:border-[#123524] focus:outline-none"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Button
                          type="button"
                          variant="calm"
                          size="sm"
                          onClick={() =>
                            setRevealedFull((prev) => ({ ...prev, [entry.id]: !prev[entry.id] }))
                          }
                          className="gap-1.5"
                        >
                          <Eye className="size-3.5" />
                          {fullOpen ? "Hide model definition" : "Compare with model definition"}
                        </Button>
                      </div>

                      {fullOpen && (
                        <div className="rounded-xl border border-[#123524]/20 bg-[#EFE3C2]/65 p-3.5 text-sm">
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#123524]">
                            Model definition
                          </p>
                          <p className="mt-1 leading-relaxed text-foreground">{modelAnswer}</p>
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="flex justify-end">
        <Button type="button" variant="ghost" size="sm" onClick={resetCurrentMode} className="gap-1.5">
          <RotateCcw className="size-3.5" />
          Clear answers
        </Button>
      </div>
    </div>
  );
}
