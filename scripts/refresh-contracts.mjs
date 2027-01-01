// Saves real animoAPI answers for the tests. Usage: pnpm contracts
// Run it when animoAPI changes, then read the diff: it is the change in the contract.
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const API = 'https://api.animo.li/v1';
const ALL = 'https://raw.githubusercontent.com/zelkim/archerapi/main/data/courses.json';
const FILES = {
  programs: '/programs',
  'checklist-BSCS-ST-123': '/checklists/BSCS-ST/123',
  'checklist-BSA-123': '/checklists/BSA/123',
  'not-found': '/checklists/BSCS-ST/99',
  courses: '/courses?limit=200',
  'course-CCPROG2': '/courses/CCPROG2',
  'course-CSMATH1': '/courses/CSMATH1',
  'course-FDNACCT': '/courses/FDNACCT',
};
const get = async (url) => {
  const response = await fetch(url);
  if (!response.ok && response.status !== 404) throw new Error(`${url} answered ${response.status}`);
  return response.text();
};
await Promise.all([
  ...Object.entries(FILES).map(async ([name, path]) => writeFileSync(`tests/contracts/${name}.json`, `${JSON.stringify(JSON.parse(await get(API + path)), null, 2)}\n`)),
  get(ALL).then((text) => writeFileSync('tests/contracts/all-checklists.json.gz', gzipSync(text, { level: 9 }))),
]);
console.log(`Saved ${Object.keys(FILES).length + 1} files in tests/contracts`);
