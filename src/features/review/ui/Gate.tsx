import type { ReactNode } from 'react';
import { Box, DataRegion, EmptyState, SignIn, Skeleton, Stack } from '@/design-system';
import type { useAccount } from '@/shared/useAccount';

/** Lets reviewers through. The server checks it again for everything it is asked. */
export function Gate({ account, children }: { account: ReturnType<typeof useAccount>; children: ReactNode }) {
  if (account.user?.reviewer) return children;
  return (
    <Box padding="lg">
      <DataRegion label="Your account" data={account.me} error={account.error && { what: 'Your account could not be checked', fault: 'us' }} onRetry={account.retry} skeleton={<Skeleton shape="row" count={2} />} empty={null}>
        {() => (
          <Stack gap="md">
            {account.user && <EmptyState reason="all-done" icon="info" title="Only for reviewers" body="This account is not on the list of reviewers. Ask the person who runs animoflow to add it." />}
            <SignIn why="Sign in with a reviewer's account." {...account.signIn} />
          </Stack>
        )}
      </DataRegion>
    </Box>
  );
}
