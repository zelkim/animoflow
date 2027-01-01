import { useEffect, useMemo, useState } from 'react';
import { AppHeader, AppShell, Button, Dialog, EmptyState, Field, IconButton, Notice, Section, Stack, Text, Tooltip } from '@/design-system';
import type { Scene } from '@/flowchart/engine';
import { CourseDetails, Overview, Workspace } from '@/flowchart/react';
import { plural } from '@/shared/format';
import { LINKS, versionPath } from '@/shared/navigation';
import { keepView } from '@/shared/useView';
import { useUndoKey } from '@/shared/useSaved';
import { marksOf } from '../model/marks';
import { readVersion, removeVersion } from '../model/storage';
import { useVersion, type Saved } from '../model/useVersion';
import { movesOf, newVersion, unusedChanges, withChange, withName, type Version } from '../model/version';
import { EditPanel } from './EditPanel';
import { gradeColumn } from './Grades';
import { ShareDialog } from './ShareDialog';

const header = <AppHeader links={LINKS} current="/mine" />;

/** A saved version by its id, or a new one for a program and ID number. */
function wanted(search: string): Version | null {
  const params = new URLSearchParams(search);
  const [program, id] = [params.get('program'), params.get('id')];
  if (program && /^\d{1,4}$/.test(id ?? '')) return newVersion(program, id ?? '');
  return readVersion(params.get('version') ?? '');
}

export function EditorPage() {
  // Undefined until the browser can look, null when there is no such version.
  const [version, setVersion] = useState<Version | null | undefined>(undefined);
  useEffect(() => setVersion(wanted(window.location.search)), []);

  if (version === undefined) return <AppShell header={header}>{null}</AppShell>;
  if (version === null)
    return (
      <AppShell header={header}>
        <EmptyState reason="first-use" icon="layers" title="No such version" body="Versions are kept on the device they were made on. It may have been deleted, or made on another one." action={{ label: 'See my flowcharts', onClick: () => window.location.assign('/mine') }} />
      </AppShell>
    );
  return <Editor start={version} />;
}

function Editor({ start }: { start: Version }) {
  const { version, saved, change, undo, canUndo } = useVersion(start, {
    // Nothing is stored for a version that was only looked at. Once it is, reloading must bring it back.
    onFirstSave: (v) => window.history.replaceState(null, '', keepView(versionPath(v.id))),
  });
  const [sharing, setSharing] = useState(false);
  const moves = useMemo(() => movesOf(version), [version]);
  const marks = useMemo(() => marksOf(version), [version]);

  useUndoKey(undo);

  return (
    <>
      <Workspace
        header={header}
        title={version.name || 'Untitled flowchart'}
        program={version.program}
        id={version.batchId}
        moves={moves}
        marks={marks}
        onMove={(box, at) => change((v) => withChange(v, box.key, { at }))}
        extra={(scene) => gradeColumn(scene, version, (key, grade) => change((v) => withChange(v, key, { grade })))}
        tools={
          <>
            <Button size="sm" icon="share" onClick={() => setSharing(true)}>Share</Button>
            <Tooltip text="Undo"><IconButton icon="undo" label="Undo" disabled={!canUndo} onClick={undo} /></Tooltip>
          </>
        }
        sideLabel="About this version"
        side={({ scene, picked, select }) => (
          <Stack gap="lg">
            {saved === 'failed' && <Notice tone="danger" title="This version could not be saved">Your browser is out of room or blocks storage. Use Share, then Save to a file, to keep your work.</Notice>}
            {picked && scene ? (
              <CourseDetails details={picked} onSelect={select}><EditPanel key={picked.box.id} scene={scene} details={picked} version={version} change={change} /></CourseDetails>
            ) : (
              <>
                <Field label="Name" value={version.name} maxLength={60} hint={status(saved)} onChange={(name) => change((v) => withName(v, name), 'name')} />
                <Text tone="muted">{`Based on ${version.program}, ID ${version.batchId}. Pick a course to color it, add a note or a grade, or move it to another term. With a mouse, you can also drag it.`}</Text>
                {scene && <Checks scene={scene} version={version} />}
                {scene && <Overview scene={scene} />}
                {version.updatedAt && <DangerZone version={version} />}
              </>
            )}
          </Stack>
        )}
      />
      <ShareDialog version={version} open={sharing} onClose={() => setSharing(false)} />
    </>
  );
}

const status = (saved: Saved) => ({ unchanged: 'Saved on this device once you change something', saved: 'Saved on this device', failed: 'Not saved' })[saved];

/** What a student should know about their own plan. */
function Checks({ scene, version }: { scene: Scene; version: Version }) {
  const moved = new Set(scene.boxes.filter((b) => b.moved).map((b) => b.id));
  const clashes = scene.lines.filter((l) => l.direction !== 'forward' && (moved.has(l.from) || moved.has(l.to))).length;
  const unused = unusedChanges(version, scene);
  return (
    <>
      {clashes > 0 && <Notice tone="warning" title={`${plural(clashes, 'prerequisite is', 'prerequisites are')} out of order`}>The orange arrows show where a course comes before something it needs.</Notice>}
      {unused.length > 0 && <Notice title={`${plural(unused.length, 'change has', 'changes have')} no course to go with`}>{`The checklist no longer schedules ${unused.join(', ')}. Your changes are kept in case it does again.`}</Notice>}
    </>
  );
}

function DangerZone({ version }: { version: Version }) {
  const [asking, setAsking] = useState(false);
  const remove = () => {
    removeVersion(version.id);
    window.location.assign('/mine');
  };
  return (
    <Section title="Danger zone">
      <Stack gap="sm" align="start">
        <Text tone="muted">It is only on this device, so deleting it cannot be undone.</Text>
        <Button variant="danger" size="sm" icon="trash" onClick={() => setAsking(true)}>Delete this flowchart</Button>
      </Stack>
      <Dialog
        open={asking}
        onClose={() => setAsking(false)}
        title={`Delete ${version.name || 'this flowchart'}?`}
        description="Its colors, notes, grades and moves are gone for good. Links you already shared keep working."
        actions={<><Button onClick={() => setAsking(false)}>Keep it</Button><Button variant="danger" onClick={remove}>Delete flowchart</Button></>}
      />
    </Section>
  );
}
