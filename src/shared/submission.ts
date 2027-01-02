import { z } from 'zod';
import { COLLEGES } from './colleges';

/** What a person may submit, and how the browser talks to our server about it. */
export const MAX_SOURCE_MB = 10;
export const MAX_WAITING = 5;
export const NOTE_LIMIT = 500;
/** How long a source is kept after the decision. The privacy page promises this. */
export const SOURCE_DAYS = 30;

const Code = z.string().trim().min(1).max(40);
const Codes = z.array(Code).max(60);
// Strict on purpose: the server uses it on everything that comes in.
export const CourseList = z.array(z.object({
  code: Code,
  title: z.string().max(200),
  units: z.number().min(0).max(30).nullable(),
  unitType: z.enum(['academic', 'non-academic', 'optional']).nullable(),
  sharesUnitsWith: Codes,
  terms: z.array(z.object({ year: z.int().min(1).max(10), term: z.int().min(1).max(3), academicYear: z.string().max(20).optional() })).max(2),
  pre: Codes,
  softPre: Codes,
  coreq: Codes,
  preNotes: z.string().max(300),
})).max(400);
const Document = z.object({
  program: z.string().trim().regex(/^[\p{L}\p{N}][\p{L}\p{N} .,()&/-]{1,39}$/u),
  programName: z.string().trim().min(3).max(200),
  college: z.enum(COLLEGES),
  batchId: z.string().regex(/^\d{3}$/),
  courses: CourseList.min(1),
});
/** An official flowchart as a person submits it. */
export type FlowchartDocument = z.infer<typeof Document>;
export const parseDocument = (data: unknown): FlowchartDocument | null => Document.safeParse(data).data ?? null;

export const STATUS = {
  waiting: 'Waiting for review',
  approved: 'Approved',
  declined: 'Declined',
  withdrawn: 'Withdrawn',
  replaced: 'Replaced by a newer one',
  taken_down: 'Taken down',
} as const;
export type Status = keyof typeof STATUS;

const Summary = z.object({
  id: z.string(),
  program: z.string(),
  programName: z.string(),
  batchId: z.string(),
  status: z.enum(Object.keys(STATUS) as Status[]),
  /** Why it was declined. */
  reason: z.string(),
  sentAt: z.string(),
});
export type Summary = z.infer<typeof Summary>;
const Detail = Summary.extend({
  submitter: z.object({ name: z.string(), email: z.string() }),
  note: z.string(),
  /** The fingerprint of the flowchart it started from. Empty for a new one. */
  base: z.string(),
  source: z.object({ name: z.string(), type: z.string() }),
  document: Document,
});
export type Detail = z.infer<typeof Detail>;
const Me = z.object({
  user: z.object({ name: z.string(), email: z.string(), reviewer: z.boolean() }).nullable(),
  signIn: z.object({ google: z.boolean(), test: z.boolean() }),
});
export type Me = z.infer<typeof Me>;
const Mine = z.object({ items: z.array(Summary) });
const Queue = z.object({ waiting: z.array(Summary), published: z.array(Summary) });
export type Queue = z.infer<typeof Queue>;

/** Our server said no, or could not be reached. The message is written for the person using the app. */
export class ServerError extends Error {
  readonly fault: 'network' | 'us';
  /** 0 when there was no answer. */
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.fault = status ? 'us' : 'network';
  }
}

async function ask<T>(path: string, schema: z.ZodType<T>, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/${path}`, init).catch((error: unknown) => {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ServerError('Our server could not be reached. Check your connection and try again.', 0);
  });
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new ServerError(z.object({ error: z.object({ message: z.string() }) }).safeParse(body).data?.error.message ?? 'Our server could not answer. Try again in a minute.', response.status);
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new ServerError('Our server gave an answer this page does not understand. Reload the page.', response.status);
  return parsed.data;
}
const post = (body: object = {}): RequestInit => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
const Done = z.object({ ok: z.literal(true) });
const at = (id: string, what = '') => `submissions/${encodeURIComponent(id)}${what}`;

export const getMe = (signal?: AbortSignal) => ask('me', Me, signal ? { signal } : {});
export const getMine = async (signal?: AbortSignal) => (await ask('submissions', Mine, signal ? { signal } : {})).items;
export const getQueue = (signal?: AbortSignal) => ask('queue', Queue, signal ? { signal } : {});
export const getSubmission = (id: string, signal?: AbortSignal) => ask(at(id), Detail, signal ? { signal } : {});
export const withdraw = (id: string) => ask(at(id, '/withdraw'), Done, post());
export const decide = (id: string, decision: { approve: boolean; reason: string }) => ask(at(id, '/decision'), Done, post(decision));
export const takeDown = (id: string) => ask(at(id, '/takedown'), Done, post());
export const sourcePath = (id: string) => `/api/${at(id, '/source')}`;

/** `id` is made by the sender, so sending again after a lost answer does not make a second one. */
export function sendSubmission({ id, document, base, note, source }: { id: string; document: FlowchartDocument; base: string; note: string; source: File }) {
  const form = new FormData();
  form.set('id', id);
  form.set('document', JSON.stringify(document));
  form.set('base', base);
  form.set('note', note);
  form.set('source', source);
  return ask('submissions', Done, { method: 'POST', body: form });
}

// Signing in, as better-auth expects it.
export async function signInWithGoogle(returnTo: string) {
  const { url } = await ask('auth/sign-in/social', z.object({ url: z.string() }), post({ provider: 'google', callbackURL: returnTo, errorCallbackURL: returnTo }));
  window.location.assign(url);
}
export const deleteAccount = () => ask('account', Done, { method: 'DELETE' });
export const signOut = () => ask('auth/sign-out', z.unknown(), post());
/** Only answers on localhost, with TEST_SIGN_IN set. See src/server/settings.ts. */
export async function signInForTesting(email: string) {
  const who = { email, password: 'only-works-on-localhost', name: email.split('@')[0] ?? email };
  await ask('auth/sign-in/email', z.unknown(), post(who)).catch(() => ask('auth/sign-up/email', z.unknown(), post(who)));
}
