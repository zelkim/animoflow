import { useEffect, useState } from 'react';
import { AppHeader, AppShell, Box, Button, DataRegion, Dialog, EmptyState, FileButton, Grid, Heading, IconButton, Link, Notice, Panel, Skeleton, Stack, Text } from '@/design-system';
import { plural } from '@/shared/format';
import { LINKS, versionPath } from '@/shared/navigation';
import { fromFile } from '../model/share';
import { listVersions, removeVersion, saveVersion } from '../model/storage';
import type { Version } from '../model/version';

const MAX_FILE = 500_000;
const day = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' });
const named = (v: Version) => v.name || 'Untitled version';

export function VersionsPage() {
  const [found, setFound] = useState<ReturnType<typeof listVersions> | null>(null);
  const [deleting, setDeleting] = useState<Version | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const refresh = () => setFound(listVersions());
  useEffect(refresh, []);

  const open = async (file: File) => {
    const version = file.size <= MAX_FILE ? fromFile(await file.text()) : null;
    if (!version) setProblem('This file is not an animoflow version');
    else if (!saveVersion({ ...version, updatedAt: new Date().toISOString() })) setProblem('The file could not be saved on this device');
    else window.location.assign(versionPath(version.id));
  };
  const remove = () => {
    if (deleting) removeVersion(deleting.id);
    setDeleting(null);
    refresh();
  };

  return (
    <AppShell header={<AppHeader links={LINKS} current="/mine" />}>
      <Box padding="lg">
        <Stack gap="lg">
          <Stack gap="sm">
            <Heading level={1}>My versions</Heading>
            <Text tone="muted">Your own copies of a flowchart, kept only on this device. Clearing your browser's data deletes them, so save the ones you care about to a file.</Text>
          </Stack>
          <Stack direction="row"><FileButton accept=".json,application/json" onFile={open}>Open a file</FileButton></Stack>
          {problem && <Notice tone="danger" title={problem}>Pick a file that was made with Share, then Save to a file.</Notice>}
          {found && found.unreadable > 0 && <Notice tone="warning" title={`${plural(found.unreadable, 'version', 'versions')} could not be read`}>The stored data is damaged. It was left as it is.</Notice>}
          <DataRegion
            label="Versions on this device"
            data={found?.versions ?? null}
            onRetry={refresh}
            skeleton={<Skeleton shape="row" count={3} />}
            empty={<EmptyState reason="first-use" icon="layers" title="No versions yet" body="Open the flowchart of your program and choose Make my own." action={{ label: 'Pick a program', onClick: () => window.location.assign('/') }} />}
          >
            {(versions) => <Grid as="ul">{versions.map((v) => <Box key={v.id} as="li"><Card version={v} onDelete={() => setDeleting(v)} /></Box>)}</Grid>}
          </DataRegion>
        </Stack>
      </Box>
      <Dialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={`Delete ${deleting ? named(deleting) : 'this version'}?`}
        description="Its colors, notes and moves are gone for good. Links you already shared keep working."
        actions={<><Button onClick={() => setDeleting(null)}>Keep it</Button><Button variant="danger" onClick={remove}>Delete version</Button></>}
      />
    </AppShell>
  );
}

function Card({ version, onDelete }: { version: Version; onDelete: () => void }) {
  return (
    <Panel title={named(version)} actions={<IconButton icon="trash" size="sm" label={`Delete ${named(version)}`} onClick={onDelete} />}>
      <Stack gap="sm">
        <Text tone="muted">{`${version.program}, ID ${version.batchId}. ${plural(Object.keys(version.changes).length, 'course', 'courses')} changed, last on ${day.format(new Date(version.updatedAt))}.`}</Text>
        <Text><Link href={versionPath(version.id)}>{`Open ${named(version)}`}</Link></Text>
      </Stack>
    </Panel>
  );
}
