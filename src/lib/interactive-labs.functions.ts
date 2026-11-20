import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { DEFAULT_ADMIN_PASSCODE } from "@/lib/admin-config";
import { slugify } from "@/lib/worksheet-taxonomy";

export type InteractiveLab = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  stages: string[];
  subjects: string[];
  simulation_html: string;
  published: boolean;
  lab_order: number;
  updated_at: string;
};

const COLUMNS = "id, title, slug, summary, stages, subjects, simulation_html, published, lab_order, updated_at";

export const interactiveLabSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1, "Add a lab title").max(160),
  slug: z.string().trim().max(160).default(""),
  summary: z.string().trim().max(700).default(""),
  stages: z.array(z.string().trim().min(1).max(60)).max(12).default([]),
  subjects: z.array(z.string().trim().min(1).max(60)).max(12).default([]),
  simulation_html: z.string().trim().min(1, "Paste the simulation code").max(2_000_000),
  published: z.boolean().default(false),
  lab_order: z.number().int().min(0).default(0),
});

const checkPasscode = (passcode: string) => {
  const expected = process.env["ADMIN_WORKSHEET_PASSCODE"] || DEFAULT_ADMIN_PASSCODE;
  if (passcode !== expected) throw new Error("That passcode was not recognised.");
};

const publicClient = async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
};

export const listPublishedInteractiveLabs = createServerFn({ method: "GET" }).handler(async (): Promise<InteractiveLab[]> => {
  const supabase = await publicClient();
  const { data, error } = await supabase
    .from("interactive_labs")
    .select(COLUMNS)
    .eq("published", true)
    .order("lab_order", { ascending: true })
    .order("title", { ascending: true });
  if (error) throw new Error("Could not load interactive labs");
  return (data ?? []) as InteractiveLab[];
});

export const getPublishedInteractiveLab = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ slug: z.string().trim().min(1).max(160) }).parse(data))
  .handler(async ({ data }): Promise<InteractiveLab | null> => {
    const supabase = await publicClient();
    const { data: row, error } = await supabase
      .from("interactive_labs")
      .select(COLUMNS)
      .eq("slug", data.slug)
      .eq("published", true)
      .maybeSingle();
    if (error) throw new Error("Could not load this interactive lab");
    return (row as InteractiveLab | null) ?? null;
  });

export const adminListInteractiveLabs = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string() }).parse(data))
  .handler(async ({ data }): Promise<InteractiveLab[]> => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("interactive_labs")
      .select(COLUMNS)
      .order("lab_order", { ascending: true })
      .order("title", { ascending: true });
    if (error) throw new Error("Could not load interactive labs");
    return (rows ?? []) as InteractiveLab[];
  });

export const adminSaveInteractiveLab = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ passcode: z.string(), lab: interactiveLabSchema }).parse(data),
  )
  .handler(async ({ data }): Promise<InteractiveLab> => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { id, ...fields } = data.lab;
    const payload = { ...fields, slug: fields.slug ? slugify(fields.slug) : slugify(fields.title) };
    const query = id
      ? supabaseAdmin.from("interactive_labs").update(payload).eq("id", id)
      : supabaseAdmin.from("interactive_labs").insert(payload);
    const { data: row, error } = await query.select(COLUMNS).single();
    if (error) {
      console.error("[adminSaveInteractiveLab] save failed", error.message);
      throw new Error("Could not save the lab. Check that its web address is unique.");
    }
    return row as InteractiveLab;
  });

export const adminDeleteInteractiveLab = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string(), id: z.string().uuid() }).parse(data))
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("interactive_labs").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete the lab");
    return { ok: true };
  });

export const adminReorderInteractiveLabs = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ passcode: z.string(), orderedIds: z.array(z.string().uuid()).max(500) }).parse(data),
  )
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    for (let index = 0; index < data.orderedIds.length; index += 1) {
      const { error } = await supabaseAdmin
        .from("interactive_labs")
        .update({ lab_order: index })
        .eq("id", data.orderedIds[index]!);
      if (error) throw new Error("Could not reorder the labs");
    }
    return { ok: true };
  });
