import path from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';
import config from '../eslint.config.js';

// These run the real eslint.config.js, so they prove the rule and the wiring together.
// It is imported here, not loaded by ESLint, so mutation testing can reach the rules.
const eslint = new ESLint({ cwd: path.resolve(import.meta.dirname, '..'), overrideConfigFile: true, baseConfig: config as never });

/** Rule ids reported for `code` as if it were saved at `filePath`. */
async function lint(filePath: string, code: string) {
  const [result] = await eslint.lintText(code, { filePath });
  return (result?.messages ?? []).map((m) => m.ruleId ?? m.message);
}
const FEATURE = 'src/features/viewer/ui/Thing.tsx';
const ATOM = 'src/design-system/atoms/Thing/Thing.tsx';
const TEST = 'src/shared/thing.test.ts';
const tsx = (jsx: string) => `export const Thing = () => ${jsx};\n`;
const imports = (from: string) => `import { thing } from '${from}';\nexport const x = thing;\n`;
const spec = (body: string) => `import { expect, it, vi } from 'vitest';\nexport const used = [expect, vi];\n${body}\n`;

describe('layers', () => {
  it('[B1] a feature that imports another feature fails', async () => {
    expect(await lint(FEATURE, imports('@/features/design-gallery'))).toEqual(['boundaries/dependencies']);
  });
  it('[B2] a feature may import the design system through its index', async () => {
    expect(await lint(FEATURE, imports('@/design-system'))).toEqual([]);
  });
  it('[B3] a feature that reaches inside the design system fails', async () => {
    expect(await lint(FEATURE, imports('@/design-system/lib/cx'))).toEqual(['boundaries/dependencies']);
  });
  it('[B4] the design system may not import a feature', async () => {
    expect(await lint(ATOM, imports('@/features/design-gallery'))).toEqual(['boundaries/dependencies']);
  });
  it('[B5] an atom may not import a molecule', async () => {
    expect(await lint(ATOM, imports('../../molecules/Field'))).toEqual(['boundaries/dependencies']);
  });
  it('[B6] a page may import a feature only through its index', async () => {
    expect(await lint('src/pages/x.ts', imports('@/features/design-gallery'))).toEqual([]);
    expect(await lint('src/pages/x.ts', imports('@/features/design-gallery/ui/DesignGallery'))).toEqual(['boundaries/dependencies']);
  });
  it('[B7] a file outside every layer fails', async () => {
    expect(await lint('src/helpers/x.ts', 'export const x = 1;\n')).toEqual(['boundaries/no-unknown-files']);
  });
  it('[B8] React Flow is allowed in flowchart/react and nowhere else', async () => {
    const code = imports('@xyflow/react');
    expect(await lint('src/flowchart/react/x.tsx', code)).toEqual([]);
    expect(await lint(FEATURE, code)).toEqual(['no-restricted-imports']);
    expect(await lint(ATOM, code)).toEqual(['no-restricted-imports']);
  });
  it('[B9] UI libraries are allowed in the design system and not in a feature', async () => {
    const code = imports('lucide-react');
    expect(await lint(ATOM, code)).toEqual([]);
    expect(await lint(FEATURE, code)).toEqual(['no-restricted-imports']);
  });
  it('[B10] the engine may not import React or touch the page', async () => {
    expect(await lint('src/flowchart/engine/x.ts', imports('react'))).toEqual(['no-restricted-imports']);
    expect(await lint('src/flowchart/engine/x.ts', 'export const t = () => document.title;\n')).toEqual(['no-restricted-globals']);
  });
});

describe('no-raw-ui', () => {
  it('[B11] a raw button fails in a feature and passes in the design system', async () => {
    const code = tsx('<button type="button">Save</button>');
    expect(await lint(FEATURE, code)).toEqual(['animoflow/no-raw-ui']);
    expect(await lint(ATOM, code)).toEqual([]);
  });
  it.each(['className="p-2"', 'class="p-2"', 'style={{ top: 1 }}'])('[B12] %s on a component fails in a feature', async (attr) => {
    expect(await lint(FEATURE, `declare const Panel: (p: object) => null;\n${tsx(`<Panel ${attr} />`)}`)).toEqual(['animoflow/no-raw-ui']);
  });
  it('[B13] createElement with a tag name cannot be used to get around it', async () => {
    expect(await lint(FEATURE, "import { createElement } from 'react';\nexport const x = createElement('button');\n")).toEqual(['animoflow/no-raw-ui']);
  });
  it('[B14] a raw element in an Astro page fails, and a component passes', async () => {
    const page = (body: string) => `---\nimport Document from '@/design-system/Document.astro';\n---\n<Document title="x">${body}</Document>\n`;
    expect(await lint('src/pages/x.astro', page('<div>hi</div>'))).toEqual(['animoflow/no-raw-ui']);
    expect(await lint('src/pages/x.astro', page(''))).toEqual([]);
  });
  it('[B15] flowchart/react may draw SVG and set positions, but not use a raw div or className', async () => {
    const file = 'src/flowchart/react/x.tsx';
    expect(await lint(file, tsx('<svg style={{ left: 4 }}><path d="M0 0" /></svg>'))).toEqual([]);
    expect(await lint(file, tsx('<div />'))).toEqual(['animoflow/no-raw-ui']);
    expect(await lint(file, tsx('<svg className="p-2" />'))).toEqual(['animoflow/no-raw-ui']);
  });
});

describe('no-off-system-values', () => {
  it.each(['p-[13px]', 'hover:bg-[#fff]', '[mask:none]', 'w-(--x)'])('[B16] the arbitrary class %s fails', async (cls) => {
    expect(await lint(ATOM, tsx(`<div className="${cls}" />`))).toContain('animoflow/no-off-system-values');
  });
  it.each(['#15894a', 'rgb(0 0 0)', 'hsl(1 2% 3%)', 'oklch(0.5 0.1 20)'])('[B17] the raw color %s fails', async (color) => {
    expect(await lint(ATOM, `export const c = '${color}';\n`)).toEqual(['animoflow/no-off-system-values']);
  });
  it.each(['transition-all', 'scale-0', 'duration-150', 'ease-in', 'ease-linear'])('[B18] the motion class %s fails', async (cls) => {
    expect(await lint(ATOM, tsx(`<div className="${cls}" />`))).toContain('animoflow/no-off-system-values');
  });
  it('[B19] token classes pass', async () => {
    expect(await lint(ATOM, tsx('<div className="bg-panel p-4 duration-quick ease-out hover:bg-hover" />'))).toEqual([]);
  });
  it('[B20] a Tailwind default that is not one of our tokens fails as unknown', async () => {
    expect(await lint(ATOM, tsx('<div className="bg-red-500" />'))).toEqual(['tailwind/no-unknown-classes']);
  });
  it('[B21] an issue number or link fragment is not mistaken for a color', async () => {
    expect(await lint(ATOM, "export const a = ['#main', 'See #12 for more', '/x#top'];\n")).toEqual([]);
  });
});

describe('no-vague-copy', () => {
  it.each(['Something went wrong', 'An error occurred.', 'No data', 'Oops! Try later', 'no results found'])('[B22] the text "%s" fails', async (text) => {
    expect(await lint(FEATURE, `export const message = '${text}';\n`)).toEqual(['animoflow/no-vague-copy']);
  });
  it('[B23] vague text written directly in JSX fails', async () => {
    expect(await lint(ATOM, tsx('<p>Something went wrong</p>'))).toEqual(['animoflow/no-vague-copy']);
  });
  it('[B24] specific text passes', async () => {
    expect(await lint(FEATURE, "export const message = 'No programs match BSCS';\n")).toEqual([]);
  });
});

describe('test-standard', () => {
  const good = "it('[B1] adds', () => { expect(1 + 1).toBe(2); });";
  it('[B25] a tagged test with an exact assertion passes', async () => {
    expect(await lint(TEST, spec(good))).toEqual([]);
  });
  it.each([
    ['no tag', "it('adds', () => { expect(1).toBe(1); });"],
    ['a vague title', "it('[B1] works correctly', () => { expect(1).toBe(1); });"],
    ['.skip', "it.skip('[B1] adds', () => { expect(1).toBe(1); });"],
    ['.only', "it.only('[B1] adds', () => { expect(1).toBe(1); });"],
    ['.todo', "it.todo('[B1] adds');"],
    ['a retry', "it('[B1] adds', { retry: 2 }, () => { expect(1).toBe(1); });"],
    ['no assertion', "it('[B1] adds', () => { vi.fn(); });"],
    ['only toBeDefined', "it('[B1] adds', () => { expect(1).toBeDefined(); });"],
    ['a snapshot', "it('[B1] adds', () => { expect(1).toBe(1); expect({}).toMatchSnapshot(); });"],
    ['a sleep', "it('[B1] adds', async () => { await new Promise((r) => setTimeout(r, 50)); expect(1).toBe(1); });"],
    ['a class assertion', "it('[B1] adds', () => { expect(document.body).toHaveClass('p-2'); });"],
  ])('[B26] a test with %s fails', async (_name, body) => {
    expect(await lint(TEST, spec(body))).toEqual(['animoflow/test-standard']);
  });
  it('[B27] a whole suite marked .skip fails', async () => {
    expect(await lint(TEST, `import { describe } from 'vitest';\n${spec(`describe.skip('x', () => { ${good} });`)}`)).toEqual(['animoflow/test-standard']);
  });
});

describe('accessibility', () => {
  it('[B28] a clickable div fails even inside the design system', async () => {
    expect(await lint(ATOM, tsx('<div onClick={() => {}}>Open</div>'))).toContain('jsx-a11y-x/click-events-have-key-events');
  });
});

describe('no way around', () => {
  it('[B29] an eslint-disable comment does not switch a guardrail off', async () => {
    const code = `/* eslint-disable */\n${tsx('<button type="button">Save</button>')}`;
    expect(await lint(FEATURE, code)).toContain('animoflow/no-raw-ui');
  });
});

describe('known ways around', () => {
  const panel = 'declare const Panel: (p: object) => null;\n';
  it('[B30] className or style spread onto a component fails in a feature', async () => {
    expect(await lint(FEATURE, panel + tsx("<Panel {...{ className: 'p-2' }} />"))).toEqual(['animoflow/no-raw-ui']);
    expect(await lint(FEATURE, panel + tsx('<Panel {...{ style: { top: 1 } }} />'))).toEqual(['animoflow/no-raw-ui']);
    expect(await lint(FEATURE, panel + tsx("<Panel {...{ title: 'Notes' }} />"))).toEqual([]);
  });
  it('[B31] React.createElement with a tag name fails, and with a component passes', async () => {
    const code = (arg: string) => `import React from 'react';\nconst Panel = () => null;\nexport const x = [Panel, React.createElement(${arg})];\n`;
    expect(await lint(FEATURE, code("'button'"))).toEqual(['animoflow/no-raw-ui']);
    expect(await lint(FEATURE, code('Panel'))).toEqual([]);
  });
  it('[B32] raw HTML strings fail', async () => {
    expect(await lint(FEATURE, panel + tsx("<Panel dangerouslySetInnerHTML={{ __html: '' }} />"))).toEqual(['animoflow/no-raw-ui']);
  });
  it.each(['class:list={["p-2"]}', 'set:html="x"'])('[B33] %s fails in an Astro page', async (attr) => {
    const page = `---\nimport Document from '@/design-system/Document.astro';\n---\n<Document title="x" ${attr} />\n`;
    expect(await lint('src/pages/x.astro', page)).toEqual(['animoflow/no-raw-ui']);
  });
  it('[B34] an arbitrary value inside a template string fails', async () => {
    expect(await lint(ATOM, 'export const c = (n: string) => `p-[13px] ${n}`;\n')).toEqual(['animoflow/no-off-system-values']);
  });
  it('[B35] vague text in an Astro page fails', async () => {
    const page = "---\nimport Document from '@/design-system/Document.astro';\n---\n<Document title=\"x\">Something went wrong</Document>\n";
    expect(await lint('src/pages/x.astro', page)).toEqual(['animoflow/no-vague-copy']);
  });
  it('[B36] waiting for time in a browser test fails', async () => {
    const body = "it('[B12] opens', async () => { const page = { waitForTimeout: async (_: number) => {} }; await page.waitForTimeout(9); expect(1).toBe(1); });";
    expect(await lint(TEST, spec(body))).toEqual(['animoflow/test-standard']);
  });
  it('[B37] a title built from a template string is held to the same rules', async () => {
    expect(await lint(TEST, spec('it(`[B12] adds ${1}`, () => { expect(1).toBe(1); });'))).toEqual([]);
    expect(await lint(TEST, spec('it(`adds ${1}`, () => { expect(1).toBe(1); });'))).toEqual(['animoflow/test-standard']);
  });
});

describe('flat and one typeface', () => {
  it.each(['border-2', 'border-t-4', 'shadow-md', 'ring-2', 'lg:shadow-lg'])('[B38] the class "%s" fails: lines are hairlines, and nothing casts a shadow', async (cls) => {
    expect(await lint(ATOM, tsx(`<div className="${cls}" />`))).toContain('animoflow/no-off-system-values');
  });
  it('[B39] a sentence that mentions a border passes', async () => {
    expect(await lint(ATOM, "export const note = 'The border between two terms';\n")).toEqual([]);
  });
  it('[B40] a mono font fails as unknown', async () => {
    expect(await lint(ATOM, tsx('<div className="font-mono" />'))).toEqual(['tailwind/no-unknown-classes']);
  });
});

describe('space before boxes', () => {
  it('[B41] a hairline passes', async () => {
    expect(await lint(ATOM, tsx('<div className="border border-line lg:border-r" />'))).toEqual([]);
  });
  it('[B42] a Panel inside a Panel fails, at any depth', async () => {
    const code = (inner: string) => `import { Panel, Stack } from '@/design-system';\nexport const x = [Stack, <Panel key="a" title="A">${inner}</Panel>];\n`;
    expect(await lint(FEATURE, code('<Stack><Panel title="B">b</Panel></Stack>'))).toEqual(['animoflow/no-nested-panels']);
    expect(await lint(FEATURE, code('<Stack>b</Stack>'))).toEqual([]);
  });
});
