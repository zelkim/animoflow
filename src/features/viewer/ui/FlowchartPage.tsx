import { useEffect, useState } from 'react';
import { AppHeader, AppShell, Button, Select, Stack, Text } from '@/design-system';
import { CourseDetails, NoFlowchart, Overview, Workspace } from '@/flowchart/react';
import { getPrograms } from '@/shared/animoapi';
import { flowchartPath, LINKS, newVersionPath } from '@/shared/navigation';
import { useResource } from '@/shared/useResource';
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
    window.history.pushState(null, '', flowchartPath(wanted.program, id));
    setWanted({ ...wanted, id });
  };
  return <Viewer key={`${wanted.program} ${wanted.id}`} {...wanted} onId={openId} />;
}

function Viewer({ program, id, onId }: Wanted & { onId: (id: string) => void }) {
  const programs = useResource(getPrograms, 'programs');
  // The ID list is a convenience. If it fails, the flowchart still works.
  const ids = programs.data?.find((p) => p.program === program)?.batchIds.toReversed() ?? [id];
  return (
    <Workspace
      header={header}
      title={`${program}, ID ${id}`}
      program={program}
      id={id}
      tools={<Button size="sm" icon="edit" onClick={() => window.location.assign(newVersionPath(program, id))}>Make my own</Button>}
      sideLabel="About this flowchart"
      side={({ scene, programName, picked, select }) =>
        picked ? (
          <CourseDetails details={picked} onSelect={select} />
        ) : (
          <Stack gap="lg">
            {programName && <Text weight="medium">{programName}</Text>}
            <Select label="ID number" value={id} options={ids.map((n) => ({ value: n, label: `ID ${n}` }))} onChange={onId} />
            {scene && <Overview scene={scene} />}
          </Stack>
        )
      }
    />
  );
}
