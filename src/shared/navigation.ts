/** The links in the header of every page. */
export const LINKS = [
  { label: 'Programs', href: '/' },
  { label: 'My versions', href: '/mine' },
  { label: 'Design', href: '/design' },
];
const query = (values: Record<string, string>) => Object.entries(values).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
export const flowchartPath = (program: string, id: string) => `/flowchart?${query({ program, id })}`;
export const newVersionPath = (program: string, id: string) => `/mine/edit?${query({ program, id })}`;
export const versionPath = (version: string) => `/mine/edit?${query({ version })}`;
/** After #, so what a student wrote never reaches a server. */
export const sharedPath = (packed: string) => `/mine/shared#${packed}`;
