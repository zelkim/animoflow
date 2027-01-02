import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkDesignSystem } from './ds-check.mjs';
import { createComponent } from './ds-new.mjs';

let root: string;
const at = (file: string) => path.join(root, 'src/design-system', file);
const write = (file: string, text: string) => {
  mkdirSync(path.dirname(at(file)), { recursive: true });
  writeFileSync(at(file), text);
};
const SPEC = '# Chip\n\n## Purpose\nx\n## States\nx\n## Content\nx\n## Accessibility\nx\n## Not for\nx\n';
const ENTRY = { name: 'Chip', level: 'atoms', summary: 'A small label.', public: true, content: true };
const registry = (...entries: object[]) => write('registry.json', JSON.stringify(entries));

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'ds-'));
  registry(ENTRY);
  write('index.ts', "export * from './atoms/Chip';\n");
  write('atoms/Chip/Chip.tsx', 'export const Chip = () => null;\n');
  write('atoms/Chip/Chip.spec.md', SPEC);
  write('atoms/Chip/Chip.test.tsx', "it('[B1] shows its label', () => {});\n");
  write('atoms/Chip/Chip.preview.tsx', 'export const preview = { variants: {}, hostile: () => null };\n');
  write('atoms/Chip/index.ts', "export * from './Chip';\n");
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('ds-check', () => {
  it('[B1] a complete component has no problems', () => {
    expect(checkDesignSystem(root)).toEqual([]);
  });
  it.each(['Chip.tsx', 'Chip.spec.md', 'Chip.test.tsx', 'Chip.preview.tsx', 'index.ts'])('[B2] a component missing %s is reported by that name', (file) => {
    rmSync(at(`atoms/Chip/${file}`));
    expect(checkDesignSystem(root)).toEqual([`atoms/Chip: missing ${file}`]);
  });
  it('[B3] a component folder with no registry entry is reported', () => {
    registry();
    expect(checkDesignSystem(root)).toEqual(['atoms/Chip: missing from registry.json']);
  });
  it('[B4] a registry entry with no folder is reported', () => {
    registry(ENTRY, { ...ENTRY, name: 'Ghost' });
    expect(checkDesignSystem(root)).toEqual(['registry.json: Ghost has no folder in atoms']);
  });
  it('[B5] a component registered under another level is reported', () => {
    registry({ ...ENTRY, level: 'molecules' });
    expect(checkDesignSystem(root)).toEqual(['atoms/Chip: registry.json says it is in molecules']);
  });
  it('[B6] a spec without a required section is reported', () => {
    write('atoms/Chip/Chip.spec.md', SPEC.replace('## Accessibility', '## Other'));
    expect(checkDesignSystem(root)).toEqual(['atoms/Chip: Chip.spec.md has no "Accessibility" section']);
  });
  it('[B7] leftover TODO text from the template is reported', () => {
    write('atoms/Chip/Chip.spec.md', `${SPEC}\nTODO: describe\n`);
    expect(checkDesignSystem(root)).toEqual(['atoms/Chip: Chip.spec.md still says TODO']);
  });
  it('[B8] a component that shows content needs a hostile-data preview', () => {
    write('atoms/Chip/Chip.preview.tsx', 'export const preview = { variants: {} };\n');
    expect(checkDesignSystem(root)).toEqual(['atoms/Chip: Chip.preview.tsx has no hostile preview']);
    registry({ ...ENTRY, content: false });
    expect(checkDesignSystem(root)).toEqual([]);
  });
  it('[B9] a public component must be exported, and a private one must not be', () => {
    write('index.ts', '');
    expect(checkDesignSystem(root)).toEqual(['atoms/Chip: public, but not exported from index.ts']);
    write('index.ts', "export * from './atoms/Chip';\n");
    registry({ ...ENTRY, public: false });
    expect(checkDesignSystem(root)).toEqual(['atoms/Chip: private, but exported from index.ts']);
  });
  it('[B10] a stylesheet outside tokens.css is reported', () => {
    write('tokens/tokens.css', '');
    write('atoms/Chip/Chip.css', '');
    expect(checkDesignSystem(root)).toEqual(['src/design-system/atoms/Chip/Chip.css: tokens.css is the only stylesheet allowed']);
  });
  it('[B11] a file placed directly in a level folder is reported', () => {
    write('atoms/Loose.tsx', '');
    expect(checkDesignSystem(root)).toEqual(['atoms/Loose.tsx: every component needs its own folder']);
  });
});

describe('ds-new', () => {
  it('[B12] creates every required file, which stays red until the TODOs are filled in', () => {
    createComponent(root, 'molecules', 'DatePicker');
    const problems = checkDesignSystem(root);
    expect(problems).toContain('molecules/DatePicker: DatePicker.spec.md still says TODO');
    expect(problems.filter((p: string) => p.includes('missing'))).toEqual([]);
    expect(JSON.parse(readFileSync(at('registry.json'), 'utf8'))[1]).toEqual({ name: 'DatePicker', level: 'molecules', summary: 'TODO', public: true, content: true });
    expect(readFileSync(at('index.ts'), 'utf8')).toBe("export * from './atoms/Chip';\nexport * from './molecules/DatePicker';\n");
  });
  it('[B13] refuses a name that is already registered, at any level', () => {
    expect(() => createComponent(root, 'organisms', 'Chip')).toThrow('Chip already exists in atoms. Reuse or extend it.');
    expect(existsSync(at('organisms/Chip'))).toBe(false);
  });
  it('[B14] refuses an unknown level and a name that is not PascalCase', () => {
    expect(() => createComponent(root, 'pages', 'Card')).toThrow('Level must be one of: atoms, molecules, organisms, templates');
    for (const name of ['my-card', 'myCard', 'Card-x']) expect(() => createComponent(root, 'atoms', name)).toThrow('Name must be PascalCase');
  });
});

it('[B15] a registry entry without a real summary is reported', () => {
  registry({ ...ENTRY, summary: 'TODO' });
  expect(checkDesignSystem(root)).toEqual(['registry.json: Chip needs a summary']);
});
it('[B16] a new component asks what HeroUI does, and stays red until that is answered', () => {
  createComponent(root, 'molecules', 'DatePicker');
  const spec = readFileSync(at('molecules/DatePicker/DatePicker.spec.md'), 'utf8');
  expect(spec).toContain('\n## Inspiration\nTODO: run `pnpm hero date-picker`');
});
