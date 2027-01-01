import '@testing-library/jest-dom/vitest';
import { cleanup, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { afterEach } from 'vitest';

afterEach(cleanup);

export function renderUi(ui: ReactElement) {
  const user = userEvent.setup();
  return { user, ...render(ui) };
}

/** A request the test finishes by hand, for loading and double-click cases. */
export function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

export { act, fireEvent, screen, within } from '@testing-library/react';
