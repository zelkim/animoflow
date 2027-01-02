import boundaries from 'eslint-plugin-boundaries';
import tailwind from 'eslint-plugin-better-tailwindcss';
import astro from 'eslint-plugin-astro';
import jsxA11y from 'eslint-plugin-jsx-a11y-x';
import tseslint from 'typescript-eslint';
import animoflow from './eslint-rules/index.mjs';

// Every rule here is explained in docs/guardrails.md. Loosen one only with a person's agreement.

const layer = (type, pattern, capture) => ({ type, pattern, capture, partialMatch: false });
const to = (...types) => ({ allow: { to: types.map((type) => ({ element: { type } })) } });
const only = (type, ...files) => ({ to: { element: { type, fileInternalPath: files } } });
const DS_LIB = ['ds-lib', 'shared'];

export default tseslint.config(
  { ignores: ['dist', '.astro', 'node_modules', '.claude', 'reports', '.stryker-tmp', 'test-results', 'playwright-report'] },
  { linterOptions: { reportUnusedDisableDirectives: 'error', noInlineConfig: true } },
  ...tseslint.configs.recommended,
  ...astro.configs['flat/base'],

  // 1. Layers: imports only go down, and features never meet.
  {
    files: ['src/**/*.{ts,tsx,astro}'],
    plugins: { boundaries },
    settings: {
      'import/resolver': { typescript: { project: import.meta.dirname } },
      'boundaries/root-path': import.meta.dirname,
      'boundaries/elements': [
        layer('ds-atom', 'src/design-system/atoms/*', ['name']),
        layer('ds-molecule', 'src/design-system/molecules/*', ['name']),
        layer('ds-organism', 'src/design-system/organisms/*', ['name']),
        layer('ds-template', 'src/design-system/templates/*', ['name']),
        layer('ds-lib', 'src/design-system/lib'),
        layer('ds', 'src/design-system'),
        layer('feature', 'src/features/*', ['name']),
        layer('engine', 'src/flowchart/engine'),
        layer('document', 'src/flowchart/document'),
        layer('flowchart-react', 'src/flowchart/react'),
        layer('shared', 'src/shared'),
        layer('server', 'src/server'),
        layer('page', 'src/pages'),
        layer('test-support', 'tests'),
      ],
      'boundaries/files': [{ pattern: '**/*.test.{ts,tsx}', category: 'test' }],
    },
    rules: {
      'boundaries/no-unknown-files': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          checkUnknownLocals: true,
          message:
            'Layers: "{{ from.element.type }}" may not import "{{ to.element.type }}" this way. See docs/architecture.md.',
          policies: [
            { from: { element: { type: 'page' } }, allow: [only('feature', 'index.ts'), only('ds', 'index.ts', 'Document.astro'), only('server', 'index.ts')] },
            { from: { element: { type: 'server' } }, allow: [only('engine', 'index.ts'), { to: { element: { type: 'shared' } } }] },
            {
              from: { element: { type: 'feature' } },
              allow: [only('engine', 'index.ts'), only('flowchart-react', 'index.ts'), only('ds', 'index.ts', 'previews.ts'), { to: { element: { type: 'shared' } } }],
            },
            { from: { element: { type: 'document' } }, allow: [only('engine', 'index.ts'), { to: { element: { type: 'shared' } } }] },
            { from: { element: { type: 'flowchart-react' } }, allow: [only('engine', 'index.ts'), only('document', 'index.ts'), only('ds', 'index.ts'), { to: { element: { type: 'shared' } } }] },
            { from: { element: { type: 'ds' } }, ...to('ds-atom', 'ds-molecule', 'ds-organism', 'ds-template', ...DS_LIB) },
            { from: { element: { type: 'ds-atom' } }, ...to('ds-atom', ...DS_LIB) },
            { from: { element: { type: 'ds-molecule' } }, ...to('ds-atom', ...DS_LIB) },
            { from: { element: { type: 'ds-organism' } }, ...to('ds-atom', 'ds-molecule', ...DS_LIB) },
            { from: { element: { type: 'ds-template' } }, ...to('ds-atom', 'ds-molecule', 'ds-organism', ...DS_LIB) },
            { from: { file: { categories: 'test' } }, ...to('test-support') },
          ],
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['@xyflow/*'], message: 'React Flow may only be imported in src/flowchart/react.' },
            {
              group: ['@base-ui/*', 'lucide-react', 'lucide-react/*', 'motion', 'motion/*', '@paper-design/*', '@bklit/*', '@react-bits/*', 'recharts', 'd3*'],
              message: 'Wrap this in a design-system component first. See .claude/skills/design-system.',
            },
            { group: ['jspdf', 'jspdf/*'], message: 'PDFs are made in src/flowchart/document.' },
            { group: ['pg', 'better-auth', 'better-auth/*'], message: 'The server belongs in src/server. Pages and features reach it through src/shared/submission.ts.' },
            { group: ['*.css'], message: 'tokens.css is the only stylesheet.' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/design-system/**/*.{ts,tsx,astro}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['@xyflow/*'], message: 'React Flow may only be imported in src/flowchart/react.' }] }],
    },
  },
  {
    files: ['src/flowchart/react/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['@base-ui/*', 'lucide-react', 'motion', 'motion/*', '@paper-design/*', '@bklit/*', '@react-bits/*'], message: 'Use a design-system component.' }, { group: ['jspdf', 'jspdf/*'], message: 'PDFs are made in src/flowchart/document.' }] },
      ],
    },
  },
  {
    files: ['src/flowchart/document/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['react', 'react-dom', '@xyflow/*', '@/design-system*'], message: 'A document is plain shapes and text, drawn without React.' }] }],
    },
  },
  {
    files: ['src/server/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ group: ['react', 'react-dom', 'astro:*'], message: 'The server holds rules and data. Routes live in src/pages/api.' }] }],
    },
  },
  {
    files: ['src/flowchart/engine/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [{ regex: '^[^.]', message: 'The engine is plain TypeScript with no dependencies.' }] }],
      'no-restricted-globals': ['error', 'window', 'document', 'fetch', 'localStorage', 'navigator'],
    },
  },

  // 2. The design system is the only way to put something on screen.
  {
    files: ['src/**/*.{ts,tsx,astro}'],
    plugins: { animoflow },
    rules: {
      'animoflow/no-raw-ui': 'error',
      'animoflow/no-off-system-values': 'error',
      'animoflow/no-vague-copy': 'error',
      'animoflow/no-nested-panels': 'error',
    },
  },
  { files: ['src/design-system/**/*.{ts,tsx,astro}', 'src/**/*.test.tsx'], rules: { 'animoflow/no-raw-ui': 'off' } },
  { files: ['src/flowchart/react/**/*.tsx'], rules: { 'animoflow/no-raw-ui': ['error', { allowSvg: true }] } },
  {
    files: ['src/design-system/**/*.tsx'],
    plugins: { tailwind },
    settings: {
      'better-tailwindcss': { entryPoint: 'src/design-system/tokens/tokens.css', callees: ['cx'], variables: ['styles'] },
    },
    rules: { 'tailwind/no-unknown-classes': 'error', 'tailwind/no-conflicting-classes': 'error' },
  },

  // 3. Accessibility
  { files: ['src/**/*.tsx'], ...jsxA11y.configs.strict },

  // 4. Tests
  {
    files: ['**/*.test.{ts,tsx}', 'tests/e2e/**/*.ts'],
    plugins: { animoflow },
    rules: { 'animoflow/test-standard': 'error' },
  },

  { files: ['**/*.{ts,tsx,mjs,js}'], rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }] } },
);
