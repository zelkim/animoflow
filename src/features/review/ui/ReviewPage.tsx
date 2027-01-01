import { useEffect, useMemo, useRef, useState } from 'react';
import { AppHeader, AppShell, Badge, Box, Button, CanvasPage, DataRegion, Dialog, EmptyState, Field, FileView, Link, Notice, saveFile, Section, Skeleton, Stack, Text, type BadgeProps } from '@/design-system';
import { compare, fingerprint, layout, type Comparison, type Course } from '@/flowchart/engine';
import { CanvasKeys, FlowCanvas, ZoomTools, type CanvasControls, type Marks } from '@/flowchart/react';
import { getFlowchart } from '@/shared/flowcharts';
import { plural } from '@/shared/format';
import { LINKS } from '@/shared/navigation';
import { decide, getSubmission, NOTE_LIMIT, SOURCE_DAYS, sourcePath, STATUS, takeDown, type Detail, type Status } from '@/shared/submission';
import { useAccount } from '@/shared/useAccount';
import { useResource } from '@/shared/useResource';
import { Gate } from './Gate';

const header = <AppHeader links={LINKS} current="/review" />;
const TONE: Record<Status, NonNullable<BadgeProps['tone']>> = { waiting: 'neutral', approved: 'accent', declined: 'danger', withdrawn: 'neutral', replaced: 'neutral', taken_down: 'neutral' };

export function ReviewPage() {
  const account = useAccount();
  const [id, setId] = useState<string | null>(null);
  useEffect(() => setId(new URLSearchParams(window.location.search).get('id') ?? ''), []);
  // The gate fills the page like any other; a review fills the window.
  if (!account.user?.reviewer || id === null) return <AppShell header={header}><Gate account={account}>{null}</Gate></AppShell>;
  return <Review id={id} />;
}

/** The submission, and the flowchart people see now: null when there is none. */
async function load(id: string, signal: AbortSignal) {
  const submission = await getSubmission(id, signal);
  const now = await getFlowchart(submission.program, submission.batchId, signal);
  return { submission, current: now.found ? now.value.courses : null };
}

function Review({ id }: { id: string }) {
  const { data, error, refreshing, retry } = useResource((signal) => load(id, signal), id);
  const [view, setView] = useState<'source' | 'chart'>('source');
  const [selected, setSelected] = useState<string | null>(null);
  const canvas = useRef<CanvasControls>(null);
  const shown = data?.submission;
  const difference = useMemo(() => data && compare(data.current ?? [], data.submission.document.courses), [data]);
  const scene = useMemo(() => shown && layout(shown.document), [shown]);

  return (
    <AppShell header={header} fill>
      <CanvasPage
        title={shown ? `${shown.program}, ID ${shown.batchId}` : 'Submission'}
        canvasLabel={view === 'source' ? 'Source' : 'Flowchart'}
        tools={
          <>
            <Button size="sm" variant={view === 'source' ? 'secondary' : 'ghost'} aria-pressed={view === 'source'} onClick={() => setView('source')}>Source</Button>
            <Button size="sm" variant={view === 'chart' ? 'secondary' : 'ghost'} aria-pressed={view === 'chart'} onClick={() => setView('chart')}>Flowchart</Button>
            {view === 'chart' && <ZoomTools canvas={canvas} />}
          </>
        }
        canvas={
          <DataRegion
            fill
            label="Submission"
            data={data}
            error={error && { what: 'The submission could not be loaded', fault: 'us' }}
            refreshing={refreshing}
            onRetry={retry}
            skeleton={<Box padding="lg"><Skeleton shape="course" count={12} /></Box>}
            empty={null}
          >
            {({ submission }) =>
              view === 'source' && !submission.source.name ? (
                <EmptyState reason="all-done" icon="note" title="The source file was erased" body={`Files are kept for ${SOURCE_DAYS} days after a decision, or until the person deletes their account.`} />
              ) : view === 'source' ? (
                <FileView src={sourcePath(submission.id)} name={submission.source.name} type={submission.source.type} />
              ) : scene && difference ? (
                <FlowCanvas scene={scene} selected={selected} onSelect={setSelected} controls={canvas} marks={submission.status === 'waiting' ? marksOf(difference) : {}} />
              ) : null
            }
          </DataRegion>
        }
        sideLabel="About this submission"
        side={data && difference && <Side submission={data.submission} current={data.current} difference={difference} reload={retry} />}
      />
    </AppShell>
  );
}

/** Green for new, yellow for changed. What changed is in the note of the box. */
const marksOf = ({ added, changed }: Comparison): Marks => ({
  ...Object.fromEntries(added.map((c) => [c.code, { color: 'lime' as const, note: 'New' }])),
  ...Object.fromEntries(changed.map((c) => [c.code, { color: 'yellow' as const, note: c.changes.join('. ') }])),
});

interface SideProps {
  submission: Detail;
  current: Course[] | null;
  difference: Comparison;
  reload: () => Promise<void>;
}
function Side({ submission: s, current, difference: { added, removed, changed }, reload }: SideProps) {
  const [asking, setAsking] = useState<'decline' | 'takedown' | null>(null);
  const [reason, setReason] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const waiting = s.status === 'waiting';
  const moved = waiting && s.base !== (current ? fingerprint(current) : '');
  const act = async (action: () => Promise<unknown>) => {
    setProblem(null);
    await action().catch((e: unknown) => setProblem(e instanceof Error ? e.message : String(e)));
    setAsking(null);
    await reload();
  };
  const download = async () => {
    const now = await getFlowchart(s.program, s.batchId);
    if (now.found && now.value.submitted) {
      // Everything but our own mark is animoAPI's format.
      saveFile(`${s.program}-${s.batchId}.json`, `${JSON.stringify({ ...now.value, submitted: undefined }, null, 2)}\n`);
    } else setProblem('The published flowchart could not be loaded. Try again.');
  };

  return (
    <Stack gap="lg">
      <Stack gap="sm" align="start">
        <Badge tone={TONE[s.status]}>{STATUS[s.status]}</Badge>
        <Text weight="medium">{s.programName}</Text>
        <Stack gap="none">
          <Text size="xs" tone="muted">Sent by</Text>
          {s.submitter.email ? <><Text>{s.submitter.name}</Text><Text tone="muted">{s.submitter.email}</Text></> : <Text tone="muted">This person deleted their account</Text>}
        </Stack>
        {s.note && <Stack gap="none"><Text size="xs" tone="muted">Note</Text><Text>{s.note}</Text></Stack>}
        {s.reason && <Stack gap="none"><Text size="xs" tone="muted">Why it was declined</Text><Text>{s.reason}</Text></Stack>}
      </Stack>
      {problem && <Notice tone="danger" title="That did not go through">{problem}</Notice>}
      {moved && <Notice tone="warning" title="The flowchart changed since this was made">{current ? 'What you see below is compared with the one shown now. Check that it does not undo a newer correction.' : 'The one it corrected is not shown anymore.'}</Notice>}
      {waiting && (
        <Stack direction="row" gap="sm" wrap>
          <Button variant="primary" onClick={() => act(() => decide(s.id, { approve: true, reason: '' }))}>Approve</Button>
          <Button onClick={() => setAsking('decline')}>Decline</Button>
        </Stack>
      )}
      {s.status === 'approved' && (
        <Stack direction="row" gap="sm" wrap>
          <Button icon="download" onClick={download}>Download for animoAPI</Button>
          <Button onClick={() => setAsking('takedown')}>Take it down</Button>
        </Stack>
      )}
      {waiting && (
        <Box>
          {added.length > 0 && (
            <Section title="Added" description={plural(added.length, 'course', 'courses')}>
              <Stack as="ul" gap="sm">{added.map((c) => <Entry key={c.code} code={c.code} lines={[c.title, where(c), ...needs(c)]} />)}</Stack>
            </Section>
          )}
          {changed.length > 0 && (
            <Section title="Changed" description={plural(changed.length, 'course', 'courses')}>
              <Stack as="ul" gap="sm">{changed.map((c) => <Entry key={c.code} code={c.code} lines={c.changes} />)}</Stack>
            </Section>
          )}
          {removed.length > 0 && (
            <Section title="Removed" description={plural(removed.length, 'course', 'courses')}>
              <Stack as="ul" gap="sm">{removed.map((c) => <Entry key={c.code} code={c.code} lines={[c.title]} />)}</Stack>
            </Section>
          )}
          {!added.length && !changed.length && !removed.length && <EmptyState reason="all-done" icon="copy" title="Nothing is different" body="This is the same as the flowchart shown now." />}
        </Box>
      )}
      <Stack gap="none"><CanvasKeys /></Stack>
      <Text><Link href="/review">Back to the queue</Link></Text>

      <Dialog
        open={asking === 'decline'}
        onClose={() => setAsking(null)}
        title={`Decline ${s.program}, ID ${s.batchId}?`}
        description="The student reads your reason and can fix it and send it again."
        actions={<><Button onClick={() => setAsking(null)}>Keep it waiting</Button><Button variant="danger" disabled={!reason.trim()} onClick={() => act(() => decide(s.id, { approve: false, reason }))}>Decline</Button></>}
      >
        <Field label="Reason" multiline maxLength={NOTE_LIMIT} value={reason} onChange={setReason} />
      </Dialog>
      <Dialog
        open={asking === 'takedown'}
        onClose={() => setAsking(null)}
        title={`Take down ${s.program}, ID ${s.batchId}?`}
        description="Everyone sees the animoAPI flowchart again, or none if animoAPI has none."
        actions={<><Button onClick={() => setAsking(null)}>Keep it</Button><Button variant="danger" onClick={() => act(() => takeDown(s.id))}>Take it down</Button></>}
      />
    </Stack>
  );
}

const where = (c: Course) => `${c.units ?? 'No'} units, ${c.terms.map((t) => `Year ${t.year}, Term ${t.term}`).join(' and ') || 'no fixed term'}`;
const needs = (c: Course) => (c.pre.length ? [`Pass first: ${c.pre.join(', ')}`] : []);

function Entry({ code, lines }: { code: string; lines: string[] }) {
  return (
    <Stack as="li" gap="none">
      <Text weight="medium">{code}</Text>
      {lines.filter(Boolean).map((line) => <Text key={line} tone="muted">{line}</Text>)}
    </Stack>
  );
}
