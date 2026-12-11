import { CurriculumTree } from "@/components/curriculum-tree";
import { LearningObjectives } from "@/components/learning-objectives";
import { curriculumChapters, lessonSections } from "@/lib/curriculum-structure";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Check, ChevronDown, Copy, FolderCog, Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { WorksheetBlocks } from "@/components/worksheet-blocks";
import { TaskTimerBar } from "@/components/task-timer-bar";
import { BlockDrawer, BlockEditor } from "@/components/admin-block-editors";
import { getStoredAdminPasscode } from "@/lib/admin-config";
import { LessonJsonImport } from "@/components/lesson-json-import";
import { withLinkedCards, type ImportedLesson } from "@/lib/lesson-import";
import { adminSaveRevisionCard } from "@/lib/revision-cards.functions";
import { EXAM_BOARDS, GENERAL_TOPIC_BOARD, isCoreLesson, isHigherOnly, isKs3Subject, isTripleOnly, KS3_YEARS, SUBJECTS, TIERS, TOPIC_BOARDS } from "@/lib/worksheet-taxonomy";
import {
  lessonMinutes,
  blockLabels,
  cloneBlock,
  newBlock,
  timedTasks,
  isReadingBlock,
  type Worksheet,
  type WorksheetBlock,
} from "@/lib/worksheet-types";
import {
  adminCreateTopic,
  adminDeleteTopic,
  adminListTopics,
  adminListWorksheets,
  adminRenameTopic,
  adminReorderTopics,
  adminSetTopicFlags,
  adminSetWorksheetsPublished,
  deleteWorksheet,
  saveWorksheet,
  type CurriculumTopic,
} from "@/lib/worksheets.functions";

export const Route = createFileRoute("/admin/worksheets")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Worksheet admin | Clumber Academy" },
      { name: "description", content: "Private worksheet management for Clumber Academy." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Worksheet admin | Clumber Academy" },
      { property: "og:description", content: "Private curriculum and worksheet management for Clumber Academy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminWorksheets,
});

type Draft = Omit<Worksheet, "id" | "updated_at"> & { id?: string };

const emptyDraft = (): Draft => ({
  title: "",
  slug: "",
  subject: "GCSE Biology",
  subjects: [],
  year_group: "",
  exam_boards: [],
  science_types: [],
  tiers: [],
  description: "",
  chapter_title: "General",
  sub_topic: "",
  lesson_number: "",
  lesson_order: 0,
  estimated_minutes: 5,
  published: false,
  blocks: [],
});

function TagPicker({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: readonly string[];
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const toggle = (value: string) =>
    onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value]);
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const on = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(option)}
              className={`min-h-11 rounded-lg border px-4 py-2 text-sm transition-colors ${
                on ? "border-primary bg-primary text-primary-foreground" : "border-primary/20 bg-background hover:border-primary/40"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AdminWorksheets() {
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<Worksheet[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [topics, setTopics] = useState<CurriculumTopic[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [status, setStatus] = useState("");
  const [filterSubject, setFilterSubject] = useState("All");
  const [filterBoard, setFilterBoard] = useState("All");
  const [draftsOnly, setDraftsOnly] = useState(false);
  const [treeScope, setTreeScope] = useState<"all" | "core" | "extensions">("all");
  const [managingTopics, setManagingTopics] = useState(false);
  const [topicSubject, setTopicSubject] = useState<string>(SUBJECTS[0]);
  const [topicBoard, setTopicBoard] = useState<string>("Edexcel");
  const [topicYear, setTopicYear] = useState<string>(KS3_YEARS[0]);
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [editingTopicTitle, setEditingTopicTitle] = useState("");
  const [newTopicForDraft, setNewTopicForDraft] = useState(false);
  const [draftTopicTitle, setDraftTopicTitle] = useState("");
  const [editorTab, setEditorTab] = useState<"edit" | "preview">("edit");
  const [autoState, setAutoState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [saveError, setSaveError] = useState("");
  const lastSaved = useRef("");

  const list = useServerFn(adminListWorksheets);
  const save = useServerFn(saveWorksheet);
  const saveCard = useServerFn(adminSaveRevisionCard);
  const remove = useServerFn(deleteWorksheet);
  const listTopics = useServerFn(adminListTopics);
  const createTopic = useServerFn(adminCreateTopic);
  const renameTopic = useServerFn(adminRenameTopic);
  const removeTopic = useServerFn(adminDeleteTopic);
  const reorderTopics = useServerFn(adminReorderTopics);
  const setTopicFlags = useServerFn(adminSetTopicFlags);
  const setPublished = useServerFn(adminSetWorksheetsPublished);

  const load = async () => {
    setBusy(true);
    try {
      const passcode = getStoredAdminPasscode();
      const [rows, topicRows] = await Promise.all([
        list({ data: { passcode } }),
        listTopics({ data: { passcode } }),
      ]);
      setItems(rows);
      setSelected([]);
      setTopics(topicRows);
    } finally {
      setBusy(false);
    }
  };

  const subjectTopics = useMemo(
    () =>
      topics
        .filter(
          (topic) =>
            topic.subject === topicSubject &&
            topic.exam_board === topicBoard &&
            (!isKs3Subject(topicSubject) || topic.year_group === topicYear),
        )
        .sort((a, b) => a.topic_order - b.topic_order),
    [topics, topicSubject, topicBoard, topicYear],
  );

  const addTopic = async (subject: string, title: string, yearGroup = "", board = GENERAL_TOPIC_BOARD) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setBusy(true);
    try {
      await createTopic({ data: { passcode: getStoredAdminPasscode(), subject, title: trimmed, year_group: yearGroup, exam_board: board } });
      setNewTopicTitle("");
      const topicRows = await listTopics({ data: { passcode: getStoredAdminPasscode() } });
      setTopics(topicRows);
      setStatus(`Topic "${trimmed}" added to ${yearGroup ? `${yearGroup} ` : ""}${subject} (${board}).`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not add that topic.");
    } finally {
      setBusy(false);
    }
  };

  const saveTopicRename = async () => {
    if (!editingTopicId) return;
    setBusy(true);
    try {
      await renameTopic({ data: { passcode: getStoredAdminPasscode(), id: editingTopicId, title: editingTopicTitle } });
      setEditingTopicId(null);
      await load();
      setStatus("Topic renamed, and every lesson using it has been updated.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not rename that topic.");
    } finally {
      setBusy(false);
    }
  };

  const moveTopic = async (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= subjectTopics.length) return;
    const next = [...subjectTopics];
    const a = next[index]!;
    const b = next[target]!;
    next[index] = b;
    next[target] = a;
    setTopics((current) => {
      const others = current.filter(
        (topic) =>
          !(
            topic.subject === topicSubject &&
            topic.exam_board === topicBoard &&
            (!isKs3Subject(topicSubject) || topic.year_group === topicYear)
          ),
      );
      return [...others, ...next.map((topic, i) => ({ ...topic, topic_order: i }))];
    });
    await reorderTopics({ data: { passcode: getStoredAdminPasscode(), orderedIds: next.map((topic) => topic.id) } });
  };

  const draftTopicBoard = (sheet: Draft) =>
    sheet.exam_boards.find((board) => board !== "All Boards") ?? GENERAL_TOPIC_BOARD;

  const addTopicFromDraft = async () => {
    if (!draft) return;
    const subject = draft.subjects[0] ?? draft.subject;
    const title = draftTopicTitle.trim();
    if (!title) return;
    setBusy(true);
    try {
      await createTopic({
        data: {
          passcode: getStoredAdminPasscode(),
          subject,
          title,
          year_group: draft.year_group,
          exam_board: draftTopicBoard(draft),
        },
      });
      const topicRows = await listTopics({ data: { passcode: getStoredAdminPasscode() } });
      setTopics(topicRows);
      update({ chapter_title: title });
      setNewTopicForDraft(false);
      setDraftTopicTitle("");
      setStatus(`Topic "${title}" added to ${subject} and selected for this lesson.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not add that topic.");
    } finally {
      setBusy(false);
    }
  };

  const deleteTopic = async (topic: CurriculumTopic) => {
    if (!confirm(`Remove the topic "${topic.title}" from the dropdown list? Lessons already in it will keep their topic name.`)) return;
    setBusy(true);
    try {
      await removeTopic({ data: { passcode: getStoredAdminPasscode(), id: topic.id } });
      setTopics((current) => current.filter((item) => item.id !== topic.id));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(
    () =>
      items.filter((item) => {
        const subjectOk = filterSubject === "All" || item.subjects.includes(filterSubject);
        const boardOk =
          filterBoard === "All" || item.exam_boards.includes(filterBoard) || item.exam_boards.includes("All Boards");
        const scopeOk =
          treeScope === "all" ||
          (treeScope === "core" ? isCoreLesson(item) : !isCoreLesson(item));
        return subjectOk && boardOk && scopeOk && (!draftsOnly || !item.published);
      }),
    [items, filterSubject, filterBoard, treeScope, draftsOnly],
  );

  const allFilteredSelected = filtered.length > 0 && filtered.every((item) => selected.includes(item.id));

  const bulkPublish = async (ids: string[], published: boolean) => {
    if (ids.length === 0) return;
    setBusy(true);
    try {
      await setPublished({ data: { passcode: getStoredAdminPasscode(), ids, published } });
      setItems((current) => current.map((item) => (ids.includes(item.id) ? { ...item, published } : item)));
      setSelected([]);
      setStatus(`${ids.length} lesson${ids.length === 1 ? "" : "s"} ${published ? "published" : "moved to drafts"}.`);
    } catch {
      setStatus("Could not update those lessons, please try again.");
    } finally {
      setBusy(false);
    }
  };

  const toggleTopicFlag = async (topic: CurriculumTopic, flag: "higher_only" | "triple_only") => {
    const next = { higher_only: topic.higher_only, triple_only: topic.triple_only, [flag]: !topic[flag] };
    setTopics((current) => current.map((item) => (item.id === topic.id ? { ...item, ...next } : item)));
    try {
      await setTopicFlags({ data: { passcode: getStoredAdminPasscode(), id: topic.id, higher_only: next.higher_only, triple_only: next.triple_only } });
    } catch {
      setStatus("Could not update that topic flag, please try again.");
      const topicRows = await listTopics({ data: { passcode: getStoredAdminPasscode() } });
      setTopics(topicRows);
    }
  };

  const tree = useMemo(() => curriculumChapters(filtered, topics, filterBoard), [filtered, topics, filterBoard]);
  const [openBoards, setOpenBoards] = useState<Set<string>>(new Set());
  /** Admin groups curricula by board: KS3 first, then each exam board, then general. */
  const boardGroups = (chapters: typeof tree) => {
    const label = (c: (typeof tree)[number]) =>
      isKs3Subject(c.subject) ? "KS3 (National Curriculum)" : c.board === GENERAL_TOPIC_BOARD ? "All Boards / General" : c.board;
    const order = ["KS3 (National Curriculum)", ...EXAM_BOARDS, "All Boards / General"];
    const map = new Map<string, typeof tree>();
    chapters.forEach((c) => { const k = label(c); map.set(k, [...(map.get(k) ?? []), c]); });
    return [...map].sort(([a], [b]) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
  };

  const suggestLessonNumber = (lessons: Worksheet[]) => {
    const last = lessons[lessons.length - 1];
    const parts = (last?.lesson_number ?? "").split(/[^0-9]+/).filter(Boolean).map(Number);
    if (!parts.length) return `${lessons.length + 1}`;
    parts[parts.length - 1] = (parts[parts.length - 1] ?? 0) + 1;
    return parts.join(".");
  };

  const openDraft = (next: Draft) => {
    lastSaved.current = JSON.stringify(next);
    setAutoState("idle");
    setDraft(next);
    setEditorTab("edit");
    setStatus("");
  };

  /** Scope (Higher / Triple) carried by a topic, so lessons added to it inherit the right tags. */
  const topicScope = (subject: string, chapter: string, year = "", board = GENERAL_TOPIC_BOARD) => {
    const topic = topics.find(
      (item) =>
        item.subject === subject &&
        item.title === chapter &&
        (item.exam_board === board || item.exam_board === GENERAL_TOPIC_BOARD) &&
        (!isKs3Subject(subject) || item.year_group === year),
    );
    return {
      tiers: topic?.higher_only ? ["GCSE Higher"] : [],
      science_types: topic?.triple_only ? ["Triple science"] : [],
    };
  };

  const addLessonToTopic = (subject: string, chapter: string, lessons: Worksheet[], year = "", board = GENERAL_TOPIC_BOARD) => {
    openDraft({
      ...emptyDraft(),
      subject,
      subjects: [subject],
      year_group: year,
      chapter_title: chapter,
      exam_boards: board === GENERAL_TOPIC_BOARD ? ["All Boards"] : [board],
      lesson_number: suggestLessonNumber(lessons),
      lesson_order: lessons.length ? Math.max(...lessons.map((lesson) => lesson.lesson_order)) + 1 : 0,
      ...topicScope(subject, chapter, year, board),
    });
  };

  const update = (patch: Partial<Draft>) => setDraft((current) => (current ? { ...current, ...patch } : current));
  const updateBlock = (index: number, block: WorksheetBlock) =>
    setDraft((current) =>
      current ? { ...current, blocks: current.blocks.map((item, i) => (i === index ? block : item)) } : current,
    );
  const moveBlock = (index: number, delta: number) =>
    setDraft((current) => {
      if (!current) return current;
      const next = [...current.blocks];
      const target = index + delta;
      if (target < 0 || target >= next.length) return current;
      const a = next[index]!;
      const b = next[target]!;
      next[index] = b;
      next[target] = a;
      return { ...current, blocks: next };
    });

  /* A pasted lesson fills the open editor. Its cards are saved as drafts tagged like this lesson, then linked in. */
  const importLesson = async (lesson: ImportedLesson) => {
    if (!draft) return;
    const passcode = getStoredAdminPasscode();
    const hasChapter = Boolean(draft.chapter_title.trim()) && draft.chapter_title !== "General";
    const chapter = hasChapter ? draft.chapter_title : lesson.chapter_title || draft.chapter_title;
    const cardIds: string[] = [];
    for (const card of lesson.cards) {
      const row = await saveCard({
        data: {
          passcode,
          card: {
            ...card,
            subjects: draft.subjects.length ? draft.subjects : [draft.subject],
            topics: [chapter],
            exam_boards: draft.exam_boards,
            year_group: draft.year_group,
            higher_only: isHigherOnly(draft.tiers),
            triple_only: isTripleOnly(draft.science_types),
            published: false,
          },
        },
      });
      cardIds.push(row.id);
    }
    update({
      title: draft.title.trim() || lesson.title,
      description: lesson.description || draft.description,
      chapter_title: chapter,
      sub_topic: hasChapter ? draft.sub_topic : draft.sub_topic || lesson.sub_topic,
      lesson_number: draft.lesson_number || lesson.lesson_number,
      blocks: withLinkedCards(lesson.blocks, cardIds),
    });
  };

  /* Draft lessons save themselves quietly a moment after typing stops. Published lessons only change when Publish is pressed. */
  useEffect(() => {
    if (!draft || draft.published || !draft.title.trim()) return;
    const snapshot = JSON.stringify(draft);
    if (snapshot === lastSaved.current) return;
    const timer = window.setTimeout(async () => {
      setAutoState("saving");
      try {
        const { id } = await save({ data: { passcode: getStoredAdminPasscode(), worksheet: { ...draft, published: false } } });
        lastSaved.current = JSON.stringify({ ...draft, id });
        if (!draft.id) setDraft((current) => (current && !current.id ? { ...current, id } : current));
        setAutoState("saved");
        setSaveError("");
      } catch (error) {
        console.error("Autosave failed", error);
        setSaveError(error instanceof Error ? error.message : String(error));
        setAutoState("error");
      }
    }, 1500);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft]);

  const publish = async (published: boolean) => {
    if (!draft) return;
    if (!draft.title.trim()) {
      setStatus("Please add a title first.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      await save({ data: { passcode: getStoredAdminPasscode(), worksheet: { ...draft, published } } });
      setDraft(null);
      await load();
      setStatus(published ? "Worksheet published." : "Draft saved.");
    } catch (error) {
      console.error("Save failed", error);
      setStatus(`Something went wrong saving that worksheet. ${error instanceof Error ? error.message : ""}`.trim());
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold">Worksheets & Lessons</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">Your curriculum at a glance. Lessons are grouped by subject and topic, exactly as students see them in the Student Hub. Use "Add lesson to this topic" to grow a topic, and the chapter and lesson number are filled in for you.</p>
        </div>
        {!draft && (
          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              variant={managingTopics ? "default" : "brand"}
              onClick={() => { setManagingTopics((current) => !current); setStatus(""); }}
            >
              <FolderCog /> Manage topics
            </Button>
            <Button size="lg" onClick={() => { openDraft(emptyDraft()); setManagingTopics(false); }}>
              <Plus /> Add new worksheet
            </Button>
          </div>
        )}
      </div>

      {managingTopics && !draft && (
        <div className="mt-8 grid gap-5 rounded-lg border border-primary/10 bg-card p-6">
          <div>
            <h3 className="font-display text-xl font-extrabold">Curriculum topics</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              These are the topic lists that appear in the lesson editor dropdown. Add your exam board's topics in your own wording and order, nothing is pre-filled. Tap "Higher only" or "Triple only" on a topic to mark it as extension content, and new lessons added to it will inherit the right tags automatically.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="topic-subject">Subject</Label>
              <select
                id="topic-subject"
                value={topicSubject}
                onChange={(e) => { setTopicSubject(e.target.value); setEditingTopicId(null); }}
                className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
              >
                {SUBJECTS.map((subject) => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="topic-board">Exam board</Label>
              <select
                id="topic-board"
                value={topicBoard}
                onChange={(e) => { setTopicBoard(e.target.value); setEditingTopicId(null); }}
                className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
              >
                {TOPIC_BOARDS.map((board) => (
                  <option key={board} value={board}>{board}</option>
                ))}
              </select>
            </div>
          </div>
          {isKs3Subject(topicSubject) && (
            <div className="grid gap-2">
              <Label>Year group</Label>
              <div className="flex flex-wrap gap-2">
                {KS3_YEARS.map((year) => (
                  <button
                    key={year}
                    type="button"
                    aria-pressed={topicYear === year}
                    onClick={() => { setTopicYear(year); setEditingTopicId(null); }}
                    className={`min-h-11 rounded-lg border px-4 py-2 text-sm transition-colors ${
                      topicYear === year
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-primary/20 bg-background hover:border-primary/40"
                    }`}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="grid gap-2">
            {subjectTopics.length === 0 && (
              <p className="rounded-lg border border-dashed border-primary/25 p-4 text-sm text-muted-foreground">
                No topics for {isKs3Subject(topicSubject) ? `${topicYear} ` : ""}{topicSubject} ({topicBoard}) yet. Add your first one below.
              </p>
            )}
            {subjectTopics.map((topic, index) => (
              <div key={topic.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/10 bg-background px-4 py-3">
                <span className="inline-flex min-w-8 justify-center rounded-lg border border-primary/20 bg-primary/5 px-2 py-1 text-sm font-semibold text-primary">
                  {index + 1}
                </span>
                {editingTopicId === topic.id ? (
                  <>
                    <Input
                      value={editingTopicTitle}
                      onChange={(e) => setEditingTopicTitle(e.target.value)}
                      className="min-w-0 flex-1"
                      autoFocus
                      onKeyDown={(e) => { if (e.key === "Enter") void saveTopicRename(); if (e.key === "Escape") setEditingTopicId(null); }}
                    />
                    <Button variant="ghost" size="icon" aria-label="Save topic name" disabled={busy} onClick={() => void saveTopicRename()}><Check /></Button>
                    <Button variant="ghost" size="icon" aria-label="Cancel rename" onClick={() => setEditingTopicId(null)}><X /></Button>
                  </>
                ) : (
                  <>
                    <p className="min-w-0 flex-1 font-semibold">{topic.title}</p>
                    {!isKs3Subject(topicSubject) && (
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          aria-pressed={topic.higher_only}
                          title="Mark this topic as Higher Tier only"
                          onClick={() => void toggleTopicFlag(topic, "higher_only")}
                          className={`rounded-full border px-2 py-1 text-xs font-semibold transition-colors ${
                            topic.higher_only
                              ? "border-secondary bg-secondary text-secondary-foreground"
                              : "border-primary/20 text-muted-foreground hover:border-secondary/50"
                          }`}
                        >
                          Higher only
                        </button>
                        <button
                          type="button"
                          aria-pressed={topic.triple_only}
                          title="Mark this topic as Triple (Separate) Science only"
                          onClick={() => void toggleTopicFlag(topic, "triple_only")}
                          className={`rounded-full border px-2 py-1 text-xs font-semibold transition-colors ${
                            topic.triple_only
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-primary/20 text-muted-foreground hover:border-primary/50"
                          }`}
                        >
                          Triple only
                        </button>
                      </div>
                    )}
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" aria-label="Move topic up" disabled={index === 0} onClick={() => void moveTopic(index, -1)}><ArrowUp /></Button>
                      <Button variant="ghost" size="icon" aria-label="Move topic down" disabled={index === subjectTopics.length - 1} onClick={() => void moveTopic(index, 1)}><ArrowDown /></Button>
                      <Button variant="ghost" size="icon" aria-label="Rename topic" onClick={() => { setEditingTopicId(topic.id); setEditingTopicTitle(topic.title); }}><Pencil /></Button>
                      <Button variant="ghost" size="icon" aria-label="Remove topic" className="text-secondary" onClick={() => void deleteTopic(topic)}><Trash2 /></Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div className="grid min-w-0 flex-1 gap-2">
              <Label htmlFor="new-topic">
                Add a topic to {isKs3Subject(topicSubject) ? `${topicYear} ` : ""}{topicSubject} ({topicBoard})
              </Label>
              <Input
                id="new-topic"
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
                placeholder="e.g. B1: Cell structure and transport"
                onKeyDown={(e) => { if (e.key === "Enter") void addTopic(topicSubject, newTopicTitle, isKs3Subject(topicSubject) ? topicYear : "", topicBoard); }}
              />
            </div>
            <Button variant="brand" disabled={busy || !newTopicTitle.trim()} onClick={() => void addTopic(topicSubject, newTopicTitle, isKs3Subject(topicSubject) ? topicYear : "", topicBoard)}>
              <Plus /> Add topic
            </Button>
          </div>
        </div>
      )}

      {status && <p className="mt-4 rounded-lg border border-primary/15 bg-card px-4 py-3 text-sm">{status}</p>}

      {!draft && (
        <>
          <div className="mt-8 grid gap-4 rounded-lg border border-primary/10 bg-card p-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="grid gap-2">
              <Label htmlFor="filter-subject">Filter by subject</Label>
              <select
                id="filter-subject"
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
              >
                <option value="All">All subjects</option>
                {SUBJECTS.map((subject) => (
                  <option key={subject} value={subject}>{subject}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="filter-board">Filter by exam board</Label>
              <select
                id="filter-board"
                value={filterBoard}
                onChange={(e) => setFilterBoard(e.target.value)}
                className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
              >
                <option value="All">All boards</option>
                {EXAM_BOARDS.map((board) => (
                  <option key={board} value={board}>{board}</option>
                ))}
              </select>
            </div>
            <div className="grid gap-2">
              <Label>View</Label>
              <div className="flex flex-wrap gap-2">
                {([
                  ["all", "All content"],
                  ["core", "Core only"],
                  ["extensions", "Triple & Higher highlights"],
                ] as const).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={treeScope === value}
                    onClick={() => setTreeScope(value)}
                    className={`min-h-11 rounded-lg border px-3 py-2 text-sm transition-colors ${
                      treeScope === value
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-primary/20 bg-background hover:border-primary/40"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Status</Label>
              <div>
                <button
                  type="button"
                  aria-pressed={draftsOnly}
                  onClick={() => { setDraftsOnly(!draftsOnly); setSelected([]); }}
                  className={`min-h-11 rounded-lg border px-3 py-2 text-sm transition-colors ${
                    draftsOnly
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-primary/20 bg-background hover:border-primary/40"
                  }`}
                >
                  Drafts only
                </button>
              </div>
            </div>
          </div>

          {filtered.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelected((current) => allFilteredSelected
                  ? current.filter((id) => !filtered.some((item) => item.id === id))
                  : [...new Set([...current, ...filtered.map((item) => item.id)])])}
              >
                {allFilteredSelected ? "Clear shown selection" : `Select all shown (${filtered.length})`}
              </Button>
              <Button size="sm" variant="brand" disabled={busy || selected.length === 0} onClick={() => void bulkPublish(selected, true)}>
                Publish selected ({selected.length})
              </Button>
              <Button size="sm" variant="outline" disabled={busy || selected.length === 0} onClick={() => void bulkPublish(selected, false)}>
                Move selected to drafts
              </Button>
              {filtered.some((item) => !item.published) && (
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => void bulkPublish(filtered.filter((item) => !item.published).map((item) => item.id), true)}>
                  Publish all drafts shown
                </Button>
              )}
            </div>
          )}

          <div className="mt-6 grid gap-8">
            {tree.length === 0 && (
              <p className="rounded-lg border border-primary/10 bg-card p-8 text-muted-foreground">
                No worksheets match this view yet.
              </p>
            )}
            {boardGroups(tree).map(([boardLabel, boardChapters]) => {
              const open = openBoards.has(boardLabel);
              const lessonsInBoard = new Map(boardChapters.flatMap((c) => c.lessons).map((l) => [l.id, l]));
              const drafts = [...lessonsInBoard.values()].filter((l) => !l.published).length;
              return <section key={boardLabel} className="grid gap-4">
                <Button
                  variant="ghost"
                  aria-expanded={open}
                  onClick={() => setOpenBoards((current) => { const next = new Set(current); if (next.has(boardLabel)) next.delete(boardLabel); else next.add(boardLabel); return next; })}
                  className="card-surface h-auto min-h-16 w-full justify-between gap-4 whitespace-normal rounded-2xl px-6 py-4 text-left"
                >
                  <span className="min-w-0">
                    <span className="block font-display text-2xl font-extrabold">{boardLabel}</span>
                    <span className="mt-1 block text-sm font-normal text-muted-foreground">{lessonsInBoard.size} {lessonsInBoard.size === 1 ? "lesson" : "lessons"} ({drafts} {drafts === 1 ? "draft" : "drafts"})</span>
                  </span>
                  <ChevronDown className={`shrink-0 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
                </Button>
                {open && <div className="border-l-4 border-secondary/40 pl-3 sm:pl-5">
            <CurriculumTree chapters={boardChapters} renderLessons={(chapterGroup) => <>
              <div className="grid gap-5">
                {lessonSections(chapterGroup.lessons).map((section) => <div key={section.title} className="grid gap-2">
                  {section.title && <h4 className="border-b border-primary/20 py-3 text-lg font-bold">{section.title}</h4>}
                  {section.lessons.map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/10 bg-background px-4 py-3"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <input
                                type="checkbox"
                                className="size-5 shrink-0 accent-[var(--secondary)]"
                                aria-label={`Select ${item.title}`}
                                checked={selected.includes(item.id)}
                                onChange={() => setSelected((current) => current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id])}
                              />
                              <span className="inline-flex min-w-12 justify-center rounded-lg border border-primary/20 bg-primary/5 px-2 py-1 text-sm font-semibold text-primary">
                                {item.lesson_number || "Not numbered"}
                              </span>
                              <div className="min-w-0">
                                <p className="font-semibold">{item.title}</p>
                                <p className="text-xs text-muted-foreground">
                                  {lessonMinutes(item.blocks)} min · {item.blocks.length} blocks
                                  {item.exam_boards.length > 0 ? ` · ${item.exam_boards.join(", ")}` : ""}
                                </p>
                                <p className="mt-1 flex flex-wrap items-center gap-1 text-xs">
                                  <button
                                    type="button"
                                    disabled={busy}
                                    title="Click to switch"
                                    onClick={() => void bulkPublish([item.id], !item.published)}
                                    className={`rounded-full px-3 py-1 font-semibold shadow-sm ${item.published ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
                                  >
                                    {item.published ? "Published" : "Draft"}
                                  </button>
                                  {isHigherOnly(item.tiers) && (
                                    <span className="rounded-full bg-secondary px-2 py-0.5 font-semibold text-secondary-foreground">Higher Tier</span>
                                  )}
                                  {isTripleOnly(item.science_types) && (
                                    <span className="rounded-full bg-primary px-2 py-0.5 font-semibold text-primary-foreground">Triple Science</span>
                                  )}
                                  {isCoreLesson(item) && (
                                    <span className="rounded-full border border-primary/20 px-2 py-0.5 text-muted-foreground">Core, for everyone</span>
                                  )}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <Button variant="ghost" onClick={() => openDraft({ ...item })}>Edit</Button>
                              <Button
                                variant="ghost"
                                onClick={() => {
                                  const { id: _id, updated_at: _updated, ...rest } = item;
                                  openDraft({
                                    ...rest,
                                    title: `${item.title} (copy)`,
                                    slug: "",
                                    published: false,
                                    blocks: item.blocks.map(cloneBlock),
                                  });
                                  setStatus("Duplicated. Change the tags, then save.");
                                }}
                              >
                                <Copy /> Duplicate
                              </Button>
                              <Button
                                variant="ghost"
                                className="text-secondary"
                                onClick={async () => {
                                  if (!confirm(`Delete "${item.title}"?`)) return;
                                  await remove({ data: { passcode: getStoredAdminPasscode(), id: item.id } });
                                  await load();
                                }}
                              >
                                <Trash2 /> Delete
                              </Button>
                            </div>
                          </div>
                  ))}
                </div>)}
              </div>
              <Button variant="brand" className="mt-4" onClick={() => addLessonToTopic(chapterGroup.subject, chapterGroup.title, chapterGroup.lessons, chapterGroup.year, chapterGroup.board)}><Plus /> Add lesson to this topic</Button>
            </>} />
                </div>}
              </section>;
            })}
          </div>
        </>
      )}

      {draft && (
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-lg border border-primary/15 bg-card p-1" role="tablist" aria-label="Editor view">
              {(["edit", "preview"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={editorTab === tab}
                  onClick={() => setEditorTab(tab)}
                  className={`min-h-11 rounded-md px-5 text-sm font-semibold transition-colors ${
                    editorTab === tab ? "bg-primary text-primary-foreground" : "hover:bg-primary/5"
                  }`}
                >
                  {tab === "edit" ? "Edit mode" : "Preview as student"}
                </button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              Task time total: {timedTasks(draft.blocks).reduce((sum, task) => sum + task.minutes, 0)} minutes
            </p>
          </div>

          {editorTab === "preview" ? (
            <DraftPreview draft={draft} />
          ) : (
          <div className="mt-6 grid max-w-3xl gap-5">
            <LessonJsonImport hasContent={draft.blocks.length > 0} onApply={importLesson} />
            <div className="grid gap-4 rounded-lg border border-primary/10 bg-card p-6">
              <div className="grid gap-2">
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={draft.title} onChange={(e) => update({ title: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="slug">Web address ending (optional)</Label>
                <Input id="slug" value={draft.slug} onChange={(e) => update({ slug: e.target.value })} placeholder="cell-structure" />
              </div>
              <TagPicker label="Subject (choose all that apply)" options={SUBJECTS} selected={draft.subjects} onChange={(subjects) => update({ subjects })} />
              {isKs3Subject(draft.subjects[0] ?? draft.subject) && (
                <div className="grid gap-2">
                  <Label>Year group</Label>
                  <div className="flex flex-wrap gap-2">
                    {KS3_YEARS.map((year) => (
                      <button
                        key={year}
                        type="button"
                        aria-pressed={draft.year_group === year}
                        onClick={() => update({ year_group: draft.year_group === year ? "" : year })}
                        className={`min-h-11 rounded-lg border px-4 py-2 text-sm transition-colors ${
                          draft.year_group === year
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-primary/20 bg-background hover:border-primary/40"
                        }`}
                      >
                        {year}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <TagPicker label="Exam boards" options={EXAM_BOARDS} selected={draft.exam_boards} onChange={(exam_boards) => update({ exam_boards })} />
              {(draft.subjects[0] ?? draft.subject).startsWith("GCSE") ? (
                <div className="grid gap-3 rounded-lg border border-primary/15 bg-background p-4">
                  <div>
                    <Label>Curriculum scope</Label>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Leave both unticked for core content every GCSE student sees. Tick a box only if this lesson is extension content.
                    </p>
                  </div>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-primary/15 px-3 py-2">
                    <input
                      type="checkbox"
                      className="size-5 accent-primary"
                      checked={isHigherOnly(draft.tiers)}
                      onChange={(e) => update({ tiers: e.target.checked ? ["GCSE Higher"] : ["GCSE Foundation", "GCSE Higher"] })}
                    />
                    <span className="text-sm font-semibold">Higher Tier only <span className="font-normal text-muted-foreground">(unticked means Foundation students see it too)</span></span>
                  </label>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-primary/15 px-3 py-2">
                    <input
                      type="checkbox"
                      className="size-5 accent-primary"
                      checked={isTripleOnly(draft.science_types)}
                      onChange={(e) => update({ science_types: e.target.checked ? ["Triple science"] : ["Combined science", "Triple science"] })}
                    />
                    <span className="text-sm font-semibold">Triple (Separate) Science only <span className="font-normal text-muted-foreground">(unticked means Combined students see it too)</span></span>
                  </label>
                  <p className="rounded-lg border border-primary/10 bg-card px-3 py-2 text-sm">
                    {isHigherOnly(draft.tiers) && isTripleOnly(draft.science_types)
                      ? "Triple Higher only, shown in the Student Hub only when both switches are on."
                      : isHigherOnly(draft.tiers)
                        ? "Higher Tier extension, hidden until a student switches on Higher Tier content."
                        : isTripleOnly(draft.science_types)
                          ? "Triple Science extension, hidden until a student switches on Triple Science content."
                          : "Core content, visible to every GCSE student."}
                  </p>
                </div>
              ) : isKs3Subject(draft.subjects[0] ?? draft.subject) ? (
                <TagPicker label="Level" options={TIERS} selected={draft.tiers} onChange={(tiers) => update({ tiers })} />
              ) : null}
              <div className="grid gap-2">
                <Label htmlFor="description">Learning objectives</Label>
                <p className="text-sm text-muted-foreground">
                  What a student should be able to do by the end. One per line, starting with a verb, for example “Define scalar and
                  vector quantities”.
                </p>
                <Textarea
                  id="description"
                  rows={4}
                  value={draft.description}
                  onChange={(e) => update({ description: e.target.value })}
                  placeholder={"Define scalar and vector quantities\nUse the equation v = u + at\nRead a velocity-time graph"}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="chapter-title">Chapter / topic</Label>
                  {(() => {
                    const draftSubject = draft.subjects[0] ?? draft.subject;
                    const boardOk = (topic: CurriculumTopic) =>
                      topic.exam_board === GENERAL_TOPIC_BOARD ||
                      draft.exam_boards.length === 0 ||
                      draft.exam_boards.includes("All Boards") ||
                      draft.exam_boards.includes(topic.exam_board);
                    const options = topics
                      .filter(
                        (topic) =>
                          topic.subject === draftSubject &&
                          boardOk(topic) &&
                          (!isKs3Subject(draftSubject) || topic.year_group === draft.year_group),
                      )
                      .sort((a, b) => a.topic_order - b.topic_order);
                    const known = draft.chapter_title === "General" || options.some((topic) => topic.title === draft.chapter_title);
                    return (
                      <>
                        <select
                          id="chapter-title"
                          value={known ? draft.chapter_title : "__custom__"}
                          className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === "__custom__") return;
                            if (value === "__new__") {
                              setNewTopicForDraft(true);
                              return;
                            }
                            setNewTopicForDraft(false);
                            const lessons = items.filter(
                              (item) =>
                                (item.subjects[0] ?? item.subject) === draftSubject &&
                                item.chapter_title === value &&
                                (!isKs3Subject(draftSubject) || item.year_group === draft.year_group),
                            );
                            const matched = options.find(
                              (topic) =>
                                topic.subject === draftSubject &&
                                topic.title === value &&
                                (!isKs3Subject(draftSubject) || topic.year_group === draft.year_group),
                            );
                            update({
                              chapter_title: value,
                              sub_topic: "",
                              lesson_number: suggestLessonNumber(lessons),
                              lesson_order: lessons.length ? Math.max(...lessons.map((lesson) => lesson.lesson_order)) + 1 : 0,
                              ...(matched && !isKs3Subject(draftSubject)
                                ? {
                                    tiers: matched.higher_only ? ["GCSE Higher"] : [],
                                    science_types: matched.triple_only ? ["Triple science"] : [],
                                  }
                                : {}),
                            });
                          }}
                        >
                          <option value="General">General (no topic)</option>
                          {options.map((topic) => (
                            <option key={topic.id} value={topic.title}>
                              {topic.title}
                              {topic.higher_only || topic.triple_only
                                ? ` (${[topic.higher_only ? "Higher only" : "", topic.triple_only ? "Triple only" : ""].filter(Boolean).join(" · ")})`
                                : ""}
                            </option>
                          ))}
                          {!known && <option value="__custom__">{draft.chapter_title} (current, not in topic list)</option>}
                          <option value="__new__">＋ Add a new topic…</option>
                        </select>
                        {newTopicForDraft && (
                          <div className="flex flex-wrap items-end gap-2">
                            <div className="grid min-w-0 flex-1 gap-2">
                              <Label htmlFor="draft-new-topic">New topic name for {draftSubject} ({draftTopicBoard(draft)})</Label>
                              <Input
                                id="draft-new-topic"
                                value={draftTopicTitle}
                                onChange={(e) => setDraftTopicTitle(e.target.value)}
                                placeholder="e.g. P1: Energy stores and transfers"
                                onKeyDown={(e) => { if (e.key === "Enter") void addTopicFromDraft(); }}
                              />
                            </div>
                            <Button variant="brand" disabled={busy || !draftTopicTitle.trim()} onClick={() => void addTopicFromDraft()}>
                              <Plus /> Add topic
                            </Button>
                            <Button variant="ghost" onClick={() => { setNewTopicForDraft(false); setDraftTopicTitle(""); }}>Cancel</Button>
                          </div>
                        )}
                        <p className="text-sm text-muted-foreground">
                          Only topics for this lesson's exam board (plus General / All Boards) are listed. Lessons in the same topic are grouped together on the Student Hub roadmap. Manage the list any time with the "Manage topics" button.
                        </p>
                      </>
                    );
                  })()}
                </div>
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="sub-topic">Sub-topic (optional)</Label>
                  <Input id="sub-topic" value={draft.sub_topic} maxLength={120} onChange={(e) => update({ sub_topic: e.target.value })} placeholder="e.g. Describing motion" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="lesson-number">Lesson number</Label>
                  <Input id="lesson-number" value={draft.lesson_number} onChange={(e) => update({ lesson_number: e.target.value })} placeholder="1.1" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="lesson-order">Lesson order</Label>
                  <Input id="lesson-order" type="number" min="0" value={draft.lesson_order} onChange={(e) => update({ lesson_order: Number(e.target.value) || 0 })} />
                </div>
                <div className="grid gap-2">
                  <p className="text-sm font-medium">Lesson length</p>
                  <p className="rounded-md border border-primary/15 px-3 py-2 text-sm">About {lessonMinutes(draft.blocks)} minutes, added up from your task times</p>
                </div>
              </div>
            </div>

            {draft.blocks.map((block, index) => (
              <div key={block.id} className="rounded-lg border border-primary/10 bg-card p-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{blockLabels[block.kind]}</p>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" aria-label="Move up" onClick={() => moveBlock(index, -1)}><ArrowUp /></Button>
                    <Button variant="ghost" size="icon" aria-label="Move down" onClick={() => moveBlock(index, 1)}><ArrowDown /></Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Duplicate block"
                      onClick={() => update({ blocks: [...draft.blocks.slice(0, index + 1), cloneBlock(block), ...draft.blocks.slice(index + 1)] })}
                    >
                      <Copy />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label="Remove block" onClick={() => update({ blocks: draft.blocks.filter((_, i) => i !== index) })}><Trash2 /></Button>
                  </div>
                </div>
                <div className="mt-4 grid gap-3">
                  <Label htmlFor={`audio-${block.id}`}>Insert audio (optional recording link)</Label>
                  <Input id={`audio-${block.id}`} type="url" placeholder="https://…" value={block.audio_url ?? ""} onChange={(event) => updateBlock(index, { ...block, audio_url: event.target.value })} />
                  <BlockEditor
                    block={block}
                    onChange={(next) => updateBlock(index, next)}
                    lesson={{
                      subjects: draft.subjects.length ? draft.subjects : [draft.subject],
                      topic: draft.chapter_title,
                      exam_boards: draft.exam_boards,
                      year_group: draft.year_group,
                      higher_only: isHigherOnly(draft.tiers),
                      triple_only: isTripleOnly(draft.science_types),
                    }}
                  />
                </div>
              </div>
            ))}

            <BlockDrawer onAdd={(kind) => update({ blocks: [...draft.blocks, newBlock(kind)] })} />

            <div className="flex flex-wrap gap-3">
              <Button size="lg" disabled={busy} onClick={() => void publish(true)}>
                {busy ? <Loader2 className="animate-spin" /> : <Save />} Publish worksheet
              </Button>
              <Button variant="brand" size="lg" disabled={busy} onClick={() => void publish(false)}>Save as draft</Button>
              <Button variant="ghost" size="lg" onClick={() => { setDraft(null); void load(); }}>Close</Button>
            </div>
            <p className="text-sm text-muted-foreground" role="status">
              {draft.published
                ? "This lesson is live, so changes are only saved when you press Publish worksheet."
                : !draft.title.trim()
                  ? "Add a title and your draft will start saving automatically."
                  : autoState === "saving"
                    ? "Saving…"
                    : autoState === "error"
                      ? `Could not save just now, it will try again when you next type. You can also press Save as draft.${saveError ? ` Reason: ${saveError}` : ""}`
                      : autoState === "saved"
                        ? "All changes saved as a draft."
                        : "Drafts save automatically as you type."}
            </p>
          </div>
          )}
        </div>
      )}
    </div>
  );
}

function DraftPreview({ draft }: { draft: Draft }) {
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const tasks = timedTasks(draft.blocks);
  return (
    <div className="mx-auto mt-6 max-w-4xl">
      <div className="rounded-lg bg-secondary p-6 text-secondary-foreground">
        <p className="text-xs">{draft.subjects.join(", ") || draft.subject}</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold">{draft.title || "Untitled worksheet"}</h2>
        <LearningObjectives text={draft.description} />
      </div>
      {tasks.length > 0 && (
        <div className="sticky top-20 z-40 mt-4">
          <TaskTimerBar tasks={tasks} activeId={activeTaskId} onStartTask={setActiveTaskId} hasReading={draft.blocks.some(isReadingBlock)} />
        </div>
      )}
      <div className="mt-6">
        <WorksheetBlocks
          blocks={draft.blocks}
          focusMode={false}
          activeTaskId={activeTaskId}
          onTaskClick={setActiveTaskId}
        />
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        This is exactly what your students will see, including the task bar, timers, chimes and focus dimming.
      </p>
    </div>
  );
}
