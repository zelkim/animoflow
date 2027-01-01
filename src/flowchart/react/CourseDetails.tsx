import type { ReactNode } from 'react';
import { Button, IconButton, Notice, Section, Stack, Text } from '@/design-system';
import type { Details, Related } from './details';

export interface CourseDetailsProps {
  details: Details;
  onSelect: (id: string | null) => void;
  /** What can be done with the course, above what is known about it. */
  children?: ReactNode;
}

export function CourseDetails({ details, onSelect, children }: CourseDetailsProps) {
  const { course, units, either, when, hard, soft, together, opens, warning } = details;
  const nothing = !hard.length && !soft.length && !together.length && !course.preNotes;
  return (
    <Section title={course.code} description={course.title} actions={<IconButton icon="x" label="Close details" size="sm" onClick={() => onSelect(null)} />}>
      <Stack gap="md">
        {children}
        <Stack gap="none">
          <Text>{when}</Text>
          <Text tone="muted">{units}</Text>
          {either && <Text tone="muted">{either}</Text>}
        </Stack>
        <Courses title="Pass first" items={hard} onSelect={onSelect} />
        <Courses title="Take first, passing is not needed" items={soft} onSelect={onSelect} />
        <Courses title="Take together with" items={together} onSelect={onSelect} />
        {course.preNotes && <Stack gap="xs"><Text size="xs" tone="muted">Also printed on the checklist</Text><Text>{course.preNotes}</Text></Stack>}
        {nothing && <Text tone="muted">No prerequisites.</Text>}
        <Courses title="Opens up" items={opens} onSelect={onSelect} />
        {warning && <Notice tone="warning" title={warning}>Ask your college which one to take first.</Notice>}
      </Stack>
    </Section>
  );
}

function Courses({ title, items, onSelect }: { title: string; items: Related[]; onSelect: (id: string) => void }) {
  if (!items.length) return null;
  return (
    <Stack gap="xs">
      <Text size="xs" tone="muted">{title}</Text>
      <Stack direction="row" gap="xs" wrap align="center">
        {items.map(({ code, id, why }) => (id ? <Button key={id} size="sm" onClick={() => onSelect(id)}>{code}</Button> : <Text key={code} as="span">{code} ({why})</Text>))}
      </Stack>
    </Stack>
  );
}
