import { termTotals } from '@/flowchart/engine';
import { MAX_WAITING, SOURCE_DAYS, type Detail, type FlowchartDocument, type Status, type Summary } from '@/shared/submission';
import type { Db } from './db';

export interface NewSubmission {
  id: string;
  user: { id: string; name: string; email: string };
  document: FlowchartDocument;
  base: string;
  note: string;
  source: { name: string; type: string; bytes: Uint8Array };
}
interface Row {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  program: string;
  program_name: string;
  batch_id: string;
  status: Status;
  reason: string;
  note: string;
  base: string;
  source_name: string;
  source_type: string;
  sent_at: Date;
  document: FlowchartDocument;
}
const SHORT = 'id, program, program_name, batch_id, status, reason, sent_at';
const summary = (r: Row): Summary => ({ id: r.id, program: r.program, programName: r.program_name, batchId: r.batch_id, status: r.status, reason: r.reason, sentAt: new Date(r.sent_at).toISOString() });

/** Every question and change the API has for the database. Who may ask is decided in api.ts. */
export function createStore(db: Db) {
  const list = async (where: string, values: unknown[] = []) => (await db.query<Row>(`select ${SHORT} from submission where ${where}`, values)).rows.map(summary);
  const changed = async (sql: string, values: unknown[]) => (await db.query(sql, values)).rows.length > 0;

  return {
    /** `taken`: someone else has this id. `full`: no free slot. */
    async add({ id, user, document: d, base, note, source }: NewSubmission): Promise<'added' | 'taken' | 'full'> {
      // Two requests can reach for the same slot. The loser tries the next one.
      for (let attempt = 0; attempt <= MAX_WAITING; attempt++) {
        const { rows } = await db.query<{ user_id: string }>('select user_id from submission where id = $1', [id]);
        if (rows[0]) return rows[0].user_id === user.id ? 'added' : 'taken';
        const added = await changed(
          `insert into submission (id, user_id, user_name, user_email, program, program_name, college, batch_id, document, base, note, source_name, source_type, source, slot)
           select $1::uuid, $2::text, $3::text, $4::text, $5::text, $6::text, $7::text, $8::text, $9::jsonb, $10::text, $11::text, $12::text, $13::text, $14::bytea, s
           from generate_series(1, $15::int) s
           where not exists (select 1 from submission w where w.user_id = $2 and w.status = 'waiting' and w.slot = s)
           order by s limit 1
           on conflict do nothing returning id`,
          [id, user.id, user.name, user.email, d.program, d.programName, d.college, d.batchId, JSON.stringify(d), base, note, source.name, source.type, source.bytes, MAX_WAITING],
        );
        if (added) return 'added';
      }
      return 'full';
    },
    mine: (userId: string) => list('user_id = $1 order by sent_at desc', [userId]),
    async queue() {
      const [waiting, published] = await Promise.all([list("status = 'waiting' order by sent_at"), list("status = 'approved' order by program, batch_id")]);
      return { waiting, published };
    },
    async detail(id: string): Promise<(Detail & { userId: string }) | null> {
      const row = (await db.query<Row>(`select ${SHORT}, user_id, user_name, user_email, note, base, source_name, source_type, document from submission where id = $1`, [id])).rows[0];
      if (!row) return null;
      return { ...summary(row), userId: row.user_id, submitter: { name: row.user_name, email: row.user_email }, note: row.note, base: row.base, source: { name: row.source_name, type: row.source_type }, document: row.document };
    },
    async source(id: string) {
      return (await db.query<{ source: Uint8Array<ArrayBuffer> }>('select source from submission where id = $1', [id])).rows[0]?.source ?? null;
    },
    withdraw: (id: string) => changed("update submission set status = 'withdrawn', decided_at = now() where id = $1 and status = 'waiting' returning id", [id]),
    decline: (id: string, reviewerId: string, reason: string) =>
      changed("update submission set status = 'declined', reason = $3, reviewer_id = $2, decided_at = now() where id = $1 and status = 'waiting' returning id", [id, reviewerId, reason]),
    /** Publishes it. The one shown until now is replaced. */
    approve: (id: string, reviewerId: string) =>
      changed(
        `with chosen as (
           update submission set status = 'approved', reviewer_id = $2, decided_at = now() where id = $1 and status = 'waiting' returning id, program, batch_id
         ), before as (
           update submission s set status = 'replaced' from chosen c
           where lower(s.program) = lower(c.program) and s.batch_id = c.batch_id and s.status = 'approved' and s.id <> c.id returning s.id
         ) select id from chosen`,
        [id, reviewerId],
      ),
    /** Everything approved for that flowchart goes, so animoAPI's is shown again. */
    takeDown: (id: string) =>
      changed(
        `update submission s set status = 'taken_down' from submission t
         where t.id = $1 and t.status = 'approved' and lower(s.program) = lower(t.program) and s.batch_id = t.batch_id and s.status = 'approved' returning s.id`,
        [id],
      ),
    /**
     * Erases a person: their account, sign-ins, and everything they sent. An approved flowchart stays, without them.
     * One statement, so it happens completely or not at all.
     */
    async erasePerson(userId: string) {
      await db.query(
        `with erased as (
           delete from submission where user_id = $1 and status <> 'approved'
         ), kept as (
           update submission set
             reviewer_id = case when reviewer_id = $1 then null else reviewer_id end,
             user_id = case when user_id = $1 then '' else user_id end,
             user_name = case when user_id = $1 then '' else user_name end,
             user_email = case when user_id = $1 then '' else user_email end,
             note = case when user_id = $1 then '' else note end,
             source_name = case when user_id = $1 then '' else source_name end,
             source = case when user_id = $1 then ''::bytea else source end
           where (user_id = $1 and status = 'approved') or (reviewer_id = $1 and user_id <> $1)
         ) delete from "user" where id = $1`,
        [userId],
      );
    },
    /** Sources are only for the review. They can hold a student's name or ID number, so they go soon after it. */
    async eraseOldSources() {
      await db.query("update submission set source = ''::bytea, source_name = '' where decided_at < now() - make_interval(days => $1) and length(source) > 0", [SOURCE_DAYS]);
    },
    async publishedList() {
      const { rows } = await db.query<Row & { college: string }>("select distinct program, program_name, college, batch_id from submission where status = 'approved' order by program, batch_id");
      return rows.map((r) => ({ program: r.program, programName: r.program_name, college: r.college, batchId: r.batch_id }));
    },
    async published(program: string, batchId: string) {
      const { rows } = await db.query<Row>("select document from submission where status = 'approved' and lower(program) = lower($1) and batch_id = $2 order by decided_at desc limit 1", [program, batchId]);
      return rows[0] ? asAnimoApi(rows[0].document) : null;
    },
  };
}

/** The same shape animoAPI answers with, so the app and animoAPI itself can use it. */
function asAnimoApi({ college, program, programName, batchId, courses }: FlowchartDocument) {
  const academicYear = (year: number) => `${1899 + Number(batchId) + year}-${1900 + Number(batchId) + year}`;
  return {
    college, program, programName, batchId,
    readMethod: 'student submission',
    courseCount: courses.length,
    termTotals: termTotals(courses).map(({ year, term, ...units }) => ({ year, term, academicYear: academicYear(year), ...units })),
    courses: courses.map((c) => ({ ...c, terms: c.terms.map(({ year, term }) => ({ year, term, academicYear: academicYear(year) })) })),
  };
}
