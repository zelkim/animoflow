import { Box, Button, Icon, Notice, Section, Stack, Text } from '@/design-system';
import { plural } from '@/shared/format';
import type { Course, Scene } from '../engine';
import { ArrowSample } from './Arrow';
import { CanvasKeys } from './CanvasKeys';

/** What the side of a flowchart says while no course is picked: how to read it, and the options. */
export function Overview({ scene, onOption }: { scene: Scene; /** Given, options can be picked too. */ onOption?: (code: string) => void }) {
  const has = { soft: scene.lines.some((l) => l.kind === 'soft'), odd: scene.lines.some((l) => l.direction !== 'forward'), notes: scene.boxes.some((b) => b.course.preNotes || b.unlinked.length) };
  return (
    <Box>
      {scene.incomplete && <Notice tone="warning" title="The source is incomplete">Only part of this checklist could be read, so most courses have no term.</Notice>}
      <Section title="How to read it">
        <Stack gap="sm">
          <Key sample={<ArrowSample />}>Pass it first</Key>
          {has.soft && <Key sample={<ArrowSample soft />}>Take it first, passing is not needed</Key>}
          {has.odd && <Key sample={<ArrowSample odd />}>The prerequisite is in the same or a later term</Key>}
          {has.notes && <Key sample={<Text as="span" tone="warning"><Icon name="note" size="sm" /></Text>}>Has another requirement. Pick it to read it.</Key>}
          <Text tone="muted">Pick a course to see everything before and after it. Press Escape to let go.</Text>
          <CanvasKeys />
          <Text tone="muted">This is unofficial. Confirm with your college before you enlist.</Text>
        </Stack>
      </Section>
      {scene.options.length > 0 && (
        <Section title="Options" description={`${plural(scene.options.length, 'course', 'courses')} with no fixed term: electives, PE, and the choices behind codes such as LCC..01.`}>
          <Stack as="ul" gap="sm">{scene.options.map((c) => <Option key={c.code} course={c} onPick={onOption} />)}</Stack>
        </Section>
      )}
    </Box>
  );
}

function Key({ sample, children }: { sample: React.ReactNode; children: string }) {
  return <Stack direction="row" gap="sm" align="center">{sample}<Text>{children}</Text></Stack>;
}

function Option({ course, onPick }: { course: Course; onPick?: ((code: string) => void) | undefined }) {
  const needs = [...course.pre, ...course.softPre];
  return (
    <Stack as="li" gap="none">
      {onPick ? <Stack direction="row"><Button size="sm" onClick={() => onPick(course.code)}>{course.code}</Button></Stack> : <Text weight="medium">{course.code}</Text>}
      <Text size="xs" tone="muted">{course.title}{needs.length > 0 && `. Needs ${needs.join(', ')}`}{course.preNotes && `. ${course.preNotes}`}</Text>
    </Stack>
  );
}
