// Proves that the tests on this branch mean something, by running them on the old code too.
// Usage: node scripts/prove-tests.mjs [base-branch]     (commit your work first)
// Rules and reasons: docs/testing.md
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1e8 }).trim();
const lines = (text) => text.split('\n').filter(Boolean);
const IS_TEST = /\.test\.tsx?$/;
const IS_SUPPORT = /(^|\/)tests\//; // shared helpers the new tests import

process.chdir(git('rev-parse', '--show-toplevel'));
if (git('status', '--porcelain')) {
  console.error('Commit your changes first.');
  process.exit(1);
}
const base = git('merge-base', process.argv[2] ?? 'main', 'HEAD');
const diff = (filter) => lines(git('diff', '--name-only', '--no-renames', `--diff-filter=${filter}`, base, 'HEAD'));
const tests = diff('AM').filter((f) => IS_TEST.test(f));
const support = diff('AM').filter((f) => IS_SUPPORT.test(f));
const oldTests = diff('MD').filter((f) => IS_TEST.test(f));
const temp = realpathSync(mkdtempSync(path.join(tmpdir(), 'prove-')));
const vitest = path.resolve('node_modules/.bin/vitest');

/** Runs test files in a folder and returns "file > title" → passed | failed | skipped. */
async function run(cwd, files, name) {
  const results = new Map();
  if (!files.length) return results;
  const out = path.join(temp, `${name}.json`);
  await new Promise((resolve, reject) => {
    const child = spawn(vitest, ['run', '--reporter=json', `--outputFile=${out}`, ...files], { cwd, stdio: 'ignore' });
    child.on('error', reject);
    child.on('exit', resolve);
  });
  if (!existsSync(out)) throw new Error(`Vitest wrote no report for: ${name}`);
  const root = realpathSync(cwd);
  for (const file of JSON.parse(readFileSync(out, 'utf8')).testResults) {
    const rel = path.relative(root, file.name);
    if (!files.includes(rel)) continue; // Vitest matches names loosely, so it can run neighbours
    for (const t of file.assertionResults) results.set(`${rel} > ${t.fullName}`, t.status);
  }
  return results;
}

const oldTree = path.join(temp, 'old');
const copies = oldTests.map((f) => ({ from: f, to: f.replace(IS_TEST, (ext) => `.old-proof${ext}`) }));
const log = git('log', '--format=%B', `${base}..HEAD`);
// One line per file, so a single reason cannot excuse every edited test on the branch.
const explained = new Set([...log.matchAll(/^Test-change: (\S+)\s+.{10,}$/gm)].map((m) => m[1]));
const mutationChecked = /^Mutation-checked: .{10,}/m.test(log); // CI does not run them: they take too long there
const problems = [];
try {
  // 1. The branch's tests, on the old code and on the new code.
  git('worktree', 'add', '--detach', oldTree, base);
  symlinkSync(path.resolve('node_modules'), path.join(oldTree, 'node_modules'));
  const original = await run(oldTree, oldTests, 'original');
  for (const f of [...tests, ...support]) {
    mkdirSync(path.dirname(path.join(oldTree, f)), { recursive: true });
    cpSync(f, path.join(oldTree, f));
  }
  const [before, after] = await Promise.all([run(oldTree, tests, 'before'), run('.', tests, 'after')]);
  if (tests.length && !after.size) problems.push('No test ran on the new code');

  for (const [id, now] of after) {
    if (now !== 'passed') problems.push(`Not passing on the new code: ${id} (${now})`);
    if (original.has(id)) continue; // not a new test
    const tag = /\[([BRI])\d+\]/.exec(id)?.[1];
    const was = before.get(id);
    if (!tag) problems.push(`No [B], [R] or [I] tag: ${id}`);
    else if (!was) {
      if (mutationChecked) console.log(`new  ${id}`);
      else problems.push(`New module, needs a Mutation-checked line: ${id}`);
    } else if (tag === 'I' && was !== 'passed') problems.push(`Invariant fails on the old code: ${id}`);
    else if (tag !== 'I' && was !== 'failed') problems.push(`Passes on the old code, so it proves nothing: ${id}`);
    else console.log(`ok   ${id}`);
  }

  // 2. The old version of every edited or deleted test, on the new code.
  for (const c of copies) {
    mkdirSync(path.dirname(c.to), { recursive: true });
    writeFileSync(c.to, execFileSync('git', ['show', `${base}:${c.from}`]));
  }
  const replay = await run('.', copies.map((c) => c.to), 'replay');
  for (const [id, status] of original) {
    const copy = copies.find((c) => id.startsWith(`${c.from} > `));
    const now = replay.get(id.replace(copy.from, copy.to)) ?? 'did not load';
    if (status !== 'passed' || explained.has(copy.from)) continue;
    if (now !== 'passed') problems.push(`Old test fails on the new code, needs a Test-change line: ${id}`);
    else if (!after.has(id)) problems.push(`Test removed or renamed, needs a Test-change line: ${id}`);
  }
} finally {
  for (const c of copies) rmSync(c.to, { force: true });
  spawnSync('git', ['worktree', 'remove', '--force', oldTree]);
  rmSync(temp, { recursive: true, force: true });
}

for (const p of problems) console.log(`FAIL ${p}`);
console.log(`${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
