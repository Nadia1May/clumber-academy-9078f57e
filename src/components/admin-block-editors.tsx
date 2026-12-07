import { useRef, useState } from "react";
import { Bold, ChevronDown, ImagePlus, Italic, List, Plus, Underline } from "lucide-react";
import { applyFormat } from "@/lib/rich-text";
import { pictureAlignLabels, pictureAligns, pictureSizeLabels, pictureSizes, type PictureAlign, type PictureSize } from "@/lib/picture-layout";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { adminListRevisionCards, adminSaveRevisionCard } from "@/lib/revision-cards.functions";
import { getStoredAdminPasscode } from "@/lib/admin-config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { blockCategories, blockLabels, type BlockKind, type WorksheetBlock } from "@/lib/worksheet-types";
import type { ReasoningBlock } from "@/components/reasoning-activities";

export function Field({
  label,
  value,
  onChange,
  area,
  mono,
  rows,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  area?: boolean;
  mono?: boolean;
  rows?: number;
}) {
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {area ? (
        mono ? (
          <Textarea value={value} rows={rows ?? 4} spellCheck={false} className="font-mono text-sm" onChange={(e) => onChange(e.target.value)} />
        ) : (
          <FormattedTextarea value={value} rows={rows ?? 4} onChange={onChange} />
        )
      ) : (
        <Input value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

const FORMATS = [
  { format: "bold", label: "Bold", Icon: Bold },
  { format: "italic", label: "Italics", Icon: Italic },
  { format: "underline", label: "Underline", Icon: Underline },
  { format: "bullet", label: "Bullet points", Icon: List },
] as const;

export function FormattedTextarea({ value, rows, onChange }: { value: string; rows: number; onChange: (value: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const apply = (format: (typeof FORMATS)[number]["format"]) => {
    const el = ref.current;
    if (!el) return;
    const next = applyFormat(value, el.selectionStart, el.selectionEnd, format);
    onChange(next.value);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(next.start, next.end);
    });
  };
  return (
    <div className="grid gap-1.5">
      <div role="toolbar" aria-label="Text formatting" className="flex flex-wrap gap-1">
        {FORMATS.map(({ format, label, Icon }) => (
          <Button key={format} type="button" variant="outline" size="sm" className="h-9 w-9 p-0" title={label} aria-label={label} onMouseDown={(e) => e.preventDefault()} onClick={() => apply(format)}>
            <Icon className="size-4" />
          </Button>
        ))}
      </div>
      <Textarea
        ref={ref}
        value={value}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (!(e.ctrlKey || e.metaKey)) return;
          const key = e.key.toLowerCase();
          const format = key === "b" ? "bold" : key === "i" ? "italic" : key === "u" ? "underline" : null;
          if (format) {
            e.preventDefault();
            apply(format);
          }
        }}
      />
      <p className="text-sm text-muted-foreground">Select words, then tap a button. Start a line with "- " for a bullet point.</p>
    </div>
  );
}

export function MinutesField({ value, onChange }: { value: number; onChange: (minutes: number) => void }) {
  return (
    <div className="grid gap-2">
      <Label>Allocated duration (minutes)</Label>
      <Input
        type="number"
        min="0"
        max="120"
        step="0.5"
        value={value}
        onChange={(e) => onChange(Math.max(0, Math.min(120, Number(e.target.value) || 0)))}
      />
      <p className="text-sm text-muted-foreground">
        Set to 0 for an untimed block. Timed blocks become tasks in the student task bar. Half a minute (0.5) is perfect for a 30 second breather.
      </p>
    </div>
  );
}

const readFile = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });

/** Downscale to a sensible size and re-encode as webp so worksheets stay light. */
const downscale = (dataUrl: string) =>
  new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const max = 1200;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      if (scale >= 1 && dataUrl.length < 400_000) return resolve(dataUrl);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/webp", 0.85));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });

export function PictureLayoutPicker({ name, size, align, onChange }: { name: string; size: PictureSize; align: PictureAlign; onChange: (layout: { size: PictureSize; align: PictureAlign }) => void }) {
  const pill = (selected: boolean) => `min-h-9 rounded-full border px-4 text-sm font-semibold ${selected ? "border-secondary bg-secondary text-secondary-foreground" : "border-primary/30 bg-card text-foreground hover:bg-primary/5"}`;
  return (
    <div className="grid gap-2">
      <div role="group" aria-label={`${name} size`} className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold">Size</span>
        {pictureSizes.map((s) => (
          <button key={s} type="button" aria-pressed={size === s} className={pill(size === s)} onClick={() => onChange({ size: s, align })}>{pictureSizeLabels[s]}</button>
        ))}
      </div>
      <div role="group" aria-label={`${name} position`} className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold">Position</span>
        {pictureAligns.map((a) => (
          <button key={a} type="button" aria-pressed={align === a} className={pill(align === a)} onClick={() => onChange({ size, align: a })}>{pictureAlignLabels[a]}</button>
        ))}
      </div>
    </div>
  );
}

export function ImageField({ label, value, onChange, hint }: { label: string; value: string; onChange: (value: string) => void; hint?: string }) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await downscale(await readFile(file)));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };
  return (
    <div className="grid gap-2">
      <Label>{label}</Label>
      {value && <img src={value} alt="" className="max-h-36 w-auto rounded-lg border border-primary/15 object-contain" />}
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="brand" disabled={busy} onClick={() => inputRef.current?.click()}>
          <ImagePlus /> {busy ? "Adding…" : value ? "Replace image" : "Add image"}
        </Button>
        {value && (
          <Button type="button" variant="ghost" onClick={() => onChange("")}>
            Remove image
          </Button>
        )}
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => void pick(e.target.files?.[0])} />
      </div>
      <p className="text-sm text-muted-foreground">{hint ?? "Your image is saved inside the worksheet itself, so it always travels with the lesson."}</p>
    </div>
  );
}

function RemoveButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <Button variant="ghost" onClick={onClick}>
      {label}
    </Button>
  );
}

export type LessonTags = {
  subjects: string[];
  topic: string;
  exam_boards: string[];
  year_group: string;
  higher_only: boolean;
  triple_only: boolean;
};

function QuickCardCreator({ lesson, onCreated, onCancel }: { lesson?: LessonTags | undefined; onCreated: (id: string) => void; onCancel: () => void }) {
  const save = useServerFn(adminSaveRevisionCard);
  const queryClient = useQueryClient();
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [hint, setHint] = useState("");
  const [image, setImage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const topic = lesson?.topic && lesson.topic !== "General" ? lesson.topic : "";
  const submit = async () => {
    if (!front.trim()) { setError("Add the front of the card first."); return; }
    setBusy(true); setError("");
    try {
      const saved = await save({
        data: {
          passcode: getStoredAdminPasscode(),
          card: {
            subjects: lesson?.subjects.filter(Boolean) ?? [],
            topics: topic ? [topic] : [],
            exam_boards: lesson?.exam_boards ?? [],
            year_group: lesson?.year_group ?? "",
            higher_only: lesson?.higher_only ?? false,
            triple_only: lesson?.triple_only ?? false,
            front, back, hint, image,
            published: true,
          },
        },
      });
      await queryClient.invalidateQueries({ queryKey: ["revision-cards"] });
      onCreated(saved.id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the card.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid gap-3 rounded-lg border border-primary/15 bg-card p-4">
      <p className="font-semibold">New revision card</p>
      <p className="text-sm text-muted-foreground">
        Tagged automatically from this lesson{topic ? `: ${topic}` : ""}{lesson?.year_group ? `, ${lesson.year_group}` : ""}. It also appears in the Revision Cards tab and the Student Hub.
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Front (question)" area rows={3} value={front} onChange={setFront} />
        <Field label="Back (answer)" area rows={3} value={back} onChange={setBack} />
      </div>
      <Field label="Hint (optional)" value={hint} onChange={setHint} />
      <ImageField label="Picture (optional)" value={image} onChange={setImage} />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <Button variant="brand" onClick={submit} disabled={busy}>{busy ? "Saving…" : "Save & link to lesson"}</Button>
        <Button variant="ghost" onClick={onCancel} disabled={busy}>Cancel</Button>
      </div>
    </div>
  );
}

function LinkedCardsEditor({ block, onChange, lesson }: { block: Extract<WorksheetBlock, { kind: "linkedcards" }>; onChange: (block: WorksheetBlock) => void; lesson?: LessonTags | undefined }) {
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState("");
  const listAll = useServerFn(adminListRevisionCards);
  const { data: cards = [], isLoading } = useQuery({
    queryKey: ["revision-cards", "admin-all"],
    queryFn: () => listAll({ data: { passcode: getStoredAdminPasscode() } }),
  });
  const term = search.trim().toLowerCase();
  const shown = cards.filter((c) => !term || c.front.toLowerCase().includes(term) || c.topics.some((t) => t.toLowerCase().includes(term)));
  const toggle = (id: string) =>
    onChange({ ...block, card_ids: block.card_ids.includes(id) ? block.card_ids.filter((x) => x !== id) : [...block.card_ids, id] });
  return (
    <>
      <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
      <Field label="Introduction (optional)" area rows={2} value={block.intro} onChange={(intro) => onChange({ ...block, intro })} />
      <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
      <div className="grid gap-2">
        <Label htmlFor={`${block.id}-search`}>Choose cards ({block.card_ids.length} linked)</Label>
        <Input id={`${block.id}-search`} placeholder="Search by question or topic" value={search} onChange={(e) => setSearch(e.target.value)} />
        <p className="text-sm text-muted-foreground">All your cards are listed, including drafts. Students only see published cards. Cards appear in the order you tick them.</p>
        <div className="grid max-h-80 gap-1 overflow-y-auto rounded-lg border border-primary/10 p-2">
          {isLoading && <p className="p-2 text-sm text-muted-foreground">Loading cards…</p>}
          {!isLoading && shown.length === 0 && <p className="p-2 text-sm text-muted-foreground">No published cards found.</p>}
          {shown.map((card) => (
            <label key={card.id} className="flex cursor-pointer items-start gap-3 rounded-md p-2 hover:bg-primary/5">
              <input type="checkbox" className="mt-1 size-4 accent-[var(--primary)]" checked={block.card_ids.includes(card.id)} onChange={() => toggle(card.id)} />
              <span className="min-w-0"><span className="block text-sm font-medium">{card.front}{!card.published && <span className="ml-2 rounded-full border border-primary/20 px-2 text-sm font-normal text-muted-foreground">Draft</span>}</span>{card.topics.length > 0 && <span className="block text-sm text-muted-foreground">{card.topics.join(", ")}</span>}</span>
            </label>
          ))}
        </div>
        {creating ? (
          <QuickCardCreator
            lesson={lesson}
            onCancel={() => setCreating(false)}
            onCreated={(id) => { onChange({ ...block, card_ids: [...block.card_ids, id] }); setCreating(false); }}
          />
        ) : (
          <Button variant="ghost" className="justify-self-start" onClick={() => setCreating(true)}><Plus /> Create new card</Button>
        )}
      </div>
    </>
  );
}

export function BlockEditor({ block, onChange, lesson }: { block: WorksheetBlock; onChange: (block: WorksheetBlock) => void; lesson?: LessonTags | undefined }) {
  if (block.kind === "ripple" || block.kind === "mystery" || block.kind === "evaluaterank" || block.kind === "examiner") {
    return <ReasoningEditor block={block} onChange={onChange} />;
  }
  if (block.kind === "concept") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        <Field label="Explanation" area rows={10} value={block.text} onChange={(text) => onChange({ ...block, text })} />
        <p className="-mt-1 text-sm text-muted-foreground">This box accepts HTML, for example &lt;p&gt;, &lt;h3&gt;, &lt;ul&gt;, &lt;strong&gt; and &lt;table&gt;. Plain text still works too.</p>
        <div className="grid gap-3 rounded-lg border border-primary/15 p-4">
          <ImageField
            label="Add a picture inside the explanation"
            value=""
            hint="Add as many pictures as you need. Move each [picture N] marker to its own line in the explanation, or inside a table cell. A cell can contain several markers, for example <td>[picture 1][picture 2]</td>."
            onChange={(src) => {
              if (!src) return;
              const images = [...(block.images ?? []), { src, alt: "", size: "medium" as const, align: "centre" as const }];
              onChange({ ...block, images, text: `${block.text.trimEnd()}\n\n[picture ${images.length}]\n` });
            }}
          />
          {(block.images ?? []).map((picture, i) => picture.src ? (
            <div key={i} className="grid gap-2 border-t border-primary/10 pt-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-start">
              <img src={picture.src} alt="" className="max-h-24 w-auto rounded-lg border border-primary/10 object-contain" />
              <div className="grid gap-2">
                <Field label={`Picture ${i + 1} description (for screen readers)`} value={picture.alt} onChange={(alt) => onChange({ ...block, images: (block.images ?? []).map((p, j) => (j === i ? { ...p, alt } : p)) })} />
                <PictureLayoutPicker
                  name={`Picture ${i + 1}`}
                  size={picture.size ?? "full"}
                  align={picture.align ?? "left"}
                  onChange={(layout) => onChange({ ...block, images: (block.images ?? []).map((p, j) => (j === i ? { ...p, ...layout } : p)) })}
                />
                <Button type="button" variant="outline" size="sm" className="justify-self-start" onClick={() => onChange({ ...block, images: (block.images ?? []).map((p, j) => (j === i ? { ...p, src: "" } : p)), text: block.text.replace(new RegExp(`\\[picture\\s+${i + 1}\\]`, "gi"), "") })}>
                  Remove picture {i + 1}
                </Button>
              </div>
            </div>
          ) : null)}
        </div>
        <ImageField label="Picture at the end (optional)" hint="Upload a photo or diagram from your device." value={block.image ?? ""} onChange={(image) => onChange({ ...block, image })} />
        {block.image && <Field label="Short picture description (for screen readers)" value={block.image_alt ?? ""} onChange={(image_alt) => onChange({ ...block, image_alt })} />}
        <Field label="Callout (optional)" area value={block.callout} onChange={(callout) => onChange({ ...block, callout })} />
      </>
    );
  }
  if (block.kind === "reveal") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        {block.steps.map((step, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Step ${index + 1} label`} value={step.label} onChange={(label) => onChange({ ...block, steps: block.steps.map((s, i) => (i === index ? { ...s, label } : s)) })} />
            <Field label="Step text" area value={step.text} onChange={(text) => onChange({ ...block, steps: block.steps.map((s, i) => (i === index ? { ...s, text } : s)) })} />
            <RemoveButton label="Remove step" onClick={() => onChange({ ...block, steps: block.steps.filter((_, i) => i !== index) })} />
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
            <RemoveButton label="Remove option" onClick={() => onChange({ ...block, options: block.options.filter((_, i) => i !== index) })} />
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
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        {block.cards.map((card, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label="Front text (key term)" value={card.term} onChange={(term) => onChange({ ...block, cards: block.cards.map((c, i) => (i === index ? { ...c, term } : c)) })} />
            <ImageField label="Front image (optional, replaces the text)" value={card.image} onChange={(image) => onChange({ ...block, cards: block.cards.map((c, i) => (i === index ? { ...c, image } : c)) })} />
            <Field label="Back (definition)" area value={card.definition} onChange={(definition) => onChange({ ...block, cards: block.cards.map((c, i) => (i === index ? { ...c, definition } : c)) })} />
            <RemoveButton label="Remove card" onClick={() => onChange({ ...block, cards: block.cards.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, cards: [...block.cards, { term: "", image: "", definition: "" }] })}><Plus /> Add card</Button>
      </>
    );
  }
  if (block.kind === "scavenger") {
    return (
      <>
        <Field label="Task title" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Introduction" area value={block.intro} onChange={(intro) => onChange({ ...block, intro })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        <Label>Where to look (sources)</Label>
        {block.sources.map((source, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Source ${index + 1}`} value={source.label} onChange={(label) => onChange({ ...block, sources: block.sources.map((s, i) => (i === index ? { ...s, label } : s)) })} />
            <Field label="Detail (optional)" value={source.detail} onChange={(detail) => onChange({ ...block, sources: block.sources.map((s, i) => (i === index ? { ...s, detail } : s)) })} />
            <RemoveButton label="Remove source" onClick={() => onChange({ ...block, sources: block.sources.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, sources: [...block.sources, { label: "", detail: "" }] })}><Plus /> Add source</Button>
        <Label>Questions and self-check answers</Label>
        {block.items.map((item, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Item ${index + 1}`} area rows={2} value={item.text} onChange={(text) => onChange({ ...block, items: block.items.map((it, i) => (i === index ? { ...it, text } : it)) })} />
            <Field label="Hint (optional)" value={item.hint} onChange={(hint) => onChange({ ...block, items: block.items.map((it, i) => (i === index ? { ...it, hint } : it)) })} />
            <Field label="Model answer" area rows={2} value={item.answer ?? ""} onChange={(answer) => onChange({ ...block, items: block.items.map((it, i) => (i === index ? { ...it, answer } : it)) })} />
            <RemoveButton label="Remove item" onClick={() => onChange({ ...block, items: block.items.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, items: [...block.items, { text: "", hint: "" }] })}><Plus /> Add item</Button>
      </>
    );
  }
  if (block.kind === "breather") {
    return (
      <>
        <Field label="Title" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        <Field label="Grounding text" area value={block.text} onChange={(text) => onChange({ ...block, text })} />
      </>
    );
  }
  if (block.kind === "oddoneout") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Prompt" area rows={2} value={block.question} onChange={(question) => onChange({ ...block, question })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        {block.items.map((item, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Item ${index + 1}`} value={item.text} onChange={(text) => onChange({ ...block, items: block.items.map((it, i) => (i === index ? { ...it, text } : it)) })} />
            <ImageField label="Image (optional, replaces the text)" value={item.image} onChange={(image) => onChange({ ...block, items: block.items.map((it, i) => (i === index ? { ...it, image } : it)) })} />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={item.odd}
                onChange={(e) => onChange({ ...block, items: block.items.map((it, i) => (i === index ? { ...it, odd: e.target.checked } : it)) })}
              />
              This is the odd one out
            </label>
            <RemoveButton label="Remove item" onClick={() => onChange({ ...block, items: block.items.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, items: [...block.items, { text: "", image: "", odd: false }] })}><Plus /> Add item</Button>
        <Field label="Gentle note shown when the odd one is found" area value={block.note} onChange={(note) => onChange({ ...block, note })} />
      </>
    );
  }
  if (block.kind === "truefalse") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        {block.statements.map((statement, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Statement ${index + 1}`} area rows={2} value={statement.text} onChange={(text) => onChange({ ...block, statements: block.statements.map((s, i) => (i === index ? { ...s, text } : s)) })} />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={statement.answer}
                onChange={(e) => onChange({ ...block, statements: block.statements.map((s, i) => (i === index ? { ...s, answer: e.target.checked } : s)) })}
              />
              This statement is true
            </label>
            <Field label="Supportive note" value={statement.note} onChange={(note) => onChange({ ...block, statements: block.statements.map((s, i) => (i === index ? { ...s, note } : s)) })} />
            <RemoveButton label="Remove statement" onClick={() => onChange({ ...block, statements: block.statements.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, statements: [...block.statements, { text: "", answer: true, note: "" }] })}><Plus /> Add statement</Button>
      </>
    );
  }
  if (block.kind === "mcq") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Question" area rows={2} value={block.question} onChange={(question) => onChange({ ...block, question })} />
        <ImageField label="Question image (optional)" value={block.image} onChange={(image) => onChange({ ...block, image })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        {block.options.map((option, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Option ${index + 1}`} value={option.text} onChange={(text) => onChange({ ...block, options: block.options.map((o, i) => (i === index ? { ...o, text } : o)) })} />
            <Field label="Encouraging feedback" area rows={2} value={option.feedback} onChange={(feedback) => onChange({ ...block, options: block.options.map((o, i) => (i === index ? { ...o, feedback } : o)) })} />
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={option.correct}
                onChange={(e) => onChange({ ...block, options: block.options.map((o, i) => (i === index ? { ...o, correct: e.target.checked } : o)) })}
              />
              This is the answer we are guiding towards
            </label>
            <RemoveButton label="Remove option" onClick={() => onChange({ ...block, options: block.options.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, options: [...block.options, { text: "", correct: false, feedback: "" }] })}><Plus /> Add option</Button>
        <Field label="General encouragement (optional)" area value={block.support} onChange={(support) => onChange({ ...block, support })} />
      </>
    );
  }
  if (block.kind === "matching") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Introduction (optional)" area rows={2} value={block.intro} onChange={(intro) => onChange({ ...block, intro })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        {block.pairs.map((pair, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Left item ${index + 1} (symbol or term)`} value={pair.left} onChange={(left) => onChange({ ...block, pairs: block.pairs.map((p, i) => (i === index ? { ...p, left } : p)) })} />
            <ImageField label="Left image (optional, replaces the text)" value={pair.leftImage} onChange={(leftImage) => onChange({ ...block, pairs: block.pairs.map((p, i) => (i === index ? { ...p, leftImage } : p)) })} />
            <Field label="Its partner on the right" value={pair.right} onChange={(right) => onChange({ ...block, pairs: block.pairs.map((p, i) => (i === index ? { ...p, right } : p)) })} />
            <RemoveButton label="Remove pair" onClick={() => onChange({ ...block, pairs: block.pairs.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, pairs: [...block.pairs, { left: "", leftImage: "", right: "" }] })}><Plus /> Add pair</Button>
      </>
    );
  }
  if (block.kind === "errormath") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        <Field label="The mistaken statement or student working" area rows={6} value={block.scenario} onChange={(scenario) => onChange({ ...block, scenario })} />
        {block.questions.map((question, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Diagnostic question ${index + 1}`} area rows={2} value={question.text} onChange={(text) => onChange({ ...block, questions: block.questions.map((q, i) => (i === index ? { ...q, text } : q)) })} />
            <Field label="Hint (optional)" area rows={2} value={question.hint} onChange={(hint) => onChange({ ...block, questions: block.questions.map((q, i) => (i === index ? { ...q, hint } : q)) })} />
            <Field label="Model answer" area rows={3} value={question.answer} onChange={(answer) => onChange({ ...block, questions: block.questions.map((q, i) => (i === index ? { ...q, answer } : q)) })} />
            <RemoveButton label="Remove question" onClick={() => onChange({ ...block, questions: block.questions.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, questions: [...block.questions, { text: "", hint: "", answer: "" }] })}><Plus /> Add question</Button>
      </>
    );
  }
  if (block.kind === "exam") {
    const setQ = (index: number, patch: Partial<(typeof block.questions)[number]>) =>
      onChange({ ...block, questions: block.questions.map((q, i) => (i === index ? { ...q, ...patch } : q)) });
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        {block.questions.map((question, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Question ${index + 1}`} area rows={3} value={question.text} onChange={(text) => setQ(index, { text })} />
            <ImageField label="Picture or diagram (optional)" value={question.image} onChange={(image) => setQ(index, { image })} />
            <div className="grid gap-2">
              <Label htmlFor={`${block.id}-marks-${index}`}>Marks</Label>
              <Input id={`${block.id}-marks-${index}`} type="number" min="0" max="50" value={question.marks} onChange={(e) => setQ(index, { marks: Math.max(0, Math.min(50, Math.round(Number(e.target.value) || 0))) })} />
            </div>
            <Field label="Hint (optional)" area rows={2} value={question.hint} onChange={(hint) => setQ(index, { hint })} />
            <Field label="Mark scheme" area rows={4} value={question.markscheme} onChange={(markscheme) => setQ(index, { markscheme })} />
            <RemoveButton label="Remove question" onClick={() => onChange({ ...block, questions: block.questions.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, questions: [...block.questions, { text: "", image: "", marks: 2, hint: "", markscheme: "" }] })}><Plus /> Add question</Button>
      </>
    );
  }
  if (block.kind === "linkedcards") {
    return <LinkedCardsEditor block={block} onChange={onChange} lesson={lesson} />;
  }
  if (block.kind === "solutions") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Introduction (optional)" area value={block.intro} onChange={(intro) => onChange({ ...block, intro })} />
        {block.items.map((item, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Cover label ${index + 1}`} value={item.label} onChange={(label) => onChange({ ...block, items: block.items.map((it, i) => (i === index ? { ...it, label } : it)) })} />
            <Field label="The solution" area rows={3} value={item.text} onChange={(text) => onChange({ ...block, items: block.items.map((it, i) => (i === index ? { ...it, text } : it)) })} />
            <RemoveButton label="Remove solution" onClick={() => onChange({ ...block, items: block.items.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, items: [...block.items, { label: "", text: "" }] })}><Plus /> Add solution</Button>
      </>
    );
  }
  if (block.kind === "embed") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Short introduction (optional)" area value={block.description} onChange={(description) => onChange({ ...block, description })} />
        <Field
          label="Your code (HTML, CSS, JavaScript or SVG)"
          area
          mono
          rows={12}
          value={block.code}
          onChange={(code) => onChange({ ...block, code })}
        />
        <p className="text-sm text-muted-foreground">
          Paste the whole activity here, including any style or script tags. It runs safely on its own, inside the cream page styling.
        </p>
        <div className="grid gap-2">
          <Label>Height</Label>
          <select
            value={block.height}
            onChange={(e) => onChange({ ...block, height: e.target.value as typeof block.height })}
            className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
          >
            <option value="auto">Auto</option>
            <option value="300">300px</option>
            <option value="500">500px</option>
            <option value="700">700px</option>
          </select>
        </div>
      </>
    );
  }
  if (block.kind === "rag") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Introduction (optional)" area value={block.intro} onChange={(intro) => onChange({ ...block, intro })} />
        {block.statements.map((statement, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field
              label={`Statement ${index + 1}`}
              area
              rows={2}
              value={statement.text}
              onChange={(text) => onChange({ ...block, statements: block.statements.map((s, i) => (i === index ? { ...s, text } : s)) })}
            />
            <RemoveButton label="Remove statement" onClick={() => onChange({ ...block, statements: block.statements.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, statements: [...block.statements, { text: "" }] })}><Plus /> Add statement</Button>
      </>
    );
  }
  if (block.kind === "annotator") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Introduction (optional)" area rows={2} value={block.intro} onChange={(intro) => onChange({ ...block, intro })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        <div className="grid gap-2">
          <Label htmlFor={`${block.id}-mode`}>How students use this diagram</Label>
          <select
            id={`${block.id}-mode`}
            value={block.mode}
            onChange={(e) => onChange({ ...block, mode: e.target.value as typeof block.mode })}
            className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
          >
            <option value="explore">Explore, students tap each pin to reveal its label</option>
            <option value="label">Label it, students match each pin to a name in a word bank</option>
            <option value="both">Both, students explore first, then label it themselves</option>
          </select>
          {block.mode !== "explore" && (
            <p className="text-sm text-muted-foreground">
              The word bank is made from your pin labels, in a mixed order. Gentle notes appear once a label is in the right place.
            </p>
          )}
        </div>
        <ImageField label="Diagram image" value={block.image} onChange={(image) => onChange({ ...block, image })} />
        {block.image && (
          <div className="grid gap-2">
            <Label>Tap the diagram to place a pin</Label>
            <div
              role="button"
              tabIndex={0}
              aria-label="Tap to place a pin on the diagram"
              className="relative inline-block max-w-full cursor-crosshair"
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                const x = Math.round(((event.clientX - rect.left) / rect.width) * 100);
                const y = Math.round(((event.clientY - rect.top) / rect.height) * 100);
                onChange({ ...block, pins: [...block.pins, { x, y, label: "", note: "" }] });
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onChange({ ...block, pins: [...block.pins, { x: 50, y: 50, label: "", note: "" }] });
                }
              }}
            >
              <img src={block.image} alt="Diagram with pins" className="w-full rounded-lg border border-primary/10" />
              {block.pins.map((pin, pinIndex) => (
                <span
                  key={pinIndex}
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  className="absolute flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-secondary bg-secondary text-xs font-bold text-secondary-foreground"
                >
                  {pinIndex + 1}
                </span>
              ))}
            </div>
          </div>
        )}
        {block.pins.map((pin, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Pin ${index + 1} label`} value={pin.label} onChange={(label) => onChange({ ...block, pins: block.pins.map((p, i) => (i === index ? { ...p, label } : p)) })} />
            <Field label="Gentle note (optional)" area rows={2} value={pin.note} onChange={(note) => onChange({ ...block, pins: block.pins.map((p, i) => (i === index ? { ...p, note } : p)) })} />
            <RemoveButton label="Remove pin" onClick={() => onChange({ ...block, pins: block.pins.filter((_, i) => i !== index) })} />
          </div>
        ))}
      </>
    );
  }
  if (block.kind === "categorysort") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Introduction (optional)" area rows={2} value={block.intro} onChange={(intro) => onChange({ ...block, intro })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        <p className="text-sm text-muted-foreground">Groups, two or three work best.</p>
        {block.bins.map((bin, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Group ${index + 1} name`} value={bin.name} onChange={(name) => onChange({ ...block, bins: block.bins.map((b, i) => (i === index ? { ...b, name } : b)) })} />
            <RemoveButton label="Remove group" onClick={() => onChange({ ...block, bins: block.bins.filter((_, i) => i !== index) })} />
          </div>
        ))}
        {block.bins.length < 3 && (
          <Button variant="ghost" onClick={() => onChange({ ...block, bins: [...block.bins, { name: "" }] })}><Plus /> Add group</Button>
        )}
        <p className="mt-2 text-sm text-muted-foreground">Items to sort. Pick which group each one belongs to.</p>
        {block.items.map((item, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Item ${index + 1} text`} value={item.text} onChange={(text) => onChange({ ...block, items: block.items.map((it, i) => (i === index ? { ...it, text } : it)) })} />
            <ImageField label="Or an image (optional, replaces the text)" value={item.image} onChange={(image) => onChange({ ...block, items: block.items.map((it, i) => (i === index ? { ...it, image } : it)) })} />
            <div className="grid gap-2">
              <Label>Belongs in</Label>
              <select
                value={item.bin}
                onChange={(e) => onChange({ ...block, items: block.items.map((it, i) => (i === index ? { ...it, bin: Number(e.target.value) } : it)) })}
                className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
              >
                {block.bins.map((bin, binIndex) => (
                  <option key={binIndex} value={binIndex}>
                    {bin.name || `Group ${binIndex + 1}`}
                  </option>
                ))}
              </select>
            </div>
            <RemoveButton label="Remove item" onClick={() => onChange({ ...block, items: block.items.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, items: [...block.items, { text: "", image: "", bin: 0 }] })}><Plus /> Add item</Button>
      </>
    );
  }
  if (block.kind === "sequence") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Introduction (optional)" area rows={2} value={block.intro} onChange={(intro) => onChange({ ...block, intro })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        <p className="text-sm text-muted-foreground">Write the steps in their correct order. Students always see them shuffled.</p>
        {block.items.map((item, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field label={`Step ${index + 1}`} area rows={2} value={item.text} onChange={(text) => onChange({ ...block, items: block.items.map((it, i) => (i === index ? { ...it, text } : it)) })} />
            <RemoveButton label="Remove step" onClick={() => onChange({ ...block, items: block.items.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, items: [...block.items, { text: "" }] })}><Plus /> Add step</Button>
      </>
    );
  }
  if (block.kind === "wordtap") {
    return (
      <>
        <Field label="Heading" value={block.title} onChange={(title) => onChange({ ...block, title })} />
        <Field label="Introduction (optional)" area rows={2} value={block.intro} onChange={(intro) => onChange({ ...block, intro })} />
        <MinutesField value={block.minutes} onChange={(minutes) => onChange({ ...block, minutes })} />
        <div className="grid gap-2">
          <Label>Style of task</Label>
          <select
            value={block.mode}
            onChange={(e) => onChange({ ...block, mode: e.target.value as "tap" | "gap" })}
            className="h-11 w-full rounded-lg border border-primary/20 bg-background px-3"
          >
            <option value="tap">Tap the key words in each sentence</option>
            <option value="gap">Fill the gaps using a word bank</option>
          </select>
        </div>
        {block.sentences.map((sentence, index) => (
          <div key={index} className="grid gap-2 rounded-lg border border-primary/10 p-4">
            <Field
              label={block.mode === "gap" ? `Sentence ${index + 1}, write ___ where each gap goes` : `Sentence ${index + 1}`}
              area
              rows={2}
              value={sentence.text}
              onChange={(text) => onChange({ ...block, sentences: block.sentences.map((s, i) => (i === index ? { ...s, text } : s)) })}
            />
            <Field
              label={block.mode === "gap" ? "Correct words, comma separated, in gap order" : "Key words to tap, comma separated"}
              value={sentence.targets.join(", ")}
              onChange={(value) =>
                onChange({
                  ...block,
                  sentences: block.sentences.map((s, i) =>
                    i === index ? { ...s, targets: value.split(",").map((word) => word.trim()).filter(Boolean) } : s,
                  ),
                })
              }
            />
            <RemoveButton label="Remove sentence" onClick={() => onChange({ ...block, sentences: block.sentences.filter((_, i) => i !== index) })} />
          </div>
        ))}
        <Button variant="ghost" onClick={() => onChange({ ...block, sentences: [...block.sentences, { text: "", targets: [] }] })}><Plus /> Add sentence</Button>
        {block.mode === "gap" && (
          <Field
            label="Word bank (optional, comma separated, add extra decoy words if you like)"
            value={block.bank.join(", ")}
            onChange={(value) => onChange({ ...block, bank: value.split(",").map((word) => word.trim()).filter(Boolean) })}
          />
        )}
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

function ReasoningEditor({ block, onChange }: { block: ReasoningBlock; onChange: (block: WorksheetBlock) => void }) {
  return <>
    <Field label="Heading" value={block.title} onChange={title => onChange({ ...block, title })} />
    <MinutesField value={block.minutes} onChange={minutes => onChange({ ...block, minutes })} />
    <Field label={block.kind === "examiner" ? "Exam question" : "Scenario or challenge"} area value={block.scenario} onChange={scenario => onChange({ ...block, scenario })} />
    <ImageField label="Picture or diagram (optional)" value={block.image} onChange={image => onChange({ ...block, image })} />
    {block.image && <Field label="Short picture description (for screen readers)" value={block.image_alt} onChange={image_alt => onChange({ ...block, image_alt })} />}
    {block.kind === "ripple" && <>
      {block.questions.map((question, index) => <div key={index} className="grid gap-3 border-t border-primary/15 pt-4">
        <Field label={`Prediction question ${index + 1}`} area value={question.text} onChange={text => onChange({ ...block, questions: block.questions.map((q, i) => i === index ? { ...q, text } : q) })} />
        <Field label="Gentle hint" area value={question.hint} onChange={hint => onChange({ ...block, questions: block.questions.map((q, i) => i === index ? { ...q, hint } : q) })} />
        <Field label="Possible explanation" area value={question.answer} onChange={answer => onChange({ ...block, questions: block.questions.map((q, i) => i === index ? { ...q, answer } : q) })} />
        <RemoveButton label="Remove question" onClick={() => onChange({ ...block, questions: block.questions.filter((_, i) => i !== index) })} />
      </div>)}
      <Button type="button" variant="outline" onClick={() => onChange({ ...block, questions: [...block.questions, { text: "", hint: "", answer: "" }] })}><Plus />Add prediction question</Button>
    </>}
    {block.kind === "mystery" && <>
      {block.clues.map((clue, index) => <div key={index} className="grid gap-3 border-t border-primary/15 pt-4">
        <Field label={`Clue ${index + 1}`} area value={clue.text} onChange={text => onChange({ ...block, clues: block.clues.map((c, i) => i === index ? { text } : c) })} />
        <RemoveButton label="Remove clue" onClick={() => onChange({ ...block, clues: block.clues.filter((_, i) => i !== index) })} />
      </div>)}
      <Button type="button" variant="outline" onClick={() => onChange({ ...block, clues: [...block.clues, { text: "" }] })}><Plus />Add clue</Button>
      <Field label="Diagnosis question" area value={block.question} onChange={question => onChange({ ...block, question })} />
      {block.options.map((option, index) => <div key={index} className="grid gap-3 border-t border-primary/15 pt-4">
        <Field label={`Possible diagnosis ${index + 1}`} value={option.text} onChange={text => onChange({ ...block, options: block.options.map((o, i) => i === index ? { ...o, text } : o) })} />
        <Field label="Gentle feedback for this choice" area value={option.feedback} onChange={feedback => onChange({ ...block, options: block.options.map((o, i) => i === index ? { ...o, feedback } : o) })} />
        <RemoveButton label="Remove diagnosis" onClick={() => onChange({ ...block, options: block.options.filter((_, i) => i !== index) })} />
      </div>)}
      <Button type="button" variant="outline" onClick={() => onChange({ ...block, options: [...block.options, { text: "", feedback: "" }] })}><Plus />Add possible diagnosis</Button>
      <Field label="Gentle hint" area value={block.hint} onChange={hint => onChange({ ...block, hint })} />
      <Field label="Solution and supporting evidence" area value={block.solution} onChange={solution => onChange({ ...block, solution })} />
    </>}
    {block.kind === "evaluaterank" && <>
      <Field label="Ranking question or criterion" area value={block.criterion} onChange={criterion => onChange({ ...block, criterion })} />
      <p className="text-sm text-muted-foreground">Students move the options into their chosen order and explain why. Add a suggested order and reasoning below, alternative justified answers can be valid.</p>
      {block.options.map((option, index) => <div key={index} className="grid gap-3 border-t border-primary/15 pt-4">
        <Field label={`Option ${index + 1}`} area value={option.text} onChange={text => onChange({ ...block, options: block.options.map((o, i) => i === index ? { text } : o) })} />
        <RemoveButton label="Remove option" onClick={() => onChange({ ...block, options: block.options.filter((_, i) => i !== index) })} />
      </div>)}
      <Button type="button" variant="outline" onClick={() => onChange({ ...block, options: [...block.options, { text: "" }] })}><Plus />Add option</Button>
      <Field label="Gentle hint" area value={block.hint} onChange={hint => onChange({ ...block, hint })} />
      <Field label="Suggested order and reasoning" area value={block.answer} onChange={answer => onChange({ ...block, answer })} />
    </>}
    {block.kind === "examiner" && <>
      <Field label="Example student's answer" area value={block.student_answer} onChange={student_answer => onChange({ ...block, student_answer })} />
      {block.criteria.map((criterion, index) => <div key={index} className="grid gap-3 border-t border-primary/15 pt-4">
        <Field label={`Mark scheme point ${index + 1}`} area value={criterion.text} onChange={text => onChange({ ...block, criteria: block.criteria.map((c, i) => i === index ? { ...c, text } : c) })} />
        <label className="flex items-center gap-3"><input type="checkbox" className="size-5 accent-primary" checked={criterion.achieved} onChange={e => onChange({ ...block, criteria: block.criteria.map((c, i) => i === index ? { ...c, achieved: e.target.checked } : c) })} />Included in the example answer</label>
        <Field label="Examiner's explanation" area value={criterion.explanation} onChange={explanation => onChange({ ...block, criteria: block.criteria.map((c, i) => i === index ? { ...c, explanation } : c) })} />
        <RemoveButton label="Remove mark scheme point" onClick={() => onChange({ ...block, criteria: block.criteria.filter((_, i) => i !== index) })} />
      </div>)}
      <Button type="button" variant="outline" onClick={() => onChange({ ...block, criteria: [...block.criteria, { text: "", achieved: false, explanation: "" }] })}><Plus />Add mark scheme point</Button>
      <Field label="Gentle hint" area value={block.hint} onChange={hint => onChange({ ...block, hint })} />
      <Field label="Improved model answer" area value={block.improved_answer} onChange={improved_answer => onChange({ ...block, improved_answer })} />
    </>}
  </>;
}

/** Collapsible drawer of block types, grouped by teaching purpose. */
export function BlockDrawer({ onAdd }: { onAdd: (kind: BlockKind) => void }) {
  const [open, setOpen] = useState<string | null>(blockCategories[0]?.label ?? null);
  return (
    <div className="rounded-lg border border-dashed border-primary/25 p-5">
      <p className="font-semibold">Add a block</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Blocks are grouped by teaching purpose. Students only ever see your task titles, never the level names.
      </p>
      <div className="mt-4 grid gap-2">
        {blockCategories.map((category) => {
          const isOpen = open === category.label;
          return (
            <div key={category.label} className="rounded-lg border border-primary/10 bg-background">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : category.label)}
                className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2 text-left font-semibold"
              >
                {category.label}
                <ChevronDown className={`size-5 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && (
                <div className="grid gap-2 border-t border-primary/10 p-3">
                  <p className="text-sm text-muted-foreground">{category.hint}</p>
                  {category.kinds.map((kind) => (
                    <Button key={kind} variant="ghost" className="justify-start" onClick={() => onAdd(kind)}>
                      <Plus /> {blockLabels[kind]}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
