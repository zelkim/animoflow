/** The part of node-postgres we use. PGlite has the same one, so tests run without a server. */
export interface Db {
  query<T>(sql: string, values?: unknown[]): Promise<{ rows: T[] }>;
}

/** Safe to run at every start. People live in better-auth's own tables. */
export const SCHEMA = [
  `create table if not exists submission (
    id uuid primary key,
    user_id text not null,
    user_name text not null,
    user_email text not null,
    program text not null,
    program_name text not null,
    college text not null,
    batch_id text not null,
    document jsonb not null,
    base text not null,
    note text not null,
    source_name text not null,
    source_type text not null,
    source bytea not null,
    status text not null default 'waiting',
    slot smallint not null,
    reason text not null default '',
    reviewer_id text,
    sent_at timestamptz not null default now(),
    decided_at timestamptz
  )`,
  // A person has five slots for waiting submissions. The database keeps the count, so a burst of requests cannot pass it.
  `create unique index if not exists submission_slot on submission (user_id, slot) where status = 'waiting'`,
  `create index if not exists submission_chart on submission (lower(program), batch_id) where status = 'approved'`,
];
