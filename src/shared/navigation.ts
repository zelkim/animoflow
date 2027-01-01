/** The links in the header of every page. */
export const LINKS = [
  { label: 'Programs', href: '/' },
  { label: 'Courses', href: '/courses' },
  { label: 'My Flowcharts', href: '/mine' },
  { label: 'Submit', href: '/submit' },
  { label: 'Design', href: '/design' },
];
const query = (values: Record<string, string>) => Object.entries(values).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
export const flowchartPath = (program: string, id: string) => `/flowchart?${query({ program, id })}`;
export const newVersionPath = (program: string, id: string) => `/mine/edit?${query({ program, id })}`;
export const newBlankPath = (program: string, id: string) => `/mine/edit?${query({ blank: program, id })}`;
export const versionPath = (version: string) => `/mine/edit?${query({ version })}`;
/** After #, so what a student wrote never reaches a server. */
export const sharedPath = (packed: string) => `/mine/shared#${packed}`;
export const correctionPath = (program: string, id: string) => `/submit/edit?${query({ program, id })}`;
export const draftPath = (draft: string) => `/submit/edit?${query({ draft })}`;
export const coursesPath = (search: string) => (search ? `/courses?${query({ q: search })}` : '/courses');
/** `place` keeps the program someone is looking at while they go from course to course. */
export const coursePath = (code: string, place?: { program: string; id: string } | null) => `/course?${query({ code, ...place })}`;
export const PRIVACY = '/privacy';
/** Starts from a submission sent before, such as a declined one. */
export const againPath = (submission: string) => `/submit/edit?${query({ again: submission })}`;
export const sendPath = (draft: string) => `/submit/send?${query({ draft })}`;
export const reviewPath = (submission: string) => `/review/one?${query({ id: submission })}`;
