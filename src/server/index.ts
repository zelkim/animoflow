import { Pool } from 'pg';
import { createApi } from './api';
import { createAuth } from './auth';
import { SCHEMA } from './db';
import { readSettings } from './settings';
import { createStore } from './store';

type Handler = (request: Request) => Promise<Response>;

async function start(): Promise<Handler> {
  const settings = readSettings(process.env);
  if (typeof settings === 'string') throw new Error(settings);
  const pool = new Pool({ connectionString: settings.databaseUrl, max: settings.databasePool, connectionTimeoutMillis: 10_000 });
  // A connection the database closes while idle is replaced. Without this, it would end the process.
  pool.on('error', (error) => console.error('[database]', error.message));
  try {
    for (const sql of SCHEMA) await pool.query(sql);
    const auth = await createAuth(settings, pool);
    const db = { query: async <T>(sql: string, values?: unknown[]) => ({ rows: (await pool.query(sql, values)).rows as T[] }) };
    const api = createApi({ db, origin: settings.url, getUser: auth.getUser, signIn: { google: settings.google !== null, test: settings.testSignIn } });
    // At the start and every hour. A failure is tried again at the next round.
    const tidy = () => createStore(db).eraseOldSources().catch((error: unknown) => console.error('[files]', error));
    await tidy();
    setInterval(tidy, 60 * 60 * 1000).unref();
    return (request) => (new URL(request.url).pathname.startsWith('/api/auth/') ? auth.handler(request) : api(request));
  } catch (error) {
    await pool.end();
    throw error;
  }
}

let app: Promise<Handler> | undefined;

/** Answers everything under /api. Starts on the first request, and tries again if starting failed. */
export async function handle(request: Request): Promise<Response> {
  try {
    app ??= start();
    return await (await app)(request);
  } catch (error) {
    app = undefined;
    console.error('[server] could not start:', error instanceof Error ? error.message : error);
    return Response.json({ error: { message: 'Submitting flowcharts is not available right now. Try again later.' } }, { status: 503 });
  }
}
