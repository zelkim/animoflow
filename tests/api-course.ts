import type { ApiCourse } from '../src/shared/animoapi';

interface Variant {
  title?: string;
  units?: number | null;
  unitType?: string;
  pre?: string[];
  softPre?: string[];
  coreq?: string[];
  preNotes?: string;
  checklistCount?: number;
  sharesUnitsWith?: string[];
  usedBy: { program: string; batchIds: string[]; terms?: { year: number; term: number }[] }[];
}
/** A course as animoAPI answers it. What animoAPI sums up over all checklists is summed up here the same way. */
export function apiCourse(variants: Variant[], more: object = {}): ApiCourse {
  const ids = (usedBy: Variant['usedBy']) => [...new Set(usedBy.flatMap((u) => u.batchIds))].sort();
  const used = variants.flatMap((v) => v.usedBy);
  const names = [...new Set(variants.map((v) => v.title ?? 'Name'))].map((title) => ({ title, batchIds: ids(variants.filter((v) => (v.title ?? 'Name') === title).flatMap((v) => v.usedBy)) }));
  names.sort((a, b) => Number(b.batchIds.at(-1)) - Number(a.batchIds.at(-1)));
  const newest = variants.toSorted((a, b) => Number(ids(b.usedBy).at(-1)) - Number(ids(a.usedBy).at(-1))).find((v) => v.units !== null);
  return {
    code: 'X', units: newest ? (newest.units ?? 3) : null, unitType: newest ? (newest.unitType ?? 'academic') : null, title: names[0]?.title ?? '', titles: names,
    firstSeen: { batchId: ids(used)[0] ?? '' }, lastSeen: { batchId: ids(used).at(-1) ?? '' },
    programs: [...new Set(used.map((u) => u.program))].map((program) => ({ program, programName: `Bachelor of Science in ${program}`, college: 'CCS', batchIds: ids(used.filter((u) => u.program === program)) })),
    formerCodes: [], laterCodes: [], relatedCodes: [], requiredBy: [], requires: [], allUnits: [],
    variants: variants.map((v) => ({ title: 'Name', units: 3, unitType: 'academic', pre: [], softPre: [], coreq: [], preNotes: '', checklistCount: ids(v.usedBy).length, sharesUnitsWith: [], ...v, usedBy: v.usedBy.map((u) => ({ terms: [], ...u })) })),
    ...more,
  } as unknown as ApiCourse;
}
