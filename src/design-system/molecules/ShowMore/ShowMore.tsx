import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../../atoms/Button';
import { cx } from '../../lib/cx';

const styles = {
  layout: { list: 'flex flex-col', grid: 'grid grid-fill-md', flow: 'flex flex-wrap gap-x-3 gap-y-2' },
};

export interface ShowMoreProps {
  items: readonly { key: string; content: ReactNode }[];
  /** How many are shown at first. */
  first: number;
  /** `list` one below the other, `grid` in columns, `flow` short texts side by side. */
  layout?: keyof typeof styles.layout;
  /** Space between items that are more than a line each. */
  apart?: boolean;
  /** Names the list for screen readers. */
  label?: string;
}

export function ShowMore({ items, first, layout = 'list', apart = false, label }: ShowMoreProps) {
  const [all, setAll] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  // The button is gone, so the keyboard goes on from the first new item.
  useEffect(() => {
    const next = all ? list.current?.children[first] : null;
    if (next instanceof HTMLElement) (next.querySelector<HTMLElement>('a[href], button') ?? next).focus();
  }, [all]);
  return (
    <div className={cx('flex min-w-0 flex-col items-start', apart ? 'gap-6' : 'gap-2')}>
      <ul ref={list} aria-label={label} className={cx('w-full min-w-0', styles.layout[layout], apart && 'gap-6')}>
        {(all ? items : items.slice(0, first)).map(({ key, content }, i) => <li key={key} tabIndex={i === first ? -1 : undefined} className="min-w-0 wrap-anywhere">{content}</li>)}
      </ul>
      {!all && items.length > first && <Button size="sm" onClick={() => setAll(true)}>{`View ${items.length - first} more`}</Button>}
    </div>
  );
}
