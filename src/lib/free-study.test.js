import { describe, expect, it } from 'bun:test';
import { matchesStudy, matchesLab, validFreeFilters, FREE_STUDY_KEY } from './free-study';
const igcse = { level: 'iGCSE Human Biology', board: 'Edexcel', year: '' };
describe('free study choices', () => {
  it('accepts Edexcel Human Biology and rejects another board', () => { expect(validFreeFilters(igcse)).toBe(true); expect(validFreeFilters({ ...igcse, board: 'AQA' })).toBe(false); });
  it('accepts KS3 years 7, 8 and 9 only', () => { for (const year of ['Year 7', 'Year 8', 'Year 9']) expect(validFreeFilters({ level: 'KS3 Science', board: 'All Boards', year })).toBe(true); expect(validFreeFilters({ level: 'KS3 Science', board: 'All Boards', year: 'Year 10' })).toBe(false); });
  it('keeps KS3 objectives out of Human Biology', () => { expect(matchesStudy({ subjects: ['KS3 Science'], exam_boards: [], year_group: 'Year 7' }, igcse)).toBe(false); expect(matchesStudy({ subjects: ['iGCSE Human Biology'], exam_boards: ['Edexcel'], year_group: '' }, igcse)).toBe(true); });
  it('keeps the free choices separate from the paid profile', () => expect(FREE_STUDY_KEY).not.toBe('clumber-student-profile'));
  it('filters labs by science stage', () => { expect(matchesLab({ stages: ['KS3'], subjects: ['KS3 Science'] }, igcse)).toBe(false); expect(matchesLab({ stages: ['GCSE'], subjects: ['Biology'] }, igcse)).toBe(true); });
});
