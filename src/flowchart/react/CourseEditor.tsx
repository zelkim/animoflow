import { useState, type ReactNode } from 'react';
import { Button, Field, IconButton, Section, Select, Stack, Text } from '@/design-system';
import { codeProblem, parseUnits, relate, removeCourse, renameCourse, setTerm, unrelate, updateCourse, type Course, type Editable, type Relation } from '../engine';
import { CommitField } from './CommitField';

const RELATIONS: { value: Relation; label: string }[] = [
  { value: 'pre', label: 'Pass first' },
  { value: 'softPre', label: 'Take first, passing is not needed' },
  { value: 'coreq', label: 'Take together with' },
  { value: 'sharesUnitsWith', label: 'Choose one of these' },
];
const KINDS = [{ value: 'academic', label: 'Academic' }, { value: 'non-academic', label: 'Non-academic' }, { value: 'optional', label: 'Optional, not in the total' }];
const YEARS = 7;
const TERMS = Array.from({ length: YEARS * 3 }, (_, i) => ({ value: `${Math.floor(i / 3) + 1}-${(i % 3) + 1}`, label: `Year ${Math.floor(i / 3) + 1}, Term ${(i % 3) + 1}` }));
const NONE = 'none';
const toTerm = (value: string) => {
  const [year = 1, term = 1] = value.split('-').map(Number);
  return value === NONE ? null : { year, term };
};

export interface CourseEditorProps<T extends Editable> {
  draft: T;
  course: Course;
  change: (edit: (draft: T) => T, label?: string) => void;
  /** How to rename and remove, when more than the courses has to follow. */
  rename?: (draft: T, code: string, to: string) => T;
  remove?: (draft: T, code: string) => T;
  /** Above the fields. */
  children?: ReactNode;
  /** The course has a new code. */
  onRename: (code: string) => void;
  onClose: () => void;
}

/** Everything the checklist prints about one course. */
export function CourseEditor<T extends Editable>({ draft, course, change, rename = renameCourse, remove = removeCourse, children, onRename, onClose }: CourseEditorProps<T>) {
  const [relation, setRelation] = useState<Relation>('pre');
  const { code } = course;
  const term = (copy: 0 | 1) => (course.terms[copy] ? `${course.terms[copy].year}-${course.terms[copy].term}` : NONE);
  const others = draft.courses.filter((c) => c.code !== code && !course[relation].includes(c.code)).toSorted((a, b) => a.code.localeCompare(b.code));

  return (
    <Section title={code} description={course.title || 'No title yet'} actions={<IconButton icon="x" label="Close details" size="sm" onClick={onClose} />}>
      <Stack gap="md">
        {children}
        <CommitField
          label="Course code"
          value={code}
          maxLength={30}
          hint="Arrows follow when you change it."
          validate={(text) => codeProblem(draft, code, text)}
          onCommit={(text) => {
            change((d) => rename(d, code, text));
            onRename(text.trim().toUpperCase());
          }}
        />
        <Field label="Title" value={course.title} maxLength={200} hint="As printed on the checklist" onChange={(title) => change((d) => updateCourse(d, code, { title }), `title ${code}`)} />
        <CommitField
          label="Units"
          value={course.units === null ? '' : String(course.units)}
          hint="Leave empty if the checklist prints none."
          validate={(text) => (parseUnits(text) === undefined ? 'Use a number from 0 to 30.' : null)}
          onCommit={(text) => change((d) => updateCourse(d, code, { units: parseUnits(text) ?? null }))}
        />
        <Select label="Kind of units" value={course.unitType} options={KINDS} onChange={(unitType) => change((d) => updateCourse(d, code, { unitType: unitType as Course['unitType'] }))} />
        <Select label="Term" value={term(0)} options={[...TERMS, { value: NONE, label: 'No fixed term, such as an elective' }]} onChange={(to) => change((d) => setTerm(d, code, 0, toTerm(to)))} />
        {course.terms.length > 0 && (
          <Select label="Also in" value={term(1)} options={[{ value: NONE, label: 'No other term' }, ...TERMS.filter((t) => t.value !== term(0))]} onChange={(to) => change((d) => setTerm(d, code, 1, toTerm(to)))} />
        )}
        {RELATIONS.filter((r) => course[r.value].length).map((r) => (
          <Stack key={r.value} gap="xs">
            <Text size="xs" tone="muted">{r.label}</Text>
            <Stack as="ul" gap="xs">
              {course[r.value].map((other) => (
                <Stack key={other} as="li" direction="row" gap="sm" align="center">
                  <IconButton icon="x" size="sm" label={`Remove ${other}`} onClick={() => change((d) => unrelate(d, code, r.value, other))} />
                  <Text as="span" weight="medium">{other}</Text>
                </Stack>
              ))}
            </Stack>
          </Stack>
        ))}
        <Select label="Add as" value={relation} options={RELATIONS} onChange={(r) => setRelation(r as Relation)} />
        <Select label="Course to add" value={null} options={others.map((c) => ({ value: c.code, label: c.title ? `${c.code}, ${c.title}` : c.code }))} onChange={(other) => change((d) => relate(d, code, relation, other))} />
        <Field label="Other requirements" multiline maxLength={300} value={course.preNotes} onChange={(preNotes) => change((d) => updateCourse(d, code, { preNotes }), `notes ${code}`)} />
        <Stack direction="row">
          <Button
            size="sm"
            variant="danger"
            icon="trash"
            onClick={() => {
              onClose();
              change((d) => remove(d, code));
            }}
          >
            Remove this course
          </Button>
        </Stack>
      </Stack>
    </Section>
  );
}
