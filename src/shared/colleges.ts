/** Colleges that animoAPI has no programs of yet, so it does not name them. */
const OWN: Record<string, string> = { COL: 'Law', GCOE: 'Engineering' };
/** The codes our server accepts. The others are animoAPI's: a test says so when it adds one. */
export const COLLEGES = ['BAGCED', 'CCS', 'CLA', 'CLTSOE', 'COL', 'COS', 'GCOE', 'RVRCOB'];

interface Named {
  college: string;
  shortName: string;
}
/** CCS → "Computer Studies (CCS)", or only the code while its name is not known. */
export function collegeTitle(code: string, known: readonly Named[]): string {
  const name = known.find((c) => c.college === code)?.shortName ?? OWN[code];
  return name ? `${name} (${code})` : code;
}
/** To choose from in a form. */
export const collegeChoices = (known: readonly Named[]) => COLLEGES.map((code) => ({ value: code, label: collegeTitle(code, known) }));
/** Adds the name of its college to each program. */
export const withCollegeTitles = <T extends { college: string }>(programs: readonly T[], known: readonly Named[]): (T & { collegeTitle?: string })[] =>
  known.length ? programs.map((p) => ({ ...p, collegeTitle: collegeTitle(p.college, known) })) : [...programs];
