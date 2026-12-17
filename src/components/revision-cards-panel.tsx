import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Check, ChevronDown, Lightbulb, RotateCcw, SkipForward, SlidersHorizontal, Sparkles } from "lucide-react";
import { finishCard, skipCard, unlockedCardIds, waterfallQueue, rateInRound } from "@/lib/card-deck";
import { CARD_CONFIDENCE_EVENT, readCardConfidence, readCardRatingTimes, setCardConfidence, type Confidence } from "@/lib/card-confidence";
import type { Worksheet } from "@/lib/worksheet-types";
import type { LessonState } from "@/lib/worksheet-progress";
import type { RevisionCard } from "@/lib/revision-cards.functions";
import { courseById } from "@/lib/courses";
import { EXAM_BOARDS, GCSE_SCIENCE_FILTERS, HUB_LEVELS, KS3_YEARS, LEVEL_SUBJECTS, type HubLevel } from "@/lib/worksheet-taxonomy";
import { PROFILE_EVENT, readStudentProfile, type StudentProfile } from "@/lib/student-profile";

/** Hidden priority levels (not shown to students):
 *  0 = solid ("I did it", no hint)
 *  1 = used hint and got it ("Almost got it")
 *  2 = didn't use hint, not there yet
 *  3 = used hint and still not there yet (highest support priority) */
export type HiddenSupportPriority = 0 | 1 | 2 | 3;

type SlideDirection = "left" | "right";
type CardPoolMode = "completed_lessons" | "all_cards";

const PRIORITY_STORAGE_KEY = "clumber-card-support-priority";

const BUCKET_LABELS: Record<"all" | Confidence | "unrated", string> = {
  all: "Mixed review",
  red: "Not there yet",
  amber: "Almost got it",
  green: "I did it",
  unrated: "Not rated",
};

const cardUnitLabel = (card: RevisionCard): string => {
  const raw = card as RevisionCard & { chapter_title?: string; unit?: string };
  return (
    raw.chapter_title?.trim() ||
    raw.unit?.trim() ||
    card.year_group?.trim() ||
    card.topics[0]?.trim() ||
    "General"
  );
};

export function readCardSupportPriority(): Record<string, HiddenSupportPriority> {
  if (typeof window === "undefined") return {};
  try {
    const raw = JSON.parse(window.localStorage.getItem(PRIORITY_STORAGE_KEY) ?? "{}");
    if (!raw || typeof raw !== "object") return {};
    const out: Record<string, HiddenSupportPriority> = {};
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (v === 0 || v === 1 || v === 2 || v === 3) out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

function setCardSupportPriority(cardId: string, priority: HiddenSupportPriority) {
  if (typeof window === "undefined") return;
  const current = readCardSupportPriority();
  window.localStorage.setItem(PRIORITY_STORAGE_KEY, JSON.stringify({ ...current, [cardId]: priority }));
}

function resolveTwoButtonOutcome(
  didGetIt: boolean,
  usedHint: boolean,
): { confidence: Confidence; priority: HiddenSupportPriority } {
  if (didGetIt && !usedHint) return { confidence: "green", priority: 0 };
  if (didGetIt && usedHint) return { confidence: "amber", priority: 1 };
  if (!didGetIt && !usedHint) return { confidence: "red", priority: 2 };
  return { confidence: "red", priority: 3 };
}

function FlipCard({
  card,
  rating,
  stackCount,
  slideDir,
  onRate,
}: {
  card: RevisionCard;
  rating: Confidence | undefined;
  stackCount: number;
  slideDir: SlideDirection | null;
  onRate: (outcome: { confidence: Confidence; priority: HiddenSupportPriority }) => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [hint, setHint] = useState(false);
  const [usedHint, setUsedHint] = useState(false);

  const unitBadge = cardUnitLabel(card);
  const corner = (tone: string) =>
    unitBadge && (
      <span className={`max-w-[60%] truncate rounded-full px-2 py-0.5 text-sm ${tone}`} title={unitBadge}>
        {unitBadge}
      </span>
    );

  const toggleHint = () => {
    setHint((v) => {
      const next = !v;
      if (next) setUsedHint(true);
      return next;
    });
  };

  const slideClass =
    slideDir === "left"
      ? "-translate-x-12 -rotate-2 opacity-0"
      : slideDir === "right"
        ? "translate-x-12 rotate-2 opacity-0"
        : "translate-x-0 rotate-0 opacity-100";

  return (
    <article className="min-w-0">
      <div className="relative pb-3">
        {stackCount > 2 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-3 bottom-0 rounded-xl border border-primary/15 bg-card/85 shadow-sm"
          />
        )}
        {stackCount > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-2 top-1.5 bottom-1.5 rounded-xl border border-primary/20 bg-card/95 shadow-md"
          />
        )}

        <div className={`relative z-10 transition-all duration-200 ease-out ${slideClass}`}>
          <div className="flip-scene">
            <div className={`flip-inner ${flipped ? "is-flipped" : ""}`}>
              <div
                className="flip-face flex min-h-52 flex-col rounded-xl bg-secondary p-4 text-secondary-foreground shadow-lg sm:p-5"
                aria-hidden={flipped}
                inert={flipped}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm opacity-90">Question</p>
                  {corner("bg-secondary-foreground/15")}
                </div>
                <div className="flex-1 py-3 text-center">
                  <p className="whitespace-pre-line break-words font-display text-lg font-bold">{card.front}</p>
                  {card.image && (
                    <img
                      src={card.image}
                      alt=""
                      className="mx-auto mt-3 max-h-48 max-w-full rounded-lg bg-secondary-foreground object-contain p-1"
                    />
                  )}
                  {card.hint && hint && (
                    <p className="mx-auto mt-3 max-w-sm rounded-lg bg-secondary-foreground/15 px-3 py-2 text-sm">
                      {card.hint}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2">
                  {card.hint ? (
                    <button
                      type="button"
                      onClick={toggleHint}
                      aria-pressed={hint}
                      aria-label={hint ? "Hide the hint" : "Show a gentle hint"}
                      title="Gentle hint"
                      className="grid size-11 place-items-center rounded-full bg-secondary-foreground text-secondary transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-secondary-foreground"
                    >
                      <Lightbulb className="size-5" fill={hint ? "currentColor" : "none"} />
                    </button>
                  ) : (
                    <span className="size-11" />
                  )}
                  <Button
                    size="sm"
                    className="bg-secondary-foreground text-secondary hover:bg-secondary-foreground/90"
                    onClick={() => setFlipped(true)}
                  >
                    Show the answer
                  </Button>
                  <span className="size-11" />
                </div>
              </div>
              <div
                className="flip-face flip-back flex min-h-52 flex-col rounded-xl bg-primary p-4 text-primary-foreground shadow-lg sm:p-5"
                aria-hidden={!flipped}
                inert={!flipped}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm opacity-90">Answer</p>
                  {corner("bg-primary-foreground/15")}
                </div>
                <div className="flex-1 py-3 text-center">
                  <p className="whitespace-pre-line break-words">{card.back || "No answer written yet."}</p>
                </div>
                <Button
                  size="sm"
                  className="self-center bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                  onClick={() => setFlipped(false)}
                >
                  Show the front
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div role="group" aria-label="How did that card go?" className="mt-3 flex flex-wrap justify-center gap-2">
        <Button
          type="button"
          variant="calm"
          disabled={slideDir !== null}
          aria-pressed={rating === "red"}
          onClick={() => onRate(resolveTwoButtonOutcome(false, usedHint))}
          className={`min-h-11 px-4 text-sm ${rating === "red" ? "border-secondary/50 bg-secondary/10" : ""}`}
        >
          <Sparkles className="size-4 text-secondary" aria-hidden="true" />
          Not there yet
        </Button>
        <Button
          type="button"
          variant="brand"
          disabled={slideDir !== null}
          aria-pressed={rating === "green" || rating === "amber"}
          onClick={() => onRate(resolveTwoButtonOutcome(true, usedHint))}
          className="min-h-11 px-5 text-sm"
        >
          <Check className="size-4" aria-hidden="true" />
          I did it!
        </Button>
      </div>

      {(card.higher_only || card.triple_only) && (
        <div className="mt-2 flex flex-wrap justify-center gap-2 text-sm">
          {card.higher_only && (
            <span className="rounded-full bg-secondary px-2 py-1 font-semibold text-secondary-foreground">
              Higher Tier
            </span>
          )}
          {card.triple_only && (
            <span className="rounded-full bg-primary px-2 py-1 font-semibold text-primary-foreground">
              Triple Science
            </span>
          )}
        </div>
      )}
    </article>
  );
}

function CardDeck({
  cards,
  ratings,
  waterfall = false,
  practiceAll = false,
}: {
  cards: RevisionCard[];
  ratings: Record<string, Confidence>;
  waterfall?: boolean;
  practiceAll?: boolean;
}) {
  const makeQueue = (all = practiceAll) =>
    waterfall
      ? waterfallQueue(cards.map((card) => card.id), readCardConfidence(), readCardRatingTimes(), Date.now(), all)
      : cards.map((card) => card.id);
  const [queue, setQueue] = useState(() => makeQueue());
  const [skipped, setSkipped] = useState<string[]>([]);
  const [repeated, setRepeated] = useState<string[]>([]);
  const [slideDir, setSlideDir] = useState<SlideDirection | null>(null);
  const slideTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (slideTimer.current !== null) window.clearTimeout(slideTimer.current);
    };
  }, []);

  const card = cards.find((item) => item.id === queue[0]);

  if (!card) {
    return (
      <div className="mx-auto mt-4 max-w-lg rounded-2xl card-surface px-6 py-9 text-center">
        <p className="font-display text-xl font-bold">
          {waterfall ? "You're up to date for now." : "This round is complete."}
        </p>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Take a breather or start another round whenever you feel ready.
        </p>
        <Button
          variant="calm"
          className="mt-5 min-h-11"
          onClick={() => {
            setSlideDir(null);
            setQueue(makeQueue(true));
            setSkipped([]);
            setRepeated([]);
          }}
        >
          <RotateCcw />
          Review again
        </Button>
      </div>
    );
  }

  const triggerSlide = (dir: SlideDirection, commit: () => void) => {
    if (slideDir !== null) return;
    setSlideDir(dir);
    slideTimer.current = window.setTimeout(() => {
      commit();
      setSlideDir(null);
    }, 200);
  };

  const advance = () => {
    setQueue(finishCard);
    setSkipped((ids) => ids.filter((id) => id !== card.id));
  };

  return (
    <div className="mx-auto mt-4 max-w-lg">
      <div className="mb-2 flex flex-wrap justify-between gap-2 text-sm text-muted-foreground" role="status">
        <span>
          {queue.length} {queue.length === 1 ? "card" : "cards"} remaining
        </span>
        {skipped.includes(card.id) && <span>Back to a skipped card</span>}
      </div>
      <FlipCard
        key={`${card.id}-${repeated.length}`}
        card={card}
        rating={ratings[card.id]}
        stackCount={queue.length}
        slideDir={slideDir}
        onRate={({ confidence, priority }) => {
          setCardConfidence(card.id, confidence);
          setCardSupportPriority(card.id, priority);
          const dir: SlideDirection = confidence === "green" || confidence === "amber" ? "right" : "left";
          triggerSlide(dir, () => {
            if (!waterfall) {
              advance();
              return;
            }
            setQueue((ids) => rateInRound(ids, confidence, repeated.includes(card.id)));
            if (confidence === "red") setRepeated((ids) => [...ids, card.id]);
            setSkipped((ids) => ids.filter((id) => id !== card.id));
          });
        }}
      />
      <div className="mt-3 flex flex-wrap justify-between gap-2">
        <Button
          variant="calm"
          className="min-h-11"
          disabled={queue.length < 2 || slideDir !== null}
          onClick={() =>
            triggerSlide("left", () => {
              setQueue(skipCard);
              setSkipped((ids) => (ids.includes(card.id) ? ids : [...ids, card.id]));
            })
          }
        >
          <SkipForward />
          Skip
        </Button>
        <Button
          variant="calm"
          className="min-h-11"
          disabled={slideDir !== null}
          onClick={() => triggerSlide("right", advance)}
        >
          {queue.length === 1 ? "Finish round" : "Next card"}
          <ArrowRight />
        </Button>
      </div>
    </div>
  );
}

/** A self-contained deck used inside lessons, with the same flip, skip and private ratings. */
export function LessonCardDeck({ cards }: { cards: RevisionCard[] }) {
  const [ratings, setRatings] = useState<Record<string, Confidence>>({});
  useEffect(() => {
    const sync = () => setRatings(readCardConfidence());
    sync();
    window.addEventListener(CARD_CONFIDENCE_EVENT, sync);
    return () => window.removeEventListener(CARD_CONFIDENCE_EVENT, sync);
  }, []);
  return <CardDeck key={cards.map((c) => c.id).join(",")} cards={cards} ratings={ratings} />;
}

export function RevisionCardsPanel({
  cards,
  lessons,
  progress,
  studyProfile,
  freeMode = false,
}: {
  cards: RevisionCard[];
  lessons: Worksheet[];
  progress: Record<string, LessonState>;
  studyProfile?: StudentProfile;
  freeMode?: boolean;
}) {
  const [level, setLevel] = useState<HubLevel>("GCSE Science");
  const [science, setScience] = useState("All sciences");
  const [year, setYear] = useState("All years");
  const [board, setBoard] = useState("All Boards");
  const [unit, setUnit] = useState("All units");
  const [higher, setHigher] = useState(false);
  const [triple, setTriple] = useState(false);
  const [poolMode, setPoolMode] = useState<CardPoolMode>("completed_lessons");
  const [focus, setFocus] = useState<"all" | Confidence | "unrated">("all");
  const [ratings, setRatings] = useState<Record<string, Confidence>>({});
  const [hasProfile, setHasProfile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sync = () => setRatings(readCardConfidence());
    sync();
    window.addEventListener(CARD_CONFIDENCE_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CARD_CONFIDENCE_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    const apply = () => {
      const saved = studyProfile ?? readStudentProfile();
      setHasProfile(!!saved);
      if (!saved) return;
      if ((HUB_LEVELS as readonly string[]).includes(saved.level)) setLevel(saved.level as HubLevel);
      setBoard(saved.level === "KS3 Science" ? "All Boards" : saved.board || "All Boards");
      setYear((KS3_YEARS as readonly string[]).includes(saved.year) ? saved.year : "All years");
      setScience("All sciences");
      setUnit("All units");
      const course = courseById(saved.course);
      if (course) setTriple(course.triple);
    };
    apply();
    window.addEventListener(PROFILE_EVENT, apply);
    return () => window.removeEventListener(PROFILE_EVENT, apply);
  }, [studyProfile]);

  const scoped = useMemo(
    () =>
      cards.filter((c) => {
        const levelOk = c.subjects.some((s) => LEVEL_SUBJECTS[level].includes(s));
        const scienceOk = level !== "GCSE Science" || science === "All sciences" || c.subjects.includes(`GCSE ${science}`);
        const yearOk = level !== "KS3 Science" || year === "All years" || !c.year_group || c.year_group === year;
        const boardOk =
          board === "All Boards" ||
          c.exam_boards.length === 0 ||
          c.exam_boards.includes("All Boards") ||
          c.exam_boards.includes(board);
        const scopeOk = level !== "GCSE Science" || ((higher || !c.higher_only) && (triple || !c.triple_only));
        return levelOk && scienceOk && yearOk && boardOk && scopeOk;
      }),
    [cards, level, science, year, board, higher, triple],
  );

  const units = useMemo(
    () => [...new Set(scoped.map(cardUnitLabel).filter(Boolean))].sort(),
    [scoped],
  );
  const inUnit = unit === "All units" ? scoped : scoped.filter((c) => cardUnitLabel(c) === unit);
  const unlocked = useMemo(() => unlockedCardIds(lessons, progress), [lessons, progress]);
  const showAllInUnit = freeMode || poolMode === "all_cards";
  const available = inUnit.filter((c) => showAllInUnit || unlocked.has(c.id));
  const count = (r: Confidence) => available.filter((c) => ratings[c.id] === r).length;
  const unratedCount = available.filter((c) => !ratings[c.id]).length;
  const shown = available.filter((c) => focus === "all" || (focus === "unrated" ? !ratings[c.id] : ratings[c.id] === focus));

  const bucketOptionLabel = (v: "all" | Confidence | "unrated") => {
    if (v === "all") return `${BUCKET_LABELS.all} (${available.length})`;
    if (v === "unrated") return `${BUCKET_LABELS.unrated} (${unratedCount})`;
    return `${BUCKET_LABELS[v]} (${count(v)})`;
  };

  const poolSummary = showAllInUnit ? "All cards" : "Completed lessons";

  return (
    <div>
      {/* Compact menu bar for units, card pool, and groups */}
      <div className="rounded-2xl border border-primary/15 bg-card p-3.5 sm:px-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-semibold text-foreground">{unit}</span>
            <span className="text-muted-foreground">· {poolSummary}</span>
            {focus !== "all" && (
              <span className="text-muted-foreground">· {BUCKET_LABELS[focus]}</span>
            )}
          </div>

          <Button
            type="button"
            variant="calm"
            size="sm"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="gap-1.5"
          >
            <SlidersHorizontal className="size-3.5" />
            Card menu
            <ChevronDown className={`size-4 transition-transform ${menuOpen ? "rotate-180" : ""}`} />
          </Button>
        </div>

        {menuOpen && (
          <div className="mt-4 space-y-5 border-t border-primary/15 pt-4">
            {!freeMode && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Which cards to practice
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={poolMode === "completed_lessons" ? "default" : "ghost"}
                    aria-pressed={poolMode === "completed_lessons"}
                    onClick={() => setPoolMode("completed_lessons")}
                  >
                    Completed lessons
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={poolMode === "all_cards" ? "default" : "ghost"}
                    aria-pressed={poolMode === "all_cards"}
                    onClick={() => setPoolMode("all_cards")}
                  >
                    All revision cards
                  </Button>
                </div>
              </div>
            )}

            {units.length > 0 && (
              <div className="border-t border-primary/10 pt-4">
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

            {available.length > 0 && (
              <div className="border-t border-primary/10 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Card group
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {(["all", "red", "amber", "green", "unrated"] as const).map((v) => (
                    <Button
                      key={v}
                      size="sm"
                      variant={focus === v ? "default" : "ghost"}
                      aria-pressed={focus === v}
                      onClick={() => setFocus(v)}
                    >
                      {bucketOptionLabel(v)}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {!studyProfile && (
              <div className="border-t border-primary/10 pt-4">
                {!hasProfile && (
                  <p className="mb-3 text-xs text-muted-foreground">
                    Tip: set your course in your learning profile to pre-fill these filters.
                  </p>
                )}
                <p className="text-sm font-semibold">Choose your level</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {HUB_LEVELS.map((tab) => (
                    <Button
                      key={tab}
                      size="sm"
                      variant={level === tab ? "default" : "ghost"}
                      aria-pressed={level === tab}
                      onClick={() => {
                        setLevel(tab);
                        setScience("All sciences");
                        setYear("All years");
                        setUnit("All units");
                        if (tab === "KS3 Science") setBoard("All Boards");
                      }}
                    >
                      {tab}
                    </Button>
                  ))}
                </div>
                {level === "KS3 Science" && (
                  <>
                    <p className="mt-4 text-sm font-semibold">Choose your year</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {["All years", ...KS3_YEARS].map((o) => (
                        <Button key={o} size="sm" variant={year === o ? "default" : "ghost"} aria-pressed={year === o} onClick={() => setYear(o)}>
                          {o}
                        </Button>
                      ))}
                    </div>
                  </>
                )}
                {level === "GCSE Science" && (
                  <>
                    <p className="mt-4 text-sm font-semibold">Narrow to a science (optional)</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {GCSE_SCIENCE_FILTERS.map((o) => (
                        <Button key={o} size="sm" variant={science === o ? "default" : "ghost"} aria-pressed={science === o} onClick={() => setScience(o)}>
                          {o}
                        </Button>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button size="sm" variant={higher ? "brand" : "ghost"} aria-pressed={higher} onClick={() => setHigher((v) => !v)}>
                        {higher ? "Higher Tier cards: on" : "Include Higher Tier cards"}
                      </Button>
                      <Button size="sm" variant={triple ? "default" : "ghost"} aria-pressed={triple} onClick={() => setTriple((v) => !v)}>
                        {triple ? "Triple Science cards: on" : "Include Triple Science cards"}
                      </Button>
                    </div>
                  </>
                )}
                {level !== "KS3 Science" && (
                  <>
                    <p className="mt-4 text-sm font-semibold">Exam board (optional)</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {EXAM_BOARDS.map((o) => (
                        <Button key={o} size="sm" variant={board === o ? "brand" : "ghost"} aria-pressed={board === o} onClick={() => setBoard(o)}>
                          {o}
                        </Button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {shown.length === 0 ? (
        <div className="mx-auto mt-4 max-w-lg rounded-2xl border border-primary/10 bg-chapter p-6 text-center text-muted-foreground">
          <p>
            {inUnit.length === 0
              ? "Revision cards for this unit are being written. Try another unit in Card menu."
              : available.length === 0
                ? "Your completed-lesson cards for this unit will appear as you finish lessons, or you can view all cards."
                : "No cards here right now. Open Card menu above to pick another group."}
          </p>
          {!showAllInUnit && inUnit.length > 0 && available.length === 0 && (
            <Button variant="calm" className="mt-4" onClick={() => setPoolMode("all_cards")}>
              Show all revision cards
            </Button>
          )}
        </div>
      ) : (
        <CardDeck
          key={`${poolMode}-${unit}-${focus}-${shown.map((c) => c.id).join(",")}`}
          cards={shown}
          ratings={ratings}
          waterfall
          practiceAll={freeMode || showAllInUnit || focus !== "all"}
        />
      )}
    </div>
  );
}
