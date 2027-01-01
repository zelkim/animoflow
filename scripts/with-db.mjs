// Runs a command with everything the server needs on this computer: a database, and a sign-in for testing.
// Usage: node scripts/with-db.mjs [--keep] <port of the app> <command...>
//   --keep   keeps the data in .data/ for the next time. Without it, every run starts empty.
// Values in .env win, so a real Google client or Postgres can be used here too.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';

const args = process.argv.slice(2);
const keep = args[0] === '--keep' && Boolean(args.shift());
const [port, command, ...rest] = args;
if (existsSync('.env') && keep) process.loadEnvFile('.env');

let database;
if (!process.env.DATABASE_URL) {
  const [{ PGlite }, { PGLiteSocketServer }] = await Promise.all([import('@electric-sql/pglite'), import('@electric-sql/pglite-socket')]);
  if (keep) mkdirSync('.data', { recursive: true });
  const db = await PGlite.create(keep ? '.data/db' : undefined);
  const server = new PGLiteSocketServer({ db, port: 0, host: '127.0.0.1' });
  const listening = new Promise((resolve) => server.addEventListener('listening', (event) => resolve(event.detail)));
  await server.start();
  const { port: dbPort } = await listening;
  process.env.DATABASE_URL = `postgres://postgres:postgres@127.0.0.1:${dbPort}/postgres`;
  // All connections to PGlite share one session, so two queries at once would mix up. Real Postgres has no such limit.
  process.env.DATABASE_POOL = '1';
  database = async () => {
    await server.stop();
    await db.close();
  };
}
const env = {
  APP_URL: `http://localhost:${port}`,
  AUTH_SECRET: 'only-for-this-computer-never-deploy-this',
  TEST_SIGN_IN: '1',
  REVIEWERS: 'reviewer@test.local',
  ...process.env,
};
const child = spawn(command, rest, { stdio: 'inherit', env });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', async (code) => {
  await database?.();
  process.exit(code ?? 0);
});
