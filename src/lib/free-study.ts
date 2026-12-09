import { LEVEL_SUBJECTS, KS3_YEARS, type HubLevel } from './worksheet-taxonomy';
export type FreeStudyFilters = { level: HubLevel; board: string; year: string };
export const FREE_STUDY_KEY = 'clumber-free-study-filters';
export function validFreeFilters(value: unknown): value is FreeStudyFilters {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return v['level'] === 'KS3 Science' ? KS3_YEARS.some(y => y === v['year']) && v['board'] === 'All Boards'
    : v['level'] === 'iGCSE Human Biology' ? v['board'] === 'Edexcel'
    : v['level'] === 'GCSE Science' && ['AQA', 'Edexcel', 'OCR'].includes(String(v['board']));
}
export function matchesStudy(item: { subjects: string[]; exam_boards: string[]; year_group: string }, filters: FreeStudyFilters) {
  return item.subjects.some(s => LEVEL_SUBJECTS[filters.level].includes(s))
    && (filters.level !== 'KS3 Science' || !item.year_group || item.year_group === filters.year)
    && (filters.board === 'All Boards' || item.exam_boards.length === 0 || item.exam_boards.includes('All Boards') || item.exam_boards.includes(filters.board));
}
export function matchesLab(lab: { stages: string[]; subjects: string[] }, filters: FreeStudyFilters) {
  const stage = filters.level === 'iGCSE Human Biology' ? 'iGCSE' : filters.level === 'KS3 Science' ? 'KS3' : 'GCSE';
  const stageOk = !lab.stages.length || lab.stages.some(s => s === filters.level || s === stage || (stage === 'iGCSE' && s === 'GCSE'));
  const subjectOk = !lab.subjects.length || lab.subjects.some(s => LEVEL_SUBJECTS[filters.level].includes(s) || s === 'Science' || (filters.level === 'iGCSE Human Biology' && s === 'Biology') || (filters.level === 'GCSE Science' && ['Biology', 'Chemistry', 'Physics'].includes(s)));
  return stageOk && subjectOk;
}
