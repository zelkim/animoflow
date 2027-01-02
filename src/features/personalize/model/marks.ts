import type { Marks } from '@/flowchart/react';
import { statusColor } from '@/shared/grades';
import type { Version } from './version';

/** How every changed course looks. A grade colors its course, unless the student picked a color. */
export const marksOf = ({ changes }: Version): Marks =>
  Object.fromEntries(Object.entries(changes).flatMap(([key, { color, note, grade }]) => {
    const look = { ...(color ? { color } : grade ? { color: statusColor(grade), fromGrade: true } : {}), ...(note && { note }) };
    return Object.keys(look).length ? [[key, look]] : [];
  }));
