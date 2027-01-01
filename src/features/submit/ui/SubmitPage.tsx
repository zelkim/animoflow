import { useEffect, useState } from 'react';
import { AppHeader, AppShell, Badge, Box, Button, DataRegion, Dialog, EmptyState, Field, Grid, Heading, IconButton, Link, Notice, Panel, Section, SignIn, Skeleton, Stack, Text, type BadgeProps } from '@/design-system';
import { againPath, correctionPath, draftPath, LINKS, PRIVACY } from '@/shared/navigation';
import { deleteAccount, getMine, STATUS, withdraw, type Status, type Summary } from '@/shared/submission';
import { useAccount } from '@/shared/useAccount';
import { useResource } from '@/shared/useResource';
import type { Draft } from '../model/draft';
import { describeChanges } from '../model/problems';
import { listDrafts, removeDraft } from '../model/storage';

const TONE: Record<Status, NonNullable<BadgeProps['tone']>> = { waiting: 'neutral', approved: 'accent', declined: 'danger', withdrawn: 'neutral', replaced: 'neutral', taken_down: 'neutral' };
const day = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' });
const named = (s: { program: string; batchId: string }) => `${s.program}, ID ${s.batchId}`;

export function SubmitPage() {
  const account = useAccount();
  const [deleted, setDeleted] = useState(false);
  return (
    <AppShell header={<AppHeader links={LINKS} current="/submit" />}>
      <Box padding="lg">
        <Stack gap="lg">
          <Stack gap="sm">
            <Heading level={1}>Submit a flowchart</Heading>
            <Text tone="muted">Add a program we do not have, or correct one that is wrong or out of date. A reviewer compares it with your source before everyone sees it.</Text>
            {account.user?.reviewer && <Text><Link href="/review">Open the review queue</Link></Text>}
          </Stack>
          <Start />
          <Drafts />
          <Section title="What you sent">
            <Stack gap="lg">
              <DataRegion label="Your account" data={account.me} error={account.error && { what: 'Your account could not be checked', fault: 'us' }} onRetry={account.retry} skeleton={<Skeleton shape="row" count={1} />} empty={null}>
                {() => <SignIn why="Sign in to see what you sent and how it is going. You can make a flowchart without an account." {...account.signIn} />}
              </DataRegion>
              {account.user && <Sent key={account.user.email} />}
            </Stack>
          </Section>
          {deleted && <Notice title="Your account is deleted">Everything that said who you are is erased. Drafts and your own versions are still on this device.</Notice>}
          {account.user && <DeleteAccount onDeleted={() => { setDeleted(true); return account.retry(); }} />}
        </Stack>
      </Box>
    </AppShell>
  );
}

function Start() {
  const [program, setProgram] = useState('');
  const [id, setId] = useState('');
  const idProblem = (text: string) => (/^\d{3}$/.test(text.trim()) ? null : 'Use the first three digits, such as 123.');
  const ready = program.trim().length > 1 && !idProblem(id);
  return (
    <Section title="Start" description="If we already have it, you start from that one. Otherwise you start with an empty one.">
      <Stack gap="md">
        <Grid size="md">
          <Field label="Program code" value={program} onChange={setProgram} placeholder="BSCS-ST" maxLength={40} hint="As the college writes it" />
          <Field label="ID number" value={id} onChange={setId} placeholder="123" validate={idProblem} hint="The first three digits" />
        </Grid>
        <Stack direction="row"><Button variant="primary" disabled={!ready} onClick={() => window.location.assign(correctionPath(program.trim(), id.trim()))}>Start</Button></Stack>
      </Stack>
    </Section>
  );
}

function Drafts() {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [deleting, setDeleting] = useState<Draft | null>(null);
  useEffect(() => setDrafts(listDrafts()), []);
  if (!drafts.length) return null;
  const remove = () => {
    if (deleting) removeDraft(deleting.id);
    setDeleting(null);
    setDrafts(listDrafts());
  };
  return (
    <Section title="Drafts on this device">
      <Grid as="ul">
        {drafts.map((d) => (
          <Box key={d.id} as="li">
            <Panel title={named(d)} actions={<IconButton icon="trash" size="sm" label={`Delete the draft of ${named(d)}`} onClick={() => setDeleting(d)} />}>
              <Stack gap="sm">
                <Text tone="muted">{`${describeChanges(d)}. Last changed on ${day.format(new Date(d.updatedAt))}.`}</Text>
                <Text><Link href={draftPath(d.id)}>{`Continue ${named(d)}`}</Link></Text>
              </Stack>
            </Panel>
          </Box>
        ))}
      </Grid>
      <Dialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        title={`Delete the draft of ${deleting ? named(deleting) : 'this flowchart'}?`}
        description="It is only on this device, so it is gone for good."
        actions={<><Button onClick={() => setDeleting(null)}>Keep it</Button><Button variant="danger" onClick={remove}>Delete draft</Button></>}
      />
    </Section>
  );
}

function Sent() {
  const { data, error, refreshing, retry } = useResource(getMine, 'mine');
  const [problem, setProblem] = useState<string | null>(null);
  const takeBack = async (s: Summary) => {
    setProblem(null);
    await withdraw(s.id).catch((e: unknown) => setProblem(e instanceof Error ? e.message : String(e)));
    await retry();
  };
  return (
    <Stack gap="md">
      {problem && <Notice tone="danger" title="It was not withdrawn">{problem}</Notice>}
      <DataRegion
        label="Flowcharts you sent"
        data={data}
        error={error && { what: 'What you sent could not be loaded', fault: 'us' }}
        refreshing={refreshing}
        onRetry={retry}
        skeleton={<Skeleton shape="row" count={3} />}
        empty={<EmptyState reason="all-done" icon="upload" title="Nothing sent yet" body="What you send shows up here, with what the reviewer decided." />}
      >
        {(items) => (
          <Grid as="ul">
            {items.map((s) => (
              <Box key={s.id} as="li">
                <Panel title={named(s)} actions={<Badge tone={TONE[s.status]}>{STATUS[s.status]}</Badge>}>
                  <Stack gap="sm" align="start">
                    <Text tone="muted">{`Sent on ${day.format(new Date(s.sentAt))}`}</Text>
                    {s.reason && <Text>{s.reason}</Text>}
                    {s.status === 'waiting' && <Button size="sm" onClick={() => takeBack(s)}>{`Withdraw ${named(s)}`}</Button>}
                    {(s.status === 'declined' || s.status === 'withdrawn') && <Text><Link href={againPath(s.id)}>{`Edit ${named(s)} and send it again`}</Link></Text>}
                  </Stack>
                </Panel>
              </Box>
            ))}
          </Grid>
        )}
      </DataRegion>
    </Stack>
  );
}

function DeleteAccount({ onDeleted }: { onDeleted: () => Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const remove = async () => {
    setProblem(null);
    try {
      await deleteAccount();
      await onDeleted();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    }
    setAsking(false);
  };
  return (
    <Section title="Your account" description="You can leave at any time.">
      <Stack gap="md" align="start">
        {problem && <Notice tone="danger" title="Your account was not deleted">{problem}</Notice>}
        <Text tone="muted"><Link href={PRIVACY}>What we keep about you</Link></Text>
        <Button icon="trash" onClick={() => setAsking(true)}>Delete my account</Button>
      </Stack>
      <Dialog
        open={asking}
        onClose={() => setAsking(false)}
        title="Delete your account?"
        description="Your name, email, notes, files and everything not approved are erased at once. Approved flowcharts stay public, without your name. This cannot be undone."
        actions={<><Button onClick={() => setAsking(false)}>Keep my account</Button><Button variant="danger" onClick={remove}>Delete for good</Button></>}
      />
    </Section>
  );
}
