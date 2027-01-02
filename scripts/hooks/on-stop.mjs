// Claude Code runs this when the agent wants to finish. Exit 2 sends it back to work.
import { execFileSync, spawnSync } from 'node:child_process';

const input = JSON.parse(await new Response(process.stdin).text());
if (input.stop_hook_active) process.exit(0); // already sent back once, so do not loop
const cwd = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const changed = execFileSync('git', ['status', '--porcelain', '--untracked-files=all'], { cwd, encoding: 'utf8' });
if (!/^.. "?(src|tests|scripts|eslint-rules|[^/]+\.config\.|package\.json)/m.test(changed)) process.exit(0);

const { status, stdout } = spawnSync(process.execPath, ['scripts/check.mjs', 'fast'], { cwd, encoding: 'utf8' });
if (status) {
  console.error(`Not done yet: a check fails.\n${stdout}`);
  process.exit(2);
}
