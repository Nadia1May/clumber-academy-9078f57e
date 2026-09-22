import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { DEFAULT_ADMIN_PASSCODE } from "@/lib/admin-config";
import { slugify } from "@/lib/worksheet-taxonomy";
import { parseBlocks, worksheetSchema, type Worksheet } from "@/lib/worksheet-types";

type Row = {
  id: string;
  title: string;
  slug: string | null;
  subject: string;
  subjects: string[] | null;
  exam_boards: string[] | null;
  science_types: string[] | null;
  tiers: string[] | null;
  description: string;
  chapter_title: string;
  lesson_number: string;
  lesson_order: number;
  estimated_minutes: number;
  published: boolean;
  blocks: unknown;
  updated_at: string;
};

const COLUMNS =
  "id, title, slug, subject, subjects, exam_boards, science_types, tiers, description, chapter_title, lesson_number, lesson_order, estimated_minutes, published, blocks, updated_at";

const normaliseSubject = (subject: string) => subject === "KS3 Biology" ? "KS3 Science" : subject;

const toWorksheet = (row: Row): Worksheet => ({
  id: row.id,
  title: row.title,
  slug: row.slug ?? "",
  subject: normaliseSubject(row.subject),
  subjects: (row.subjects?.length ? row.subjects : row.subject ? [row.subject] : []).map(normaliseSubject),
  exam_boards: row.exam_boards ?? [],
  science_types: row.science_types ?? [],
  tiers: row.tiers ?? [],
  description: row.description,
  chapter_title: row.chapter_title || "General",
  lesson_number: row.lesson_number || "",
  lesson_order: row.lesson_order ?? 0,
  estimated_minutes: row.estimated_minutes ?? 5,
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
  .inputValidator((data: unknown) => z.object({ id: z.string() }).parse(data))
  .handler(async ({ data }): Promise<Worksheet | null> => {
    const supabase = await publicClient();
    const { data: row } = await supabase
      .from("worksheets")
      .select(COLUMNS)
      .eq("id", data.id)
      .eq("published", true)
      .maybeSingle();
    return row ? toWorksheet(row as unknown as Row) : null;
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
  .inputValidator((data: unknown) =>
    z.object({ passcode: z.string(), worksheet: worksheetSchema }).parse(data),
  )
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const sheet = data.worksheet;
    const payload = {
      title: sheet.title,
      slug: sheet.slug.trim() ? slugify(sheet.slug) : slugify(sheet.title),
      subject: sheet.subjects[0] ?? sheet.subject,
      subjects: sheet.subjects,
      exam_boards: sheet.exam_boards,
      science_types: sheet.science_types,
      tiers: sheet.tiers,
      description: sheet.description,
      chapter_title: sheet.chapter_title,
      lesson_number: sheet.lesson_number,
      lesson_order: sheet.lesson_order,
      estimated_minutes: sheet.estimated_minutes,
      published: sheet.published,
      blocks: sheet.blocks,
    };
    if (sheet.id) {
      const { error } = await supabaseAdmin.from("worksheets").update(payload).eq("id", sheet.id);
      if (error) throw new Error("Could not save the worksheet");
      return { id: sheet.id };
    }
    const { data: row, error } = await supabaseAdmin.from("worksheets").insert(payload).select("id").single();
    if (error) throw new Error("Could not save the worksheet");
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
