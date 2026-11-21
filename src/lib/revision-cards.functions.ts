import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { DEFAULT_ADMIN_PASSCODE } from "@/lib/admin-config";

export type RevisionCard = {
  id: string;
  subjects: string[];
  topics: string[];
  exam_boards: string[];
  year_group: string;
  higher_only: boolean;
  triple_only: boolean;
  front: string;
  back: string;
  hint: string;
  image: string;
  published: boolean;
  updated_at: string;
};

const COLUMNS =
  "id, subjects, topics, exam_boards, year_group, higher_only, triple_only, front, back, hint, image, published, updated_at";

export const revisionCardSchema = z.object({
  id: z.string().optional(),
  subjects: z.array(z.string()).default([]),
  topics: z.array(z.string()).default([]),
  exam_boards: z.array(z.string()).default([]),
  year_group: z.string().default(""),
  higher_only: z.boolean().default(false),
  triple_only: z.boolean().default(false),
  front: z.string().trim().min(1, "Add the front of the card").max(2000),
  back: z.string().trim().max(4000).default(""),
  hint: z.string().max(1000).default(""),
  image: z.string().max(3_000_000).default(""),
  published: z.boolean().default(false),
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
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
};

export const listPublishedRevisionCards = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await publicClient();
  const { data, error } = await supabase
    .from("revision_cards")
    .select(COLUMNS)
    .eq("published", true)
    .order("created_at", { ascending: true });
  if (error) throw new Error("Could not load revision cards");
  return (data ?? []) as RevisionCard[];
});

export const adminListRevisionCards = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string() }).parse(data))
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("revision_cards")
      .select(COLUMNS)
      .order("updated_at", { ascending: false });
    if (error) throw new Error("Could not load revision cards");
    return (rows ?? []) as RevisionCard[];
  });

export const adminSaveRevisionCard = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ passcode: z.string(), card: revisionCardSchema }).parse(data),
  )
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { id, ...fields } = data.card;
    const query = id
      ? supabaseAdmin.from("revision_cards").update(fields).eq("id", id)
      : supabaseAdmin.from("revision_cards").insert(fields);
    const { data: row, error } = await query.select(COLUMNS).single();
    if (error) throw new Error("Could not save the card");
    return row as RevisionCard;
  });

export const adminDeleteRevisionCard = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string(), id: z.string() }).parse(data))
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("revision_cards").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete the card");
    return { ok: true };
  });

export const adminSetRevisionCardsPublished = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) =>
    z.object({ passcode: z.string(), ids: z.array(z.string()).min(1).max(1000), published: z.boolean() }).parse(data),
  )
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("revision_cards").update({ published: data.published }).in("id", data.ids);
    if (error) throw new Error("Could not update the cards");
    return { ok: true };
  });
