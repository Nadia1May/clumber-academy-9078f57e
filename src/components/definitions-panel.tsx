import { useMemo, useState } from "react";
import { ChevronDown, Eye, RotateCcw, SlidersHorizontal, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export type DefinitionPart =
  | string
  | {
      blank: string;
    };

export type DefinitionRow = {
  id: string;
  unit: string;
  term: string;
  /** If true, the left-hand term is blanked out for the student to type in */
  missingTerm?: boolean;
  /** Full definition text (used when missingDefinition is true, or built from parts) */
  definition: string;
  /** If true, the right-hand definition is blanked out for the student to type in */
  missingDefinition?: boolean;
  /** Optional inline gaps inside the definition (used when neither term nor whole definition is blanked) */
  parts?: DefinitionPart[];
};

export const SAMPLE_DEFINITIONS: DefinitionRow[] = [
  {
    id: "def-diffusion",
    unit: "Cells and tissues",
    term: "Diffusion",
    definition:
      "The net movement of particles from an area of high concentration to an area of low concentration down a concentration gradient.",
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
    missingTerm: true,
    definition:
      "The net movement of water molecules across a partially permeable membrane from a dilute to a more concentrated solution.",
  },
  {
    id: "def-active-transport",
    unit: "Cells and tissues",
    term: "Active transport",
    definition:
      "The movement of particles against a concentration gradient using energy from respiration.",
    missingDefinition: true,
  },
];

const normalizeText = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const partBlankKey = (rowId: string, index: number) => `${rowId}:part:${index}`;
const termBlankKey = (rowId: string) => `${rowId}:term`;
const defBlankKey = (rowId: string) => `${rowId}:def`;

export function DefinitionsPanel({
  entries = SAMPLE_DEFINITIONS,
}: {
  entries?: DefinitionRow[];
}) {
  const [unit, setUnit] = useState("All units");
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
    () => (unit === "All units" ? entries : entries.filter((e) => e.unit === unit)),
    [entries, unit],
  );

  const wordBank = useMemo(() => {
    const bank: string[] = [];
    for (const row of visible) {
      if (row.missingTerm) {
        bank.push(row.term);
      } else if (row.missingDefinition) {
        bank.push(row.definition);
      } else if (row.parts) {
        for (const part of row.parts) {
          if (typeof part !== "string") bank.push(part.blank);
        }
      }
    }
    return [...new Set(bank)].sort((a, b) => a.localeCompare(b));
  }, [visible]);

  const allAnswerKeys = useMemo(() => {
    const keys: string[] = [];
    for (const row of visible) {
      if (row.missingTerm) keys.push(termBlankKey(row.id));
      if (row.missingDefinition) keys.push(defBlankKey(row.id));
      if (!row.missingTerm && !row.missingDefinition && row.parts) {
        row.parts.forEach((part, idx) => {
          if (typeof part !== "string") keys.push(partBlankKey(row.id, idx));
        });
      }
    }
    return keys;
  }, [visible]);

  const expectedForKey = (row: DefinitionRow, key: string): string | null => {
    if (key === termBlankKey(row.id)) return row.term;
    if (key === defBlankKey(row.id)) return row.definition;
    if (row.parts) {
      const prefix = `${row.id}:part:`;
      if (key.startsWith(prefix)) {
        const idx = Number(key.slice(prefix.length));
        const part = row.parts[idx];
        if (part && typeof part !== "string") return part.blank;
      }
    }
    return null;
  };

  const checkAll = () => {
    const nextChecked: Record<string, "ok" | "nudge"> = {};
    for (const row of visible) {
      const candidateKeys: string[] = [];
      if (row.missingTerm) candidateKeys.push(termBlankKey(row.id));
      if (row.missingDefinition) candidateKeys.push(defBlankKey(row.id));
      if (!row.missingTerm && !row.missingDefinition && row.parts) {
        row.parts.forEach((part, idx) => {
          if (typeof part !== "string") candidateKeys.push(partBlankKey(row.id, idx));
        });
      }
      for (const key of candidateKeys) {
        const expected = expectedForKey(row, key);
        const guess = normalizeText(values[key] ?? "");
        if (!expected || !guess) continue;
        nextChecked[key] = guess === normalizeText(expected) ? "ok" : "nudge";
      }
    }
    setChecked(nextChecked);
  };

  const revealAll = () => {
    const next: Record<string, boolean> = { ...revealed };
    for (const key of allAnswerKeys) next[key] = true;
    setRevealed(next);
  };

  const clearAll = () => {
    setValues({});
    setChecked({});
    setRevealed({});
  };

  const setFieldValue = (key: string, nextVal: string) => {
    setValues((prev) => ({ ...prev, [key]: nextVal }));
    if (checked[key]) {
      setChecked((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const nudgeCount = Object.values(checked).filter((s) => s === "nudge").length;

  return (
    <div className="space-y-4">
      {/* Top bar: Word bank toggle (off by default) + Unit menu */}
      <div className="rounded-2xl border border-primary/15 bg-card p-3.5 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-foreground">{unit}</span>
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
              Unit
              <ChevronDown className={`size-4 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
            </Button>
          </div>
        </div>

        {menuOpen && units.length > 0 && (
          <div className="mt-4 border-t border-primary/15 pt-4">
            <div className="flex flex-wrap gap-2">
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

      {/* Collapsible word bank at the top (off by default) */}
      {showWordBank && wordBank.length > 0 && (
        <div className="rounded-2xl border border-primary/15 bg-[#EFE3C2]/65 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Word bank
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {wordBank.map((item) => (
              <span
                key={item}
                className="rounded-full border border-primary/15 bg-card px-3 py-1 text-sm font-medium text-foreground"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Two-column Term / Definition table */}
      {visible.length === 0 ? (
        <div className="rounded-2xl border border-primary/10 bg-chapter p-6 text-center text-muted-foreground">
          No definitions in this unit yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-primary/15 bg-card shadow-sm">
          <div className="hidden grid-cols-[14rem_1fr] border-b border-primary/15 bg-primary/5 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:grid">
            <span>Term</span>
            <span>Definition</span>
          </div>

          <ul className="divide-y divide-primary/10">
            {visible.map((row) => {
              const tKey = termBlankKey(row.id);
              const dKey = defBlankKey(row.id);
              const tStatus = checked[tKey];
              const dStatus = checked[dKey];

              return (
                <li
                  key={row.id}
                  className="grid gap-3 px-4 py-4 sm:grid-cols-[14rem_1fr] sm:items-start sm:gap-5 sm:px-5"
                >
                  {/* Term column */}
                  <div>
                    {row.missingTerm ? (
                      revealed[tKey] ? (
                        <span className="inline-block rounded-md border border-[#123524]/30 bg-[#123524]/10 px-2.5 py-1 font-display text-sm font-bold text-[#123524]">
                          {row.term}
                        </span>
                      ) : (
                        <input
                          type="text"
                          aria-label="Missing term"
                          placeholder="Type the term..."
                          value={values[tKey] ?? ""}
                          onChange={(e) => setFieldValue(tKey, e.target.value)}
                          className={`w-full rounded-lg border px-3 py-1.5 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BF5600] ${
                            tStatus === "ok"
                              ? "border-[#123524] bg-[#123524]/10 text-[#123524]"
                              : tStatus === "nudge"
                                ? "border-[#BF5600] bg-[#BF5600]/10 text-foreground"
                                : "border-primary/25 bg-[#FAF7EE] text-foreground"
                          }`}
                        />
                      )
                    ) : (
                      <p className="font-display font-bold text-[#123524]">{row.term}</p>
                    )}
                  </div>

                  {/* Definition column */}
                  <div className="text-foreground">
                    {row.missingDefinition ? (
                      revealed[dKey] ? (
                        <p className="rounded-lg border border-[#123524]/30 bg-[#123524]/10 px-3 py-2 text-sm leading-relaxed text-[#123524]">
                          {row.definition}
                        </p>
                      ) : (
                        <textarea
                          rows={2}
                          aria-label={`Missing definition for ${row.term}`}
                          placeholder="Type the definition..."
                          value={values[dKey] ?? ""}
                          onChange={(e) => setFieldValue(dKey, e.target.value)}
                          className={`w-full rounded-lg border px-3 py-2 text-sm leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BF5600] ${
                            dStatus === "ok"
                              ? "border-[#123524] bg-[#123524]/10 text-[#123524]"
                              : dStatus === "nudge"
                                ? "border-[#BF5600] bg-[#BF5600]/10 text-foreground"
                                : "border-primary/25 bg-[#FAF7EE] text-foreground"
                          }`}
                        />
                      )
                    ) : row.parts && row.parts.length > 0 ? (
                      <p className="leading-8">
                        {row.parts.map((part, idx) => {
                          if (typeof part === "string") return <span key={idx}>{part}</span>;
                          const pKey = partBlankKey(row.id, idx);
                          if (revealed[pKey]) {
                            return (
                              <span
                                key={pKey}
                                className="mx-1 inline-block rounded-md border border-[#123524]/30 bg-[#123524]/10 px-2.5 py-0.5 text-sm font-semibold leading-normal text-[#123524]"
                              >
                                {part.blank}
                              </span>
                            );
                          }
                          const pStatus = checked[pKey];
                          const widthClass =
                            part.blank.length > 14 ? "w-44" : part.blank.length > 8 ? "w-32" : "w-24";
                          return (
                            <input
                              key={pKey}
                              type="text"
                              aria-label={`Missing word in ${row.term} definition`}
                              value={values[pKey] ?? ""}
                              onChange={(e) => setFieldValue(pKey, e.target.value)}
                              className={`mx-1 inline-block ${widthClass} rounded-md border px-2 py-0.5 text-sm leading-normal font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BF5600] ${
                                pStatus === "ok"
                                  ? "border-[#123524] bg-[#123524]/10 text-[#123524]"
                                  : pStatus === "nudge"
                                    ? "border-[#BF5600] bg-[#BF5600]/10 text-foreground"
                                    : "border-primary/25 bg-[#FAF7EE] text-foreground"
                              }`}
                            />
                          );
                        })}
                      </p>
                    ) : (
                      <p className="leading-relaxed">{row.definition}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {allAnswerKeys.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-sm text-muted-foreground">
            {nudgeCount > 0 && (
              <span className="inline-flex items-center gap-1 font-medium text-[#BF5600]">
                <Sparkles className="size-4" /> {nudgeCount} to try again or reveal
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
