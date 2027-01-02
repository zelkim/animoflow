import { findProblems } from '@/flowchart/engine';
import { MAX_SOURCE_MB, MAX_WAITING, NOTE_LIMIT, parseDocument, SOURCE_DAYS } from '@/shared/submission';
import type { Db } from './db';
import { sniff } from './source';
import { createStore } from './store';

export interface User {
  id: string;
  name: string;
  email: string;
  reviewer: boolean;
}
export interface ApiOptions {
  db: Db;
  /** The only website that may change things. */
  origin: string;
  getUser: (request: Request) => Promise<User | null>;
  signIn: { google: boolean; test: boolean };
}
const MB = 1024 * 1024;
const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Ends a request with a reason a person can act on. */
class Refusal extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
const reply = (body: object, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });
const OK = { ok: true };
const text = (value: unknown, limit: number) => (typeof value === 'string' ? value.trim().slice(0, limit) : '');

/** Everything under /api, except signing in. Plain requests in and answers out, so tests need no web server. */
export function createApi({ db, origin, getUser, signIn }: ApiOptions) {
  const store = createStore(db);

  async function route(request: Request): Promise<Response> {
    const { pathname, searchParams } = new URL(request.url);
    const [what = '', id = '', action = ''] = pathname.replace(/^\/api\//, '').split('/');
    const changes = request.method !== 'GET';
    // Browsers always say where such a request comes from. Another website must not act for someone signed in here.
    if (changes && request.headers.get('origin') !== origin) throw new Refusal(403, 'This request came from another website.');
    const asked = `${request.method} ${what}${id ? '/:id' : ''}${action ? `/${action}` : ''}`;

    if (asked === 'GET published') {
      const program = searchParams.get('program');
      if (program === null) return reply({ items: await store.publishedList() });
      const found = await store.published(program, searchParams.get('id') ?? '');
      if (!found) throw new Refusal(404, 'No approved submission for this flowchart.');
      return reply(found);
    }
    const user = await getUser(request);
    if (asked === 'GET me') return reply({ user: user && { name: user.name, email: user.email, reviewer: user.reviewer }, signIn });
    if (!user) throw new Refusal(401, 'Sign in first.');
    const reviewersOnly = () => {
      if (!user.reviewer) throw new Refusal(403, 'Only reviewers can do this.');
    };

    if (asked === 'GET queue') {
      reviewersOnly();
      return reply(await store.queue());
    }
    if (asked === 'DELETE account') {
      await store.erasePerson(user.id);
      return reply(OK);
    }
    if (asked === 'GET submissions') return reply({ items: await store.mine(user.id) });
    if (asked === 'POST submissions') return submit(request, user);

    if (action === 'decision' || action === 'takedown') reviewersOnly();
    const found = what === 'submissions' && ID.test(id) ? await store.detail(id) : null;
    // Someone else's submission looks the same as one that does not exist.
    if (!found || (found.userId !== user.id && !user.reviewer)) throw new Refusal(404, 'There is no such submission.');
    const { userId, ...detail } = found;

    switch (asked) {
      case 'GET submissions/:id':
        return reply(detail);
      case 'GET submissions/:id/source': {
        const bytes = await store.source(id);
        if (!bytes?.length) throw new Refusal(410, `This file was erased. We keep files for ${SOURCE_DAYS} days after a decision.`);
        return new Response(new Uint8Array(bytes), {
          headers: {
            'content-type': detail.source.type,
            'content-disposition': `inline; filename*=UTF-8''${encodeURIComponent(detail.source.name)}`,
            // It is a stranger's file: shown as the kind we found it to be, never guessed at, and only inside our own pages.
            'x-content-type-options': 'nosniff',
            'content-security-policy': "frame-ancestors 'self'",
            'cache-control': 'no-store',
          },
        });
      }
      case 'POST submissions/:id/withdraw':
        if (userId !== user.id) throw new Refusal(404, 'There is no such submission.');
        if (!(await store.withdraw(id))) throw new Refusal(409, 'This flowchart is not waiting for review anymore.');
        return reply(OK);
      case 'POST submissions/:id/decision': {
        const body: unknown = await request.json().catch(() => null);
        const { approve, reason } = { approve: null as unknown, reason: '' as unknown, ...(typeof body === 'object' ? body : {}) };
        if (typeof approve !== 'boolean') throw new Refusal(422, 'Approve or decline it.');
        const why = text(reason, NOTE_LIMIT);
        if (!approve && !why) throw new Refusal(422, 'Say why, so the student can fix it.');
        if (!(await (approve ? store.approve(id, user.id) : store.decline(id, user.id, why)))) throw new Refusal(409, 'This flowchart was already decided on or withdrawn. Reload the page.');
        return reply(OK);
      }
      case 'POST submissions/:id/takedown':
        if (!(await store.takeDown(id))) throw new Refusal(409, 'This flowchart is not published anymore. Reload the page.');
        return reply(OK);
      default:
        throw new Refusal(404, 'There is nothing here.');
    }
  }

  async function submit(request: Request, user: User) {
    const tooLarge = new Refusal(413, `The source file is over ${MAX_SOURCE_MB} MB. Send a smaller one.`);
    // Checked before reading it all. A little extra is for the flowchart itself.
    if (Number(request.headers.get('content-length') ?? 0) > (MAX_SOURCE_MB + 2) * MB) throw tooLarge;
    const form = await request.formData().catch(() => null);
    if (!form) throw new Refusal(422, 'The flowchart did not arrive whole. Try again.');

    const id = text(form.get('id'), 40);
    const document = parseDocument(readJson(form.get('document')));
    if (!ID.test(id) || !document) throw new Refusal(422, 'The flowchart has a part that cannot be read. Open it in the editor again.');
    const problem = findProblems(document.courses)[0];
    if (problem) throw new Refusal(422, problem.text);

    const file = form.get('source');
    if (!(file instanceof File) || file.size === 0) throw new Refusal(422, 'Add the checklist this comes from, as a PDF or a picture.');
    if (file.size > MAX_SOURCE_MB * MB) throw tooLarge;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = sniff(bytes);
    if (!type) throw new Refusal(422, 'The source has to be a PDF, PNG, JPEG or WebP file.');

    const result = await store.add({ id, user, document, base: text(form.get('base'), 40), note: text(form.get('note'), NOTE_LIMIT), source: { name: text(file.name, 120) || 'source', type, bytes } });
    if (result === 'full') throw new Refusal(409, `You already have ${MAX_WAITING} flowcharts waiting for review. Withdraw one, or wait until one is reviewed.`);
    if (result === 'taken') throw new Refusal(409, 'This flowchart was already sent from another account.');
    return reply(OK, 201);
  }

  return async (request: Request): Promise<Response> => {
    try {
      return await route(request);
    } catch (error) {
      if (error instanceof Refusal) return reply({ error: { message: error.message } }, error.status);
      console.error('[api]', request.method, new URL(request.url).pathname, error);
      return reply({ error: { message: 'Our server could not do this. Try again in a minute.' } }, 500);
    }
  };
}

function readJson(value: unknown): unknown {
  try {
    return typeof value === 'string' ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}
