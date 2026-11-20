import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Copy, Loader2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { InteractiveLabFrame } from "@/components/interactive-lab-frame";
import { ADMIN_PASSCODE_STORAGE_KEY } from "@/lib/admin-config";
import {
  adminDeleteInteractiveLab,
  adminListInteractiveLabs,
  adminReorderInteractiveLabs,
  adminSaveInteractiveLab,
  type InteractiveLab,
} from "@/lib/interactive-labs.functions";

export const Route = createFileRoute("/admin/labs")({
  head: () => ({ meta: [
    { title: "Interactive Labs | Clumber Academy admin" },
    { name: "description", content: "Manage interactive science simulations for Clumber Academy." },
    { property: "og:title", content: "Interactive Labs | Clumber Academy admin" },
    { property: "og:description", content: "Manage interactive science simulations for Clumber Academy." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: AdminLabs,
});

type Draft = Omit<InteractiveLab, "id" | "updated_at"> & { id?: string };

const STAGES = ["KS3", "GCSE", "A-Level"];
const SUBJECTS = ["Biology", "Chemistry", "Physics", "General Science"];
const toggle = (list: string[], value: string) => list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
const blank = (order: number): Draft => ({
  title: "", slug: "", summary: "", stages: [], subjects: [], simulation_html: "", published: false, lab_order: order,
});

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <Button type="button" size="sm" variant={on ? "default" : "ghost"} aria-pressed={on} onClick={onClick}>{children}</Button>;
}

function AdminLabs() {
  const passcode = typeof window === "undefined" ? "" : sessionStorage.getItem(ADMIN_PASSCODE_STORAGE_KEY) ?? "";
  const list = useServerFn(adminListInteractiveLabs);
  const save = useServerFn(adminSaveInteractiveLab);
  const remove = useServerFn(adminDeleteInteractiveLab);
  const reorder = useServerFn(adminReorderInteractiveLabs);
  const [labs, setLabs] = useState<InteractiveLab[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try { setLabs(await list({ data: { passcode } })); }
    catch { toast.error("Could not load interactive labs"); }
    finally { setLoading(false); }
  };
  useEffect(() => { void load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const submit = async (published: boolean) => {
    if (!draft) return;
    if (!draft.title.trim()) { toast.error("Add a lab title first"); return; }
    if (!draft.simulation_html.trim()) { toast.error("Paste the simulation code first"); return; }
    setBusy(true);
    try {
      const saved = await save({ data: { passcode, lab: { ...draft, published } } });
      setLabs((current) => [...current.filter((lab) => lab.id !== saved.id), saved].sort((a, b) => a.lab_order - b.lab_order));
      setDraft(null);
      toast.success(published ? "Lab published" : "Lab saved as a draft");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the lab");
    } finally { setBusy(false); }
  };

  const del = async (id: string) => {
    if (!window.confirm("Delete this interactive lab?")) return;
    try {
      await remove({ data: { passcode, id } });
      setLabs((current) => current.filter((lab) => lab.id !== id));
      toast.success("Lab deleted");
    } catch { toast.error("Could not delete the lab"); }
  };

  const move = async (id: string, direction: -1 | 1) => {
    const from = labs.findIndex((lab) => lab.id === id);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= labs.length) return;
    const ordered = [...labs];
    [ordered[from], ordered[to]] = [ordered[to]!, ordered[from]!];
    const renumbered = ordered.map((lab, lab_order) => ({ ...lab, lab_order }));
    setBusy(true);
    try {
      await reorder({ data: { passcode, orderedIds: ordered.map((lab) => lab.id) } });
      setLabs(renumbered);
    } catch { toast.error("Could not reorder the labs"); }
    finally { setBusy(false); }
  };

  if (loading) return <Loader2 className="size-6 animate-spin text-primary" />;

  if (draft) {
    return <div className="grid gap-7">
      <div>
        <h2 className="font-display font-extrabold">{draft.id ? "Edit interactive lab" : "New interactive lab"}</h2>
        <p className="mt-2 text-sm text-muted-foreground">Add the details, paste your simulation code, then check the live preview before saving.</p>
      </div>
      <div className="card-surface grid gap-5 rounded-lg p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2"><Label htmlFor="lab-title">Lab title</Label><Input id="lab-title" value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} /></div>
          <div className="grid gap-2"><Label htmlFor="lab-slug">Web address (optional)</Label><Input id="lab-slug" placeholder="created-from-the-title" value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} /></div>
        </div>
        <div className="grid gap-2"><Label htmlFor="lab-summary">Short summary</Label><Textarea id="lab-summary" rows={3} value={draft.summary} onChange={(event) => setDraft({ ...draft, summary: event.target.value })} /></div>
        <div><Label>Stages</Label><div className="mt-2 flex flex-wrap gap-2">{STAGES.map((stage) => <Pill key={stage} on={draft.stages.includes(stage)} onClick={() => setDraft({ ...draft, stages: toggle(draft.stages, stage) })}>{stage}</Pill>)}</div></div>
        <div><Label>Subjects</Label><div className="mt-2 flex flex-wrap gap-2">{SUBJECTS.map((subject) => <Pill key={subject} on={draft.subjects.includes(subject)} onClick={() => setDraft({ ...draft, subjects: toggle(draft.subjects, subject) })}>{subject}</Pill>)}</div></div>
        <div className="grid gap-2">
          <Label htmlFor="lab-code">Simulation code</Label>
          <p className="text-sm text-muted-foreground">Paste the complete HTML file here. Only use code you trust.</p>
          <Textarea id="lab-code" rows={18} value={draft.simulation_html} onChange={(event) => setDraft({ ...draft, simulation_html: event.target.value })} />
        </div>
      </div>
      <section aria-labelledby="lab-preview-heading">
        <h3 id="lab-preview-heading" className="font-display font-bold">Live preview</h3>
        <p className="mt-1 text-sm text-muted-foreground">The simulation opens in an isolated frame, just as it will for students.</p>
        {draft.simulation_html.trim() ? <InteractiveLabFrame title="Lab preview" html={draft.simulation_html} loading="eager" className="mt-4 h-[650px]" /> : <p className="mt-4 rounded-lg border border-primary/15 bg-card p-6 text-muted-foreground">Paste your simulation code above to see it here.</p>}
      </section>
      <div className="flex flex-wrap gap-2">
        <Button variant="brand" disabled={busy} onClick={() => submit(true)}>{busy ? <Loader2 className="animate-spin" /> : <Save />} Publish</Button>
        <Button variant="outline" disabled={busy} onClick={() => submit(false)}>Save draft</Button>
        <Button variant="ghost" onClick={() => setDraft(null)}>Cancel</Button>
      </div>
    </div>;
  }

  return <div className="grid gap-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><h2 className="font-display font-extrabold">Interactive Labs</h2><p className="mt-1 max-w-2xl text-sm text-muted-foreground">Manage your interactive concepts, choose where they belong, and decide which ones students can see.</p></div>
      <Button variant="brand" onClick={() => setDraft(blank(labs.length))}><Plus /> New lab</Button>
    </div>
    {labs.length === 0 ? <p className="rounded-lg border border-primary/10 bg-card p-6 text-muted-foreground">No labs yet. Press New lab to add your first simulation.</p> : <div className="grid gap-4">
      {labs.map((lab, index) => <article key={lab.id} className="card-surface grid gap-4 rounded-lg p-5 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${lab.published ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>{lab.published ? "Published" : "Draft"}</span>
            {[...lab.stages, ...lab.subjects].map((tag) => <span key={tag} className="rounded-full border border-primary/20 px-3 py-1 text-xs">{tag}</span>)}
          </div>
          <h3 className="mt-3 font-display font-bold">{lab.title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{lab.summary}</p>
          <p className="mt-2 text-xs text-muted-foreground">/labs/{lab.slug}</p>
        </div>
        <div className="flex flex-wrap gap-2 md:max-w-48 md:justify-end">
          <Button size="sm" variant="ghost" disabled={busy || index === 0} aria-label={`Move ${lab.title} up`} onClick={() => move(lab.id, -1)}><ArrowUp /></Button>
          <Button size="sm" variant="ghost" disabled={busy || index === labs.length - 1} aria-label={`Move ${lab.title} down`} onClick={() => move(lab.id, 1)}><ArrowDown /></Button>
          <Button size="sm" variant="outline" onClick={() => setDraft({ ...lab })}><Pencil /> Edit</Button>
          <Button size="sm" variant="ghost" onClick={() => { const { id: _id, updated_at: _updated, ...rest } = lab; setDraft({ ...rest, slug: `${lab.slug}-copy`, published: false, lab_order: labs.length }); }}><Copy /> Duplicate</Button>
          <Button size="sm" variant="ghost" onClick={() => del(lab.id)}><Trash2 /> Delete</Button>
        </div>
      </article>)}
    </div>}
  </div>;
}
