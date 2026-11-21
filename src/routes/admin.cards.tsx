import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Copy, Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageField } from "@/components/admin-block-editors";
import { ADMIN_PASSCODE_STORAGE_KEY } from "@/lib/admin-config";
import { EXAM_BOARDS, GENERAL_TOPIC_BOARD, isKs3Subject, KS3_YEARS, SUBJECTS } from "@/lib/worksheet-taxonomy";
import { adminListTopics, type CurriculumTopic } from "@/lib/worksheets.functions";
import {
  adminDeleteRevisionCard,
  adminListRevisionCards,
  adminSaveRevisionCard,
  adminSetRevisionCardsPublished,
  type RevisionCard,
} from "@/lib/revision-cards.functions";

export const Route = createFileRoute("/admin/cards")({
  head: () => ({ meta: [
    { title: "Revision cards | Clumber Academy admin" },
    { name: "description", content: "Manage reusable science revision cards for Clumber Academy." },
    { property: "og:title", content: "Revision cards | Clumber Academy admin" },
    { property: "og:description", content: "Manage reusable science revision cards for Clumber Academy." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: AdminCards,
});

type Draft = Omit<RevisionCard, "id" | "updated_at"> & { id?: string };
const blank = (): Draft => ({
  subjects: [], topics: [], exam_boards: [], year_group: "", higher_only: false, triple_only: false,
  front: "", back: "", hint: "", image: "", published: false,
});

const toggle = (list: string[], value: string) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <Button type="button" size="sm" variant={on ? "default" : "ghost"} aria-pressed={on} onClick={onClick}>{children}</Button>;
}

function AdminCards() {
  const passcode = typeof window === "undefined" ? "" : sessionStorage.getItem(ADMIN_PASSCODE_STORAGE_KEY) ?? "";
  const list = useServerFn(adminListRevisionCards);
  const listTopics = useServerFn(adminListTopics);
  const save = useServerFn(adminSaveRevisionCard);
  const remove = useServerFn(adminDeleteRevisionCard);
  const setPublished = useServerFn(adminSetRevisionCardsPublished);
  const [selected, setSelected] = useState<string[]>([]);
  const bulk = async (ids: string[], published: boolean) => {
    if (ids.length === 0) return;
    setBusy(true);
    try {
      await setPublished({ data: { passcode, ids, published } });
      setCards((cur) => cur.map((c) => (ids.includes(c.id) ? { ...c, published } : c)));
      setSelected([]);
      toast.success(`${ids.length} card${ids.length === 1 ? "" : "s"} ${published ? "published" : "moved to drafts"}`);
    } catch { toast.error("Could not update the cards"); }
    finally { setBusy(false); }
  };
  const [cards, setCards] = useState<RevisionCard[]>([]);
  const [topics, setTopics] = useState<CurriculumTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [filterTopic, setFilterTopic] = useState("");
  const [draftsOnly, setDraftsOnly] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [c, t] = await Promise.all([list({ data: { passcode } }), listTopics({ data: { passcode } })]);
      setCards(c); setTopics(t);
    } catch { toast.error("Could not load revision cards"); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  // Topics offered for the chosen subjects and boards, deduplicated by title.
  const topicOptions = useMemo(() => {
    if (!draft) return [];
    const boards = draft.exam_boards.filter((b) => b !== "All Boards");
    const titles = topics
      .filter((t) => draft.subjects.length === 0 || draft.subjects.includes(t.subject))
      .filter((t) => boards.length === 0 || t.exam_board === GENERAL_TOPIC_BOARD || boards.includes(t.exam_board))
      .filter((t) => !draft.year_group || !t.year_group || t.year_group === draft.year_group)
      .map((t) => t.title);
    return [...new Set([...titles, ...draft.topics])].sort();
  }, [draft, topics]);

  const allTopicTitles = useMemo(() => [...new Set(cards.flatMap((c) => c.topics))].sort(), [cards]);
  const shown = cards.filter((c) => (!filterTopic || c.topics.includes(filterTopic)) && (!draftsOnly || !c.published));

  const submit = async (published: boolean) => {
    if (!draft) return;
    if (!draft.front.trim()) { toast.error("Add the front of the card first"); return; }
    setBusy(true);
    try {
      const saved = await save({ data: { passcode, card: { ...draft, published } } });
      setCards((cur) => [saved, ...cur.filter((c) => c.id !== saved.id)]);
      setDraft(null);
      toast.success(published ? "Card published" : "Card saved as a draft");
    } catch { toast.error("Could not save the card"); }
    finally { setBusy(false); }
  };

  const del = async (id: string) => {
    if (!window.confirm("Delete this card everywhere it is used?")) return;
    try { await remove({ data: { passcode, id } }); setCards((cur) => cur.filter((c) => c.id !== id)); }
    catch { toast.error("Could not delete the card"); }
  };

  if (loading) return <Loader2 className="size-6 animate-spin text-primary" />;

  if (draft) {
    const showKs3 = draft.subjects.some(isKs3Subject);
    const showGcse = draft.subjects.some((s) => s.startsWith("GCSE"));
    return <div className="card-surface grid gap-6 rounded-lg p-6">
      <h2 className="font-display font-extrabold">{draft.id ? "Edit revision card" : "New revision card"}</h2>
      <p className="text-sm text-muted-foreground">One card can be reused across several subjects, exam boards and topics. Tick every place it belongs and it will appear in each.</p>
      <div><Label>Subjects</Label><div className="mt-2 flex flex-wrap gap-2">{SUBJECTS.map((s) => <Pill key={s} on={draft.subjects.includes(s)} onClick={() => setDraft({ ...draft, subjects: toggle(draft.subjects, s) })}>{s}</Pill>)}</div></div>
      {showKs3 && <div><Label>Year (KS3)</Label><div className="mt-2 flex flex-wrap gap-2">{["", ...KS3_YEARS].map((y) => <Pill key={y || "any"} on={draft.year_group === y} onClick={() => setDraft({ ...draft, year_group: y })}>{y || "Any year"}</Pill>)}</div></div>}
      <div><Label>Exam boards</Label><p className="text-sm text-muted-foreground">Leave all unticked, or tick All Boards, to show it for every board.</p><div className="mt-2 flex flex-wrap gap-2">{EXAM_BOARDS.map((b) => <Pill key={b} on={draft.exam_boards.includes(b)} onClick={() => setDraft({ ...draft, exam_boards: toggle(draft.exam_boards, b) })}>{b}</Pill>)}</div></div>
      <div><Label>Topics</Label>
        {topicOptions.length === 0 ? <p className="mt-1 text-sm text-muted-foreground">No topics yet for these subjects and boards. Add them in Curriculum topics on the Worksheets page.</p>
          : <div className="mt-2 flex flex-wrap gap-2">{topicOptions.map((t) => <Pill key={t} on={draft.topics.includes(t)} onClick={() => setDraft({ ...draft, topics: toggle(draft.topics, t) })}>{t}</Pill>)}</div>}
      </div>
      {showGcse && <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex items-center gap-2"><input type="checkbox" checked={draft.higher_only} onChange={(e) => setDraft({ ...draft, higher_only: e.target.checked })} /> Higher Tier only</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={draft.triple_only} onChange={(e) => setDraft({ ...draft, triple_only: e.target.checked })} /> Triple (Separate) Science only</label>
      </div>}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid content-start gap-3 rounded-lg border border-secondary/30 p-4">
          <p className="font-display text-lg font-bold">Front</p>
          <div><Label htmlFor="front">Question or key term</Label><Textarea id="front" rows={4} value={draft.front} onChange={(e) => setDraft({ ...draft, front: e.target.value })} /></div>
          <ImageField label="Picture (optional)" value={draft.image} onChange={(image) => setDraft({ ...draft, image })} />
        </div>
        <div className="grid content-start gap-3 rounded-lg border border-primary/30 p-4">
          <p className="font-display text-lg font-bold">Back</p>
          <div><Label htmlFor="back">Answer or definition</Label><Textarea id="back" rows={4} value={draft.back} onChange={(e) => setDraft({ ...draft, back: e.target.value })} /></div>
        </div>
      </div>
      <div><Label htmlFor="hint">Gentle hint (optional)</Label><Input id="hint" value={draft.hint} onChange={(e) => setDraft({ ...draft, hint: e.target.value })} /></div>
      <div className="flex flex-wrap gap-2">
        <Button variant="brand" disabled={busy} onClick={() => submit(true)}>{busy ? <Loader2 className="animate-spin" /> : <Save />} Publish</Button>
        <Button variant="outline" disabled={busy} onClick={() => submit(false)}>Save draft</Button>
        <Button variant="ghost" onClick={() => setDraft(null)}>Cancel</Button>
      </div>
    </div>;
  }

  return <div className="grid gap-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><h2 className="font-display font-extrabold">Revision cards</h2><p className="mt-1 text-sm text-muted-foreground">Write a card once, then tag every subject, board and topic where it should appear.</p></div>
      <Button variant="brand" onClick={() => setDraft(blank())}><Plus /> New card</Button>
    </div>
    {cards.length > 0 && <div className="flex flex-wrap gap-2">
      <Pill on={draftsOnly} onClick={() => { setDraftsOnly(!draftsOnly); setSelected([]); }}>Drafts only</Pill>
      {allTopicTitles.length > 0 && <Pill on={!filterTopic} onClick={() => setFilterTopic("")}>All topics</Pill>}
      {allTopicTitles.map((t) => <Pill key={t} on={filterTopic === t} onClick={() => setFilterTopic(t)}>{t}</Pill>)}
    </div>}
    {shown.length > 0 && <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" variant="outline" onClick={() => setSelected(selected.length === shown.length ? [] : shown.map((c) => c.id))}>{selected.length === shown.length ? "Clear selection" : `Select all shown (${shown.length})`}</Button>
      <Button size="sm" variant="brand" disabled={busy || selected.length === 0} onClick={() => bulk(selected, true)}>Publish selected ({selected.length})</Button>
      <Button size="sm" variant="outline" disabled={busy || selected.length === 0} onClick={() => bulk(selected, false)}>Move selected to drafts</Button>
      {shown.some((c) => !c.published) && <Button size="sm" variant="ghost" disabled={busy} onClick={() => bulk(shown.filter((c) => !c.published).map((c) => c.id), true)}>Publish all drafts shown</Button>}
    </div>}
    {shown.length === 0 ? <p className="rounded-lg border border-primary/10 bg-card p-6 text-muted-foreground">{cards.length === 0 ? "No revision cards yet. Press New card to write your first one." : "No cards match this view."}</p>
      : <div className="overflow-x-auto rounded-lg border border-primary/15 bg-card">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="border-b border-primary/15">
              <th className="w-10 p-4"><span className="sr-only">Select</span></th>
              <th className="w-[42%] p-4 font-display font-bold">Front (question)</th>
              <th className="w-[42%] p-4 font-display font-bold">Back (answer)</th>
              <th className="p-4 font-display font-bold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((card) => <tr key={card.id} className="border-b border-primary/10 align-top last:border-0">
              <td className="p-4"><input type="checkbox" className="size-5 accent-[var(--secondary)]" aria-label="Select card" checked={selected.includes(card.id)} onChange={() => setSelected(toggle(selected, card.id))} /></td>
              <td className="p-4">
                <div className="mb-2 flex flex-wrap gap-2 text-xs">
                  <button type="button" disabled={busy} title="Click to switch" onClick={() => bulk([card.id], !card.published)} className={`rounded-full px-3 py-1 font-semibold shadow-sm ${card.published ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>{card.published ? "Published" : "Draft"}</button>
                  {card.higher_only && <span className="rounded-full border border-secondary px-2 py-1 text-secondary">Higher Tier</span>}
                  {card.triple_only && <span className="rounded-full border border-primary px-2 py-1">Triple Science</span>}
                </div>
                <p className="font-semibold whitespace-pre-line">{card.front}</p>
                {card.image && <img src={card.image} alt="" className="mt-2 max-h-28 rounded-md object-contain" />}
                <p className="mt-2 text-sm text-muted-foreground">{card.topics.join(", ") || "No topic yet"}</p>
              </td>
              <td className="p-4"><p className="whitespace-pre-line">{card.back}</p></td>
              <td className="p-4">
                <div className="flex flex-col gap-1">
                  <Button size="sm" variant="outline" onClick={() => setDraft({ ...card })}><Pencil /> Edit</Button>
                  <Button size="sm" variant="ghost" onClick={() => { const { id: _id, updated_at: _u, ...rest } = card; setDraft({ ...rest, published: false }); }}><Copy /> Duplicate</Button>
                  <Button size="sm" variant="ghost" onClick={() => del(card.id)}><Trash2 /> Delete</Button>
                </div>
              </td>
            </tr>)}
          </tbody>
        </table>
      </div>}
  </div>;
}
