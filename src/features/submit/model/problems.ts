import { compare, findProblems, type Problem } from '@/flowchart/engine';
import { plural } from '@/shared/format';
import { parseDocument } from '@/shared/submission';
import type { Draft } from './draft';

/** What is wrong with the draft itself. */
export function draftProblems(draft: Draft): Problem[] {
  const problems = findProblems(draft.courses);
  if (draft.programName.trim().length < 3) problems.push({ code: null, text: 'The program has no name yet.' });
  if (!draft.college) problems.push({ code: null, text: 'Choose the college.' });
  if (!problems.length && !parseDocument(draft)) problems.push({ code: null, text: 'The program code or ID number is not possible. Start again with the right one.' });
  return problems;
}
/** Everything between a draft and sending it. */
export function sendProblems(draft: Draft): Problem[] {
  const same = draft.original !== null && !changeCount(draft);
  return [...draftProblems(draft), ...(same ? [{ code: null, text: 'Nothing is different from the current flowchart yet.' }] : [])];
}

const counts = (draft: Draft) => {
  const { added, removed, changed } = compare(draft.original ?? [], draft.courses);
  return [[added.length, 'added'], [changed.length, 'changed'], [removed.length, 'removed']] as const;
};
const changeCount = (draft: Draft) => counts(draft).reduce((sum, [n]) => sum + n, 0);

/** "2 courses added, 1 course changed" */
export function describeChanges(draft: Draft): string {
  return counts(draft).filter(([n]) => n > 0).map(([n, what]) => `${plural(n, 'course', 'courses')} ${what}`).join(', ') || 'No changes yet';
}
