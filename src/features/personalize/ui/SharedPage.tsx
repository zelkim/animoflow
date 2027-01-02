import { useEffect, useMemo, useState } from 'react';
import { AppHeader, AppShell, Button, EmptyState, Notice, Stack, Text } from '@/design-system';
import { CourseDetails, Overview, Workspace } from '@/flowchart/react';
import { gradeName } from '@/shared/grades';
import { LINKS, versionPath } from '@/shared/navigation';
import { isBlank } from '../model/blank';
import { marksOf } from '../model/marks';
import { decodeVersion } from '../model/share';
import { saveVersion } from '../model/storage';
import { movesOf, type Version } from '../model/version';
import { gradeColumn } from './Grades';

const header = <AppHeader links={LINKS} current="" />;

export function SharedPage() {
  const [version, setVersion] = useState<Version | null | undefined>(undefined);
  useEffect(() => {
    const read = () => void decodeVersion(window.location.hash.slice(1)).then(setVersion);
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  if (version === undefined) return <AppShell header={header}>{null}</AppShell>;
  if (version === null)
    return (
      <AppShell header={header}>
        <EmptyState reason="first-use" icon="share" title="This link is damaged" body="Part of it is missing, often because a chat app cut it. Ask for the link again, or for the file." action={{ label: 'Pick a program', onClick: () => window.location.assign('/') }} />
      </AppShell>
    );
  return <Shared key={version.id} version={version} />;
}

function Shared({ version }: { version: Version }) {
  const [refused, setRefused] = useState(false);
  const moves = useMemo(() => movesOf(version), [version]);
  const marks = useMemo(() => marksOf(version), [version]);
  const copy = () => {
    if (saveVersion({ ...version, updatedAt: new Date().toISOString() })) window.location.assign(versionPath(version.id));
    else setRefused(true);
  };
  return (
    <Workspace
      header={header}
      title={version.name || 'Untitled version'}
      program={version.program}
      id={version.batchId}
      own={isBlank(version) ? version : undefined}
      moves={moves}
      marks={marks}
      extra={(scene) => gradeColumn(scene, version)}
      tools={<Button size="sm" icon="copy" onClick={copy}>Save a copy</Button>}
      sideLabel="About this version"
      side={({ scene, picked, select }) => (
        <Stack gap="lg">
          {refused && <Notice tone="danger" title="The copy could not be saved">Your browser is out of room or blocks storage.</Notice>}
          {picked ? (
            <CourseDetails details={picked} onSelect={select}><Remark version={version} course={picked.box.key} /></CourseDetails>
          ) : (
            <>
              <Notice title="Someone shared this version">{isBlank(version) ? 'It is their own flowchart, not of any program.' : `It is their own plan for ${version.program}, ID ${version.batchId}, not an official flowchart.`}</Notice>
              {scene && <Overview scene={scene} />}
            </>
          )}
        </Stack>
      )}
    />
  );
}

function Remark({ version, course }: { version: Version; course: string }) {
  const { note, grade } = version.changes[course] ?? {};
  return (
    <>
      {note && <Stack gap="xs"><Text size="xs" tone="muted">Their note</Text><Text>{note}</Text></Stack>}
      {grade && <Stack gap="xs"><Text size="xs" tone="muted">Their grade</Text><Text>{gradeName(grade)}</Text></Stack>}
    </>
  );
}
