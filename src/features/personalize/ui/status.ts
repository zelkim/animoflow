import type { Saved } from '../model/useVersion';

export const status = (saved: Saved) => ({ unchanged: 'Saved on this device once you change something', saved: 'Saved on this device', failed: 'Not saved' })[saved];
