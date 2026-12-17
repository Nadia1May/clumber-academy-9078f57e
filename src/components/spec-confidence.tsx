import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, FlaskConical, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { compareLessons } from "@/lib/worksheet-taxonomy";
import { KS3_SPEC } from "@/lib/ks3-spec";
import { learningObjectives } from "@/lib/worksheet-objectives";
import { OCR_GATEWAY_SPEC } from "@/lib/ocr-gateway-spec";
import { AQA_COMBINED_SPEC } from "@/lib/aqa-combined-spec";
import {
  SPEC_EVENT,
  SPEC_LESSONS,
  clearSpecRatings,
  oldestFirst,
  readSpecOrigin,
  readSpecRatings,
  readSpecRatingTimes,
  rememberSpecOrigin,
  setSpecRating,
  specCodesForLesson,
  type SpecRating,
} from "@/lib/spec-confidence";

const STAR_OPTIONS: { value: SpecRating; stars: 1 | 2 | 3; label: string }[] = [
  { value: "notyet", stars: 1, label: "I need to review this again" },
  { value: "almost", stars: 2, label: "Some tricky bits, I need to revise" },
  { value: "gotit", stars: 3, label: "Feeling confident, I know it" },
];

const ratingToStars = (rating?: SpecRating | null): number | null => {
  if (rating === "notyet") return 1;
  if (rating === "almost") return 2;
  if (rating === "gotit") return 3;
  return null;
};

const friendlyLabel = (rating?: SpecRating | null): string =>
  STAR_OPTIONS.find((opt) => opt.value === rating)?.label ?? "not rated yet";

function averageStars(ratings: (SpecRating | undefined | null)[]): number | null {
  const valid = ratings.map(ratingToStars).filter((n): n is number => n !== null);
  if (valid.length === 0) return null;
  const sum = valid.reduce((acc, n) => acc + n, 0);
  return Math.round((sum / valid.length) * 10) / 10;
}

function AverageStarsBadge({ average }: { average: number | null }) {
  if (average === null) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary tabular-nums">
      <Star className="size-3.5 fill-[#CFA335] text-[#CFA335]" />
      {average.toFixed(1)} / 3
    </span>
  );
}

export function useSpecRatings() {
  const [ratings, setRatings] = useState<Record<string, SpecRating>>({});
  useEffect(() => {
    const sync = () => setRatings(readSpecRatings());
    sync();
    window.addEventListener(SPEC_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(SPEC_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return ratings;
}

function RatingButtons({ code, current }: { code: string; current?: SpecRating | undefined }) {
  const currentStars = ratingToStars(current) ?? 0;

  return (
    <div className="flex flex-col items-start gap-1">
      <div className="inline-flex items-center gap-1" role="group" aria-label={`Confidence for ${code}`}>
        {STAR_OPTIONS.map((opt) => {
          const filled = currentStars >= opt.stars;
          return (
            <button
              key={opt.value}
              type="button"
              title={opt.label}
              aria-label={`${opt.stars} ${opt.stars === 1 ? "star" : "stars"}: ${opt.label}`}
              aria-pressed={current === opt.value}
              onClick={() => setSpecRating(code, current === opt.value ? null : opt.value)}
              className={`rounded-lg p-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${
                filled
                  ? "text-[#CFA335] hover:text-[#B88F28]"
                  : "text-primary/25 hover:bg-primary/5 hover:text-[#CFA335]/70"
              }`}
            >
              <Star className={`size-5 ${filled ? "fill-[#CFA335]" : "fill-transparent"}`} />
            </button>
          );
        })}
      </div>
      {current && (
        <span className="text-[11px] font-medium text-muted-foreground">
          {friendlyLabel(current)}
        </span>
      )}
    </div>
  );
}

type Lesson = {
  id: string;
  slug: string;
  description?: string;
  title?: string;
  lesson_number?: string;
  chapter_title?: string;
  year_group?: string;
  subjects?: string[];
};

/** The KS3 tracker is built from the published KS3 lessons themselves, so deleting or adding a lesson updates it.
 *  Codes reuse the starter list where the slug matches, so earlier ratings are kept. */
function ks3TrackerYears(lessons: Lesson[], year: string, igcse = false) {
  const spec = KS3_SPEC.flatMap((y) => y.topics.flatMap((t, ti) => t.points.map((p) => ({ ...p, ti }))));
  // iGCSE lessons arrive already filtered to the course and have no year, so they share one "Topics" group.
  const ks3 = igcse
    ? lessons.map((l) => ({ ...l, year_group: "Topics" }))
    : lessons.filter(
        (l) => l.subjects?.includes("KS3 Science") && l.year_group && (year === "All years" || l.year_group === year),
      );
  const yearOrder = ["Year 7", "Year 8", "Year 9"];
  return [...new Set(ks3.map((l) => l.year_group!))]
    .sort((a, b) => yearOrder.indexOf(a) - yearOrder.indexOf(b))
    .map((y) => {
      const inYear = ks3.filter((l) => l.year_group === y);
      const topicOf = (l: Lesson) => l.chapter_title?.trim() || "General";
      const topicRank = (title: string) =>
        Math.min(...inYear.filter((l) => topicOf(l) === title).map((l) => parseFloat(l.lesson_number || "999") || 999));
      const titles = [...new Set(inYear.map(topicOf))].sort((a, b) => topicRank(a) - topicRank(b));
      return {
        year: y,
        topics: titles
          .map((title) => ({
            title,
            points: inYear
              .filter((l) => topicOf(l) === title)
              .map((l) => {
                const match = spec.find((p) => p.slug === l.slug);
                return {
                  code: match?.code ?? `KS3-${l.slug}`,
                  number: l.lesson_number ?? "",
                  title: l.title ?? "",
                  slug: l.slug,
                  objectives: learningObjectives(l.description ?? ""),
                };
              })
              .filter((p) => p.objectives.length > 0),
          }))
          .filter((t) => t.points.length > 0),
      };
    })
    .filter((y) => y.topics.length > 0);
}

export function ConfidenceTracker({
  publishedIds,
  board,
  year = "All years",
  lessons = [],
  level = "",
}: {
  publishedIds: string[];
  board: string;
  year?: string;
  lessons?: Lesson[];
  level?: string;
}) {
  if (level === "iGCSE Human Biology") return <Ks3Tracker year="All years" lessons={lessons} igcse />;
  if (board === "") return <Ks3Tracker year={year} lessons={lessons} />;
  if (board === "AQA") return <AqaTracker publishedIds={publishedIds} />;
  if (board !== "OCR") {
    return (
      <div className="rounded-2xl card-surface p-6">
        <p className="font-semibold">
          {board === "All Boards"
            ? "Choose your exam board to see your tracker."
            : `The ${board} tracker is coming soon.`}
        </p>
        <p className="mt-2 text-muted-foreground">
          {board === "All Boards"
            ? "Pick your board in My learning profile or the roadmap filters. OCR and AQA are ready now."
            : "Right now the OCR and AQA trackers are ready."}
        </p>
      </div>
    );
  }
  return <OcrTracker publishedIds={publishedIds} lessons={lessons} />;
}

function OcrTracker({
  publishedIds,
  lessons,
}: {
  publishedIds: string[];
  lessons: { id: string; slug: string }[];
}) {
  const ratings = useSpecRatings();
  const [view, setView] = useState<"map" | "focus">("map");
  const lessonsFor = (code: string) => [
    ...new Set([
      ...(SPEC_LESSONS[code] ?? []).filter((id) => publishedIds.includes(id)),
      ...lessons
        .filter((l) => l.slug.startsWith(`ocr-j250-${code.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-`))
        .map((l) => l.id),
    ]),
  ];
  const all = useMemo(
    () => OCR_GATEWAY_SPEC.flatMap((s) => s.sections.flatMap((sec) => sec.points.map((p) => ({ ...p, section: sec.title })))),
    [],
  );
  const rated = all.filter((p) => ratings[p.code]).length;
  const overallAvg = averageStars(all.map((p) => ratings[p.code]));
  const group = (r: SpecRating) => all.filter((p) => ratings[p.code] === r);

  const lessonLinks = (code: string) =>
    lessonsFor(code).map((id, i) => (
      <Button key={id} asChild size="sm" variant="brand">
        <Link
          to="/worksheets/$id"
          params={{ id }}
          onClick={() => rememberSpecOrigin({ code, lessonId: id, rating: ratings[code] ?? null })}
        >
          Confidence booster {lessonsFor(code).length > 1 ? i + 1 : ""}
        </Link>
      </Button>
    ));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/15 bg-card p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">OCR Gateway Combined Science A (J250)</p>
            <AverageStarsBadge average={overallAvg} />
          </div>
          <p className="text-sm text-muted-foreground">
            {rated} of {all.length} points reflected on. Rate each from 1 to 3 stars.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={view === "map" ? "default" : "ghost"} aria-pressed={view === "map"} onClick={() => setView("map")}>
            Confidence map
          </Button>
          <Button size="sm" variant={view === "focus" ? "default" : "ghost"} aria-pressed={view === "focus"} onClick={() => setView("focus")}>
            Where do I start?
          </Button>
        </div>
      </div>

      {view === "focus" ? (
        <div className="mt-6 grid gap-6">
          {(
            [
              ["notyet", "I need to review this again", "Pick two or three of these for your next session. No need to tackle them all."],
              ["almost", "Some tricky bits, I need to revise", "The foundation is there. A short recall or practice will lock these in."],
              ["gotit", "Feeling confident, I know it", "Lovely work. These feel solid."],
            ] as const
          ).map(([r, title, note]) => (
            <section key={r} className="rounded-lg border border-primary/15 bg-card p-5">
              <h3 className="font-display font-bold">
                {title} ({group(r).length})
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{note}</p>
              {group(r).length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">Nothing here yet.</p>
              ) : (
                <ul className="mt-4 grid gap-3">
                  {group(r).map((p) => (
                    <li key={p.code} className="grid gap-2 rounded-md bg-background p-4">
                      <p>
                        <span className="font-bold text-secondary">{p.code}</span> {p.text}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {lessonLinks(p.code)}
                        {lessonsFor(p.code).length === 0 && r !== "gotit" && (
                          <span className="text-sm text-muted-foreground">Lesson pack coming soon</span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-6 grid gap-4">
          {OCR_GATEWAY_SPEC.map((subject) => {
            const subjectAvg = averageStars(
              subject.sections.flatMap((sec) => sec.points.map((p) => ratings[p.code])),
            );
            return (
              <section key={subject.id}>
                <h3 className="mb-3 flex flex-wrap items-center gap-2 font-display font-bold">
                  <FlaskConical className="size-5 text-secondary" />
                  <span>{subject.name}</span>
                  <AverageStarsBadge average={subjectAvg} />
                </h3>
                <div className="grid gap-2">
                  {subject.sections.map((sec) => {
                    const secAvg = averageStars(sec.points.map((p) => ratings[p.code]));
                    return (
                      <details key={sec.id} className="group rounded-lg border border-primary/15 bg-card">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 font-semibold">
                          <span>{sec.title}</span>
                          <span className="flex items-center gap-2 text-sm font-normal text-muted-foreground">
                            <AverageStarsBadge average={secAvg} />
                            <span>
                              {sec.points.filter((p) => ratings[p.code]).length}/{sec.points.length}
                            </span>
                            <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                          </span>
                        </summary>
                        <ul className="grid gap-2 px-4 pb-4">
                          {sec.points.map((p) => (
                            <li key={p.code} className="grid gap-3 rounded-md bg-background p-4">
                              <p>
                                <span className="font-bold text-secondary">{p.code}</span> {p.text}
                                {p.practical && (
                                  <span className="ml-2 rounded-full border border-primary/20 px-2 py-0.5 text-sm">
                                    Practical
                                  </span>
                                )}
                              </p>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <RatingButtons code={p.code} current={ratings[p.code]} />
                                <div className="flex gap-2">{lessonLinks(p.code)}</div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </details>
                    );
                  })}
                </div>
              </section>
            );
          })}
          {rated > 0 && (
            <div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (window.confirm("Clear all your confidence ratings on this device?")) clearSpecRatings();
                }}
              >
                Start the map afresh
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** End-of-lesson card: "Re-check" when the student came from the tracker, "Assess" otherwise. */
export function LessonConfidencePrompt({
  lessonId,
  slug = "",
  description = "",
}: {
  lessonId: string;
  slug?: string;
  description?: string;
}) {
  const ratings = useSpecRatings();
  const ks3 = KS3_SPEC.flatMap((y) => y.topics.flatMap((t) => t.points)).find((p) => p.slug === slug);
  const [origin, setOrigin] = useState<ReturnType<typeof readSpecOrigin>>(null);
  useEffect(() => setOrigin(readSpecOrigin(lessonId)), [lessonId]);
  const codes = origin ? [origin.code] : specCodesForLesson(lessonId);
  const written = learningObjectives(description);
  const objectives = written.length > 0 ? written : ks3?.objectives ?? [];

  if ((ks3 || (codes.length === 0 && slug)) && objectives.length > 0) {
    return (
      <section className="mt-8 rounded-2xl card-surface p-5">
        <h2 className="text-xl font-bold">How confident do you feel?</h2>
        <p className="mt-1 text-muted-foreground">Rate each objective from 1 to 3 stars. Only you can see this.</p>
        <ObjectiveRatings code={ks3?.code ?? `KS3-${slug}`} objectives={objectives} ratings={ratings} />
        <Link to="/student-hub" search={{ tab: "confidence" }} className="mt-4 inline-block text-sm font-semibold text-secondary underline">
          Back to my confidence sheet
        </Link>
      </section>
    );
  }
  if (codes.length === 0) return null;
  return (
    <section className="mt-8 rounded-lg border border-primary/15 bg-card p-5">
      {codes.map((code) => (
        <div key={code} className="grid gap-3">
          <h2 className="text-xl font-bold">
            {origin ? `Re-check your confidence on ${code}` : `Assess your confidence on ${code}`}
          </h2>
          <p className="text-muted-foreground">
            {origin
              ? `You started this lesson feeling: ${friendlyLabel(origin.rating).toLowerCase()}. How does it feel now?`
              : "Did this lesson click? A quick tap updates your confidence sheet."}
          </p>
          <RatingButtons code={code} current={ratings[code]} />
        </div>
      ))}
      <Link to="/student-hub" search={{ tab: "confidence" }} className="mt-4 inline-block text-sm font-semibold text-secondary underline">
        Back to my confidence sheet
      </Link>
    </section>
  );
}

/** Each learning objective gets its own private rating, stored as "<lesson code>#<index>". */
export const objectiveCode = (code: string, index: number) => `${code}#${index}`;

function ObjectiveRatings({
  code,
  objectives,
  ratings,
}: {
  code: string;
  objectives: string[];
  ratings: Record<string, SpecRating>;
}) {
  return (
    <ul className="mt-3 grid gap-3">
      {objectives.map((o, i) => (
        <li key={o} className="grid gap-2 rounded-xl border border-primary/10 bg-background p-3">
          <p>{o}</p>
          <RatingButtons code={objectiveCode(code, i)} current={ratings[objectiveCode(code, i)]} />
        </li>
      ))}
    </ul>
  );
}

function Ks3Tracker({ year, lessons, igcse = false }: { year: string; lessons: Lesson[]; igcse?: boolean }) {
  const ratings = useSpecRatings();
  const years = ks3TrackerYears(lessons, year, igcse);
  const idFor = (slug: string) => lessons.find((l) => l.slug === slug)?.id;
  const all = years.flatMap((y) =>
    y.topics.flatMap((t) => t.points.flatMap((p) => p.objectives.map((_, i) => objectiveCode(p.code, i)))),
  );
  const rated = all.filter((c) => ratings[c]).length;
  const overallAvg = averageStars(all.map((c) => ratings[c]));
  const topicCodes = (pts: { code: string; objectives: string[] }[]) =>
    pts.flatMap((p) => p.objectives.map((_, i) => objectiveCode(p.code, i)));
  const [view, setView] = useState<"map" | "focus">("map");
  const items = years.flatMap((y) =>
    y.topics.flatMap((t) =>
      t.points.flatMap((p) => p.objectives.map((o, i) => ({ key: objectiveCode(p.code, i), text: o, point: p }))),
    ),
  );
  const group = (r: SpecRating) => items.filter((it) => ratings[it.key] === r);

  if (all.length === 0) {
    return (
      <div className="rounded-2xl card-surface p-6">
        <p className="font-semibold">Your confidence sheet is on its way.</p>
        <p className="mt-2 text-muted-foreground">Objectives appear here as lessons are published, ready for you to rate.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl card-surface p-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold">
              {igcse ? "Pearson Edexcel iGCSE Human Biology" : `KS3 Science${year !== "All years" ? `, ${year}` : ", Years 7 to 9"}`}
            </p>
            <AverageStarsBadge average={overallAvg} />
          </div>
          <p className="text-sm text-muted-foreground">
            {rated} of {all.length} objectives reflected on. Rate each from 1 to 3 stars.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant={view === "map" ? "default" : "ghost"} aria-pressed={view === "map"} onClick={() => setView("map")}>
            Confidence map
          </Button>
          <Button size="sm" variant={view === "focus" ? "default" : "ghost"} aria-pressed={view === "focus"} onClick={() => setView("focus")}>
            Where do I start?
          </Button>
        </div>
      </div>

      {view === "focus"
        ? (
            [
              ["notyet", "I need to review this again", "Pick two or three of these for your next session. No need to tackle them all."],
              ["almost", "Some tricky bits, I need to revise", "The foundation is there. A short recall or practice will lock these in."],
              ["gotit", "Feeling confident, I know it", "Lovely work. These feel solid."],
            ] as const
          ).map(([r, title, note]) => (
            <section key={r} className="rounded-2xl card-surface p-5">
              <h3 className="font-display font-bold">
                {title} ({group(r).length})
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">{note}</p>
              {group(r).length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">
                  Nothing here yet. Rate some objectives in your confidence map first.
                </p>
              ) : (
                <ul className="mt-4 grid gap-3">
                  {group(r).map((it) => {
                    const id = idFor(it.point.slug);
                    return (
                      <li key={it.key} className="grid gap-2 rounded-xl bg-background p-4">
                        <p className="text-sm text-muted-foreground">
                          <span className="font-semibold text-secondary">{it.point.number}</span> {it.point.title}
                        </p>
                        <p>{it.text}</p>
                        <div className="flex flex-wrap items-center gap-2">
                          {id ? (
                            <Button asChild size="sm" variant="brand">
                              <Link
                                to="/worksheets/$id"
                                params={{ id }}
                                onClick={() => rememberSpecOrigin({ code: it.point.code, lessonId: id, rating: ratings[it.key] ?? null })}
                              >
                                Open lesson
                              </Link>
                            </Button>
                          ) : (
                            r !== "gotit" && <span className="text-sm text-muted-foreground">Lesson coming soon</span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          ))
        : years.map((y) => {
            const unitCodes = y.topics.flatMap((t) => topicCodes(t.points));
            const unitAvg = averageStars(unitCodes.map((c) => ratings[c]));
            return (
              <section key={y.year}>
                <h3 className="mb-3 flex flex-wrap items-center gap-2 font-display font-bold">
                  <FlaskConical className="size-5 text-secondary" />
                  <span>{y.year}</span>
                  <AverageStarsBadge average={unitAvg} />
                </h3>
                <div className="grid gap-2">
                  {y.topics.map((t) => {
                    const tCodes = topicCodes(t.points);
                    const topicAvg = averageStars(tCodes.map((c) => ratings[c]));
                    return (
                      <details key={t.title} className="group rounded-2xl card-surface">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-semibold">
                          <span className="min-w-0">{t.title}</span>
                          <span className="flex shrink-0 items-center gap-2 text-sm font-normal text-muted-foreground">
                            <AverageStarsBadge average={topicAvg} />
                            <span>
                              {tCodes.filter((c) => ratings[c]).length}/{tCodes.length}
                            </span>
                            <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                          </span>
                        </summary>
                        <ul className="grid gap-2 px-4 pb-4">
                          {[...t.points]
                            .sort((a, b) =>
                              compareLessons(
                                { lesson_number: a.number, lesson_order: 0, title: a.title },
                                { lesson_number: b.number, lesson_order: 0, title: b.title },
                              ),
                            )
                            .map((p) => {
                              const id = idFor(p.slug);
                              const lessonAvg = averageStars(
                                p.objectives.map((_, i) => ratings[objectiveCode(p.code, i)]),
                              );
                              return (
                                <li key={p.code} className="grid gap-3 rounded-xl bg-background p-4">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="font-semibold">
                                      <span className="text-secondary">{p.number}</span> {p.title}
                                    </p>
                                    <AverageStarsBadge average={lessonAvg} />
                                  </div>
                                  <ObjectiveRatings code={p.code} objectives={p.objectives} ratings={ratings} />
                                  <div className="flex flex-wrap items-center justify-end gap-2">
                                    {id ? (
                                      <Button asChild size="sm" variant="brand">
                                        <Link
                                          to="/worksheets/$id"
                                          params={{ id }}
                                          onClick={() => rememberSpecOrigin({ code: p.code, lessonId: id, rating: ratings[p.code] ?? null })}
                                        >
                                          Open lesson
                                        </Link>
                                      </Button>
                                    ) : (
                                      <span className="text-sm text-muted-foreground">Lesson coming soon</span>
                                    )}
                                  </div>
                                </li>
                              );
                            })}
                        </ul>
                      </details>
                    );
                  })}
                </div>
              </section>
            );
          })}
    </div>
  );
}

/** AQA points keep AQA's own wording so students recognise them; lessons are shared with OCR where content matches. */
function AqaTracker({ publishedIds }: { publishedIds: string[] }) {
  const ratings = useSpecRatings();
  const all = useMemo(() => AQA_COMBINED_SPEC.flatMap((s) => s.sections.flatMap((sec) => sec.points)), []);
  const code = (c: string) => `AQA ${c}`;
  const rated = all.filter((p) => ratings[code(p.code)]).length;
  const overallAvg = averageStars(all.map((p) => ratings[code(p.code)]));

  return (
    <div className="grid gap-4">
      <div className="rounded-2xl card-surface p-5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold">AQA Combined Science: Trilogy (8464)</p>
          <AverageStarsBadge average={overallAvg} />
        </div>
        <p className="text-sm text-muted-foreground">
          {rated} of {all.length} points reflected on. Rate each from 1 to 3 stars.
        </p>
      </div>
      {AQA_COMBINED_SPEC.map((subject) => {
        const subjectAvg = averageStars(
          subject.sections.flatMap((sec) => sec.points.map((p) => ratings[code(p.code)])),
        );
        return (
          <section key={subject.id}>
            <h3 className="mb-3 flex flex-wrap items-center gap-2 font-display font-bold">
              <FlaskConical className="size-5 text-secondary" />
              <span>{subject.name}</span>
              <AverageStarsBadge average={subjectAvg} />
            </h3>
            <div className="grid gap-2">
              {subject.sections.map((sec) => {
                const secAvg = averageStars(sec.points.map((p) => ratings[code(p.code)]));
                return (
                  <details key={sec.id} className="group rounded-2xl card-surface">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-semibold">
                      <span className="min-w-0">{sec.title}</span>
                      <span className="flex shrink-0 items-center gap-2 text-sm font-normal text-muted-foreground">
                        <AverageStarsBadge average={secAvg} />
                        <span>
                          {sec.points.filter((p) => ratings[code(p.code)]).length}/{sec.points.length}
                        </span>
                        <ChevronDown className="size-4 transition-transform group-open:rotate-180" />
                      </span>
                    </summary>
                    <ul className="grid gap-2 px-4 pb-4">
                      {sec.points.map((p) => {
                        const ids = p.lessons.filter((id) => publishedIds.includes(id));
                        return (
                          <li key={p.code} className="grid gap-3 rounded-xl bg-background p-4">
                            <p>
                              <span className="font-bold text-secondary">{p.code}</span> {p.text}
                              {p.higher && (
                                <span className="ml-2 rounded-full border border-primary/20 px-2 py-0.5 text-sm">
                                  Higher only
                                </span>
                              )}
                            </p>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <RatingButtons code={code(p.code)} current={ratings[code(p.code)]} />
                              <div className="flex flex-wrap gap-2">
                                {ids.length === 0 ? (
                                  <span className="text-sm text-muted-foreground">Lesson coming soon</span>
                                ) : (
                                  ids.map((id, i) => (
                                    <Button key={id} asChild size="sm" variant="brand">
                                      <Link
                                        to="/worksheets/$id"
                                        params={{ id }}
                                        onClick={() => rememberSpecOrigin({ code: code(p.code), lessonId: id, rating: ratings[code(p.code)] ?? null })}
                                      >
                                        Confidence booster {ids.length > 1 ? i + 1 : ""}
                                      </Link>
                                    </Button>
                                  ))
                                )}
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </details>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

const ratedAgo = (time: number | undefined) => {
  if (!time) return "";
  const days = Math.floor((Date.now() - time) / 86_400_000);
  return days <= 0 ? "Rated today" : days === 1 ? "Rated yesterday" : `Rated ${days} days ago`;
};

/** Every objective or spec point a learner can rate for these lessons and board, keyed by its rating code. */
export function useKnownObjectives(lessons: Lesson[], board?: string) {
  return useMemo(() => {
    const starter = KS3_SPEC.flatMap((y) => y.topics.flatMap((t) => t.points));
    const publishedIds = lessons.map((l) => l.id);
    const map = new Map<string, { text: string; label: string; lessonId?: string }>();
    for (const l of lessons) {
      const code = starter.find((p) => p.slug === l.slug)?.code ?? `KS3-${l.slug}`;
      learningObjectives(l.description ?? "").forEach((text, i) =>
        map.set(objectiveCode(code, i), {
          text,
          label: [l.lesson_number, l.title].filter(Boolean).join(" "),
          lessonId: l.id,
        }),
      );
    }
    if (!board || board === "OCR") {
      for (const p of OCR_GATEWAY_SPEC.flatMap((s) => s.sections.flatMap((sec) => sec.points))) {
        const lessonId = (SPEC_LESSONS[p.code] ?? []).find((id) => publishedIds.includes(id));
        map.set(p.code, { text: p.text, label: p.code, ...(lessonId ? { lessonId } : {}) });
      }
    }
    if (!board || board === "AQA") {
      for (const p of AQA_COMBINED_SPEC.flatMap((s) => s.sections.flatMap((sec) => sec.points))) {
        const lessonId = p.lessons.find((id) => publishedIds.includes(id));
        map.set(`AQA ${p.code}`, { text: p.text, label: p.code, ...(lessonId ? { lessonId } : {}) });
      }
    }
    return map;
  }, [lessons, board]);
}

/** One calm next step per rating: the objective rated longest ago comes back first. */
export function FocusCards({ lessons, board, title }: { lessons: Lesson[]; board?: string; title?: string }) {
  const ratings = useSpecRatings();
  const times = useMemo(() => readSpecRatingTimes(), [ratings]);
  const known = useKnownObjectives(lessons, board);
  const groups = oldestFirst(ratings, times, [...known.keys()]);
  const total = groups.notyet.length + groups.almost.length + groups.gotit.length;
  if (total === 0 && title) return null;
  if (total === 0) {
    return (
      <div className="rounded-2xl card-surface p-6">
        <p className="font-semibold">Your next best step will appear here.</p>
        <p className="mt-2 text-muted-foreground">
          At the end of any lesson, rate each learning objective from 1 to 3 stars. This page will then gently bring back one thing at a time, starting with what you looked at longest ago.
        </p>
      </div>
    );
  }
  const step = (rating: "notyet" | "almost", heading: string, empty: string) => {
    const key = groups[rating][0];
    const item = key ? known.get(key) : undefined;
    const more = groups[rating].length - 1;
    return (
      <section className={`flex flex-col rounded-2xl border-l-4 card-surface p-5 ${rating === "notyet" ? "border-l-secondary" : "border-l-secondary-bright"}`}>
        <h3 className="font-display font-bold">{heading}</h3>
        {!key || !item ? (
          <p className="mt-3 text-muted-foreground">{empty}</p>
        ) : (
          <>
            <p className="mt-3 text-sm text-muted-foreground">{[item.label, ratedAgo(times[key])].filter(Boolean).join(", ")}</p>
            <p className="mt-2 text-lg">{item.text}</p>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-5">
              {item.lessonId ? (
                <Button asChild variant="brand">
                  <Link to="/worksheets/$id" params={{ id: item.lessonId }}>
                    Open lesson
                  </Link>
                </Button>
              ) : (
                <span className="text-sm text-muted-foreground">Lesson coming soon</span>
              )}
              {more > 0 && <span className="text-sm text-muted-foreground">{more} more will follow, one at a time.</span>}
            </div>
          </>
        )}
      </section>
    );
  };
  return (
    <>
      {title && <h3 className="mb-4 font-display font-bold">{title}</h3>}
      <div className={`grid gap-4 md:grid-cols-3 ${title ? "mb-10" : ""}`}>
        {step("notyet", "I need to review this again", "Nothing waiting here right now.")}
        {step("almost", "Some tricky bits, I need to revise", "Nothing waiting here right now.")}
        <section className="rounded-2xl border-l-4 border-l-primary card-surface p-5">
          <h3 className="font-display font-bold">Feeling confident, I know it</h3>
          {groups.gotit.length === 0 ? (
            <p className="mt-3 text-muted-foreground">Your confident objectives will collect here.</p>
          ) : (
            <details className="group mt-3">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-full border border-primary/25 px-4 py-2 font-semibold">
                <span>
                  {groups.gotit.length} {groups.gotit.length === 1 ? "objective feels" : "objectives feel"} solid
                </span>
                <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" />
              </summary>
              <ul className="mt-3 grid gap-2">
                {groups.gotit.map((key) => (
                  <li key={key} className="rounded-xl bg-background p-3 text-sm">
                    {known.get(key)?.text}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>
      </div>
    </>
  );
}
