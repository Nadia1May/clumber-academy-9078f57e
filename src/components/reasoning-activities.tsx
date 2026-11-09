import { useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RichText } from "@/components/rich-text";
import type { WorksheetBlock } from "@/lib/worksheet-types";

export type ReasoningBlock = Extract<WorksheetBlock, { kind: "ripple" | "mystery" | "evaluaterank" | "examiner" }>;

function Reveal({ text, label, hint = false }: { text: string; label: string; hint?: boolean }) {
  const [open, setOpen] = useState(false);
  if (!text) return null;
  return (
    <div className="mt-3">
      <Button type="button" variant="outline" size="sm" aria-expanded={open} onClick={() => setOpen(!open)}>
        {hint ? <Lightbulb className="text-secondary" /> : <ChevronDown />} {open ? "Hide" : label}
      </Button>
      {open && <RichText text={text} className="mt-3 border-l-2 border-secondary pl-4 leading-relaxed" />}
    </div>
  );
}

function Notes({ id, label }: { id: string; label: string }) {
  return (
    <div className="mt-4 grid gap-2">
      <label htmlFor={id} className="font-medium">{label}</label>
      <Textarea id={id} rows={3} />
    </div>
  );
}

function Ripple({ block }: { block: Extract<ReasoningBlock, { kind: "ripple" }> }) {
  return <div className="mt-5 grid gap-5">{block.questions.map((question, i) => (
    <div key={i} className="border-t border-primary/15 pt-4">
      <RichText text={question.text} className="font-medium leading-relaxed" />
      <Notes id={`${block.id}-prediction-${i}`} label="My prediction and why" />
      <div className="flex flex-wrap gap-x-3">
        <Reveal text={question.hint} label="Gentle hint" hint />
        <Reveal text={question.answer} label="See a possible explanation" />
      </div>
    </div>
  ))}</div>;
}

function Mystery({ block }: { block: Extract<ReasoningBlock, { kind: "mystery" }> }) {
  const [selected, setSelected] = useState<number | null>(null);
  return <>
    <ol className="mt-5 grid gap-3">{block.clues.map((clue, i) => <li key={i} className="flex gap-3 border-l-2 border-secondary pl-4"><span className="font-semibold text-secondary">{i + 1}.</span><RichText text={clue.text} className="leading-relaxed" /></li>)}</ol>
    <RichText text={block.question} className="mt-5 font-medium leading-relaxed" />
    <div className="mt-3 grid gap-2">{block.options.map((option, i) => <Button key={i} type="button" variant={selected === i ? "brand" : "outline"} aria-pressed={selected === i} className="h-auto min-h-11 justify-start whitespace-normal text-left" onClick={() => setSelected(i)}>{option.text}</Button>)}</div>
    {selected !== null && block.options[selected]?.feedback && <RichText text={block.options[selected]?.feedback ?? ""} className="mt-3 leading-relaxed" />}
    <Notes id={`${block.id}-evidence`} label="Which clues support my idea?" />
    <div className="flex flex-wrap gap-x-3"><Reveal text={block.hint} label="Gentle hint" hint /><Reveal text={block.solution} label="Reveal the explanation" /></div>
  </>;
}

function EvaluateRank({ block }: { block: Extract<ReasoningBlock, { kind: "evaluaterank" }> }) {
  const [order, setOrder] = useState(() => block.options.map((_, i) => i));
  const move = (position: number, direction: number) => setOrder(current => {
    const next = [...current];
    const other = position + direction;
    const item = next[position];
    const neighbour = next[other];
    if (item === undefined || neighbour === undefined) return current;
    next[position] = neighbour;
    next[other] = item;
    return next;
  });
  return <>
    <RichText text={block.criterion} className="mt-5 font-medium leading-relaxed" />
    <ol className="mt-4 grid gap-3">{order.map((optionIndex, position) => <li key={optionIndex} className="flex items-start gap-3 border-b border-primary/15 pb-3">
      <span className="pt-2 font-bold text-secondary">{position + 1}.</span>
      <RichText text={block.options[optionIndex]?.text ?? ""} className="min-w-0 flex-1 pt-2 leading-relaxed" />
      <div className="flex shrink-0 flex-col gap-1">
        <Button type="button" size="icon" variant="outline" title="Move up" aria-label={`Move option ${optionIndex + 1} up`} disabled={position === 0} onClick={() => move(position, -1)}><ArrowUp /></Button>
        <Button type="button" size="icon" variant="outline" title="Move down" aria-label={`Move option ${optionIndex + 1} down`} disabled={position === order.length - 1} onClick={() => move(position, 1)}><ArrowDown /></Button>
      </div>
    </li>)}</ol>
    <Notes id={`${block.id}-reason`} label="My reasons for this order" />
    <div className="flex flex-wrap gap-x-3"><Reveal text={block.hint} label="Gentle hint" hint /><Reveal text={block.answer} label="Compare the reasoning" /></div>
  </>;
}

function Examiner({ block }: { block: Extract<ReasoningBlock, { kind: "examiner" }> }) {
  const [selected, setSelected] = useState<number[]>([]);
  const [reveal, setReveal] = useState(false);
  return <>
    <div className="mt-5 border-l-2 border-secondary pl-4"><h3 className="font-bold">A student's answer</h3><RichText text={block.student_answer} className="mt-2 leading-relaxed" /></div>
    <h3 className="mt-5 font-bold">Which points did they include?</h3>
    <div className="mt-3 grid gap-3">{block.criteria.map((criterion, i) => <div key={i}>
      <label className="flex cursor-pointer items-start gap-3"><input type="checkbox" className="mt-1 size-5 shrink-0 accent-primary" checked={selected.includes(i)} onChange={() => setSelected(current => current.includes(i) ? current.filter(value => value !== i) : [...current, i])} /><RichText text={criterion.text} className="leading-relaxed" /></label>
      {reveal && <div className="ml-8 mt-2 border-l-2 border-secondary pl-3"><p className="font-semibold">{criterion.achieved ? "Included in the answer" : "Not yet included"}</p><RichText text={criterion.explanation} className="mt-1 leading-relaxed" /></div>}
    </div>)}</div>
    <Notes id={`${block.id}-improve`} label="How could I improve this answer?" />
    <Reveal text={block.hint} label="Gentle hint" hint />
    <Button type="button" variant="outline" className="mt-3" aria-expanded={reveal} onClick={() => setReveal(!reveal)}><ChevronDown />{reveal ? "Hide the examiner's view" : "See the examiner's view"}</Button>
    {reveal && <RichText text={block.improved_answer} className="mt-4 border-l-2 border-secondary pl-4 leading-relaxed" />}
  </>;
}

export function ReasoningActivity({ block }: { block: ReasoningBlock }) {
  return <>
    {block.title && <h2 className="font-display font-bold">{block.title}</h2>}
    {block.scenario && <RichText text={block.scenario} className="mt-3 leading-relaxed" />}
    {block.image && <img src={block.image} alt={block.image_alt} className="mt-4 max-h-96 max-w-full rounded-lg object-contain" />}
    {block.kind === "ripple" && <Ripple block={block} />}
    {block.kind === "mystery" && <Mystery block={block} />}
    {block.kind === "evaluaterank" && <EvaluateRank block={block} />}
    {block.kind === "examiner" && <Examiner block={block} />}
  </>;
}