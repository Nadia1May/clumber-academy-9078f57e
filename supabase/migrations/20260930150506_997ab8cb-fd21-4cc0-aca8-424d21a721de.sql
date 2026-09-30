alter table public.curriculum_topics add column if not exists higher_only boolean not null default false;
alter table public.curriculum_topics add column if not exists triple_only boolean not null default false;

update public.curriculum_topics set exam_board = 'AQA' where exam_board in ('AQA Trilogy', 'AQA Synergy');

update public.curriculum_topics set higher_only = true, triple_only = true where exam_board = 'Edexcel' and subject = 'GCSE Biology';

update public.worksheets set exam_boards = (
  select coalesce(array_agg(distinct x), '{}')
  from unnest(array_replace(array_replace(exam_boards, 'AQA Trilogy', 'AQA'), 'AQA Synergy', 'AQA')) as x
) where exam_boards && array['AQA Trilogy', 'AQA Synergy'];