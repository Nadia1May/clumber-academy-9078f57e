import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Check, Copy, Eye, FolderCog, Loader2, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BlockRenderer } from "@/components/worksheet-blocks";
import { getStoredAdminPasscode } from "@/lib/admin-config";
import { compareLessons, EXAM_BOARDS, SCIENCE_TYPES, SUBJECTS, TIERS } from "@/lib/worksheet-taxonomy";
import {
  blockLabels,
  cloneBlock,
  newBlock,
  type BlockKind,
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
  exam_boards: [],
  science_types: [],
  tiers: [],
  description: "",
  chapter_title: "General",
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
  const [topics, setTopics] = useState<CurriculumTopic[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [status, setStatus] = useState("");
  const [filterSubject, setFilterSubject] = useState("All");
  const [filterBoard, setFilterBoard] = useState("All");
  const [managingTopics, setManagingTopics] = useState(false);
  const [topicSubject, setTopicSubject] = useState<string>(SUBJECTS[0]);
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [editingTopicId, setEditingTopicId] = useState<string | null>(null);
  const [editingTopicTitle, setEditingTopicTitle] = useState("");
  const [newTopicForDraft, setNewTopicForDraft] = useState(false);
  const [draftTopicTitle, setDraftTopicTitle] = useState("");

  const list = useServerFn(adminListWorksheets);
  const save = useServerFn(saveWorksheet);
  const remove = useServerFn(deleteWorksheet);
  const listTopics = useServerFn(adminListTopics);
  const createTopic = useServerFn(adminCreateTopic);
  const renameTopic = useServerFn(adminRenameTopic);
  const removeTopic = useServerFn(adminDeleteTopic);
  const reorderTopics = useServerFn(adminReorderTopics);

  const load = async () => {
    setBusy(true);
    try {
      const passcode = getStoredAdminPasscode();
      const [rows, topicRows] = await Promise.all([
        list({ data: { passcode } }),
        listTopics({ data: { passcode } }),
      ]);
      setItems(rows);
      setTopics(topicRows);
    } finally {
      setBusy(false);
    }
  };

  const subjectTopics = useMemo(
    () => topics.filter((topic) => topic.subject === topicSubject).sort((a, b) => a.topic_order - b.topic_order),
    [topics, topicSubject],
  );

  const addTopic = async (subject: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setBusy(true);
    try {
      await createTopic({ data: { passcode: getStoredAdminPasscode(), subject, title: trimmed } });
      setNewTopicTitle("");
      const topicRows = await listTopics({ data: { passcode: getStoredAdminPasscode() } });
      setTopics(topicRows);
      setStatus(`Topic "${trimmed}" added to ${subject}.`);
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
      const others = current.filter((topic) => topic.subject !== topicSubject);
      return [...others, ...next.map((topic, i) => ({ ...topic, topic_order: i }))];
    });
    await reorderTopics({ data: { passcode: getStoredAdminPasscode(), orderedIds: next.map((topic) => topic.id) } });
  };

  const addTopicFromDraft = async () => {
    if (!draft) return;
    const subject = draft.subjects[0] ?? draft.subject;
    const title = draftTopicTitle.trim();
    if (!title) return;
    setBusy(true);
    try {
      await createTopic({ data: { passcode: getStoredAdminPasscode(), subject, title } });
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
          filterBoard === "All" || item.exam_boards.includes(filterBoard) || item.exam_boards.includes("All Boards") || (filterBoard.startsWith("AQA ") && item.exam_boards.includes("AQA"));
        return subjectOk && boardOk;
      }),
    [items, filterSubject, filterBoard],
  );

  const tree = useMemo(() => {
    const bySubject = new Map<string, Map<string, Worksheet[]>>();
    for (const item of filtered) {
      const subject = item.subjects[0] ?? item.subject ?? "General";
      const chapter = item.chapter_title || "General";
      if (!bySubject.has(subject)) bySubject.set(subject, new Map());
      const chapters = bySubject.get(subject)!;
      if (!chapters.has(chapter)) chapters.set(chapter, []);
      chapters.get(chapter)!.push(item);
    }
    return [...bySubject.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([subject, chapters]) => ({
        subject,
        chapters: [...chapters.entries()]
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([chapter, lessons]) => ({ chapter, lessons: [...lessons].sort(compareLessons) })),
      }));
  }, [filtered]);

  const suggestLessonNumber = (lessons: Worksheet[]) => {
    const last = lessons[lessons.length - 1];
    const parts = (last?.lesson_number ?? "").split(/[^0-9]+/).filter(Boolean).map(Number);
    if (!parts.length) return `${lessons.length + 1}`;
    parts[parts.length - 1] = (parts[parts.length - 1] ?? 0) + 1;
    return parts.join(".");
  };

  const addLessonToTopic = (subject: string, chapter: string, lessons: Worksheet[]) => {
    setDraft({
      ...emptyDraft(),
      subject,
      subjects: [subject],
      chapter_title: chapter,
      lesson_number: suggestLessonNumber(lessons),
      lesson_order: lessons.length ? Math.max(...lessons.map((lesson) => lesson.lesson_order)) + 1 : 0,
    });
    setStatus("");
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
    } catch {
      setStatus("Something went wrong saving that worksheet.");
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
            <Button size="lg" onClick={() => { setDraft(emptyDraft()); setManagingTopics(false); setStatus(""); }}>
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
              These are the topic lists that appear in the lesson editor dropdown. Add your exam board's topics in your own wording and order, nothing is pre-filled.
            </p>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="topic-subject">Subject</Label>
            <select
              id="topic-subject"
              value={topicSubject}
              onChange={(e) => { setTopicSubject(e.target.value); setEditingTopicId(null); }}
              className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3 sm:max-w-sm"
            >
              {SUBJECTS.map((subject) => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            {subjectTopics.length === 0 && (
              <p className="rounded-lg border border-dashed border-primary/25 p-4 text-sm text-muted-foreground">
                No topics for {topicSubject} yet. Add your first one below.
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
              <Label htmlFor="new-topic">Add a topic to {topicSubject}</Label>
              <Input
                id="new-topic"
                value={newTopicTitle}
                onChange={(e) => setNewTopicTitle(e.target.value)}
                placeholder="e.g. B1: Cell structure and transport"
                onKeyDown={(e) => { if (e.key === "Enter") void addTopic(topicSubject, newTopicTitle); }}
              />
            </div>
            <Button variant="brand" disabled={busy || !newTopicTitle.trim()} onClick={() => void addTopic(topicSubject, newTopicTitle)}>
              <Plus /> Add topic
            </Button>
          </div>
        </div>
      )}

      {status && <p className="mt-4 rounded-lg border border-primary/15 bg-card px-4 py-3 text-sm">{status}</p>}

      {!draft && (
        <>
          <div className="mt-8 grid gap-4 rounded-lg border border-primary/10 bg-card p-5 sm:grid-cols-2">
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
          </div>

          <div className="mt-6 grid gap-8">
            {tree.length === 0 && (
              <p className="rounded-lg border border-primary/10 bg-card p-8 text-muted-foreground">
                No worksheets match this view yet.
              </p>
            )}
            {tree.map((group) => (
              <section key={group.subject} className="grid gap-4">
                <h3 className="font-display text-xl font-extrabold">{group.subject}</h3>
                <div className="grid gap-4">
                  {group.chapters.map((chapterGroup) => (
                    <div key={chapterGroup.chapter} className="card-surface p-5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-display text-lg font-bold">{chapterGroup.chapter}</h4>
                        <p className="text-xs text-muted-foreground">
                          {chapterGroup.lessons.length} {chapterGroup.lessons.length === 1 ? "lesson" : "lessons"}
                        </p>
                      </div>
                      <div className="mt-4 grid gap-2">
                        {chapterGroup.lessons.map((item) => (
                          <div
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/10 bg-background px-4 py-3"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="inline-flex min-w-12 justify-center rounded-lg border border-primary/20 bg-primary/5 px-2 py-1 text-sm font-semibold text-primary">
                                {item.lesson_number || "—"}
                              </span>
                              <div className="min-w-0">
                                <p className="font-semibold">{item.title}</p>
                                <p className="text-xs text-muted-foreground">
                                  {item.estimated_minutes} min · {item.published ? "Published" : "Draft"} · {item.blocks.length} blocks
                                  {item.exam_boards.length > 0 ? ` · ${item.exam_boards.join(", ")}` : ""}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <Button variant="ghost" onClick={() => { setDraft({ ...item }); setStatus(""); }}>Edit</Button>
                              <Button
                                variant="ghost"
                                onClick={() => {
                                  const { id: _id, updated_at: _updated, ...rest } = item;
                                  setDraft({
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
                      </div>
                      <Button
                        variant="brand"
                        className="mt-4"
                        onClick={() => addLessonToTopic(group.subject, chapterGroup.chapter, chapterGroup.lessons)}
                      >
                        <Plus /> Add lesson to this topic
                      </Button>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}

      {draft && (
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="grid gap-5">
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
              <TagPicker label="Exam boards" options={EXAM_BOARDS} selected={draft.exam_boards} onChange={(exam_boards) => update({ exam_boards })} />
              <TagPicker label="Combined or triple science" options={SCIENCE_TYPES} selected={draft.science_types} onChange={(science_types) => update({ science_types })} />
              <TagPicker label="Level" options={TIERS} selected={draft.tiers} onChange={(tiers) => update({ tiers })} />
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={draft.description} onChange={(e) => update({ description: e.target.value })} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2 sm:col-span-2">
                  <Label htmlFor="chapter-title">Chapter / topic</Label>
                  {(() => {
                    const draftSubject = draft.subjects[0] ?? draft.subject;
                    const options = topics
                      .filter((topic) => topic.subject === draftSubject)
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
                              (item) => (item.subjects[0] ?? item.subject) === draftSubject && item.chapter_title === value,
                            );
                            update({
                              chapter_title: value,
                              lesson_number: suggestLessonNumber(lessons),
                              lesson_order: lessons.length ? Math.max(...lessons.map((lesson) => lesson.lesson_order)) + 1 : 0,
                            });
                          }}
                        >
                          <option value="General">General (no topic)</option>
                          {options.map((topic) => (
                            <option key={topic.id} value={topic.title}>{topic.title}</option>
                          ))}
                          {!known && <option value="__custom__">{draft.chapter_title} (current, not in topic list)</option>}
                          <option value="__new__">＋ Add a new topic…</option>
                        </select>
                        {newTopicForDraft && (
                          <div className="flex flex-wrap items-end gap-2">
                            <div className="grid min-w-0 flex-1 gap-2">
                              <Label htmlFor="draft-new-topic">New topic name for {draftSubject}</Label>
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
                          Lessons in the same topic are grouped together on the Student Hub roadmap. Manage the list any time with the "Manage topics" button.
                        </p>
                      </>
                    );
                  })()}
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
                  <Label htmlFor="estimated-minutes">Estimated time (minutes)</Label>
                  <Input id="estimated-minutes" type="number" min="1" max="240" value={draft.estimated_minutes} onChange={(e) => update({ estimated_minutes: Math.max(1, Number(e.target.value) || 5) })} />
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
                  <BlockEditor block={block} onChange={(next) => updateBlock(index, next)} />
                </div>
              </div>
            ))}

            <div className="rounded-lg border border-dashed border-primary/25 p-5">
              <Label htmlFor="add-block">Add block</Label>
              <select
                id="add-block"
                value=""
                className="mt-2 h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
                onChange={(event) => {
                  const kind = event.target.value as BlockKind;
                  if (!kind) return;
                  update({ blocks: [...draft.blocks, newBlock(kind)] });
                  event.target.value = "";
                }}
              >
                <option value="">Choose a block type…</option>
                {Object.entries(blockLabels).map(([kind, label]) => (
                  <option key={kind} value={kind}>{label}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button size="lg" disabled={busy} onClick={() => void publish(true)}>
                {busy ? <Loader2 className="animate-spin" /> : <Save />} Publish worksheet
              </Button>
              <Button variant="brand" size="lg" disabled={busy} onClick={() => void publish(false)}>Save as draft</Button>
              <Button variant="ghost" size="lg" onClick={() => setDraft(null)}>Cancel</Button>
            </div>
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="flex items-center gap-2 text-sm text-muted-foreground"><Eye className="size-4" /> Live preview</p>
            <div className="mt-3 grid gap-4">
              <div className="rounded-lg bg-secondary p-6 text-secondary-foreground">
                <p className="text-xs">{draft.subjects.join(", ") || draft.subject}</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold">{draft.title || "Untitled worksheet"}</h2>
                {draft.description && <p className="mt-2 text-secondary-foreground/85">{draft.description}</p>}
              </div>
              {draft.blocks.map((block) => <BlockRenderer key={block.id} block={block} />)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, area, mono, rows }: { label: string; value: string; onChange: (value: string) => void; area?: boolean; mono?: boolean; rows?: number }) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {area ? (
        <Textarea
          value={value}
          rows={rows ?? 4}
          spellCheck={mono ? false : undefined}
          className={mono ? "font-mono text-sm" : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <Input value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

function BlockEditor({ block, onChange }: { block: WorksheetBlock; onChange: (block: WorksheetBlock) => void }) {
  if (block.kind === "concept") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Explanation" area value={block.text} onChange={(text) => onChange({ ...block, text })} />
        <Field label="Callout (optional)" area value={block.callout} onChange={(callout) => onChange({ ...block, callout })} />
      </>
    );
  }
  if (block.kind === "reveal") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        {block.steps.map((step, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Step ${index + 1} label`} value={step.label} onChange={(label) => onChange({ ...block, steps: block.steps.map((s, i) => (i === index ? { ...s, label } : s)) })} />
            <Field label="Step text" area value={step.text} onChange={(text) => onChange({ ...block, steps: block.steps.map((s, i) => (i === index ? { ...s, text } : s)) })} />
            <Button variant="ghost" onClick={() => onChange({ ...block, steps: block.steps.filter((_, i) => i !== index) })}>Remove step</Button>
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, steps: [...block.steps, { label: `Step ${block.steps.length + 1}`, text: "" }] })}><Plus /> Add step</Button>
      </>
    );
  }
  if (block.kind === "selfcheck") {
    return (
      <>
        <Field label="Question" area value={block.question} onChange={(question) => onChange({ ...block, question })} />
        {block.options.map((option, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Option ${index + 1}`} value={option.text} onChange={(text) => onChange({ ...block, options: block.options.map((o, i) => (i === index ? { ...o, text } : o)) })} />
            <Field label="Supportive feedback" area value={option.feedback} onChange={(feedback) => onChange({ ...block, options: block.options.map((o, i) => (i === index ? { ...o, feedback } : o)) })} />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={option.correct}
                onChange={(e) => onChange({ ...block, options: block.options.map((o, i) => (i === index ? { ...o, correct: e.target.checked } : o)) })}
              />
              This is the answer we are guiding towards
            </label>
            <Button variant="ghost" onClick={() => onChange({ ...block, options: block.options.filter((_, i) => i !== index) })}>Remove option</Button>
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, options: [...block.options, { text: "", correct: false, feedback: "" }] })}><Plus /> Add option</Button>
        <Field label="General encouragement (optional)" area value={block.support} onChange={(support) => onChange({ ...block, support })} />
      </>
    );
  }
  if (block.kind === "flashcards") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        {block.cards.map((card, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label="Key term" value={card.term} onChange={(term) => onChange({ ...block, cards: block.cards.map((c, i) => (i === index ? { ...c, term } : c)) })} />
            <Field label="Definition" area value={card.definition} onChange={(definition) => onChange({ ...block, cards: block.cards.map((c, i) => (i === index ? { ...c, definition } : c)) })} />
            <Button variant="ghost" onClick={() => onChange({ ...block, cards: block.cards.filter((_, i) => i !== index) })}>Remove card</Button>
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, cards: [...block.cards, { term: "", definition: "" }] })}><Plus /> Add card</Button>
      </>
    );
  }
  if (block.kind === "embed") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Short introduction (optional)" area value={block.description} onChange={(description) => onChange({ ...block, description })} />
        <Field
          label="Your code (HTML, CSS, JavaScript or SVG)"
          area
          mono
          rows={12}
          value={block.code}
          onChange={(code) => onChange({ ...block, code })}
        />
        <p className="text-sm text-muted-foreground">
          Paste the whole activity here, including any style or script tags. It runs safely on its own, inside the cream page styling.
        </p>
        <div className="grid gap-2">
          <Label>Height</Label>
          <select
            value={block.height}
            onChange={(e) => onChange({ ...block, height: e.target.value as typeof block.height })}
            className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
          >
            <option value="auto">Auto</option>
            <option value="300">300px</option>
            <option value="500">500px</option>
            <option value="700">700px</option>
          </select>
        </div>
      </>
    );
  }
  if (block.kind === "rag") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Introduction (optional)" area value={block.intro} onChange={(intro) => onChange({ ...block, intro })} />
        {block.statements.map((statement, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field
              label={`Statement ${index + 1}`}
              area
              rows={2}
              value={statement.text}
              onChange={(text) => onChange({ ...block, statements: block.statements.map((s, i) => (i === index ? { ...s, text } : s)) })}
            />
            <Button variant="ghost" onClick={() => onChange({ ...block, statements: block.statements.filter((_, i) => i !== index) })}>Remove statement</Button>
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, statements: [...block.statements, { text: "" }] })}><Plus /> Add statement</Button>
      </>
    );
  }
  return (
    <>
      <Field label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <Field label="Description" area value={block.description} onChange={(description) => onChange({ ...block, description })} />
      <Field label="File link (PDF)" value={block.url} onChange={(url) => onChange({ ...block, url })} />
      <Field label="Button label" value={block.label} onChange={(label) => onChange({ ...block, label })} />
    </>
  );
}
