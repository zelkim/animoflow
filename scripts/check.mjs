// Runs the project's checks side by side and prints only what failed.
// Usage: node scripts/check.mjs fast | full
import { spawn } from 'node:child_process';

const FAST = {
  lint: ['eslint', '.', '--max-warnings', '0', '--cache', '--cache-location', 'node_modules/.cache/eslint/'],
  types: ['astro', 'check', '--minimumFailingSeverity', 'error'],
  tests: ['vitest', 'run'],
  components: ['node', 'scripts/ds-check.mjs'],
};
const mode = process.argv[2] ?? 'fast';

const run = (name, [command, ...args]) =>
  new Promise((resolve) => {
    const started = Date.now();
    const bin = command === 'node' ? process.execPath : `node_modules/.bin/${command}`;
    let out = '';
    const child = spawn(bin, args, { stdio: ['ignore', 'pipe', 'pipe'] });
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    child.on('error', (error) => resolve(finish(1, String(error))));
    child.on('close', (code) => resolve(finish(code, out)));
    const finish = (code, text) => {
      console.log(`${code ? 'FAIL' : 'ok  '} ${name} (${((Date.now() - started) / 1000).toFixed(1)} s)`);
      if (code) console.log(text.trim().split('\n').slice(-60).join('\n'));
      return !code;
    };
  });

const results = await Promise.all(Object.entries(FAST).map(([name, command]) => run(name, command)));
if (mode === 'full') {
  // The browser tests build the site. The design detector then reads what was built.
  results.push(await run('browser', ['playwright', 'test']));
  results.push(await run('design', ['impeccable', 'detect', 'src', 'dist/client/design/appshell-with-side-navigation/index.html', 'dist/client/design/canvaspage-full/index.html']));
}
process.exit(results.every(Boolean) ? 0 : 1);
