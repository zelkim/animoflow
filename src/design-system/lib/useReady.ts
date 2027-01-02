import { useSyncExternalStore } from 'react';

const never = () => () => {};
/** False until the page's JavaScript runs. The page arrives as HTML first, so until then a button that opens something would do nothing. */
export const useReady = () => useSyncExternalStore(never, () => true, () => false);
