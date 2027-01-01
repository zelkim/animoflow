// Checks that every design-system component is complete. Usage: pnpm ds:check
// What a complete component is: docs/design/components.md
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

export const LEVELS = ['atoms', 'molecules', 'organisms', 'templates'];
export const SPEC_SECTIONS = ['Purpose', 'States', 'Content', 'Accessibility', 'Not for'];
const list = (dir) => (existsSync(dir) ? readdirSync(dir, { withFileTypes: true }) : []);

/** Returns one line per problem. An empty list means everything is complete. */
export function checkDesignSystem(root) {
  const ds = path.join(root, 'src/design-system');
  const read = (file) => readFileSync(path.join(ds, file), 'utf8');
  const problems = [];
  const registry = JSON.parse(read('registry.json'));
  const index = read('index.ts');
  const found = new Set();

  for (const level of LEVELS) {
    for (const entry of list(path.join(ds, level))) {
      const name = entry.name;
      const where = `${level}/${name}`;
      if (!entry.isDirectory()) {
        problems.push(`${where}: every component needs its own folder`);
        continue;
      }
      found.add(name);
      const has = (file) => existsSync(path.join(ds, where, file));
      for (const file of [`${name}.tsx`, `${name}.spec.md`, `${name}.test.tsx`, `${name}.preview.tsx`, 'index.ts'])
        if (!has(file)) problems.push(`${where}: missing ${file}`);

      const registered = registry.find((r) => r.name === name);
      if (!registered) {
        problems.push(`${where}: missing from registry.json`);
        continue;
      }
      if (registered.level !== level) problems.push(`${where}: registry.json says it is in ${registered.level}`);

      const exported = index.includes(`'./${where}'`);
      if (registered.public && registered.level === level && !exported) problems.push(`${where}: public, but not exported from index.ts`);
      if (!registered.public && exported) problems.push(`${where}: private, but exported from index.ts`);

      if (has(`${name}.spec.md`)) {
        const spec = read(`${where}/${name}.spec.md`);
        for (const section of SPEC_SECTIONS)
          if (!spec.includes(`\n## ${section}\n`)) problems.push(`${where}: ${name}.spec.md has no "${section}" section`);
      }
      for (const file of [`${name}.tsx`, `${name}.spec.md`, `${name}.test.tsx`, `${name}.preview.tsx`])
        if (has(file) && read(`${where}/${file}`).includes('TODO')) problems.push(`${where}: ${file} still says TODO`);
      if (registered.content && has(`${name}.preview.tsx`) && !/\bhostile\s*:/.test(read(`${where}/${name}.preview.tsx`)))
        problems.push(`${where}: ${name}.preview.tsx has no hostile preview`);
    }
  }

  for (const r of registry) {
    if (!found.has(r.name)) problems.push(`registry.json: ${r.name} has no folder in ${r.level}`);
    if (!r.summary || r.summary === 'TODO') problems.push(`registry.json: ${r.name} needs a summary`);
  }

  for (const file of readdirSync(path.join(root, 'src'), { recursive: true }))
    if (file.endsWith('.css') && file !== path.join('design-system', 'tokens', 'tokens.css'))
      problems.push(`src/${file}: tokens.css is the only stylesheet allowed`);

  return problems;
}

// Stryker disable all: the command line wrapper
if (import.meta.main) {
  const problems = checkDesignSystem(process.cwd());
  for (const p of problems) console.log(`FAIL ${p}`);
  if (!problems.length) console.log('Design system: every component is complete');
  process.exit(problems.length ? 1 : 0);
}
