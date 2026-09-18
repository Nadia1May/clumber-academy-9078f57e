import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Eye, Loader2, Lock, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { BlockRenderer } from "@/components/worksheet-blocks";
import { ADMIN_PASSCODE_STORAGE_KEY } from "@/lib/admin-config";
import { blockLabels, newBlock, type BlockKind, type Worksheet, type WorksheetBlock } from "@/lib/worksheet-types";
import { adminListWorksheets, deleteWorksheet, saveWorksheet } from "@/lib/worksheets.functions";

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

const emptyDraft = (): Draft => ({ title: "", subject: "GCSE Biology", description: "", published: false, blocks: [] });

function AdminWorksheets() {
  const [passcode, setPasscode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [entry, setEntry] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<Worksheet[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [status, setStatus] = useState("");

  const list = useServerFn(adminListWorksheets);
  const save = useServerFn(saveWorksheet);
  const remove = useServerFn(deleteWorksheet);

  const load = async (code: string) => {
    setBusy(true);
    try {
      const rows = await list({ data: { passcode: code } });
      setItems(rows);
      setUnlocked(true);
      setPasscode(code);
      setError("");
      if (typeof window !== "undefined") sessionStorage.setItem(ADMIN_PASSCODE_STORAGE_KEY, code);
    } catch {
      setError("That passcode was not recognised.");
      setUnlocked(false);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const stored = typeof window === "undefined" ? null : sessionStorage.getItem(ADMIN_PASSCODE_STORAGE_KEY);
    if (stored) void load(stored);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!unlocked) {
    return (
      <section className="mx-auto flex max-w-md flex-col px-5 py-24 sm:px-6">
        <div className="rounded-lg border border-primary/10 bg-card p-8">
          <Lock className="size-6 text-secondary" />
          <h1 className="mt-4 font-display text-2xl font-extrabold">Worksheet admin</h1>
          <p className="mt-2 text-sm text-muted-foreground">Enter the passcode to manage Student Hub worksheets.</p>
          <form
            className="mt-6 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              void load(entry.trim());
            }}
          >
            <Label htmlFor="passcode">Passcode</Label>
            <Input id="passcode" type="password" value={entry} onChange={(e) => setEntry(e.target.value)} autoComplete="off" />
            {error && <p className="text-sm text-secondary">{error}</p>}
            <Button type="submit" size="lg" disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : <Lock />} Unlock
            </Button>
          </form>
        </div>
      </section>
    );
  }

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
      await save({ data: { passcode, worksheet: { ...draft, published } } });
      setDraft(null);
      await load(passcode);
      setStatus(published ? "Worksheet published." : "Draft saved.");
    } catch {
      setStatus("Something went wrong saving that worksheet.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-5 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-secondary">Private area</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold">Worksheets</h1>
          <p className="mt-2 text-muted-foreground">Create and manage the interactive worksheets shown in the Student Hub.</p>
        </div>
        {!draft && (
          <Button size="lg" onClick={() => { setDraft(emptyDraft()); setStatus(""); }}>
            <Plus /> Add new worksheet
          </Button>
        )}
      </div>

      {status && <p className="mt-4 rounded-lg border border-primary/15 bg-card px-4 py-3 text-sm">{status}</p>}

      {!draft && (
        <div className="mt-8 grid gap-3">
          {items.length === 0 && <p className="rounded-lg border border-primary/10 bg-card p-8 text-muted-foreground">No worksheets yet. Add your first one.</p>}
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-primary/10 bg-card p-5">
              <div>
                <p className="text-xs text-muted-foreground">
                  {item.subject} · {item.published ? "Published" : "Draft"} · {item.blocks.length} blocks
                </p>
                <h2 className="mt-1 font-display text-xl font-bold">{item.title}</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" onClick={() => { setDraft({ ...item }); setStatus(""); }}>Edit</Button>
                <Button
                  variant="ghost"
                  className="text-secondary"
                  onClick={async () => {
                    if (!confirm(`Delete "${item.title}"?`)) return;
                    await remove({ data: { passcode, id: item.id } });
                    await load(passcode);
                  }}
                >
                  <Trash2 /> Delete
                </Button>
              </div>
            </div>
          ))}
        </div>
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
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" value={draft.subject} onChange={(e) => update({ subject: e.target.value })} placeholder="KS3 Science, GCSE Biology" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={draft.description} onChange={(e) => update({ description: e.target.value })} />
              </div>
            </div>

            {draft.blocks.map((block, index) => (
              <div key={block.id} className="rounded-lg border border-primary/10 bg-card p-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{blockLabels[block.kind]}</p>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" aria-label="Move up" onClick={() => moveBlock(index, -1)}><ArrowUp /></Button>
                    <Button variant="ghost" size="icon" aria-label="Move down" onClick={() => moveBlock(index, 1)}><ArrowDown /></Button>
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
                <p className="text-xs">{draft.subject}</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold">{draft.title || "Untitled worksheet"}</h2>
                {draft.description && <p className="mt-2 text-secondary-foreground/85">{draft.description}</p>}
              </div>
              {draft.blocks.map((block) => <BlockRenderer key={block.id} block={block} />)}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Field({ label, value, onChange, area }: { label: string; value: string; onChange: (value: string) => void; area?: boolean }) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {area ? (
        <Textarea value={value} onChange={(e) => onChange(e.target.value)} />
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
  return (
    <>
      <Field label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <Field label="Description" area value={block.description} onChange={(description) => onChange({ ...block, description })} />
      <Field label="File link (PDF)" value={block.url} onChange={(url) => onChange({ ...block, url })} />
      <Field label="Button label" value={block.label} onChange={(label) => onChange({ ...block, label })} />
    </>
  );
}
