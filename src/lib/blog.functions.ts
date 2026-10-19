import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { DEFAULT_ADMIN_PASSCODE } from "@/lib/admin-config";
import { slugify } from "@/lib/worksheet-taxonomy";

export type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string[];
  category: string;
  cover_image: string;
  cover_alt: string;
  author: string;
  published: boolean;
  published_at: string | null;
  updated_at: string;
  cta_enabled: boolean;
  cta_heading: string;
  cta_body: string;
  cta_label: string;
  cta_link: string;
  view_count?: number;
};

type Row = Omit<BlogPost, "content"> & { content: unknown };

const COLUMNS =
  "id, title, slug, excerpt, content, category, cover_image, cover_alt, author, published, published_at, updated_at, cta_enabled, cta_heading, cta_body, cta_label, cta_link, view_count";

const toPost = (row: Row): BlogPost => ({
  ...row,
  content: Array.isArray(row.content) ? (row.content as string[]) : [],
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

export const postSchema = z.object({
  id: z.string().optional(),
  title: z.string(),
  slug: z.string(),
  excerpt: z.string(),
  content: z.array(z.string()),
  category: z.string(),
  cover_image: z.string(),
  cover_alt: z.string(),
  author: z.string(),
  published: z.boolean(),
  published_at: z.string().nullable(),
  cta_enabled: z.boolean().default(true),
  cta_heading: z.string().default(""),
  cta_body: z.string().default(""),
  cta_label: z.string().default(""),
  cta_link: z.string().default(""),
});

export const listPublishedPosts = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = await publicClient();
  const { data, error } = await supabase
    .from("blog_posts")
    .select(COLUMNS)
    .eq("published", true)
    .order("published_at", { ascending: false });
  if (error) throw new Error("Could not load articles");
  return ((data ?? []) as unknown as Row[]).map(toPost);
});

export const getPublishedPost = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ slug: z.string() }).parse(data))
  .handler(async ({ data }): Promise<BlogPost | null> => {
    const supabase = await publicClient();
    const { data: row } = await supabase
      .from("blog_posts")
      .select(COLUMNS)
      .eq("slug", data.slug)
      .eq("published", true)
      .maybeSingle();
    return row ? toPost(row as unknown as Row) : null;
  });

export const adminListPosts = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string() }).parse(data))
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows, error } = await supabaseAdmin
      .from("blog_posts")
      .select(COLUMNS)
      .order("updated_at", { ascending: false });
    if (error) throw new Error("Could not load articles");
    return ((rows ?? []) as unknown as Row[]).map(toPost);
  });

export const savePost = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string(), post: postSchema }).parse(data))
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const post = data.post;
    const payload = {
      title: post.title,
      slug: post.slug.trim() ? slugify(post.slug) : slugify(post.title),
      excerpt: post.excerpt,
      content: post.content,
      category: post.category.trim() || "Study Support",
      cover_image: post.cover_image,
      cover_alt: post.cover_alt,
      author: post.author.trim() || "Nadia",
      published: post.published,
      published_at: post.published_at || (post.published ? new Date().toISOString().slice(0, 10) : null),
      cta_enabled: post.cta_enabled,
      cta_heading: post.cta_heading,
      cta_body: post.cta_body,
      cta_label: post.cta_label,
      cta_link: post.cta_link,
    };
    if (post.id) {
      const { error } = await supabaseAdmin.from("blog_posts").update(payload).eq("id", post.id);
      if (error) throw new Error("Could not save the article");
      return { id: post.id };
    }
    const { data: row, error } = await supabaseAdmin.from("blog_posts").insert(payload).select("id").single();
    if (error) throw new Error("Could not save the article");
    return { id: (row as { id: string }).id };
  });

export const deletePost = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ passcode: z.string(), id: z.string() }).parse(data))
  .handler(async ({ data }) => {
    checkPasscode(data.passcode);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("blog_posts").delete().eq("id", data.id);
    if (error) throw new Error("Could not delete the article");
    return { ok: true };
  });
