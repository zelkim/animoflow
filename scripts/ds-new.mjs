// Scaffolds a design-system component. Usage: pnpm ds:new <atoms|molecules|organisms|templates> <Name>
// Read .claude/skills/design-system first: search the registry and try composing before adding.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { LEVELS } from './ds-check.mjs';

export function createComponent(root, level, name) {
  const ds = path.join(root, 'src/design-system');
  const registryFile = path.join(ds, 'registry.json');
  const registry = JSON.parse(readFileSync(registryFile, 'utf8'));
  if (!LEVELS.includes(level)) throw new Error(`Level must be one of: ${LEVELS.join(', ')}`);
  if (!/^([A-Z][a-z0-9]+)+$/.test(name)) throw new Error('Name must be PascalCase');
  const existing = registry.find((r) => r.name === name);
  if (existing) throw new Error(`${name} already exists in ${existing.level}. Reuse or extend it.`);

  const dir = path.join(ds, level, name);
  mkdirSync(dir, { recursive: true });
  const files = {
    [`${name}.spec.md`]: `# ${name}

## Purpose
TODO: the one job it does, and why no existing component or combination does it.

## States
TODO: every state it can be in, and what each looks like.

## Content
TODO: what text it takes, how long text, missing values and plurals behave.

## Accessibility
TODO: role, name, keyboard, focus.

## Not for
TODO: the nearest wrong use, and what to use instead.

## Inspiration
TODO: run \`pnpm hero ${name.replace(/(?!^)([A-Z])/g, '-$1').toLowerCase()}\`. Say what was taken from HeroUI, and what was left and why.
`,
    [`${name}.tsx`]: `export interface ${name}Props {
  children?: React.ReactNode;
}

// TODO: build it from tokens and lower levels only.
export function ${name}(_props: ${name}Props) {
  return null;
}
`,
    [`${name}.test.tsx`]: `import { expect, it } from 'vitest';
import { renderUi, screen } from '@tests/render';
import { ${name} } from './${name}';

// TODO: one test per behavior, with hand-written expected values.
it('[B1] shows its content', () => {
  renderUi(<${name}>Ready</${name}>);
  expect(screen.getByText('Ready')).toBeVisible();
});
`,
    [`${name}.preview.tsx`]: `import { hostile } from '../../lib/hostile';
import type { Preview } from '../../lib/preview';
import { ${name} } from './${name}';

// TODO: one variant per state in the spec.
export const preview: Preview = {
  variants: { Default: () => <${name}>Ready</${name}> },
  hostile: () => <${name}>{hostile.unbroken}</${name}>,
};
`,
    'index.ts': `export * from './${name}';\n`,
  };
  for (const [file, text] of Object.entries(files)) writeFileSync(path.join(dir, file), text);

  registry.push({ name, level, summary: 'TODO', public: true, content: true });
  writeFileSync(registryFile, `${JSON.stringify(registry, null, 2)}\n`);
  const indexFile = path.join(ds, 'index.ts');
  writeFileSync(indexFile, `${readFileSync(indexFile, 'utf8')}export * from './${level}/${name}';\n`);
}

// Stryker disable all: the command line wrapper
if (import.meta.main) {
  const [level, name] = process.argv.slice(2);
  try {
    createComponent(process.cwd(), level, name);
    console.log(`Created src/design-system/${level}/${name}. Fill in the spec first, then the tests, then the component.`);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
