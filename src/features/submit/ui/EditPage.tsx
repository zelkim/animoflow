import { useEffect, useMemo, useRef, useState } from 'react';
import { AppHeader, AppShell, Box, Button, CanvasPage, DataRegion, EmptyState, Field, IconButton, Notice, Select, Skeleton, Stack, Text, Tooltip } from '@/design-system';
import { layout, type Problem } from '@/flowchart/engine';
import { FlowCanvas, Overview, ZoomTools, type CanvasControls, CourseEditor } from '@/flowchart/react';
import { ApiError, getColleges } from '@/shared/animoapi';
import { collegeChoices } from '@/shared/colleges';
import { getFlowchart } from '@/shared/flowcharts';
import { plural } from '@/shared/format';
import { draftPath, LINKS, sendPath } from '@/shared/navigation';
import { getSubmission, ServerError } from '@/shared/submission';
import { useResource } from '@/shared/useResource';
import { useSaved, useUndoKey } from '@/shared/useSaved';
import { addCourse, moveCourse, newDraft, relate, type Draft } from '../model/draft';
import { describeChanges, draftProblems } from '../model/problems';
import { draftKey, readDraft, saveDraft } from '../model/storage';

const header = <AppHeader links={LINKS} current="/submit" />;
type Wanted = { program: string; id: string } | { again: string };

/** A draft on this device, a flowchart to correct, a submission to send again, or null when the address names nothing. */
function read(search: string): Draft | Wanted | null {
  const params = new URLSearchParams(search);
  const [program, id, again] = [params.get('program')?.trim(), params.get('id') ?? '', params.get('again')];
  if (again) return { again };
  if (program && /^\d{3}$/.test(id)) return { program, id };
  return readDraft(params.get('draft') ?? '');
}

/** The flowchart people see now, if there is one, is what a draft starts from and is compared with. */
async function begin(wanted: Wanted, signal: AbortSignal): Promise<Draft> {
  const sent = 'again' in wanted ? (await getSubmission(wanted.again, signal)).document : null;
  const [program, id] = 'again' in wanted ? [sent?.program ?? '', sent?.batchId ?? ''] : [wanted.program, wanted.id];
  const current = await getFlowchart(program, id, signal);
  const draft = newDraft(current.found ? current.value.program : program, id, current.found ? current.value : null);
  return sent ? { ...draft, ...sent, id: draft.id } : draft;
}

export function EditPage() {
  // The address is only known in the browser: undefined until then.
  const [start, setStart] = useState<Draft | Wanted | null | undefined>(undefined);
  useEffect(() => setStart(read(window.location.search)), []);

  if (start === undefined) return <AppShell header={header}>{null}</AppShell>;
  if (start === null)
    return (
      <AppShell header={header}>
        <EmptyState reason="first-use" icon="edit" title="No such draft" body="Drafts are kept on the device they were made on. It may have been sent or deleted." action={{ label: 'See my flowcharts', onClick: () => window.location.assign('/submit') }} />
      </AppShell>
    );
  return 'courses' in start ? <Editor start={start} /> : <Begin wanted={start} />;
}

function Begin({ wanted }: { wanted: Wanted }) {
  const { data, error, refreshing, retry } = useResource((signal) => begin(wanted, signal), JSON.stringify(wanted));
  if (data) return <Editor key={data.id} start={data} />;
  return (
    <AppShell header={header}>
      <Box padding="lg">
        <DataRegion
          label="Flowchart to edit"
          data={data}
          error={error && { what: 'The flowchart to start from could not be loaded', fault: error instanceof ApiError || error instanceof ServerError ? error.fault : 'us' }}
          refreshing={refreshing}
          onRetry={retry}
          skeleton={<Skeleton shape="course" count={24} />}
          empty={null}
        >
          {() => null}
        </DataRegion>
      </Box>
    </AppShell>
  );
}

function Editor({ start }: { start: Draft }) {
  const { value: draft, saved, change, undo, canUndo } = useSaved(start, {
    key: draftKey,
    save: saveDraft,
    read: readDraft,
    // Nothing is stored for a flowchart that was only looked at. Once it is, reloading must bring it back.
    onFirstSave: (d) => window.history.replaceState(null, '', draftPath(d.id)),
  });
  useUndoKey(undo);
  const canvas = useRef<CanvasControls>(null);
  const scene = useMemo(() => layout(draft, { editing: true }), [draft]);
  // `key` is the box key, which survives a move. `turn` goes up with each pick, so the fields of two courses never mix.
  const [picked, setPicked] = useState<{ key: string; turn: number } | null>(null);
  const pick = (key: string | null) => setPicked((now) => (key === null ? null : { key, turn: (now?.turn ?? 0) + 1 }));
  const box = scene.boxes.find((b) => b.key === picked?.key);
  const course = box?.course ?? draft.courses.find((c) => c.code === picked?.key);

  useEffect(() => {
    const letGo = (event: KeyboardEvent) => event.key === 'Escape' && setPicked(null);
    window.addEventListener('keydown', letGo);
    return () => window.removeEventListener('keydown', letGo);
  }, []);
  // A course picked in a list, or just added, can be anywhere on the chart.
  useEffect(() => {
    if (box) canvas.current?.show(box.id);
  }, [picked?.turn]);

  const add = () => {
    const { draft: next, code } = addCourse(draft);
    change(() => next);
    pick(code);
  };
  const send = () => {
    if (saveDraft({ ...draft, updatedAt: draft.updatedAt || new Date().toISOString() })) window.location.assign(sendPath(draft.id));
  };

  return (
    <AppShell header={header} fill>
      <CanvasPage
        title={`${draft.program}, ID ${draft.batchId}`}
        canvasLabel="Flowchart"
        tools={
          <>
            <Button size="sm" variant="primary" onClick={send}>Submit</Button>
            <Button size="sm" icon="plus" onClick={add}>Add a course</Button>
            <Tooltip text="Undo"><IconButton icon="undo" label="Undo" disabled={!canUndo} onClick={undo} /></Tooltip>
            <ZoomTools canvas={canvas} />
          </>
        }
        canvas={
          scene.boxes.length ? (
            <FlowCanvas
              scene={scene}
              selected={box?.id ?? null}
              onSelect={(id) => pick(scene.boxes.find((b) => b.id === id)?.key ?? null)}
              controls={canvas}
              onMove={(moved, to) => change((d) => moveCourse(d, moved.key, to))}
              onConnect={(from, to) => change((d) => relate(d, to.code, 'pre', from.code))}
            />
          ) : (
            <EmptyState reason="first-use" icon="flow" title={draft.courses.length ? 'No course has a term' : 'No courses yet'} body="Add the courses of the checklist one by one. Arrows and totals follow by themselves." action={{ label: 'Add a course', onClick: add }} />
          )
        }
        sideLabel="About this flowchart"
        side={
          <Stack gap="lg">
            {saved === 'failed' && <Notice tone="danger" title="This draft could not be saved">Your browser is out of room or blocks storage. Keep this page open until you have sent it.</Notice>}
            {course ? (
              <CourseEditor key={picked?.turn} draft={draft} course={course} change={change} onRename={(code) => setPicked((now) => now && { ...now, key: code })} onClose={() => pick(null)} />
            ) : (
              <About draft={draft} change={change} onPick={pick} saved={saved === 'saved'}>
                <Overview scene={scene} onOption={pick} />
              </About>
            )}
          </Stack>
        }
      />
    </AppShell>
  );
}

interface AboutProps {
  draft: Draft;
  change: (edit: (draft: Draft) => Draft, label?: string) => void;
  onPick: (code: string) => void;
  saved: boolean;
  children: React.ReactNode;
}
function About({ draft, change, onPick, saved, children }: AboutProps) {
  // Without the names, the codes still say enough to choose.
  const colleges = useResource(getColleges, 'colleges').data ?? [];
  return (
    <>
      <Field label="Program name" value={draft.programName} maxLength={200} hint="In full, such as Bachelor of Science in Accountancy" onChange={(programName) => change((d) => ({ ...d, programName }), 'program name')} />
      <Select label="College" value={draft.college || null} options={collegeChoices(colleges)} onChange={(college) => change((d) => ({ ...d, college }))} />
      <Stack gap="none">
        <Text>{describeChanges(draft)}</Text>
        <Text tone="muted">{saved ? 'Saved on this device' : 'Saved on this device once you change something'}</Text>
      </Stack>
      <Problems problems={draftProblems(draft)} onPick={onPick} />
      <Text tone="muted">Pick a course to edit it. With a mouse, drag a course to another term, or drag from the dot on its right side to draw an arrow. Rows arrange themselves.</Text>
      {children}
    </>
  );
}

export function Problems({ problems, onPick }: { problems: Problem[]; onPick?: (code: string) => void }) {
  if (!problems.length) return null;
  return (
    <Notice tone="warning" title={`${plural(problems.length, 'problem', 'problems')} to fix first`}>
      <Stack as="ul" gap="sm">
        {problems.map(({ code, text }) => (
          <Stack key={text} as="li" gap="xs" align="start">
            <Text as="span">{text}</Text>
            {code && onPick && <Button size="sm" onClick={() => onPick(code)}>{`Open ${code}`}</Button>}
          </Stack>
        ))}
      </Stack>
    </Notice>
  );
}
