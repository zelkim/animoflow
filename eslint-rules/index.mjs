// The project's own lint rules. Reasons and examples: docs/guardrails.md
// Tests: guardrails.test.ts runs them through the real eslint.config.js.

const SVG = new Set(['svg', 'g', 'path', 'rect', 'line', 'polyline', 'polygon', 'circle', 'ellipse', 'text', 'tspan', 'defs', 'marker', 'title', 'desc']);

/** Calls `check(text, node)` for every piece of text a file can hold: strings, templates and JSX text. */
const onText = (check) => ({
  Literal: (node) => typeof node.value === 'string' && node.parent.type !== 'ImportDeclaration' && check(node.value, node),
  TemplateElement: (node) => check(node.value.cooked ?? node.value.raw, node),
  JSXText: (node) => check(node.value, node),
  AstroText: (node) => check(node.value, node),
});

const noRawUi = {
  meta: { type: 'problem', schema: [{ type: 'object', properties: { allowSvg: { type: 'boolean' } }, additionalProperties: false }] },
  create(context) {
    const { allowSvg = false } = context.options[0] ?? {};
    const hint = 'Use a design-system component. If none fits, follow .claude/skills/design-system to add one.';
    return {
      JSXOpeningElement(node) {
        const name = node.name.type === 'JSXIdentifier' ? node.name.name : '';
        if (!/^[a-z]/.test(name) || name === 'slot') return;
        if (!(allowSvg && SVG.has(name))) context.report({ node, message: `Raw <${name}> is not allowed here. ${hint}` });
      },
      JSXAttribute(node) {
        const name = node.name.type === 'JSXNamespacedName' ? `${node.name.namespace.name}:${node.name.name.name}` : node.name.name;
        const banned = ['className', 'class', 'class:list', 'dangerouslySetInnerHTML', 'set:html', ...(allowSvg ? [] : ['style'])];
        if (banned.includes(name)) context.report({ node, message: `\`${name}\` is not allowed here. ${hint}` });
      },
      'JSXSpreadAttribute > ObjectExpression > Property'(node) {
        const name = node.key.name ?? node.key.value;
        if (['className', 'class', 'dangerouslySetInnerHTML', ...(allowSvg ? [] : ['style'])].includes(name))
          context.report({ node, message: `\`${name}\` is not allowed here. ${hint}` });
      },
      CallExpression(node) {
        const callee = node.callee.type === 'MemberExpression' ? node.callee.property : node.callee;
        if (callee.name === 'createElement' && node.arguments[0]?.type === 'Literal')
          context.report({ node, message: `createElement with a tag name is not allowed here. ${hint}` });
      },
    };
  },
};

const ARBITRARY = /(?:^|[\s:!])(?:-?[a-z][a-z0-9-]*-\[[^\]]+\]|-?[a-z][a-z0-9-]*-\(--[^)]+\)|\[[a-z-]+:[^\]]+\])/;
const COLOR = /(?:^|[\s:(,'"])(?:#(?=[\da-f]*[a-f\d]{3})(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})(?![\w-])|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\()/i;
const MOTION = /(?:^|[\s:])(?:transition-all|scale-0|(?:duration|delay)-\d+|ease-in|ease-linear|ease-initial)(?=$|\s)/;
const HEAVY = /(?:^|[\s:])(?:border(?:-[trblxyse])?-[2-9]|ring(?:-|$)|shadow-(?:xs|sm|md|lg|xl|2xl))/;

const noOffSystemValues = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    return onText((text, node) => {
      const report = (message) => context.report({ node, message });
      if (ARBITRARY.test(text)) report('Arbitrary Tailwind values are not allowed. Use a token from tokens.css.');
      else if (COLOR.test(text)) report('Raw colors live only in tokens.css. Use a color token.');
      else if (HEAVY.test(text)) report('Lines are hairlines and nothing casts a shadow. Use `border` with a line token.');
      else if (MOTION.test(text)) report('Use duration-quick, -standard or -slow with ease-out or ease-in-out. See docs/design/motion.md.');
    });
  },
};

const VAGUE = [/\bsomething went wrong\b/i, /\ban? (unknown |unexpected )?error (has )?occurr?ed\b/i, /^\s*no (data|results?|items?)( found| available)?[.!]?\s*$/i, /\boops\b/i];

const noVagueCopy = {
  meta: { type: 'problem', schema: [] },
  create: (context) =>
    onText((text, node) => {
      if (VAGUE.some((pattern) => pattern.test(text)))
        context.report({ node, message: 'Say what failed or why it is empty, and what to do next. See docs/ux.md.' });
    }),
};

const VAGUE_TITLE = /\b(works?( correctly| as expected| properly)?|correctly|properly|as expected|calls the)\b/i;
const WEAK = new Set(['toBeDefined', 'toBeTruthy', 'toBeFalsy', 'not']);

const testStandard = {
  meta: { type: 'problem', schema: [] },
  create(context) {
    const report = (node, message) => context.report({ node, message: `${message} See docs/testing.md.` });
    /** it, it.skip, it.each(...) → { base: 'it', mods: ['skip'] } */
    const describeCall = (callee) => {
      const mods = [];
      let at = callee;
      while (at.type !== 'Identifier') {
        if (at.type === 'MemberExpression') {
          mods.push(at.property.name);
          at = at.object;
        } else if (at.type === 'CallExpression') at = at.callee;
        else if (at.type === 'TaggedTemplateExpression') at = at.tag;
        else return null;
      }
      return { base: at.name, mods };
    };
    const open = []; // the tests we are currently inside
    const isTest = (call) => call && (call.base === 'it' || call.base === 'test');

    return {
      CallExpression(node) {
        const call = describeCall(node.callee);
        if (!call) return;
        const banned = call.mods.find((m) => ['skip', 'only', 'todo', 'fixme', 'fails', 'skipIf', 'runIf'].includes(m));
        if ((isTest(call) || call.base === 'describe') && banned) return report(node, `.${banned} is not allowed. Fix or delete the test.`);

        if (isTest(call)) {
          const title = node.arguments[0];
          const text = title?.type === 'Literal' ? title.value : title?.type === 'TemplateLiteral' ? title.quasis[0].value.raw : null;
          const body = node.arguments.find((a) => /Function/.test(a.type));
          if (!body || typeof text !== 'string') return;
          const options = node.arguments.find((a) => a.type === 'ObjectExpression');
          if (options?.properties.some((p) => p.key?.name === 'retry')) return report(node, 'Retries hide flaky tests.');
          if (!/^\[[BRI]\d+\] \S/.test(text)) return report(title, 'Start the title with [B1], [R1] or [I1] and a sentence about behavior.');
          if (VAGUE_TITLE.test(text)) return report(title, 'Name one situation and one result.');
          open.push({ node, matchers: [], flagged: false });
          return;
        }

        const current = open.at(-1);
        if (!current || current.flagged) return;
        const flag = (message) => {
          current.flagged = true;
          report(node, message);
        };
        const matcher = call.mods[0];
        if (call.base === 'expect' && matcher) {
          if (/Snapshot$/.test(matcher)) return flag('Snapshots are not allowed. Assert the exact values.');
          if (matcher === 'toHaveClass') return flag('Assert role, text or state, not a CSS class.');
          current.matchers.push(matcher);
        }
        if (call.base === 'setTimeout' || call.mods[0] === 'waitForTimeout') flag('Wait for a condition, not for time. Use findBy, deferred() or fake timers.');
      },
      'CallExpression:exit'(node) {
        if (open.at(-1)?.node !== node) return;
        const { matchers, flagged } = open.pop();
        if (flagged) return;
        if (!matchers.some((m) => !WEAK.has(m))) report(node, 'Assert an exact value. toBeDefined and toBeTruthy are not enough on their own.');
      },
    };
  },
};

const noNestedPanels = {
  meta: { type: 'problem', schema: [] },
  create: (context) => ({
    JSXElement(node) {
      const isPanel = (n) => n.type === 'JSXElement' && n.openingElement.name.name === 'Panel';
      if (!isPanel(node)) return;
      for (let up = node.parent; up; up = up.parent)
        if (isPanel(up)) return context.report({ node: node.openingElement, message: 'A Panel inside a Panel is never right. Group with space or a Section. See docs/design/principles.md.' });
    },
  }),
};

export default {
  meta: { name: 'animoflow' },
  rules: { 'no-raw-ui': noRawUi, 'no-off-system-values': noOffSystemValues, 'no-vague-copy': noVagueCopy, 'test-standard': testStandard, 'no-nested-panels': noNestedPanels },
};
