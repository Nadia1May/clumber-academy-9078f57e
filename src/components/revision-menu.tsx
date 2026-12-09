import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKnownObjectives, useSpecRatings } from "@/components/spec-confidence";
import { oldestFirst, ratingLabel, readSpecRatingTimes, SPEC_RATINGS } from "@/lib/spec-confidence";
import { focusCodes, MENU_COURSES } from "@/lib/revision-menu";

type Lesson = { id: string; slug: string; description?: string; title?: string; lesson_number?: string };

/** A personal revision menu built from the learner's own RAG ratings, with printable planner and RAG sheets. */
export function RevisionMenu({ lessons, board, courseLabel, lessonLinks = false }: { lessons: Lesson[]; board: string; courseLabel: string; lessonLinks?: boolean }) {
  const ratings = useSpecRatings();
  const known = useKnownObjectives(lessons, board);
  const times = useMemo(() => readSpecRatingTimes(), [ratings]);
  const focus = focusCodes(oldestFirst(ratings, times, [...known.keys()])).flatMap((code) => { const item = known.get(code); return item ? [{ code, ...item }] : []; });
  const [sheet, setSheet] = useState<"planner" | "rag" | null>(null);
  useEffect(() => {
    if (!sheet) return;
    const done = () => setSheet(null);
    window.addEventListener("afterprint", done);
    window.print();
    return () => window.removeEventListener("afterprint", done);
  }, [sheet]);
  const feastLesson = lessonLinks ? focus.find((item) => item.lessonId)?.lessonId : undefined;
  const rows = [...known.entries()];

  return <section aria-labelledby="revision-menu-title" className="rounded-3xl card-surface p-5 sm:p-7">
    <h3 id="revision-menu-title" className="font-display font-bold">My revision menu</h3>
    <p className="mt-2 max-w-2xl text-muted-foreground">Built from your own RAG sheet. Pick whichever size suits today, every one of them counts.</p>
    <h4 className="mt-6 font-semibold">This week's focus</h4>
    {focus.length === 0 ? <p className="mt-2 text-muted-foreground">Rate a few points on your RAG sheet as Not quite yet or Almost there, and your personal focus will appear here.</p>
      : <ul className="mt-3 grid gap-2">{focus.map((item) => <li key={item.code} className="rounded-xl bg-background p-4"><p className="text-sm text-muted-foreground">{[item.label, ratingLabel(ratings[item.code])].filter(Boolean).join(", ")}</p><p className="mt-1">{item.text}</p></li>)}</ul>}
    <div className="mt-6 grid gap-4 md:grid-cols-3">{MENU_COURSES.map((course) => <div key={course.id} className="flex flex-col rounded-2xl border border-primary/15 bg-background p-4">
      <p className="font-display text-xl font-bold">{course.name}</p><p className="text-sm font-semibold text-secondary">{course.time}</p><p className="mt-2 text-muted-foreground">{course.idea}</p>
      {course.id === "feast" && feastLesson && <Button asChild variant="brand" size="sm" className="mt-4 self-start"><Link to="/worksheets/$id" params={{ id: feastLesson }}>Open lesson</Link></Button>}
    </div>)}</div>
    <div className="mt-6 flex flex-wrap gap-3">
      <Button variant="brand" className="whitespace-normal" onClick={() => setSheet("planner")}><Printer /> Print my weekly planner</Button>
      <Button variant="outline" className="whitespace-normal" onClick={() => setSheet("rag")}><Printer /> Print my RAG sheet</Button>
    </div>
    <p className="mt-3 text-sm text-muted-foreground">To keep a copy, choose Save as PDF in the print window.</p>
    {sheet && createPortal(<div className="print-sheet">
      <p style={{ fontSize: 14 }}>Clumber Academy, Your Path, Your Pace.</p>
      <h1 style={{ fontSize: 26, fontWeight: 800, margin: "4px 0" }}>{sheet === "planner" ? "My weekly revision menu" : "My RAG sheet"}</h1>
      <p>{courseLabel}</p>
      <p style={{ margin: "14px 0" }}>Name: ____________________________ {sheet === "planner" ? "Week of" : "Date"}: ____________________</p>
      {sheet === "planner" ? <>
        <h2 className="print-heading">This week's focus</h2>
        <ol style={{ paddingLeft: 20, listStyle: "decimal" }}>{focus.length ? focus.map((item) => <li key={item.code} style={{ marginBottom: 6 }}>{item.text} <span style={{ fontSize: 14 }}>({[item.label, ratingLabel(ratings[item.code])].filter(Boolean).join(", ")})</span></li>) : [1, 2, 3].map((n) => <li key={n} style={{ marginBottom: 14 }}>______________________________________________________________</li>)}</ol>
        <h2 className="print-heading">The menu, pick any size</h2>
        <ul>{MENU_COURSES.map((course) => <li key={course.id} style={{ marginBottom: 4 }}><strong>{course.name}</strong> ({course.time}): {course.idea}</li>)}</ul>
        <h2 className="print-heading">My sessions, in any order, on any day</h2>
        <table className="print-table"><tbody>{[1, 2, 3, 4, 5].map((n) => <tr key={n}><td style={{ width: "22%" }}>Session {n}<br />Day: __________</td><td style={{ width: "38%" }}>○ Starter &nbsp; ○ Main &nbsp; ○ Feast</td><td>What I did:</td></tr>)}</tbody></table>
        <h2 className="print-heading">Wins and questions for Nadia</h2>
        <div style={{ border: "1px solid #123524", borderRadius: 8, height: 130 }} />
      </> : <>
        <p style={{ fontSize: 14 }}>● shows how each point felt when this was printed. Fill in a new circle whenever it changes.</p>
        <table className="print-table"><thead><tr><th>Learning point</th>{SPEC_RATINGS.map((r) => <th key={r.value} style={{ width: "12%" }}>{r.label}</th>)}</tr></thead>
          <tbody>{rows.map(([code, item], index) => <tr key={code}><td>{item.label !== rows[index - 1]?.[1].label && <strong style={{ display: "block" }}>{item.label}</strong>}{item.text}</td>{SPEC_RATINGS.map((r) => <td key={r.value} style={{ textAlign: "center" }}>{ratings[code] === r.value ? "●" : "○"}</td>)}</tr>)}</tbody></table>
        {rows.length === 0 && <p>No learning points are listed for this course yet.</p>}
      </>}
    </div>, document.body)}
  </section>;
}
