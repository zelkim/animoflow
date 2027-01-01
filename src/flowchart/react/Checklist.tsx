import { Box, CourseTable, Grid, Section, Stack, Text, type CourseTableRow } from '@/design-system';
import { formatTotal } from '@/shared/format';
import { toChecklist, type ChecklistRow, type ChecklistTerm, type Scene } from '../engine';
import type { ReactNode } from 'react';
import type { PaperGrades } from '../document';
import type { Marks } from './to-react-flow';

/** One more column for every term, such as grades. */
export interface ChecklistExtra {
  title: string;
  cell: (row: ChecklistRow) => ReactNode;
  total: (year: number, term: number) => string;
  /** The same for a printed page, once there is any. */
  paper?: PaperGrades | undefined;
  /** Above the tables. */
  summary?: ReactNode;
}
export interface ChecklistProps {
  scene: Scene;
  selected: string | null;
  onSelect: (id: string | null) => void;
  marks?: Marks;
  extra?: ChecklistExtra | undefined;
}

/** The courses of a flowchart as a table per term, the way official documents list them. */
export function Checklist({ scene, selected, onSelect, marks = {}, extra }: ChecklistProps) {
  const table = toChecklist(scene);
  const toRow = ({ id, key, course, requisites }: ChecklistRow): CourseTableRow => ({
    id,
    code: course.code,
    title: course.title,
    units: course.units,
    nonAcademic: course.unitType === 'non-academic',
    requisites: [...requisites.map((r) => `${r.kind}: ${r.codes.join(', ')}`), course.preNotes].filter(Boolean).join('; '),
    color: marks[key]?.color ?? null,
    comment: marks[key]?.note ?? '',
  });
  const pick = (id: string) => onSelect(id === selected ? null : id);
  const extraFor = ({ year, term, rows }: ChecklistTerm) => {
    if (!extra) return {};
    const byId = new Map(rows.map((r) => [r.id, r]));
    const cell = (id: string) => {
      const row = byId.get(id);
      return row && extra.cell(row);
    };
    return { extra: { title: extra.title, cell, total: extra.total(year, term) } };
  };
  return (
    <Box>
      {extra?.summary}
      {table.years.map(({ year, academicYear, terms }) => (
        <Section key={year} title={`Year ${year}`} {...(academicYear && { description: academicYear })}>
          <Grid size="lg" gap="lg">
            {terms.map((t) => <CourseTable key={t.term} title={`Year ${t.year}, Term ${t.term}`} rows={t.rows.map(toRow)} total={formatTotal(t.units, t.nonAcademicUnits).replace(/ units?$/, '')} selected={selected} onSelect={pick} {...extraFor(t)} />)}
          </Grid>
        </Section>
      ))}
      {table.options.length > 0 && (
        <Section title="Options" description="Electives, PE, and the choices behind codes such as LCC..01.">
          <CourseTable title="No fixed term" rows={table.options.map(toRow)} />
        </Section>
      )}
      <Stack gap="sm">
        {table.years.length > 0 && <Text weight="semibold">{`${formatTotal(table.units, table.nonAcademicUnits)} in total`}</Text>}
        <Text tone="muted">h: pass it first. s: take it first, passing is not needed. c: take it together.</Text>
      </Stack>
    </Box>
  );
}
