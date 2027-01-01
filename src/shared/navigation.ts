/** The links in the header of every page. */
export const LINKS = [
  { label: 'Programs', href: '/' },
  { label: 'Design', href: '/design' },
];
export const flowchartPath = (program: string, id: string) => `/flowchart?program=${encodeURIComponent(program)}&id=${encodeURIComponent(id)}`;
