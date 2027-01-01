const number = new Intl.NumberFormat('en-US');

/** 0 → "No courses", 1 → "1 course", 2 → "2 courses". */
export function plural(count: number, one: string, many: string) {
  if (count === 0) return `No ${many}`;
  return `${number.format(count)} ${count === 1 ? one : many}`;
}

const known = (units: number | null): units is number => units !== null && Number.isFinite(units);

/** Units as printed on a flowchart. Non-academic units go in parentheses. */
export function formatUnits(units: number | null, nonAcademic = false) {
  if (!known(units)) return 'not set';
  return nonAcademic ? `(${units})` : String(units);
}

/** Units as a screen reader should say them. */
export function describeUnits(units: number | null, nonAcademic = false) {
  if (!known(units)) return 'units not set';
  return `${units} ${nonAcademic ? 'non-academic ' : ''}${units === 1 ? 'unit' : 'units'}`;
}

const unit = (units: number) => (units === 1 ? 'unit' : 'units');

/** The units of a term as printed on a flowchart: 17(3) is 17 academic and 3 non-academic. */
export function formatTotal(academic: number, nonAcademic: number) {
  if (!nonAcademic) return plural(academic, 'unit', 'units');
  return `${academic || ''}(${nonAcademic}) ${unit(academic || nonAcademic)}`;
}
/** The same, as a screen reader should say it. */
export function describeTotal(academic: number, nonAcademic: number) {
  if (!nonAcademic) return plural(academic, 'unit', 'units');
  const extra = `${nonAcademic} non-academic ${unit(nonAcademic)}`;
  return academic ? `${plural(academic, 'unit', 'units')}, plus ${extra}` : extra;
}

/** 119, 120, 121, 123 → "119–121, 123" */
export function formatIds(ids: readonly string[]) {
  const runs: number[][] = [];
  for (const n of ids.map(Number).sort((a, b) => a - b)) {
    const run = runs.at(-1);
    if (run && run.at(-1) === n - 1) run.push(n);
    else runs.push([n]);
  }
  return runs.map((run) => (run.length > 1 ? `${run[0]}–${run.at(-1)}` : `${run[0]}`)).join(', ');
}
