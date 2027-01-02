const NAMES: Record<string, string> = {
  BAGCED: 'Education',
  CCS: 'Computer Studies',
  CLA: 'Liberal Arts',
  COL: 'Law',
  COS: 'Science',
  GCOE: 'Engineering',
  RVRCOB: 'Business',
  SOE: 'Economics',
};
export const COLLEGES = Object.keys(NAMES);
export const collegeChoices = (_known: readonly { college: string; shortName: string }[]): { value: string; label: string }[] => [];
/** CCS → "Computer Studies (CCS)" */
export const collegeName = (code: string) => (NAMES[code] ? `${NAMES[code]} (${code})` : code);
