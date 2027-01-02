// Plants small bugs in the logic this branch changed and checks that a test catches each one.
// Usage: node scripts/mutate-changed.mjs [base-branch]
import { execFileSync, spawnSync } from 'node:child_process';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const base = git('merge-base', process.argv[2] ?? 'main', 'HEAD');
// Logic only. document/browser.ts needs a real browser and widths.ts is a table of numbers. Styling has no behavior to break, and prove-tests runs as its own process, out of Stryker's reach.
const LOGIC = [/^src\/shared\/.*\.ts$/, /^src\/server\/(api|store|source|settings)\.ts$/, /^src\/flowchart\/engine\/.*\.ts$/, /^src\/flowchart\/document\/(?!browser|widths).*\.ts$/, /^src\/flowchart\/react\/.*\.ts$/, /^src\/features\/[^/]+\/(model|api)\/.*\.ts$/, /^src\/design-system\/lib\/use.*\.ts$/, /^src\/design-system\/(molecules|organisms)\/.*(?<!preview)\.tsx$/, /^scripts\/ds-[^/]+\.mjs$/, /^eslint-rules\/index\.mjs$/];
const files = git('diff', '--name-only', '--diff-filter=AM', base, 'HEAD')
  .split('\n')
  .filter((f) => LOGIC.some((pattern) => pattern.test(f)) && !/\.test\.tsx?$/.test(f));

if (!files.length) {
  console.log('No logic changed, nothing to mutate.');
  process.exit(0);
}
console.log(`Mutating ${files.length} files`);
process.exit(spawnSync('node_modules/.bin/stryker', ['run', '--mutate', files.join(',')], { stdio: 'inherit', env: { ...process.env, MUTATING: '1' } }).status ?? 1);
