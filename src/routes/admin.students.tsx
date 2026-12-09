import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Copy, Link2, Loader2, Mail, Plus, Printer, RefreshCw, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getStoredAdminPasscode } from "@/lib/admin-config";
import { ENROLMENT_OPTIONS, enrolmentLabel } from "@/lib/student-codes";
import { guidedTimeLabel } from "@/lib/lesson-access";
import { adminDeleteStudent, adminListStudents, adminSaveStudent, adminSendStudentWelcome, type Student } from "@/lib/students.functions";
import { adminListWorksheets } from "@/lib/worksheets.functions";

export const Route = createFileRoute("/admin/students")({
  head: () => ({ meta: [
    { title: "Students | Clumber Academy admin" },
    { name: "description", content: "Manage student access codes, enrolments and progress for Clumber Academy." },
    { property: "og:title", content: "Students | Clumber Academy admin" },
    { property: "og:description", content: "Manage student access codes, enrolments and progress for Clumber Academy." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: AdminStudents,
});

type Draft = Pick<Student, "name" | "parent_name" | "email" | "modules" | "notes" | "active"> & { id?: string };
type Lesson = { id: string; title: string; chapter_title: string; lesson_number: string; estimated_minutes: number };
const blank: Draft = { name: "", parent_name: "", email: "", modules: [], notes: "", active: true };
const day = (value: string | null) => value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
const completedCount = (student: Student) => student.progress.filter((row) => row.state === "completed").length;

function AdminStudents() {
  const list = useServerFn(adminListStudents);
  const save = useServerFn(adminSaveStudent);
  const remove = useServerFn(adminDeleteStudent);
  const sendWelcome = useServerFn(adminSendStudentWelcome);
  const listLessons = useServerFn(adminListWorksheets);
  const [students, setStudents] = useState<Student[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try { setStudents(await list({ data: { passcode: getStoredAdminPasscode() } })); }
    catch { toast.error("Could not load students"); }
    finally { setLoading(false); }
  };
  useEffect(() => {
    void load();
    void listLessons({ data: { passcode: getStoredAdminPasscode() } })
      .then((rows) => setLessons(rows.map(({ id, title, chapter_title, lesson_number, estimated_minutes }) => ({ id, title, chapter_title, lesson_number, estimated_minutes }))))
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = students.find((student) => student.id === draft?.id);
  const report = useMemo(() => {
    const done = new Map((current?.progress ?? []).filter((row) => row.state === "completed").map((row) => [row.worksheet_id, row.completed_at]));
    const chapters = new Map<string, { lesson: Lesson; date: string | null }[]>();
    for (const lesson of lessons) {
      if (!done.has(lesson.id)) continue;
      const rows = chapters.get(lesson.chapter_title) ?? [];
      rows.push({ lesson, date: done.get(lesson.id) ?? null });
      chapters.set(lesson.chapter_title, rows);
    }
    for (const rows of chapters.values()) rows.sort((a, b) => a.lesson.lesson_number.localeCompare(b.lesson.lesson_number, undefined, { numeric: true }));
    return [...chapters.entries()];
  }, [current, lessons]);

  const guidedTime = guidedTimeLabel(report.reduce((sum, [, rows]) => sum + rows.reduce((total, row) => total + row.lesson.estimated_minutes, 0), 0));

  const submit = async (newCode = false) => {
    if (!draft) return;
    if (!draft.name.trim()) { toast.error("Add the student's name first"); return; }
    setBusy(true);
    try {
      const saved = await save({ data: { passcode: getStoredAdminPasscode(), student: draft, newCode, origin: window.location.origin } });
      setDraft({ ...draft, id: saved.id });
      await load();
      toast.success(newCode ? `New code: ${saved.code}` : draft.id ? "Student saved" : `Student added. Their code is ${saved.code}. ${saved.emailed ? `Welcome email sent to ${draft.email}` : draft.email ? "The welcome email did not send, try the button on their page" : "No email saved, so no welcome email was sent"}`);
    } catch { toast.error("Could not save this student"); }
    finally { setBusy(false); }
  };

  const copy = async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast.success(`${label} copied`); }
    catch { toast.error("Could not copy, select it and copy by hand"); }
  };

  if (loading) return <Loader2 className="size-6 animate-spin text-primary" />;

  if (!draft) {
    return <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold">Students</h2>
        <Button onClick={() => setDraft(blank)}><Plus /> Add a student</Button>
      </div>
      {students.length === 0
        ? <p className="mt-6 rounded-2xl card-surface p-6 text-muted-foreground">No students yet. Add one to create their personal access code.</p>
        : <ul className="mt-6 grid gap-3">{students.map((student) => <li key={student.id}>
          <button type="button" onClick={() => setDraft(student)} className="grid w-full gap-1 rounded-2xl card-surface p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] sm:items-center sm:gap-4">
            <span className="min-w-0"><strong className="block truncate">{student.name}</strong><span className="block truncate text-sm text-muted-foreground">{student.email || "No email saved"}</span></span>
            <span className="text-sm">{student.active ? student.code : "Code switched off"}<span className="block text-muted-foreground">{student.modules.length} enrolled</span></span>
            <span className="text-sm">{completedCount(student)} lessons completed<span className="block text-muted-foreground">{student.last_seen_at ? `Last seen ${day(student.last_seen_at)}` : "Not used yet"}</span></span>
          </button>
        </li>)}</ul>}
    </div>;
  }

  const hubLink = current ? `${window.location.origin}/student-hub?code=${current.code}` : "";
  return <div>
    <Button variant="outline" size="sm" onClick={() => setDraft(null)}><ArrowLeft /> All students</Button>
    <h2 className="mt-5 font-display text-2xl font-bold">{draft.id ? draft.name || "Student" : "Add a student"}</h2>

    {current && <div className="mt-5 rounded-2xl card-surface p-5">
      <p className="text-sm text-muted-foreground">Personal access code</p>
      <p className="mt-1 font-display text-2xl font-bold">{current.code}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => void copy(current.code, "Code")}><Copy /> Copy code</Button>
        <Button variant="outline" size="sm" onClick={() => void copy(hubLink, "Link")}><Link2 /> Copy personal link</Button>
        <Button variant="outline" size="sm" disabled={busy} onClick={() => { if (window.confirm("Replace this code? The old code stops working straight away.")) void submit(true); }}><RefreshCw /> Replace code</Button>
        {current.email && <Button variant="outline" size="sm" disabled={busy} onClick={async () => {
          if (!window.confirm(`Send the welcome email with this code and link to ${current.email}?`)) return;
          setBusy(true);
          try {
            const { sent } = await sendWelcome({ data: { passcode: getStoredAdminPasscode(), id: current.id, origin: window.location.origin } });
            if (sent) toast.success(`Welcome email sent to ${current.email}`); else toast.error("The email did not send. Check the address and try again");
          } catch { toast.error("The email did not send"); }
          finally { setBusy(false); }
        }}><Mail /> Send welcome email</Button>}
      </div>
    </div>}

    <div className="mt-5 grid gap-4 rounded-2xl card-surface p-5 sm:grid-cols-2">
      <div className="grid gap-2"><Label htmlFor="student-name">Student name</Label><Input id="student-name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></div>
      <div className="grid gap-2"><Label htmlFor="student-parent">Parent or carer name</Label><Input id="student-parent" value={draft.parent_name} onChange={(event) => setDraft({ ...draft, parent_name: event.target.value })} /></div>
      <div className="grid gap-2 sm:col-span-2"><Label htmlFor="student-email">Email</Label><Input id="student-email" type="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} /><p className="text-sm text-muted-foreground">{draft.id ? "Saving changes does not email them again. Use Send welcome email above if they need their code and link again." : "A welcome email with their code and personal link goes to this address when you add the student."}</p></div>
      <fieldset className="grid gap-2 sm:col-span-2">
        <legend className="text-sm font-medium">Unlocked courses and modules</legend>
        {ENROLMENT_OPTIONS.map((option) => <label key={option.id} className="flex min-h-11 items-center gap-3">
          <input type="checkbox" className="size-5 accent-secondary" checked={draft.modules.includes(option.id)} onChange={(event) => setDraft({ ...draft, modules: event.target.checked ? [...draft.modules, option.id] : draft.modules.filter((id) => id !== option.id) })} />
          <span>{option.label}</span>
        </label>)}
      </fieldset>
      <div className="grid gap-2 sm:col-span-2"><Label htmlFor="student-notes">Private teacher notes</Label><Textarea id="student-notes" rows={3} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} /></div>
      <label className="flex min-h-11 items-center gap-3 sm:col-span-2">
        <input type="checkbox" className="size-5 accent-secondary" checked={draft.active} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} />
        <span>Code is switched on</span>
      </label>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <Button disabled={busy} onClick={() => void submit()}>{busy ? <Loader2 className="animate-spin" /> : <Save />} {draft.id ? "Save changes" : "Add student and create code"}</Button>
        {draft.id && <Button variant="outline" disabled={busy} onClick={async () => {
          if (!draft.id || !window.confirm(`Remove ${draft.name} and all their progress? This cannot be undone.`)) return;
          try { await remove({ data: { passcode: getStoredAdminPasscode(), id: draft.id } }); setDraft(null); await load(); toast.success("Student removed"); }
          catch { toast.error("Could not remove this student"); }
        }}><Trash2 /> Remove student</Button>}
      </div>
    </div>

    {current && <div className="mt-5 rounded-2xl card-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl font-bold">Progress, {completedCount(current)} lessons completed</h3>
        <Button variant="outline" size="sm" onClick={() => window.print()}><Printer /> Print or save as PDF</Button>
      </div>
      <p className="mt-2 text-muted-foreground">Guided learning time: {guidedTime}</p>
      <ProgressList report={report} />
    </div>}

    {current && <div className="print-report hidden print:block">
      <h1 className="text-2xl font-bold">Clumber Academy</h1>
      <p className="mt-1 text-lg">Progress report</p>
      <p className="mt-6"><strong>Student:</strong> {current.name}</p>
      <p><strong>Date of report:</strong> {day(new Date().toISOString())}</p>
      <p><strong>Enrolled on:</strong> {current.modules.length ? current.modules.map(enrolmentLabel).join("; ") : "No courses recorded"}</p>
      <p><strong>Lessons completed:</strong> {completedCount(current)}</p>
      <p><strong>Guided learning time:</strong> {guidedTime}</p>
      <ProgressList report={report} />
      <p className="mt-8 text-sm">Each lesson listed was completed online by the student, including its reading, activities and exam-style questions. Guided learning time is the planned study time of the lessons completed, not time spent logged in. Issued by Clumber Academy on request.</p>
    </div>}
  </div>;
}

function ProgressList({ report }: { report: [string, { lesson: Lesson; date: string | null }[]][] }) {
  if (report.length === 0) return <p className="mt-4 text-muted-foreground">No lessons completed yet.</p>;
  return <div className="mt-4 grid gap-5">{report.map(([chapter, rows]) => <div key={chapter}>
    <h4 className="font-semibold">{chapter}</h4>
    <ul className="mt-2 grid gap-1">{rows.map(({ lesson, date }) => <li key={lesson.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b border-primary/10 py-1.5">
      <span className="min-w-0">{lesson.lesson_number ? `${lesson.lesson_number} ` : ""}{lesson.title}</span>
      <span className="text-sm text-muted-foreground">{day(date)}</span>
    </li>)}</ul>
  </div>)}</div>;
}
