import { useEffect, useState } from 'react';
import { AppHeader, AppShell, Box, Button, DataRegion, EmptyState, Field, FileButton, Heading, Link, Notice, Section, SignIn, Skeleton, Stack, Text } from '@/design-system';
import { draftPath, LINKS, PRIVACY } from '@/shared/navigation';
import { MAX_SOURCE_MB, NOTE_LIMIT, sendSubmission } from '@/shared/submission';
import { useAccount } from '@/shared/useAccount';
import { baseOf, type Draft } from '../model/draft';
import { describeChanges, sendProblems } from '../model/problems';
import { readDraft, removeDraft } from '../model/storage';
import { Problems } from './EditPage';

const header = <AppHeader links={LINKS} current="/submit" />;
const MB = 1024 * 1024;

export function SendPage() {
  const [draft, setDraft] = useState<Draft | null | undefined>(undefined);
  useEffect(() => setDraft(readDraft(new URLSearchParams(window.location.search).get('draft') ?? '')), []);
  if (draft === undefined) return <AppShell header={header}>{null}</AppShell>;
  if (draft === null)
    return (
      <AppShell header={header}>
        <EmptyState reason="first-use" icon="edit" title="No such draft" body="Drafts are kept on the device they were made on. It may have been sent or deleted." action={{ label: 'See my flowcharts', onClick: () => window.location.assign('/submit') }} />
      </AppShell>
    );
  return <Send draft={draft} />;
}

function Send({ draft }: { draft: Draft }) {
  const account = useAccount();
  const [sent, setSent] = useState(false);
  const problems = sendProblems(draft);
  return (
    <AppShell header={header}>
      <Box padding="lg">
        <Stack gap="lg">
          <Stack gap="sm">
            <Heading level={1}>{`Submit ${draft.program}, ID ${draft.batchId}`}</Heading>
            {!sent && <Text tone="muted">{describeChanges(draft)}. <Link href={draftPath(draft.id)}>Back to the editor</Link></Text>}
          </Stack>
          {sent ? (
            <EmptyState reason="all-done" icon="check" title="Sent for review" body="A reviewer compares it with your source. You can follow it under Submit." />
          ) : problems.length ? (
            <Problems problems={problems} />
          ) : (
            <>
              <Section title="Your account">
                <DataRegion label="Your account" data={account.me} error={account.error && { what: 'Your account could not be checked', fault: 'us' }} onRetry={account.retry} skeleton={<Skeleton shape="row" count={1} />} empty={null}>
                  {() => <SignIn why="Sign in so a reviewer can reach you. Your draft stays on this device." {...account.signIn} />}
                </DataRegion>
              </Section>
              {account.user && <SourceForm draft={draft} onSent={() => setSent(true)} />}
            </>
          )}
        </Stack>
      </Box>
    </AppShell>
  );
}

function SourceForm({ draft, onSent }: { draft: Draft; onSent: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const tooLarge = file !== null && file.size > MAX_SOURCE_MB * MB;

  const send = async () => {
    if (!file) return;
    setProblem(null);
    try {
      // The draft's id goes along, so trying again after a lost answer does not send a second one.
      const { program, programName, college, batchId, courses } = draft;
      await sendSubmission({ id: draft.id, document: { program, programName, college, batchId, courses }, base: baseOf(draft), note, source: file });
      removeDraft(draft.id);
      onSent();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    }
  };
  return (
    <Section title="Where it comes from" description={`The checklist or flowchart of your college, as a PDF or a picture of up to ${MAX_SOURCE_MB} MB.`}>
      <Stack gap="md">
        {problem && <Notice tone="danger" title="The flowchart was not sent">{problem}</Notice>}
        <Stack direction="row" gap="sm" align="center" wrap>
          <FileButton accept="application/pdf,image/png,image/jpeg,image/webp" onFile={setFile}>Choose the source file</FileButton>
          {file && <Text>{file.name}</Text>}
        </Stack>
        {tooLarge && <Notice tone="warning" title={`This file is over ${MAX_SOURCE_MB} MB`}>Choose a smaller one, or only the pages with the courses.</Notice>}
        <Field label="Note for the reviewer" multiline maxLength={NOTE_LIMIT} value={note} onChange={setNote} />
        <Text tone="muted">Reviewers see your name, email, note and file. None of it is ever public. Cover your own name and ID number if they are in the file. <Link href={PRIVACY}>What we keep about you</Link></Text>
        <Stack direction="row"><Button variant="primary" disabled={!file || tooLarge} onClick={send}>Send for review</Button></Stack>
      </Stack>
    </Section>
  );
}
