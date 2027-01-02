// Saves real animoAPI answers for the tests. Usage: pnpm contracts
// Run it when animoAPI changes, then read the diff: it is the change in the contract.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const API = 'https://api.animo.li/v1';
/** animoAPI keeps one file per checklist, so this gets its whole repository at once. */
const ALL = 'https://codeload.github.com/zelkim/archerapi/tar.gz/refs/heads/main';
const FILES = {
  programs: '/programs',
  colleges: '/colleges',
  'checklist-BSCS-ST-123': '/checklists/BSCS-ST/123',
  'checklist-BSA-123': '/checklists/BSA/123',
  'not-found': '/checklists/BSCS-ST/99',
  courses: '/courses?limit=200',
  'course-CCPROG2': '/courses/CCPROG2',
  'course-CSMATH1': '/courses/CSMATH1',
  'course-FDNACCT': '/courses/FDNACCT',
  // Its newest checklists print no units, older ones do.
  'course-GELECSP': '/courses/GELECSP',
  // Renamed: ACCTREM became ACCREME. LBYCALC and LBYC121 share a name, and both are in use.
  'course-ACCTREM': '/courses/ACCTREM',
  'course-ACCREME': '/courses/ACCREME',
  'course-LBYCALC': '/courses/LBYCALC',
};
const get = async (url) => {
  const response = await fetch(url);
  if (!response.ok && response.status !== 404) throw new Error(`${url} answered ${response.status}`);
  return response.text();
};
/** Every checklist in one small file. Most courses are printed the same way many times, so each is kept once. */
async function allChecklists() {
  const response = await fetch(ALL);
  if (!response.ok) throw new Error(`${ALL} answered ${response.status}`);
  const folder = mkdtempSync(path.join(tmpdir(), 'animoapi-'));
  try {
    execFileSync('tar', ['-xz', '-C', folder, '--strip-components=1'], { input: Buffer.from(await response.arrayBuffer()) });
    const data = path.join(folder, 'data/checklists');
    const files = readdirSync(data, { recursive: true }).filter((f) => f.endsWith('.json')).sort();
    const [rows, known] = [[], new Map()];
    const checklists = files.map((file) => {
      const { program, batchId, courses } = JSON.parse(readFileSync(path.join(data, file), 'utf8'));
      const numbers = courses.map((c) => {
        const row = [c.code, c.title, c.pre ?? [], c.units ?? null, c.softPre ?? [], c.coreq ?? [], c.preNotes ?? '', c.unitType ?? null, c.sharesUnitsWith ?? []];
        const key = JSON.stringify(row);
        if (!known.has(key)) known.set(key, rows.push(row) - 1);
        return known.get(key);
      });
      return { program, batchId, rows: numbers, terms: courses.map((c) => Number((c.terms ?? []).map((t) => `${t.year}${t.term}`).join(''))) };
    });
    writeFileSync('tests/contracts/all-checklists.json.gz', gzipSync(JSON.stringify({ rows, checklists }), { level: 9 }));
    return checklists.length;
  } finally {
    rmSync(folder, { recursive: true });
  }
}
const [count] = await Promise.all([
  allChecklists(),
  ...Object.entries(FILES).map(async ([name, address]) => writeFileSync(`tests/contracts/${name}.json`, `${JSON.stringify(JSON.parse(await get(API + address)), null, 2)}\n`)),
]);
console.log(`Saved ${Object.keys(FILES).length} answers and ${count} checklists in tests/contracts`);
