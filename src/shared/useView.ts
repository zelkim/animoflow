import { useState } from 'react';

const PARAM = 'view';
const CHECKLIST = 'checklist';

/** The same address with the view that is open now, for a page that changes its own address. */
export function keepView(path: string) {
  const open = new URLSearchParams(window.location.search).get(PARAM);
  return open === CHECKLIST ? `${path}&${PARAM}=${CHECKLIST}` : path;
}

/** Flowchart or checklist. In the address, so a reload or a link opens the same one. */
export function useView() {
  const [view, setView] = useState(() => (new URLSearchParams(window.location.search).get(PARAM) === CHECKLIST ? CHECKLIST : 'flowchart'));
  const open = (next: string) => {
    const url = new URL(window.location.href);
    if (next === CHECKLIST) url.searchParams.set(PARAM, CHECKLIST);
    else url.searchParams.delete(PARAM);
    window.history.replaceState(null, '', url);
    setView(next);
  };
  return [view, open] as const;
}
