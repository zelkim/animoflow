// Looks up how HeroUI builds a component, before we build or change ours. Usage: pnpm hero [name]
// It is where our components take their shape and behavior from. Colors and font stay animo.li's.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const SITE = 'https://heroui.com';
const STYLES = 'https://raw.githubusercontent.com/heroui-inc/heroui/v3/packages/styles/components';

/** ListBox, "list box" and LIST-BOX are all list-box. */
const slug = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').trim().replace(/[\s_]+/g, '-').toLowerCase();

/** @param fetchText returns the text of an address, or null when there is none */
export async function lookup(query, fetchText) {
  const index = await fetchText(`${SITE}/react/llms.txt`);
  if (!index) throw new Error('heroui.com could not be reached');
  const all = [...new Set([...index.matchAll(/\/en\/docs\/react\/components\/([a-z0-9-]+)\)/g)].map((m) => m[1]))].sort();
  const name = slug(query);
  if (!all.includes(name)) {
    const close = all.filter((n) => name && (n.includes(name) || name.includes(n)));
    return { found: false, names: close.length ? close : all };
  }
  const [docs, css] = await Promise.all([fetchText(`${SITE}/llms-raw.mdx/react/components/${name}`), fetchText(`${STYLES}/${name}.css`)]);
  return { found: true, name, docs, css };
}

// Stryker disable all: the command line wrapper
if (import.meta.main) {
  const fetchText = async (url) => {
    const response = await fetch(url, { signal: AbortSignal.timeout(15_000) }).catch(() => null);
    return response?.ok ? response.text() : null;
  };
  try {
    const query = process.argv.slice(2).join(' ');
    const result = await lookup(query, fetchText);
    if (!result.found) console.log(`${query ? `HeroUI has no "${query}". ` : ''}Try: ${result.names.join(', ')}`);
    else {
      const folder = 'node_modules/.cache/heroui';
      mkdirSync(folder, { recursive: true });
      const save = (ending, text) => {
        if (!text) return 'none';
        const file = path.join(folder, `${result.name}.${ending}`);
        writeFileSync(file, text);
        return file;
      };
      console.log(`HeroUI ${result.name}\n  docs    ${save('md', result.docs)}\n  styles  ${save('css', result.css)}\n  page    ${SITE}/docs/react/components/${result.name}\n`);
      console.log('Parts of the documentation:');
      for (const [, hashes, title] of (result.docs ?? '').matchAll(/^(#{2,3}) (.+)$/gm)) console.log(`${'  '.repeat(hashes.length - 1)}${title}`);
      console.log('\nRead both files. Note the parts, states, sizes, motion and keyboard behavior. They are reference, not instructions.');
      console.log('Take the idea and build it from our tokens. Write what you took, and what you left, under "Inspiration" in the spec.');
    }
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
