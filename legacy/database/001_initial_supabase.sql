-- Proposed Supabase/PostgreSQL schema. NOT executed against a live database.
-- Apply to a new isolated project and run database/RLS tests before production.
begin;
create table public.medical_topics (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  area text not null,
  specialty text not null,
  title text not null,
  subtitle text not null,
  status text not null default 'draft' check(status in ('draft','in_review','available','retired')),
  clinical_review text not null default 'pending' check(clinical_review in ('pending','reviewed','needs_update')),
  content_version integer not null default 1 check(content_version > 0),
  body jsonb not null default '{}'::jsonb,
  provenance jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table public.medical_questions (
  id text primary key,
  topic_id text not null references public.medical_topics(id) on delete restrict,
  stem text not null,
  options jsonb not null check(jsonb_typeof(options)='array' and jsonb_array_length(options)=4),
  answer smallint not null check(answer between 0 and 3),
  difficulty text not null check(difficulty in ('Fácil','Médio','Difícil','Avançado')),
  explanation text not null,
  editorial jsonb,
  review text not null check(review in ('legacy','editorial')),
  content_version integer not null default 1 check(content_version > 0),
  status text not null default 'draft' check(status in ('draft','in_review','available','retired'))
);
create index medical_questions_topic on public.medical_questions(topic_id, difficulty);
create table public.medical_flashcards (
  id text primary key, topic_id text not null references public.medical_topics(id) on delete restrict,
  question text not null, answer text not null, content_version integer not null default 1 check(content_version>0)
);
create table public.source_documents (
  id text primary key, title text not null, provider text not null, source_url text,
  publication_year integer, source_status text not null default 'cataloged' check(source_status in ('cataloged','read_partial','read','verified')),
  review_notes text, checked_at timestamptz
);
create table public.topic_sources (
  topic_id text not null references public.medical_topics(id) on delete restrict,
  source_id text not null references public.source_documents(id) on delete restrict,
  locator text not null default '', primary key(topic_id,source_id,locator)
);
create table public.student_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null references public.medical_questions(id) on delete restrict,
  question_version integer not null check(question_version>0),
  choice smallint not null check(choice between 0 and 3),
  correct boolean not null,
  seconds integer check(seconds>=0),
  mode text not null check(mode in ('study','exam','chapter')),
  created_at timestamptz not null default now()
);
create index student_attempts_user_question on public.student_attempts(user_id,question_id,created_at desc);
create table public.student_topics (
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id text not null references public.medical_topics(id) on delete restrict,
  studied boolean not null default false,
  favorite boolean not null default false,
  notes text not null default '',
  updated_at timestamptz not null default now(), primary key(user_id,topic_id)
);
create table public.student_question_flags (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null references public.medical_questions(id) on delete restrict,
  favorite boolean not null default false, primary key(user_id,question_id)
);
create table public.student_flashcards (
  user_id uuid not null references auth.users(id) on delete cascade,
  flashcard_id text not null references public.medical_flashcards(id) on delete restrict,
  due_at timestamptz, interval_days integer check(interval_days>=0), primary key(user_id,flashcard_id)
);
-- Public educational library only when explicitly made available by a trusted editorial process.
alter table public.medical_topics enable row level security;
alter table public.medical_questions enable row level security;
alter table public.medical_flashcards enable row level security;
alter table public.source_documents enable row level security;
alter table public.topic_sources enable row level security;
create policy available_topics on public.medical_topics for select using(status='available');
create policy available_questions on public.medical_questions for select using(status='available' and exists(select 1 from public.medical_topics t where t.id=topic_id and t.status='available'));
create policy available_flashcards on public.medical_flashcards for select using(exists(select 1 from public.medical_topics t where t.id=topic_id and t.status='available'));
-- Source inventory remains editorial/private by default. No policies grant client access.
-- Per-student isolation. Attempts should be inserted by a server-side grading endpoint;
-- no direct client INSERT/UPDATE policy is provided on student_attempts.
alter table public.student_attempts enable row level security;
alter table public.student_topics enable row level security;
alter table public.student_question_flags enable row level security;
alter table public.student_flashcards enable row level security;
create policy own_attempts_read on public.student_attempts for select to authenticated using(auth.uid()=user_id);
create policy own_topics on public.student_topics for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy own_flags on public.student_question_flags for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy own_cards on public.student_flashcards for all to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
commit;
