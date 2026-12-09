import { createServerFn } from "@tanstack/react-start";
import { lessonEnrolment } from "@/lib/lesson-access";
import { normaliseStudentCode } from "@/lib/student-codes";
import { z } from "zod";
import { DEFAULT_ADMIN_PASSCODE } from "@/lib/admin-config";
import { slugify } from "@/lib/worksheet-taxonomy";
import { lessonMinutes, parseBlocks, storedLessonMinutes, worksheetSchema, type Worksheet } from "@/lib/worksheet-types";

type Row = {
  id: string;
  title: string;
  slug: string | null;
  subject: string;
  subjects: string[] | null;
  year_group: string | null;
  exam_boards: string[] | null;
  science_types: string[] | null;
  tiers: string[] | null;
  description: string;
  chapter_title: string;
  sub_topic: string;
  lesson_number: string;
  lesson_order: number;
  estimated_minutes: number;
  published: boolean;
  blocks: unknown;
  updated_at: string;
};

const COLUMNS =
  "id, title, slug, subject, subjects, year_group, exam_boards, science_types, tiers, description, chapter_title, sub_topic, lesson_number, lesson_order, estimated_minutes, published, blocks, updated_at";

const normaliseSubject = (subject: string) => subject === "KS3 Biology" ? "KS3 Science" : subject;

const toWorksheet = (row: Row): Worksheet => ({
  id: row.id,
  title: row.title,
  slug: row.slug ?? "",
  subject: normaliseSubject(row.subject),
  subjects: (row.subjects?.length ? row.subjects : row.subject ? [row.subject] : []).map(normaliseSubject),
  year_group: row.year_group ?? "",
  exam_boards: row.exam_boards ?? [],
  science_types: row.science_types ?? [],
  tiers: row.tiers ?? [],
  description: row.description,
  chapter_title: row.chapter_title || "General",
  sub_topic: row.sub_topic || "",
  lesson_number: row.lesson_number || "",
  lesson_order: row.lesson_order ?? 0,
  estimated_minutes: lessonMinutes(parseBlocks(row.blocks)),
  published: row.published,
  blocks: parseBlocks(row.blocks),
  updated_at: row.updated_at,
});

const publicClient = async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
};

const checkPasscode = (passcode: string) => {
  const expected = process.env["ADMIN_WORKSHEET_PASSCODE"] || DEFAULT_ADMIN_PASSCODE;
  if (passcode !== expected) throw new Error("That passcode was not recognised.");
};

export const listPublishedWorksheets = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await publicClient();
  const { data, error } = await supabase
    .from("worksheets")
    .select(COLUMNS)
    .eq("published", true)
    .order("updated_at", { ascending: false });
  if (error) throw new Error("Could not load worksheets");
  return ((data ?? []) as unknown as Row[]).map(toWorksheet);
});

export const getPublishedWorksheet = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ id: z.string(), code: z.string().max(60).optional() }).parse(data))
  .handler(async ({ data }): Promise<(Worksheet & { locked?: true }) | null> => {
    const supabase = await publicClient();
    const { data: row } = await supabase
      .from("worksheets")
      .select(COLUMNS)
      .eq("id", data.id)
      .eq("published", true)
      .maybeSingle();
    if (!row) return null;
    const worksheet = toWorksheet(row as unknown as Row);
    const needed = lessonEnrolment(worksheet);
    if (!needed) return worksheet;
    // Paid lessons: the content only leaves the server for a switched-on code enrolled on the lesson's module.
    if (data.code) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: student } = await supabaseAdmin
        .from("students").select("modules").eq("code", normaliseStudentCode(data.code)).eq("active", true).maybeSingle();
      if (student?.modules.includes(needed)) return worksheet;
    }
    return { ...worksheet, blocks: [], locked: true };
  });

export const adminListWorksheets = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string() }).parse(data))
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("worksheets")
      .select(COLUMNS)
      .order("updated_at", { ascending: false });
    if (error) throw new Error("Could not load worksheets");
    return ((rows ?? []) as unknown as Row[]).map(toWorksheet);
  });

export const saveWorksheet = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => {
    const parsed = z.object({ passcode: z.string(), worksheet: worksheetSchema }).safeParse(data);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const where = issue ? issue.path.join(" > ") : "unknown";
      console.error("[saveWorksheet] validation failed", JSON.stringify(parsed.error.issues.slice(0, 5)));
      throw new Error(`Part of this lesson could not be read (${where}: ${issue?.message ?? "invalid"}).`);
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const sheet = data.worksheet;
    const payload = {
      title: sheet.title,
      slug: sheet.slug.trim() ? slugify(sheet.slug) : slugify(sheet.title),
      subject: sheet.subjects[0] ?? sheet.subject,
      subjects: sheet.subjects,
      year_group: sheet.year_group,
      exam_boards: sheet.exam_boards,
      science_types: sheet.science_types,
      tiers: sheet.tiers,
      description: sheet.description,
      chapter_title: sheet.chapter_title,
      sub_topic: sheet.sub_topic,
      lesson_number: sheet.lesson_number,
      lesson_order: sheet.lesson_order,
      estimated_minutes: storedLessonMinutes(sheet.blocks),
      published: sheet.published,
      blocks: sheet.blocks,
    };
    if (sheet.id) {
      const { error } = await supabaseAdmin.from("worksheets").update(payload).eq("id", sheet.id);
      if (error) {
        console.error("[saveWorksheet] update failed", error);
        throw new Error(`Could not save the worksheet (${error.message}).`);
      }
      return { id: sheet.id };
    }
    const { data: row, error } = await supabaseAdmin.from("worksheets").insert(payload).select("id").single();
    if (error) {
      console.error("[saveWorksheet] insert failed", error);
      throw new Error(`Could not save the worksheet (${error.message}).`);
    }
    return { id: (row as { id: string }).id };
  });

export const deleteWorksheet = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string(), id: z.string() }).parse(data))
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("worksheets").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete the worksheet");
    return { ok: true };
  });

export const adminSetWorksheetsPublished = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ passcode: z.string(), ids: z.array(z.string()).min(1).max(1000), published: z.boolean() }).parse(data),
  )
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("worksheets").update({ published: data.published }).in("id", data.ids);
    if (error) throw new Error("Could not update the worksheets");
    return { ok: true };
  });

export type CurriculumTopic = {
  id: string;
  subject: string;
  year_group: string;
  exam_board: string;
  title: string;
  topic_order: number;
  higher_only: boolean;
  triple_only: boolean;
};

const TOPIC_COLUMNS = "id, subject, year_group, exam_board, title, topic_order, higher_only, triple_only";

export const listCurriculumTopics = createServerFn({ method: "GET" }).handler(async (): Promise<CurriculumTopic[]> => {
  const client = await publicClient();
  const { data, error } = await client.from("curriculum_topics").select(TOPIC_COLUMNS).order("topic_order");
  if (error) throw new Error("Could not load curriculum topics");
  return (data ?? []) as CurriculumTopic[];
});

export const adminListTopics = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string() }).parse(data))
  .handler(async ({ data }): Promise<CurriculumTopic[]> => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("curriculum_topics")
      .select(TOPIC_COLUMNS)
      .order("subject")
      .order("year_group")
      .order("exam_board")
      .order("topic_order");
    if (error) throw new Error("Could not load topics");
    return (rows ?? []) as CurriculumTopic[];
  });

export const adminCreateTopic = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        passcode: z.string(),
        subject: z.string(),
        title: z.string(),
        year_group: z.string().default(""),
        exam_board: z.string().default("General / All Boards"),
        higher_only: z.boolean().default(false),
        triple_only: z.boolean().default(false),
      })
      .parse(data),
  )
  .handler(async ({ data }): Promise<CurriculumTopic> => {
    checkPasscode(data.passcode);
    const title = data.title.trim();
    if (!title) throw new Error("Please add a topic name.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: existing } = await supabaseAdmin
      .from("curriculum_topics")
      .select("topic_order")
      .eq("subject", data.subject)
      .eq("year_group", data.year_group)
      .eq("exam_board", data.exam_board)
      .order("topic_order", { ascending: false })
      .limit(1);
    const last = (existing?.[0] as { topic_order: number } | undefined)?.topic_order ?? -1;
    const { data: row, error } = await supabaseAdmin
      .from("curriculum_topics")
      .insert({
        subject: data.subject,
        year_group: data.year_group,
        exam_board: data.exam_board,
        title,
        topic_order: last + 1,
        higher_only: data.higher_only,
        triple_only: data.triple_only,
      })
      .select(TOPIC_COLUMNS)
      .single();
    if (error) throw new Error("That topic could not be added, it may already exist for this subject, year and exam board.");
    return row as CurriculumTopic;
  });

export const adminRenameTopic = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ passcode: z.string(), id: z.string(), title: z.string() }).parse(data),
  )
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const title = data.title.trim();
    if (!title) throw new Error("Please add a topic name.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: topic } = await supabaseAdmin
      .from("curriculum_topics")
      .select("subject, title")
      .eq("id", data.id)
      .single();
    if (!topic) throw new Error("That topic was not found.");
    const old = topic as { subject: string; title: string };
    const { error } = await supabaseAdmin.from("curriculum_topics").update({ title }).eq("id", data.id);
    if (error) throw new Error("Could not rename the topic, the new name may already exist for this subject.");
    await supabaseAdmin
      .from("worksheets")
      .update({ chapter_title: title })
      .eq("subject", old.subject)
      .eq("chapter_title", old.title);
    return { ok: true };
  });

export const adminDeleteTopic = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string(), id: z.string() }).parse(data))
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("curriculum_topics").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete the topic");
    return { ok: true };
  });

export const adminSetTopicFlags = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z
      .object({
        passcode: z.string(),
        id: z.string(),
        higher_only: z.boolean(),
        triple_only: z.boolean(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("curriculum_topics")
      .update({ higher_only: data.higher_only, triple_only: data.triple_only })
      .eq("id", data.id);
    if (error) throw new Error("Could not update the topic flags");
    return { ok: true };
  });

export const adminReorderTopics = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ passcode: z.string(), orderedIds: z.array(z.string()) }).parse(data),
  )
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    for (let i = 0; i < data.orderedIds.length; i += 1) {
      await supabaseAdmin.from("curriculum_topics").update({ topic_order: i }).eq("id", data.orderedIds[i]!);
    }
    return { ok: true };
  });
