import { useEffect, useState } from 'react';
import { AppHeader, AppShell, Button, Link, Notice, Select, Stack, Text } from '@/design-system';
import { CourseDetails, NoFlowchart, Overview, Workspace } from '@/flowchart/react';
import { borrowingIds, closestId } from '@/shared/closest';
import { getAllPrograms, newestId } from '@/shared/flowcharts';
import { colorOfId } from '@/shared/id-color';
import { correctionPath, flowchartPath, LINKS, newVersionPath } from '@/shared/navigation';
import { rememberOpened } from '@/shared/recall';
import { useResource } from '@/shared/useResource';
import { keepView } from '@/shared/useView';
import { readRequest } from '../model/request';

type Wanted = { program: string; id: string };
const header = <AppHeader links={LINKS} current="" />;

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
  if (wanted === null) return <AppShell header={header}><NoFlowchart why="This address does not name a program and an ID number." /></AppShell>;
  const openId = (id: string) => {
    window.history.pushState(null, '', keepView(flowchartPath(wanted.program, id)));
    setWanted({ ...wanted, id });
  };
  return <Viewer key={`${wanted.program} ${wanted.id}`} {...wanted} onId={openId} />;
}

function Viewer({ program, id, onId }: Wanted & { onId: (id: string) => void }) {
  const programs = useResource(getAllPrograms, 'programs');
  // The ID list is a convenience. If it fails, the flowchart still works.
  const own = programs.data?.find((p) => p.program === program)?.batchIds ?? [id];
  const newest = newestId(programs.data ?? []);
  const ids = [...own, ...borrowingIds(own, newest)].sort((a, b) => Number(b) - Number(a));
  const caveat = (n: string) => {
    const from = closestId(own, n, newest);
    return from ? { caveat: `borrowed from ID ${from}` } : {};
  };
  return (
    <Workspace
      header={header}
      title={`${program}, ID ${id}`}
      program={program}
      id={id}
      tools={<Button size="sm" icon="edit" onClick={() => window.location.assign(newVersionPath(program, id))}>Make my own</Button>}
      onFound={() => rememberOpened({ program, id })}
      sideLabel="About this flowchart"
      side={({ scene, programName, submitted, picked, select }) =>
        picked ? (
          <CourseDetails details={picked} onSelect={select} />
        ) : (
          <Stack gap="lg">
            {programName && <Text weight="medium">{programName}</Text>}
            <Select label="ID number" value={id} options={ids.map((n) => ({ value: n, label: `ID ${n}`, color: colorOfId(n), ...caveat(n) }))} onChange={onId} />
            {submitted && <Notice title="Submitted by a student, reviewed">It replaces the flowchart read from the checklist, or fills in a missing one.</Notice>}
            {scene && <Overview scene={scene} />}
            <Text tone="muted">Something wrong or out of date? <Link href={correctionPath(program, id)}>Suggest a correction</Link></Text>
          </Stack>
        )
      }
    />
  );
}
