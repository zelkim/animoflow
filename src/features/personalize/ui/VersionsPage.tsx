import { useEffect, useState } from 'react';
import { AppHeader, AppShell, Box, Button, DataRegion, EmptyState, FileButton, Grid, Heading, LinkCard, Notice, Popover, Skeleton, Stack, Text } from '@/design-system';
import { ProgramFinder } from '@/flowchart/react';
import { plural } from '@/shared/format';
import { LINKS, newVersionPath, versionPath } from '@/shared/navigation';
import { fromFile } from '../model/share';
import { listVersions, saveVersion } from '../model/storage';
import type { Version } from '../model/version';

const MAX_FILE = 500_000;
const day = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' });
const named = (v: Version) => v.name || 'Untitled flowchart';
const about = (v: Version) => `${v.program}, ID ${v.batchId}. ${plural(Object.keys(v.changes).length, 'course', 'courses')} changed, last on ${day.format(new Date(v.updatedAt))}.`;

export function VersionsPage() {
  const [found, setFound] = useState<ReturnType<typeof listVersions> | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const refresh = () => setFound(listVersions());
  useEffect(refresh, []);

  const open = async (file: File) => {
    const version = file.size <= MAX_FILE ? fromFile(await file.text()) : null;
    if (!version) setProblem('This file is not an animoflow version');
    else if (!saveVersion({ ...version, updatedAt: new Date().toISOString() })) setProblem('The file could not be saved on this device');
    else window.location.assign(versionPath(version.id));
  };
  return (
    <AppShell header={<AppHeader links={LINKS} current="/mine" />}>
      <Box padding="lg">
        <Stack gap="lg">
          <Stack gap="sm">
            <Heading level={1}>My Flowcharts</Heading>
            <Text tone="muted">Your own copies of a flowchart, kept only on this device. Clearing your browser's data deletes them, so save the ones you care about to a file.</Text>
          </Stack>
          <Stack direction="row"><Create onFile={open} /></Stack>
          {problem && <Notice tone="danger" title={problem}>Pick a file that was made with Share, then Save to a file.</Notice>}
          {found && found.unreadable > 0 && <Notice tone="warning" title={`${plural(found.unreadable, 'version', 'versions')} could not be read`}>The stored data is damaged. It was left as it is.</Notice>}
          <DataRegion
            label="Flowcharts on this device"
            data={found?.versions ?? null}
            onRetry={refresh}
            skeleton={<Skeleton shape="row" count={3} />}
            empty={<EmptyState reason="first-use" icon="layers" title="No flowcharts yet" body="Create one from your program, then color it, grade it and move courses around." action={{ label: 'Pick a program', onClick: () => window.location.assign('/') }} />}
          >
            {(versions) => <Grid as="ul">{versions.map((v) => <Box key={v.id} as="li"><LinkCard href={versionPath(v.id)} title={named(v)} detail={about(v)} /></Box>)}</Grid>}
          </DataRegion>
        </Stack>
      </Box>
    </AppShell>
  );
}

/** A small version of the Programs page. */
function Create({ onFile }: { onFile: (file: File) => unknown }) {
  return (
    <Popover title="New flowchart" size="lg" trigger={<Button variant="primary" icon="plus">Create</Button>}>
      {() => (
        <Stack gap="md">
          <ProgramFinder compact path={newVersionPath} />
          <FileButton accept=".json,application/json" onFile={onFile}>Open a saved file</FileButton>
        </Stack>
      )}
    </Popover>
  );
}
