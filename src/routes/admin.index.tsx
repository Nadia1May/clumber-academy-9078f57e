import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ADMIN_PASSCODE_STORAGE_KEY } from "@/lib/admin-config";
import { EXAM_BOARDS, SUBJECTS } from "@/lib/worksheet-taxonomy";
import type { Worksheet } from "@/lib/worksheet-types";
import { adminListWorksheets, saveWorksheet } from "@/lib/worksheets.functions";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Roadmap builder | Clumber Academy admin" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: RoadmapBuilder,
});

const passcode = () =>
  typeof window === "undefined" ? "" : (sessionStorage.getItem(ADMIN_PASSCODE_STORAGE_KEY) ?? "");

function RoadmapBuilder() {
  const [items, setItems] = useState<Worksheet[]>([]);
  const [subject, setSubject] = useState("GCSE Biology");
  const [board, setBoard] = useState("All Boards");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [newChapter, setNewChapter] = useState("");
  const [newChapterSheet, setNewChapterSheet] = useState("");

  const list = useServerFn(adminListWorksheets);
  const save = useServerFn(saveWorksheet);

  const load = async () => {
    setItems(await list({ data: { passcode: passcode() } }));
  };
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(
    () =>
      items.filter((item) => {
        const subjects = item.subjects.length ? item.subjects : [item.subject];
        const subjectOk = subjects.includes(subject);
        const boards = item.exam_boards;
        const boardOk =
          board === "All Boards" ||
          boards.length === 0 ||
          boards.includes("All Boards") ||
          boards.includes(board) ||
          (board.startsWith("AQA ") && boards.includes("AQA"));
        return subjectOk && boardOk;
      }),
    [items, subject, board],
  );

  const chapters = useMemo(() => {
    const grouped = new Map<string, Worksheet[]>();
    filtered.forEach((sheet) => {
      const chapter = sheet.chapter_title.trim() || "General";
      grouped.set(chapter, [...(grouped.get(chapter) ?? []), sheet]);
    });
    return [...grouped.entries()].map(([title, lessons]) => ({
      title,
      lessons: lessons.sort((a, b) => a.lesson_order - b.lesson_order || a.title.localeCompare(b.title)),
    }));
  }, [filtered]);

  const persist = async (sheet: Worksheet) => {
    await save({ data: { passcode: passcode(), worksheet: sheet } });
  };

  const move = async (lessons: Worksheet[], index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= lessons.length) return;
    const next = [...lessons];
    const a = next[index]!;
    const b = next[target]!;
    next[index] = b;
    next[target] = a;
    setBusy(true);
    setStatus("");
    try {
      await Promise.all(
        next.map((sheet, i) => (sheet.lesson_order === i ? Promise.resolve() : persist({ ...sheet, lesson_order: i }))),
      );
      await load();
      setStatus("Lesson order updated.");
    } catch {
      setStatus("Something went wrong saving the new order.");
    } finally {
      setBusy(false);
    }
  };

  const attach = async (chapterTitle: string, lessons: Worksheet[], worksheetId: string) => {
    const sheet = items.find((item) => item.id === worksheetId);
    if (!sheet) return;
    setBusy(true);
    setStatus("");
    try {
      await persist({ ...sheet, chapter_title: chapterTitle, lesson_order: lessons.length });
      await load();
      setStatus(`Added "${sheet.title}" to ${chapterTitle}.`);
    } catch {
      setStatus("Something went wrong attaching that worksheet.");
    } finally {
      setBusy(false);
    }
  };

  const startChapter = async () => {
    const sheet = items.find((item) => item.id === newChapterSheet);
    const title = newChapter.trim();
    if (!sheet || !title) return;
    setBusy(true);
    setStatus("");
    try {
      await persist({ ...sheet, chapter_title: title, lesson_order: 0 });
      await load();
      setNewChapter("");
      setNewChapterSheet("");
      setStatus(`Started "${title}" with ${sheet.title}.`);
    } catch {
      setStatus("Something went wrong starting that chapter.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <h2 className="font-display text-2xl font-extrabold">Student Hub &amp; Roadmaps</h2>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Choose a subject and exam board, then arrange worksheets into chapters. The order you set here is the
        order students see, and it drives the previous and next lesson links on each worksheet.
      </p>

      {status && <p className="mt-4 rounded-lg border border-primary/15 bg-card px-4 py-3 text-sm">{status}</p>}

      <div className="mt-6 grid gap-4 rounded-lg border border-primary/10 bg-card p-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="rm-subject">Subject</Label>
          <select
            id="rm-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
          >
            {SUBJECTS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="rm-board">Exam board</Label>
          <select
            id="rm-board"
            value={board}
            onChange={(e) => setBoard(e.target.value)}
            className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
          >
            {EXAM_BOARDS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {chapters.length === 0 && (
        <p className="mt-6 rounded-lg border border-primary/10 bg-card p-8 text-muted-foreground">
          No worksheets match this subject and board yet. Create one in the Worksheets tab, then come back to
          place it on the roadmap.
        </p>
      )}

      <div className="mt-6 grid gap-6">
        {chapters.map((chapter, chapterIndex) => (
          <ChapterSection
            key={chapter.title}
            chapter={chapter}
            chapterIndex={chapterIndex}
            busy={busy}
            allSheets={filtered}
            onMove={move}
            onAttach={attach}
            onPersist={async (sheet) => {
              setBusy(true);
              setStatus("");
              try {
                await persist(sheet);
                await load();
                setStatus("Saved.");
              } catch {
                setStatus("Something went wrong saving.");
              } finally {
                setBusy(false);
              }
            }}
          />
        ))}
      </div>

      <div className="mt-8 rounded-lg border border-dashed border-primary/25 p-5">
        <p className="font-semibold">Start a new chapter</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Pick an existing worksheet and give it a new chapter name, for example "Chapter 2: Organisation".
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
          <Input
            value={newChapter}
            onChange={(e) => setNewChapter(e.target.value)}
            placeholder="Chapter name"
            aria-label="New chapter name"
          />
          <select
            value={newChapterSheet}
            onChange={(e) => setNewChapterSheet(e.target.value)}
            aria-label="Worksheet to place in the new chapter"
            className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
          >
            <option value="">Choose a worksheet…</option>
            {filtered.map((sheet) => (
              <option key={sheet.id} value={sheet.id}>
                {sheet.title}
              </option>
            ))}
          </select>
          <Button disabled={busy || !newChapter.trim() || !newChapterSheet} onClick={() => void startChapter()}>
            {busy ? <Loader2 className="animate-spin" /> : <Plus />} Add chapter
          </Button>
        </div>
      </div>
    </div>
  );
}

function ChapterSection({
  chapter,
  chapterIndex,
  busy,
  allSheets,
  onMove,
  onAttach,
  onPersist,
}: {
  chapter: { title: string; lessons: Worksheet[] };
  chapterIndex: number;
  busy: boolean;
  allSheets: Worksheet[];
  onMove: (lessons: Worksheet[], index: number, delta: number) => void;
  onAttach: (chapterTitle: string, lessons: Worksheet[], worksheetId: string) => void;
  onPersist: (sheet: Worksheet) => void;
}) {
  const [name, setName] = useState(chapter.title);
  const [attachId, setAttachId] = useState("");
  const elsewhere = allSheets.filter((sheet) => (sheet.chapter_title.trim() || "General") !== chapter.title);

  const rename = () => {
    const title = name.trim();
    if (!title || title === chapter.title) return;
    chapter.lessons.forEach((sheet) => onPersist({ ...sheet, chapter_title: title }));
  };

  return (
    <section className="rounded-lg border border-primary/10 bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid min-w-64 flex-1 gap-2">
          <Label htmlFor={`chapter-${chapterIndex}`}>Chapter {chapterIndex + 1} name</Label>
          <Input id={`chapter-${chapterIndex}`} value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <Button variant="brand" disabled={busy || !name.trim() || name.trim() === chapter.title} onClick={rename}>
          <Save /> Rename chapter
        </Button>
      </div>

      <div className="mt-5 grid gap-3">
        {chapter.lessons.map((sheet, index) => (
          <LessonRow
            key={sheet.id}
            sheet={sheet}
            index={index}
            total={chapter.lessons.length}
            busy={busy}
            onMove={(delta) => onMove(chapter.lessons, index, delta)}
            onPersist={onPersist}
          />
        ))}
      </div>

      {elsewhere.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-primary/10 pt-4">
          <select
            value={attachId}
            onChange={(e) => setAttachId(e.target.value)}
            aria-label={`Attach a worksheet to ${chapter.title}`}
            className="h-11 min-w-56 rounded-lg border border-primary/20 bg-background px-3"
          >
            <option value="">Attach an existing worksheet…</option>
            {elsewhere.map((sheet) => (
              <option key={sheet.id} value={sheet.id}>
                {sheet.title} ({sheet.chapter_title || "General"})
              </option>
            ))}
          </select>
          <Button
            variant="ghost"
            disabled={busy || !attachId}
            onClick={() => {
              onAttach(chapter.title, chapter.lessons, attachId);
              setAttachId("");
            }}
          >
            <Plus /> Attach to this chapter
          </Button>
        </div>
      )}
    </section>
  );
}

function LessonRow({
  sheet,
  index,
  total,
  busy,
  onMove,
  onPersist,
}: {
  sheet: Worksheet;
  index: number;
  total: number;
  busy: boolean;
  onMove: (delta: number) => void;
  onPersist: (sheet: Worksheet) => void;
}) {
  const [lessonNumber, setLessonNumber] = useState(sheet.lesson_number);
  const [minutes, setMinutes] = useState(String(sheet.estimated_minutes));
  const dirty =
    lessonNumber !== sheet.lesson_number || Number(minutes) !== sheet.estimated_minutes;

  return (
    <div className="grid gap-3 rounded-lg border border-primary/10 bg-background p-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center">
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" aria-label="Move up" disabled={busy || index === 0} onClick={() => onMove(-1)}>
          <ArrowUp />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Move down"
          disabled={busy || index === total - 1}
          onClick={() => onMove(1)}
        >
          <ArrowDown />
        </Button>
      </div>
      <div className="min-w-0">
        <p className="font-semibold">{sheet.title}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {sheet.published ? "Published" : "Draft"} · position {index + 1} of {total}
        </p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div className="grid w-28 gap-1">
            <Label htmlFor={`ln-${sheet.id}`} className="text-xs">Lesson number</Label>
            <Input id={`ln-${sheet.id}`} value={lessonNumber} onChange={(e) => setLessonNumber(e.target.value)} placeholder="1.1" />
          </div>
          <div className="grid w-28 gap-1">
            <Label htmlFor={`em-${sheet.id}`} className="text-xs">Minutes</Label>
            <Input id={`em-${sheet.id}`} type="number" min="1" max="240" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
          </div>
          {dirty && (
            <Button
              variant="brand"
              disabled={busy}
              onClick={() =>
                onPersist({
                  ...sheet,
                  lesson_number: lessonNumber.trim(),
                  estimated_minutes: Math.max(1, Number(minutes) || 5),
                })
              }
            >
              <Save /> Save details
            </Button>
          )}
        </div>
      </div>
      <Button asChild variant="ghost">
        <Link to="/admin/worksheets">
          <Pencil /> Edit content
        </Link>
      </Button>
    </div>
  );
}
