/** The links in the header of every page. On phones they are a bar at the bottom, which has room for four. */
export const LINKS = [
  { label: 'Programs', href: '/', icon: 'graduation-cap' },
  { label: 'Courses', href: '/courses', icon: 'book-open' },
  { label: 'My Flowcharts', href: '/mine', icon: 'flow' },
  // Left out for now. The feature still works: "Suggest a correction" on a flowchart leads to it.
  // { label: 'Submit', href: '/submit', icon: 'upload' },
  // The component gallery is for us, so the real site does not link to it.
  ...(import.meta.env.DEV ? [{ label: 'Design', href: '/design', icon: 'brush' } as const] : []),
] as const;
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
export const coursePath = (code: string) => `/course?${query({ code })}`;
export const PRIVACY = '/privacy';
/** Starts from a submission sent before, such as a declined one. */
export const againPath = (submission: string) => `/submit/edit?${query({ again: submission })}`;
export const sendPath = (draft: string) => `/submit/send?${query({ draft })}`;
export const reviewPath = (submission: string) => `/review/one?${query({ id: submission })}`;
