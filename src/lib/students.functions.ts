import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { DEFAULT_ADMIN_PASSCODE } from "@/lib/admin-config";
import { buildStudentCode, mergeProgress, normaliseStudentCode } from "@/lib/student-codes";
import type { LessonState } from "@/lib/worksheet-progress";

export type StudentProgressRow = { worksheet_id: string; state: string; completed_at: string | null };
export type Student = {
  id: string;
  name: string;
  parent_name: string;
  email: string;
  code: string;
  modules: string[];
  notes: string;
  active: boolean;
  last_seen_at: string | null;
  created_at: string;
  progress: StudentProgressRow[];
};
/** What a student's own device receives: never the email, notes or parent details. */
export type StudentLink = { firstName: string; modules: string[]; progress: Record<string, LessonState> };

const COLUMNS = "id, name, parent_name, email, code, modules, notes, active, last_seen_at, created_at";

const checkPasscode = (passcode: string) => {
  const expected = process.env["ADMIN_WORKSHEET_PASSCODE"] || DEFAULT_ADMIN_PASSCODE;
  if (passcode !== expected) throw new Error("That passcode was not recognised.");
};

const newCode = () => buildStudentCode(Array.from(crypto.getRandomValues(new Uint8Array(4))));

const studentSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Add the student's name").max(120),
  parent_name: z.string().trim().max(120).default(""),
  email: z.string().trim().max(255).default(""),
  modules: z.array(z.string().trim().min(1).max(80)).max(40).default([]),
  notes: z.string().trim().max(4000).default(""),
  active: z.boolean().default(true),
});

const stateSchema = z.enum(["viewed", "completed"]);
const codeSchema = z.string().min(1).max(60);

export const adminListStudents = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string() }).parse(data))
  .handler(async ({ data }): Promise<Student[]> => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [students, progress] = await Promise.all([
      supabaseAdmin.from("students").select(COLUMNS).order("name"),
      supabaseAdmin.from("student_lesson_progress").select("student_id, worksheet_id, state, completed_at").limit(20000),
    ]);
    if (students.error || progress.error) throw new Error("Could not load students");
    return (students.data ?? []).map((student) => ({
      ...student,
      progress: (progress.data ?? [])
        .filter((row) => row.student_id === student.id)
        .map(({ worksheet_id, state, completed_at }) => ({ worksheet_id, state, completed_at })),
    }));
  });

export const adminSaveStudent = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string(), student: studentSchema, newCode: z.boolean().default(false) }).parse(data))
  .handler(async ({ data }): Promise<{ id: string; code: string }> => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { id, ...fields } = data.student;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const query = id
        ? supabaseAdmin.from("students").update(data.newCode ? { ...fields, code: newCode() } : fields).eq("id", id)
        : supabaseAdmin.from("students").insert({ ...fields, code: newCode() });
      const { data: row, error } = await query.select("id, code").single();
      if (row) return row;
      // 23505: the random code is already taken, so try another one.
      if (error?.code !== "23505") break;
    }
    throw new Error("Could not save this student");
  });

export const adminDeleteStudent = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string(), id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("students").delete().eq("id", data.id);
    if (error) throw new Error("Could not remove this student");
    return { ok: true };
  });

/** Joins a device to a student's account and merges the lesson ticks from both sides. Unknown or switched-off codes return null. */
export const linkStudentDevice = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ code: codeSchema, progress: z.record(z.string().uuid(), stateSchema).default({}) }).parse(data))
  .handler(async ({ data }): Promise<StudentLink | null> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: student } = await supabaseAdmin
      .from("students").select("id, name, modules").eq("code", normaliseStudentCode(data.code)).eq("active", true).maybeSingle();
    if (!student) return null;
    const { data: rows } = await supabaseAdmin
      .from("student_lesson_progress").select("worksheet_id, state").eq("student_id", student.id);
    const remote: Record<string, LessonState> = {};
    for (const row of rows ?? []) remote[row.worksheet_id] = row.state === "completed" ? "completed" : "viewed";
    const local = Object.fromEntries(Object.entries(data.progress).slice(0, 1000));
    const merged = mergeProgress(local, remote);
    const now = new Date().toISOString();
    const changed = Object.entries(merged)
      .filter(([id, state]) => remote[id] !== state)
      .map(([id, state]) => ({ student_id: student.id, worksheet_id: id, state, completed_at: state === "completed" ? now : null, updated_at: now }));
    if (changed.length) await supabaseAdmin.from("student_lesson_progress").upsert(changed, { onConflict: "student_id,worksheet_id" });
    await supabaseAdmin.from("students").update({ last_seen_at: now }).eq("id", student.id);
    return { firstName: student.name.split(" ")[0] ?? student.name, modules: student.modules, progress: merged };
  });

export const saveStudentLesson = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ code: codeSchema, worksheetId: z.string().uuid(), state: stateSchema }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: student } = await supabaseAdmin
      .from("students").select("id").eq("code", normaliseStudentCode(data.code)).eq("active", true).maybeSingle();
    if (!student) return { ok: false };
    const now = new Date().toISOString();
    const { data: existing } = await supabaseAdmin
      .from("student_lesson_progress").select("state").eq("student_id", student.id).eq("worksheet_id", data.worksheetId).maybeSingle();
    if (existing?.state !== data.state) {
      await supabaseAdmin.from("student_lesson_progress").upsert(
        { student_id: student.id, worksheet_id: data.worksheetId, state: data.state, completed_at: data.state === "completed" ? now : null, updated_at: now },
        { onConflict: "student_id,worksheet_id" },
      );
    }
    await supabaseAdmin.from("students").update({ last_seen_at: now }).eq("id", student.id);
    return { ok: true };
  });
