import { execFile, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

const root = path.resolve(import.meta.dirname, '..');
const script = path.join(root, 'scripts/prove-tests.mjs');
const sandboxes: string[] = [];
afterAll(() => sandboxes.forEach((dir) => rmSync(dir, { recursive: true, force: true })));

const OLD_CODE = 'export const fee = (n: number) => n * 2;\n';
const NEW_CODE = 'export const fee = (n: number) => (n > 10 ? 20 : n * 2);\n';
const test = (title: string, body: string) =>
  `import { expect, it } from 'vitest';\nimport { fee } from './fee';\nit('${title}', () => { ${body} });\n`;
const OLD_TEST = test('[B1] doubles the amount', 'expect(fee(12)).toBe(24);');

type Files = Record<string, string | null>;

/** A throwaway repo with `fee` on main, then one commit on a branch. Returns what the script says. */
async function prove(change: Files, message = 'change', dirty: Files = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), 'prove-sandbox-'));
  sandboxes.push(dir);
  const git = (...args: string[]) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.test', '-c', 'core.hooksPath=/dev/null', ...args], { cwd: dir });
  const write = (files: Files) => {
    for (const [name, text] of Object.entries(files)) {
      const file = path.join(dir, name);
      mkdirSync(path.dirname(file), { recursive: true });
      if (text === null) rmSync(file);
      else writeFileSync(file, text);
    }
  };
  git('init', '-q', '-b', 'main');
  write({ 'package.json': '{"type":"module"}', '.gitignore': 'node_modules\n', 'src/fee.ts': OLD_CODE, 'src/fee.test.ts': OLD_TEST });
  symlinkSync(path.join(root, 'node_modules'), path.join(dir, 'node_modules'));
  git('add', '-A');
  git('commit', '-qm', 'base');
  git('switch', '-qc', 'work');
  write(change);
  git('add', '-A');
  git('commit', '-qm', message, '--allow-empty');
  write(dirty);
  return new Promise<{ code: number; out: string }>((resolve) =>
    execFile('node', [script, 'main'], { cwd: dir }, (error, stdout, stderr) =>
      resolve({ code: error ? Number(error.code) : 0, out: stdout + stderr }),
    ),
  );
}

describe.concurrent('prove-tests', () => {
  it('[B1] accepts a new behavior test that fails on the old code and passes on the new', async () => {
    const r = await prove(
      {
        'src/fee.ts': NEW_CODE,
        'src/cap.test.ts': test('[B2] caps the fee at 20', 'expect(fee(11)).toBe(20);'),
        'src/fee.test.ts': test('[B1] doubles the amount', 'expect(fee(4)).toBe(8);'),
      },
      'Cap the fee\n\nTest-change: src/fee.test.ts the agreed fee is now capped at 20',
    );
    expect(r).toEqual({ code: 0, out: expect.stringContaining('ok   src/cap.test.ts > [B2] caps the fee at 20') });
  });

  it('[B2] rejects a behavior test that already passes on the old code', async () => {
    const r = await prove({ 'src/extra.test.ts': test('[B2] is a number', 'expect(typeof fee(1)).toBe("number");') });
    expect(r.code).toBe(1);
    expect(r.out).toContain('Passes on the old code, so it proves nothing: src/extra.test.ts > [B2] is a number');
  });

  it('[B3] rejects a new test with no tag', async () => {
    const r = await prove({ 'src/extra.test.ts': test('doubles one', 'expect(fee(1)).toBe(2);') });
    expect(r.code).toBe(1);
    expect(r.out).toContain('No [B], [R] or [I] tag: src/extra.test.ts > doubles one');
  });

  it('[B4] rejects an invariant that fails on the old code', async () => {
    const r = await prove({
      'src/fee.ts': 'export const fee = (n: number) => (n < 0 ? 0 : n * 2);\n',
      'src/extra.test.ts': test('[I1] a negative amount is free', 'expect(fee(-1)).toBe(0);'),
    });
    expect(r.code).toBe(1);
    expect(r.out).toContain('Invariant fails on the old code: src/extra.test.ts > [I1] a negative amount is free');
  });

  it('[B5] rejects an edited test whose old version fails on the new code', async () => {
    const r = await prove({ 'src/fee.ts': NEW_CODE, 'src/fee.test.ts': test('[B1] doubles the amount', 'expect(fee(12)).toBe(20);') });
    expect(r.code).toBe(1);
    expect(r.out).toContain('Old test fails on the new code, needs a Test-change line: src/fee.test.ts > [B1] doubles the amount');
  });

  it('[B6] rejects a Test-change line that names a different file', async () => {
    const r = await prove(
      { 'src/fee.ts': NEW_CODE, 'src/fee.test.ts': test('[B1] doubles the amount', 'expect(fee(12)).toBe(20);') },
      'Cap\n\nTest-change: src/other.test.ts the agreed fee is now capped at 20',
    );
    expect(r.code).toBe(1);
    expect(r.out).toContain('needs a Test-change line: src/fee.test.ts');
  });

  it('[B7] rejects a deleted test file with no Test-change line', async () => {
    const r = await prove({ 'src/fee.test.ts': null });
    expect(r.code).toBe(1);
    expect(r.out).toContain('Test removed or renamed, needs a Test-change line: src/fee.test.ts > [B1] doubles the amount');
  });

  const NEW_MODULE: Files = {
    'src/tax.ts': 'export const tax = (n: number) => n / 10;\n',
    'src/tax.test.ts': "import { expect, it } from 'vitest';\nimport { tax } from './tax';\nit('[B1] is a tenth', () => { expect(tax(50)).toBe(5); });\n",
  };

  it('[B8] rejects a brand-new module with no Mutation-checked line', async () => {
    const r = await prove(NEW_MODULE);
    expect(r.code).toBe(1);
    expect(r.out).toContain('New module, needs a Mutation-checked line: src/tax.test.ts > [B1] is a tenth');
  });

  it('[B9] accepts a brand-new module with a Mutation-checked line', async () => {
    const r = await prove(NEW_MODULE, 'Add tax\n\nMutation-checked: 2 of 2 mutants killed in src/tax.ts');
    expect(r.code).toBe(0);
    expect(r.out).toContain('new  src/tax.test.ts > [B1] is a tenth');
  });

  it('[B10] accepts a refactor that touches no tests', async () => {
    const r = await prove({ 'src/fee.ts': 'export const fee = (n: number) => n + n;\n' });
    expect(r).toEqual({ code: 0, out: expect.stringContaining('0 problems') });
  });

  it('[B11] rejects a skipped test', async () => {
    const skipped = test('[B2] caps', 'expect(fee(12)).toBe(20);').replace("it('", "it.skip('");
    const r = await prove({ 'src/extra.test.ts': skipped });
    expect(r.code).toBe(1);
    expect(r.out).toContain('Not passing on the new code: src/extra.test.ts > [B2] caps');
  });

  it('[B12] refuses to run with uncommitted changes', async () => {
    const r = await prove({}, 'nothing', { 'src/fee.ts': NEW_CODE });
    expect(r.code).toBe(1);
    expect(r.out).toContain('Commit your changes first');
  });

  it('[B13] tells apart two test files that share a file name', async () => {
    const r = await prove({
      'src/fee.ts': NEW_CODE,
      'src/fee.test.ts': OLD_TEST.replace('fee(12)).toBe(24)', 'fee(4)).toBe(8)'),
      'src/deep/src/fee.test.ts': test('[B2] is a number', 'expect(typeof fee(1)).toBe("number");').replace('./fee', '../../fee'),
    });
    expect(r.out).toContain('Passes on the old code, so it proves nothing: src/deep/src/fee.test.ts > [B2] is a number');
  });
});
