import { useEffect, useState } from 'react';
import { AppHeader, AppShell, Box, Button, DataRegion, EmptyState, Field, FileButton, Grid, Heading, LinkCard, Notice, Popover, Skeleton, Stack, Text } from '@/design-system';
import { ProgramFinder } from '@/flowchart/react';
import { plural } from '@/shared/format';
import { LINKS, newBlankPath, newVersionPath, versionPath } from '@/shared/navigation';
import { recallId } from '@/shared/recall';
import { fromFile } from '../model/share';
import { listVersions, saveVersion } from '../model/storage';
import type { Version } from '../model/version';

const MAX_FILE = 500_000;
const day = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' });
const named = (v: Version) => v.name || 'Untitled flowchart';
const about = (v: Version) => (v.courses ? `ID ${v.batchId}. ${plural(v.courses.length, 'course', 'courses')}, last changed on ${day.format(new Date(v.updatedAt))}.` : `${v.program}, ID ${v.batchId}. ${plural(Object.keys(v.changes).length, 'course', 'courses')} changed, last on ${day.format(new Date(v.updatedAt))}.`);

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

/** A small version of the Programs page, or a blank start. */
function Create({ onFile }: { onFile: (file: File) => unknown }) {
  const [blank, setBlank] = useState(false);
  return (
    <Popover title="New flowchart" size="lg" trigger={<Button variant="primary" icon="plus">Create</Button>}>
      {() =>
        blank ? (
          <BlankForm onBack={() => setBlank(false)} />
        ) : (
          <Stack gap="md">
            <ProgramFinder compact path={newVersionPath} />
            <Stack direction="row" gap="sm" wrap>
              <Button icon="plus" onClick={() => setBlank(true)}>Start blank</Button>
              <FileButton accept=".json,application/json" onFile={onFile}>Open a saved file</FileButton>
            </Stack>
          </Stack>
        )
      }
    </Popover>
  );
}

const isId = (text: string) => /^\d{3}$/.test(text.trim());
function BlankForm({ onBack }: { onBack: () => void }) {
  const [program, setProgram] = useState('');
  const [id, setId] = useState(recallId);
  return (
    <Stack gap="md">
      <Field label="Program name" value={program} maxLength={60} hint="Any name, such as My shift to BSCS" validate={(text) => (text.trim() ? null : 'Give it a name.')} onChange={setProgram} />
      <Field label="ID number" value={id} maxLength={3} hint="School years are counted from it." validate={(text) => (isId(text) ? null : 'Use the three digits of an ID number, such as 125.')} onChange={setId} />
      <Stack direction="row" gap="sm" wrap>
        <Button variant="primary" disabled={!program.trim() || !isId(id)} onClick={() => window.location.assign(newBlankPath(program.trim(), id.trim()))}>Create flowchart</Button>
        <Button variant="ghost" onClick={onBack}>Back to search</Button>
      </Stack>
    </Stack>
  );
}
