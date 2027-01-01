import type { IconName } from '@/design-system';

// Chosen per subject, not per program: 203 programs are about 51 subjects. Studies of a country or region get
// a neutral icon on purpose, never one that stands for a people.

/** Programs by their code, without what is in brackets. */
const SINGLE: Partial<Record<IconName, string[]>> = {
  atom: ['BSE-SCIP'],
  baby: ['BECED', 'BECEDS'],
  'book-a': ['BSE-ENG'],
  'book-marked': ['ABLIM-LC'],
  'book-open': ['AB-LIM'],
  brain: ['AB-PSM', 'BS-PSYC'],
  'brain-circuit': ['AB-PAI'],
  briefcase: ['APC'],
  brush: ['BSIET-AD'],
  calculator: ['BSA'],
  'case-sensitive': ['ABELS'],
  'chart-column': ['MGT-BAS'],
  code: ['BSCS-ST'],
  cpu: ['BSCS-CSE'],
  database: ['BSIS'],
  dna: ['BSE-SCIB'],
  'file-chart-column': ['BSMA-BA'],
  'flask-conical': ['BSE-SCIC'],
  'gamepad-2': ['BSIET-GD'],
  globe: ['AB-ISA', 'AB-ISC', 'AB-ISE', 'AB-ISJ'],
  goal: ['MGT'],
  'heart-handshake': ['BHUMSRV'],
  landmark: ['FIN'],
  laptop: ['BSCS', 'BSMSCS'],
  'library-big': ['ABLIM-AP'],
  lightbulb: ['AB-PLM'],
  'lock-keyhole': ['BSINFSEC'],
  'map-pinned': ['AB-SEA'],
  megaphone: ['ADV'],
  'messages-square': ['AB-OCM'],
  network: ['BSCS-NIS'],
  newspaper: ['AB-PHM'],
  'pen-line': ['ABLIM-CW'],
  puzzle: ['IBS'],
  rocket: ['ENT'],
  scale: ['LGL'],
  'scroll-text': ['AB-HIM'],
  'server-cog': ['BSIT', 'BSIT-CBL'],
  sigma: ['BSE-MAT'],
  speech: ['AB-CAM'],
  sprout: ['AB-DSM'],
  target: ['MKT'],
  trophy: ['AB-SPM'],
  'users-round': ['AB-SOC'],
  vote: ['AB-POM'],
  workflow: ['AB-OSDM', 'SBMOSD'],
};
/** Double degrees by the first half of their code: PSM-BSA is Psychology and Accountancy. */
const FIRST_DEGREE: Partial<Record<IconName, string[]>> = {
  'book-marked': ['LCS'],
  'book-open': ['LIM'],
  brain: ['PSM'],
  globe: ['ISA', 'ISC', 'ISE', 'ISJ'],
  lightbulb: ['PLM'],
  'map-pinned': ['SEA'],
  'messages-square': ['OCM'],
  newspaper: ['PHM'],
  'pen-line': ['CRW'],
  'scroll-text': ['HIM'],
  speech: ['CAM'],
  sprout: ['DSM'],
  vote: ['POM'],
  workflow: ['OSD'],
};
const byCode = (icons: typeof SINGLE) => new Map(Object.entries(icons).flatMap(([icon, codes]) => codes.map((code): [string, IconName] => [code, icon as IconName])));
const [single, first] = [byCode(SINGLE), byCode(FIRST_DEGREE)];

export function iconOf(program: string): IconName {
  const code = program.replace(/ \(.*\)$/, '');
  return single.get(code) ?? first.get(code.split('-')[0] ?? '') ?? 'graduation-cap';
}

/** All eight colleges, also those animoAPI has no programs of yet. */
const COLLEGE: Record<string, IconName> = {
  BAGCED: 'school', CCS: 'monitor', CLA: 'library', COL: 'gavel', COS: 'microscope', GCOE: 'wrench', RVRCOB: 'building-2', SOE: 'trending-up',
};
export const collegeIcon = (college: string): IconName => COLLEGE[college] ?? 'graduation-cap';
