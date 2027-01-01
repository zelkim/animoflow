import { Section, Select, Stack, Text } from '@/design-system';
import type { ChecklistExtra } from '@/flowchart/react';
import type { Scene } from '@/flowchart/engine';
import { GRADES, gradeName, type Grade } from '@/shared/grades';
import { audit, formatGpa, type Audit } from '../model/audit';
import { hasGrades, type Version } from '../model/version';

const NONE = '';
const options = [{ value: NONE, label: 'None', quiet: true }, ...GRADES.map((g) => ({ value: g, label: gradeName(g) }))];

export interface GradePickerProps {
  label: string;
  hideLabel?: boolean;
  grade: Grade | undefined;
  onChange: (grade: Grade | undefined) => void;
}
export function GradePicker({ label, hideLabel = false, grade, onChange }: GradePickerProps) {
  return <Select label={label} hideLabel={hideLabel} value={grade ?? NONE} options={options} onChange={(next) => onChange(GRADES.find((g) => g === next))} />;
}

/** The grade column of a checklist. Without `onGrade` the grades can only be read, and without any there is no column. */
export function gradeColumn(scene: Scene, version: Version, onGrade?: (key: string, grade: Grade | undefined) => void): ChecklistExtra | undefined {
  if (!onGrade && !hasGrades(version)) return undefined;
  const sums = audit(scene, version);
  return {
    title: 'Grade',
    cell: ({ key, course }) => {
      const grade = version.changes[key]?.grade;
      if (!onGrade) return grade && gradeName(grade);
      return <GradePicker label={`Grade for ${course.code}`} hideLabel grade={grade} onChange={(next) => onGrade(key, next)} />;
    },
    total: (year, term) => {
      const gpa = sums.terms[`${year}-${term}`];
      return gpa === undefined ? '' : formatGpa(gpa);
    },
    summary: <Summary sums={sums} />,
  };
}

function Summary({ sums: { passed, total, gpa } }: { sums: Audit }) {
  return (
    <Section title="Progress" description="An estimate from the grades entered here, not an official record.">
      <Stack gap="xs">
        <Stack direction="row" gap="md" wrap>
          <Text size="md" weight="semibold">{`${passed.units} of ${total.units} units passed`}</Text>
          {gpa !== null && <Text size="md" weight="semibold">{`GPA ${formatGpa(gpa)}`}</Text>}
        </Stack>
        {total.nonAcademicUnits > 0 && <Text tone="muted">{`Non-academic: ${passed.nonAcademicUnits} of ${total.nonAcademicUnits}`}</Text>}
      </Stack>
    </Section>
  );
}
