import { AppHeader, AppShell, Box, DataRegion, EmptyState, Grid, Heading, Link, Section, SignIn, Skeleton, Stack, Text } from '@/design-system';
import { LINKS, reviewPath } from '@/shared/navigation';
import { getQueue, type Summary } from '@/shared/submission';
import { useAccount } from '@/shared/useAccount';
import { useResource } from '@/shared/useResource';
import { Gate } from './Gate';

const day = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short' });

export function QueuePage() {
  const account = useAccount();
  return (
    <AppShell header={<AppHeader links={LINKS} current="/review" />}>
      <Gate account={account}>
        <Box padding="lg">
          <Stack gap="lg">
            <Stack gap="sm">
              <Heading level={1}>Review queue</Heading>
              <SignIn why="" {...account.signIn} />
            </Stack>
            <Queue />
          </Stack>
        </Box>
      </Gate>
    </AppShell>
  );
}

function Queue() {
  const { data, error, refreshing, retry } = useResource(getQueue, 'queue');
  return (
    <DataRegion label="Submissions" data={data} error={error && { what: 'The queue could not be loaded', fault: 'us' }} refreshing={refreshing} onRetry={retry} skeleton={<Skeleton shape="row" count={4} />} empty={null}>
      {({ waiting, published }) => (
        <>
          <Section title="Waiting" description="The one that waits longest comes first.">
            {waiting.length ? <List items={waiting} verb="Review" /> : <EmptyState reason="all-done" icon="check" title="Nothing is waiting" body="Every submission has an answer." />}
          </Section>
          {published.length > 0 && <Section title="Published" description="Shown to everyone instead of the animoAPI flowchart."><List items={published} verb="Open" /></Section>}
        </>
      )}
    </DataRegion>
  );
}

function List({ items, verb }: { items: Summary[]; verb: string }) {
  return (
    <Grid as="ul" size="md" gap="sm">
      {items.map((s) => (
        <Box key={s.id} as="li">
          <Stack gap="none">
            <Text><Link href={reviewPath(s.id)}>{`${verb} ${s.program}, ID ${s.batchId}`}</Link></Text>
            <Text lines={2}>{s.programName}</Text>
            <Text size="xs" tone="muted">{`Sent ${day.format(new Date(s.sentAt))}`}</Text>
          </Stack>
        </Box>
      ))}
    </Grid>
  );
}
