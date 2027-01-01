import { useEffect, useMemo, useRef, useState } from 'react';
import { AppHeader, AppShell, Box, CanvasPage, DataRegion, EmptyState, Icon, IconButton, Notice, Section, Select, Skeleton, Stack, Text, Tooltip } from '@/design-system';
import { layout, type Course, type Scene } from '@/flowchart/engine';
import { ArrowSample, FlowCanvas, type CanvasControls } from '@/flowchart/react';
import { ApiError, getChecklist, getPrograms } from '@/shared/animoapi';
import { plural } from '@/shared/format';
import { flowchartPath, LINKS } from '@/shared/navigation';
import { useResource } from '@/shared/useResource';
import { details } from '../model/details';
import { readRequest } from '../model/request';
import { CourseDetails } from './CourseDetails';

type Wanted = { program: string; id: string };
const header = <AppHeader links={LINKS} current="" />;
const goHome = () => window.location.assign('/');
const nothing = (body: string) => <EmptyState reason="first-use" title="No such flowchart" body={body} action={{ label: 'Pick a program', onClick: goHome }} />;

export function FlowchartPage() {
  // The address is only known in the browser: undefined until then, null when it names nothing.
  const [wanted, setWanted] = useState<Wanted | null | undefined>(undefined);
  useEffect(() => {
    const read = () => setWanted(readRequest(window.location.search));
    read();
    window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, []);

  if (wanted === undefined) return <AppShell header={header}>{null}</AppShell>;
  if (wanted === null) return <AppShell header={header}>{nothing('This address does not name a program and an ID number.')}</AppShell>;
  const openId = (id: string) => {
    window.history.pushState(null, '', flowchartPath(wanted.program, id));
    setWanted({ ...wanted, id });
  };
  return <Viewer key={`${wanted.program} ${wanted.id}`} {...wanted} onId={openId} />;
}

function Viewer({ program, id, onId }: Wanted & { onId: (id: string) => void }) {
  const chart = useResource((signal) => getChecklist(program, id, signal), `${program} ${id}`);
  const programs = useResource(getPrograms, 'programs');
  const [selected, setSelected] = useState<string | null>(null);
  const canvas = useRef<CanvasControls>(null);
  const scene = useMemo(() => (chart.data?.found ? layout(chart.data.value) : null), [chart.data]);

  useEffect(() => {
    const letGo = (event: KeyboardEvent) => event.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', letGo);
    return () => window.removeEventListener('keydown', letGo);
  }, []);

  if (chart.data && !chart.data.found) return <AppShell header={header}>{nothing(chart.data.message)}</AppShell>;

  // The ID list is a convenience. If it fails, the flowchart still works.
  const ids = programs.data?.find((p) => p.program === program)?.batchIds.toReversed() ?? [id];
  const picked = scene && selected ? details(scene, selected) : null;

  return (
    <AppShell header={header} fill>
      <CanvasPage
        title={`${program}, ID ${id}`}
        canvasLabel="Flowchart"
        tools={
          <>
            <Tooltip text="Zoom out"><IconButton icon="minus" label="Zoom out" onClick={() => canvas.current?.zoomOut()} /></Tooltip>
            <Tooltip text="Zoom in"><IconButton icon="plus" label="Zoom in" onClick={() => canvas.current?.zoomIn()} /></Tooltip>
            <Tooltip text="Fit to screen"><IconButton icon="fit" label="Fit to screen" onClick={() => canvas.current?.fit()} /></Tooltip>
          </>
        }
        canvas={
          <DataRegion
            fill
            label="Courses by term"
            data={scene}
            error={chart.error && { what: 'The flowchart could not be loaded', fault: chart.error instanceof ApiError ? chart.error.fault : 'us' }}
            refreshing={chart.refreshing}
            onRetry={chart.retry}
            skeleton={<Box padding="lg"><Skeleton shape="course" count={24} /></Box>}
            isEmpty={(s) => s.boxes.length === 0}
            empty={nothing('This checklist has no courses with a term, so there is nothing to draw.')}
          >
            {(s) => <FlowCanvas scene={s} selected={selected} onSelect={setSelected} controls={canvas} />}
          </DataRegion>
        }
        sideLabel="About this flowchart"
        side={
          <Stack gap="lg">
            {picked ? <CourseDetails details={picked} onSelect={setSelected} /> : <Select label="ID number" value={id} options={ids.map((n) => ({ value: n, label: `ID ${n}` }))} onChange={onId} />}
            {scene && !picked && <Overview scene={scene} />}
          </Stack>
        }
      />
    </AppShell>
  );
}

function Overview({ scene }: { scene: Scene }) {
  return (
    <Box>
      {scene.incomplete && <Notice tone="warning" title="The source is incomplete">Only part of this checklist could be read, so most courses have no term.</Notice>}
      <Section title="How to read it">
        <Stack gap="sm">
          <Stack direction="row" gap="sm" align="center"><ArrowSample /><Text>Pass it first</Text></Stack>
          <Stack direction="row" gap="sm" align="center"><ArrowSample soft /><Text>Take it first, passing is not needed</Text></Stack>
          <Stack direction="row" gap="sm" align="center"><Text as="span" tone="warning"><Icon name="note" size="sm" /></Text><Text>Has another requirement. Pick it to read it.</Text></Stack>
          <Text tone="muted">Pick a course to see everything before and after it. Press Escape to let go.</Text>
          <Text tone="muted">This is unofficial. Confirm with your college before you enlist.</Text>
        </Stack>
      </Section>
      {scene.options.length > 0 && (
        <Section title="Options" description={`${plural(scene.options.length, 'course', 'courses')} with no fixed term: electives, PE, and the choices behind codes such as LCC..01.`}>
          <Stack as="ul" gap="sm">{scene.options.map((c) => <Option key={c.code} course={c} />)}</Stack>
        </Section>
      )}
    </Box>
  );
}

function Option({ course }: { course: Course }) {
  const needs = [...course.pre, ...course.softPre];
  return (
    <Stack as="li" gap="none">
      <Text weight="medium">{course.code}</Text>
      <Text size="xs" tone="muted">{course.title}{needs.length > 0 && `. Needs ${needs.join(', ')}`}{course.preNotes && `. ${course.preNotes}`}</Text>
    </Stack>
  );
}
