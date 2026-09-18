import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { DEFAULT_ADMIN_PASSCODE } from "@/lib/admin-config";
import { parseBlocks, worksheetSchema, type Worksheet } from "@/lib/worksheet-types";

type Row = {
  id: string;
  title: string;
  subject: string;
  description: string;
  published: boolean;
  blocks: unknown;
  updated_at: string;
};

const toWorksheet = (row: Row): Worksheet => ({
  id: row.id,
  title: row.title,
  subject: row.subject,
  description: row.description,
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
    .select("id, title, subject, description, published, blocks, updated_at")
    .eq("published", true)
    .order("updated_at", { ascending: false });
  if (error) throw new Error("Could not load worksheets");
  return ((data ?? []) as Row[]).map(toWorksheet);
});

export const getPublishedWorksheet = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ id: z.string() }).parse(data))
  .handler(async ({ data }): Promise<Worksheet | null> => {
    const supabase = await publicClient();
    const { data: row } = await supabase
      .from("worksheets")
      .select("id, title, subject, description, published, blocks, updated_at")
      .eq("id", data.id)
      .eq("published", true)
      .maybeSingle();
    return row ? toWorksheet(row as Row) : null;
  });

export const adminListWorksheets = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string() }).parse(data))
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("worksheets")
      .select("id, title, subject, description, published, blocks, updated_at")
      .order("updated_at", { ascending: false });
    if (error) throw new Error("Could not load worksheets");
    return ((rows ?? []) as Row[]).map(toWorksheet);
  });

export const saveWorksheet = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ passcode: z.string(), worksheet: worksheetSchema }).parse(data),
  )
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const payload = {
      title: data.worksheet.title,
      subject: data.worksheet.subject,
      description: data.worksheet.description,
      published: data.worksheet.published,
      blocks: data.worksheet.blocks,
    };
    if (data.worksheet.id) {
      const { error } = await supabaseAdmin.from("worksheets").update(payload).eq("id", data.worksheet.id);
      if (error) throw new Error("Could not save the worksheet");
      return { id: data.worksheet.id };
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
