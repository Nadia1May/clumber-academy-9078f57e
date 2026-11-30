import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ADMIN_PASSCODE_STORAGE_KEY } from "@/lib/admin-config";
import { adminListPosts, deletePost, savePost, type BlogPost } from "@/lib/blog.functions";
import { blogContentHtml } from "@/lib/blog-html";
import { DEFAULT_CTA, formatBlogDate } from "@/lib/blog-format";
import { ImageField, PictureLayoutPicker } from "@/components/admin-block-editors";
import { pictureLayoutClass, type PictureAlign, type PictureSize } from "@/lib/picture-layout";

export const Route = createFileRoute("/admin/blog")({
  head: () => ({
    meta: [
      { title: "Blog manager | Clumber Academy admin" },
      { name: "description", content: "Edit and publish Clumber Academy science learning articles." },
      { property: "og:title", content: "Blog manager | Clumber Academy admin" },
      { property: "og:description", content: "Manage Clumber Academy science learning articles." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: BlogManager,
});

const passcode = () =>
  typeof window === "undefined" ? "" : (sessionStorage.getItem(ADMIN_PASSCODE_STORAGE_KEY) ?? "");

const categorySuggestions = ["Revision Tips", "Exam Walkthrough", "Study Support", "GCSE Biology", "Study skills"];

type Draft = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  contentText: string;
  category: string;
  cover_image: string;
  cover_alt: string;
  author: string;
  published: boolean;
  published_at: string | null;
  cta_enabled: boolean;
  cta_heading: string;
  cta_body: string;
  cta_label: string;
  cta_link: string;
};

const emptyDraft = (): Draft => ({
  title: "",
  slug: "",
  excerpt: "",
  contentText: "",
  category: "Study Support",
  cover_image: "",
  cover_alt: "",
  author: "Nadia",
  published: false,
  published_at: null,
  cta_enabled: true,
  cta_heading: DEFAULT_CTA.heading,
  cta_body: DEFAULT_CTA.body,
  cta_label: DEFAULT_CTA.label,
  cta_link: DEFAULT_CTA.link,
});

const toDraft = (post: BlogPost): Draft => ({
  id: post.id,
  title: post.title,
  slug: post.slug,
  excerpt: post.excerpt,
  contentText: blogContentHtml(post.content),
  category: post.category,
  cover_image: post.cover_image,
  cover_alt: post.cover_alt,
  author: post.author,
  published: post.published,
  published_at: post.published_at,
  cta_enabled: post.cta_enabled !== false,
  cta_heading: post.cta_heading || DEFAULT_CTA.heading,
  cta_body: post.cta_body || DEFAULT_CTA.body,
  cta_label: post.cta_label || DEFAULT_CTA.label,
  cta_link: post.cta_link || DEFAULT_CTA.link,
});

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function LinkInserter({ onInsert }: { onInsert: (html: string) => void }) {
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [newTab, setNewTab] = useState(true);
  const insert = () => {
    let href = url.trim();
    if (!href) return;
    if (!/^(https?:|mailto:|\/)/i.test(href)) href = `https://${href}`;
    const label = text.trim() || href;
    const extra = newTab ? ' target="_blank" rel="noopener"' : "";
    onInsert(`<a href="${escapeHtml(href)}"${extra}>${escapeHtml(label)}</a>`);
    setText("");
    setUrl("");
  };
  return (
    <div className="grid gap-3 rounded-lg border border-primary/15 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
      <div className="grid gap-2">
        <Label htmlFor="link-text">Link words</Label>
        <Input id="link-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. AQA specification" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="link-url">Web address</Label>
        <Input id="link-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="www.example.com or /tuition" />
      </div>
      <Button type="button" variant="brand" onMouseDown={(e) => e.preventDefault()} onClick={insert}>Insert link</Button>
      <label className="flex items-center gap-2 text-sm sm:col-span-3">
        <input type="checkbox" checked={newTab} onChange={(e) => setNewTab(e.target.checked)} /> Open in a new tab
      </label>
    </div>
  );
}

function BlogManager() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [imageAlt, setImageAlt] = useState("");
  const [imageLayout, setImageLayout] = useState<{ size: PictureSize; align: PictureAlign }>({ size: "medium", align: "centre" });

  const list = useServerFn(adminListPosts);
  const save = useServerFn(savePost);
  const remove = useServerFn(deletePost);

  const load = async () => {
    setPosts(await list({ data: { passcode: passcode() } }));
  };
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (patch: Partial<Draft>) => setDraft((current) => (current ? { ...current, ...patch } : current));

  const publish = async (published: boolean) => {
    if (!draft) return;
    if (!draft.title.trim()) {
      setStatus("Please add a title first.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      await save({
        data: {
          passcode: passcode(),
          post: {
            ...draft,
            published,
            content: [draft.contentText.trim()].filter(Boolean),
          },
        },
      });
      setDraft(null);
      await load();
      setStatus(published ? "Article published." : "Draft saved. It is hidden from the public blog until you publish it.");
    } catch {
      setStatus("Something went wrong saving that article.");
    } finally {
      setBusy(false);
    }
  };

  if (draft) {
    return (
      <div className="grid gap-5">
        <h2 className="font-display text-2xl font-extrabold">{draft.id ? "Edit article" : "New article"}</h2>
        {status && <p className="rounded-lg border border-primary/15 bg-card px-4 py-3 text-sm">{status}</p>}
        <div className="grid gap-4 rounded-lg border border-primary/10 bg-card p-6">
          <div className="grid gap-2">
            <Label htmlFor="post-title">Title</Label>
            <Input id="post-title" value={draft.title} onChange={(e) => update({ title: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="post-slug">Web address ending (optional)</Label>
              <Input id="post-slug" value={draft.slug} onChange={(e) => update({ slug: e.target.value })} placeholder="revision-without-overwhelm" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="post-date">Publication date</Label>
              <Input
                id="post-date"
                type="date"
                value={draft.published_at ?? ""}
                onChange={(e) => update({ published_at: e.target.value || null })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="post-author">Author</Label>
              <Input id="post-author" value={draft.author} onChange={(e) => update({ author: e.target.value })} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="post-category">Category</Label>
              <Input
                id="post-category"
                list="category-suggestions"
                value={draft.category}
                onChange={(e) => update({ category: e.target.value })}
              />
              <datalist id="category-suggestions">
                {categorySuggestions.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="post-excerpt">Excerpt</Label>
            <Textarea id="post-excerpt" rows={2} value={draft.excerpt} onChange={(e) => update({ excerpt: e.target.value })} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ImageField
              label="Cover image (optional)"
              value={draft.cover_image}
              onChange={(cover_image) => update({ cover_image })}
              hint="Upload a photo from your device. It is saved with the article."
            />
            <div className="grid gap-2">
              <Label htmlFor="post-cover-alt">Cover image description</Label>
              <Input id="post-cover-alt" value={draft.cover_alt} onChange={(e) => update({ cover_alt: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="post-content">Article HTML</Label>
            <LinkInserter
              onInsert={(html) => {
                const el = document.getElementById("post-content") as HTMLTextAreaElement | null;
                const text = draft.contentText;
                const start = el?.selectionStart ?? text.length;
                const end = el?.selectionEnd ?? text.length;
                update({ contentText: text.slice(0, start) + html + text.slice(end) });
              }}
            />
            <div className="flex flex-wrap gap-2">
              {(["h2", "h3"] as const).map((tag) => (
                <Button
                  key={tag}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const el = document.getElementById("post-content") as HTMLTextAreaElement | null;
                    const text = draft.contentText;
                    const start = el?.selectionStart ?? text.length;
                    const end = el?.selectionEnd ?? text.length;
                    const inner = text.slice(start, end) || "Your heading";
                    update({ contentText: `${text.slice(0, start)}\n<${tag}>${inner}</${tag}>\n${text.slice(end)}` });
                  }}
                >
                  {tag === "h2" ? "Add Heading 2" : "Add Heading 3"}
                </Button>
              ))}
            </div>
            <div className="grid gap-3 rounded-lg border border-primary/15 p-4 sm:grid-cols-2 sm:items-start">
              <ImageField
                label="Add a picture into the article"
                value=""
                hint="Click in the article where the picture should go, then add it."
                onChange={(src) => {
                  if (!src) return;
                  const el = document.getElementById("post-content") as HTMLTextAreaElement | null;
                  const text = draft.contentText;
                  const start = el?.selectionStart ?? text.length;
                  const end = el?.selectionEnd ?? text.length;
                  update({ contentText: `${text.slice(0, start)}\n<img class="${pictureLayoutClass(imageLayout.size, imageLayout.align)}" src="${src}" alt="${escapeHtml(imageAlt.trim())}">\n${text.slice(end)}` });
                  setImageAlt("");
                }}
              />
              <div className="grid gap-2">
                <Label htmlFor="body-image-alt">Picture description (helps screen readers)</Label>
                <Input id="body-image-alt" value={imageAlt} onChange={(e) => setImageAlt(e.target.value)} placeholder="e.g. Labelled diagram of an animal cell" />
                <PictureLayoutPicker name="Next picture" size={imageLayout.size} align={imageLayout.align} onChange={setImageLayout} />
                <p className="text-sm text-muted-foreground">Choose the size and position first, then add the picture.</p>
              </div>
            </div>


            <Textarea
              id="post-content"
              rows={14}
              value={draft.contentText}
              onChange={(e) => update({ contentText: e.target.value })}
            />
            <p className="text-sm text-muted-foreground">Click in the article where you want the link, then fill in the boxes above and press Insert link.</p>
          </div>
        </div>
        <div className="grid gap-4 rounded-lg border border-primary/10 bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-bold">Call to action at the end of the article</h3>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={draft.cta_enabled} onChange={(e) => update({ cta_enabled: e.target.checked })} /> Show this box
            </label>
          </div>
          {draft.cta_enabled && (
            <>
              <div className="grid gap-2">
                <Label htmlFor="cta-heading">Heading</Label>
                <Input id="cta-heading" value={draft.cta_heading} onChange={(e) => update({ cta_heading: e.target.value })} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cta-body">Message</Label>
                <Textarea id="cta-body" rows={3} value={draft.cta_body} onChange={(e) => update({ cta_body: e.target.value })} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="cta-label">Button words</Label>
                  <Input id="cta-label" value={draft.cta_label} onChange={(e) => update({ cta_label: e.target.value })} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="cta-link">Button goes to</Label>
                  <Input id="cta-link" list="cta-link-suggestions" value={draft.cta_link} onChange={(e) => update({ cta_link: e.target.value })} />
                  <datalist id="cta-link-suggestions">
                    <option value="/contact" />
                    <option value="/tuition" />
                    <option value="/student-hub" />
                    <option value="/blog" />
                  </datalist>
                </div>
              </div>
              <Button type="button" variant="ghost" className="justify-self-start" onClick={() => update({ cta_heading: DEFAULT_CTA.heading, cta_body: DEFAULT_CTA.body, cta_label: DEFAULT_CTA.label, cta_link: DEFAULT_CTA.link })}>
                Reset to the consultation invite
              </Button>
            </>
          )}
        </div>
        {draft.contentText.trim() && (
          <section className="border-t border-border py-6" aria-label="Article preview">
            <h3 className="mb-6 font-bold">Article preview</h3>
            <div className="blog-content" dangerouslySetInnerHTML={{ __html: blogContentHtml([draft.contentText]) }} />
          </section>
        )}
        <div className="flex flex-wrap gap-3">
          <Button size="lg" disabled={busy} onClick={() => void publish(true)}>
            {busy ? <Loader2 className="animate-spin" /> : <Save />} Publish
          </Button>
          <Button variant="brand" size="lg" disabled={busy} onClick={() => void publish(false)}>
            Save draft
          </Button>
          <Button variant="ghost" size="lg" onClick={() => setDraft(null)}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold">Blog Manager</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Create, edit and publish the articles shown on the public blog.
          </p>
        </div>
        <Button
          size="lg"
          onClick={() => {
            setDraft(emptyDraft());
            setStatus("");
          }}
        >
          <Plus /> New post
        </Button>
      </div>

      {status && <p className="mt-4 rounded-lg border border-primary/15 bg-card px-4 py-3 text-sm">{status}</p>}

      <div className="mt-6 grid gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Show articles">
          {([["all", "All"], ["published", "Published"], ["draft", "Drafts"]] as const).map(([key, label]) => (
            <Button key={key} size="sm" variant={filter === key ? "default" : "ghost"} aria-pressed={filter === key} onClick={() => setFilter(key)}>
              {label} ({key === "all" ? posts.length : posts.filter((p) => (key === "published") === p.published).length})
            </Button>
          ))}
        </div>
        {posts.length === 0 && (
          <p className="rounded-lg border border-primary/10 bg-card p-8 text-muted-foreground">No articles yet.</p>
        )}
        {posts.filter((p) => filter === "all" || (filter === "published") === p.published).map((post) => (
          <div
            key={post.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-primary/10 bg-card p-5"
          >
            <div>
              <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span className={`rounded-full px-3 py-0.5 text-sm font-semibold ${post.published ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                  {post.published ? "Published" : "Draft"}
                </span>
                {post.category}
                {post.published_at ? ` · ${formatBlogDate(post.published_at)}` : ""}
                {post.published ? ` · ${post.view_count ?? 0} ${post.view_count === 1 ? "read" : "reads"}` : ""}
              </p>
              <h3 className="mt-1 font-display text-xl font-bold">{post.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">/blog/{post.slug}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setDraft(toDraft(post));
                  setStatus("");
                }}
              >
                Edit
              </Button>
              <Button
                variant="ghost"
                className="text-secondary"
                onClick={async () => {
                  if (!confirm(`Delete "${post.title}"?`)) return;
                  await remove({ data: { passcode: passcode(), id: post.id } });
                  await load();
                }}
              >
                <Trash2 /> Delete
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
