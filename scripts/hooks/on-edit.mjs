// Claude Code runs this after every file edit. Exit 2 hands the problem back to the agent.
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const input = JSON.parse(await new Response(process.stdin).text());
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const file = input.tool_input?.file_path ?? '';
const rel = path.relative(root, file);
if (rel.startsWith('..') || rel.startsWith('.claude') || !/\.(ts|tsx|astro|mjs|js)$/.test(rel)) process.exit(0);

const { status, stdout, stderr } = spawnSync('node_modules/.bin/eslint', ['--no-warn-ignored', rel], { cwd: root, encoding: 'utf8' });
if (status) {
  console.error(`A guardrail stopped this edit. Fix the code, not the rule (docs/guardrails.md).\n${stdout}${stderr}`);
  process.exit(2);
}
