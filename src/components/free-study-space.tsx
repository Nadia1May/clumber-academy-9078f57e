import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Leaf, Settings2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RevisionCardsPanel } from '@/components/revision-cards-panel';
import { InteractiveLabsPanel } from '@/components/interactive-labs-panel';
import { ConfidenceTracker } from '@/components/spec-confidence';
import { RevisionMenu } from '@/components/revision-menu';
import { FREE_SAMPLE_LESSON_ID } from '@/lib/lesson-access';
import { FREE_STUDY_KEY, matchesLab, matchesStudy, validFreeFilters, type FreeStudyFilters } from '@/lib/free-study';
import type { Worksheet } from '@/lib/worksheet-types';
import type { RevisionCard } from '@/lib/revision-cards.functions';
import type { InteractiveLab } from '@/lib/interactive-labs.functions';
import { KS3_YEARS } from '@/lib/worksheet-taxonomy';

export function FreeStudySpace({ worksheets, cards, labs, initialTab }: { worksheets: Worksheet[]; cards: RevisionCard[]; labs: InteractiveLab[]; initialTab: 'revision' | 'rag' | 'labs' }) {
  const [filters, setFilters] = useState<FreeStudyFilters | null>(null);
  const [draft, setDraft] = useState<FreeStudyFilters>({ level: 'iGCSE Human Biology', board: 'Edexcel', year: '' });
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'revision' | 'rag' | 'labs'>(initialTab);
  useEffect(() => {
    try { const saved: unknown = JSON.parse(localStorage.getItem(FREE_STUDY_KEY) ?? 'null'); if (validFreeFilters(saved)) { setFilters(saved); setDraft(saved); return; } } catch { /* Ask again if browser storage is unavailable. */ }
    setOpen(true);
  }, []);
  useEffect(() => setTab(initialTab), [initialTab]);
  useEffect(() => {
    if (!open || !filters) return;
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open, filters]);
  const lessons = filters ? worksheets.filter(w => matchesStudy({ ...w, subjects: w.subjects.length ? w.subjects : [w.subject] }, filters)) : [];
  const deck = filters ? cards.filter(c => matchesStudy(c, filters)) : [];
  const selectedLabs = filters ? labs.filter(l => matchesLab(l, filters)) : [];
  return <div className="mx-auto max-w-7xl px-5 py-10 sm:px-6">
    <header className="border-b border-primary/15 pb-8"><p className="font-semibold text-secondary">Free study space</p><h1 className="mt-3 font-extrabold">Revision &amp; Labs</h1><p className="mt-4 max-w-2xl text-muted-foreground">Free revision cards, a RAG sheet with your own revision menu, and interactive labs, at your pace. No course purchase needed.</p>
      <div className="mt-6 flex flex-wrap gap-3"><Button asChild variant="brand"><Link to="/worksheets/$id" params={{ id: FREE_SAMPLE_LESSON_ID }}>Try sample lesson (Animal Cells)</Link></Button><Button asChild variant="outline"><Link to="/courses">Explore the paid course</Link></Button></div>
    </header>
    {filters && <><div className="flex flex-wrap items-center justify-between gap-3 py-6"><p className="font-semibold">{filters.level}, {filters.level === 'KS3 Science' ? filters.year : filters.board}</p><Button variant="outline" onClick={() => { setDraft(filters); setOpen(true); }}><Settings2 /> Change filters</Button></div>
    <div role="tablist" aria-label="Free study sections" className="flex flex-wrap gap-3"><Button role="tab" aria-selected={tab === 'revision'} variant={tab === 'revision' ? 'brand' : 'outline'} onClick={() => setTab('revision')}>Free revision</Button><Button role="tab" aria-selected={tab === 'rag'} variant={tab === 'rag' ? 'brand' : 'outline'} onClick={() => setTab('rag')}>RAG sheet &amp; revision menu</Button><Button role="tab" aria-selected={tab === 'labs'} variant={tab === 'labs' ? 'brand' : 'outline'} onClick={() => setTab('labs')}>Interactive Labs</Button></div>
    <section className="py-8">{tab === 'revision' ? <><h2 className="mb-5 font-bold">Free revision cards</h2><RevisionCardsPanel key={JSON.stringify(filters)} cards={deck} lessons={lessons} progress={{}} studyProfile={{ ...filters, extraTime: 'none' }} freeMode /></> : tab === 'rag' ? <><h2 className="font-bold">My RAG sheet</h2><p className="mt-2 mb-6 max-w-2xl text-muted-foreground">Tap how each point feels today, from Not quite yet to Smashed it. Your choices stay private on this device, and you can change them whenever you like.</p><div className="mb-8"><RevisionMenu lessons={lessons} board={filters.level === 'GCSE Science' ? filters.board : 'none'} courseLabel={filters.level === 'KS3 Science' ? `KS3 Science, ${filters.year}` : `${filters.level}, ${filters.board}`} /></div><ConfidenceTracker level={filters.level} board={filters.level === 'KS3 Science' ? '' : filters.board} year={filters.year || 'All years'} publishedIds={lessons.map(l => l.id)} lessons={lessons} /></> : <><h2 className="mb-5 font-bold">Interactive Labs</h2><InteractiveLabsPanel key={JSON.stringify(filters)} labs={selectedLabs} /></>}</section></>}
    {open && <div role="dialog" aria-modal="true" aria-labelledby="free-study-title" className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-primary/90 p-4">
      <div className="relative my-auto w-full max-w-2xl rounded-3xl bg-card p-6 text-foreground shadow-lg sm:p-8">
        {filters && <Button size="icon" variant="outline" className="absolute right-4 top-4" aria-label="Close revision choices" onClick={() => setOpen(false)}><X /></Button>}
        <Leaf className="mb-4 size-8 text-secondary" aria-hidden /><h2 id="free-study-title" className="font-extrabold">Welcome to Revision</h2>
        <fieldset className="mt-6"><legend className="font-semibold">What are you revising?</legend><div className="mt-3 flex flex-wrap gap-3">{(['iGCSE Human Biology', 'GCSE Science', 'KS3 Science'] as const).map(level => <Button key={level} variant={draft.level === level ? 'brand' : 'outline'} aria-pressed={draft.level === level} onClick={() => setDraft({ level, year: level === 'KS3 Science' ? 'Year 7' : '', board: level === 'KS3 Science' ? 'All Boards' : level === 'iGCSE Human Biology' ? 'Edexcel' : 'AQA' })}>{level}</Button>)}</div></fieldset>
        <fieldset className="mt-6"><legend className="font-semibold">{draft.level === 'KS3 Science' ? 'Your year' : 'Your exam board'}</legend><div className="mt-3 flex flex-wrap gap-3">{(draft.level === 'KS3 Science' ? KS3_YEARS : draft.level === 'iGCSE Human Biology' ? ['Edexcel'] : ['AQA', 'Edexcel', 'OCR']).map(value => <Button key={value} variant={(draft.level === 'KS3 Science' ? draft.year : draft.board) === value ? 'brand' : 'outline'} aria-pressed={(draft.level === 'KS3 Science' ? draft.year : draft.board) === value} onClick={() => setDraft({ ...draft, ...(draft.level === 'KS3 Science' ? { year: value } : { board: value }) })}>{value}</Button>)}</div></fieldset>
        <Button variant="brand" size="lg" className="mt-8 w-full" onClick={() => { try { localStorage.setItem(FREE_STUDY_KEY, JSON.stringify(draft)); } catch { /* The current visit still works without storage. */ } setFilters(draft); setOpen(false); }}>Start revising</Button>
      </div>
    </div>}
  </div>;
}
