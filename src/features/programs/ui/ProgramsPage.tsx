import { useEffect, useState } from 'react';
import { AppHeader, AppShell, Box, Button, Heading, Link, Logo, Stack, Text } from '@/design-system';
import { ProgramFinder } from '@/flowchart/react';
import { flowchartPath, LINKS } from '@/shared/navigation';
import { forgetOpened, recallOpened, type Opened } from '@/shared/recall';

export function ProgramsPage() {
  return (
    <AppShell header={<AppHeader links={LINKS} current="/" />}>
      <Box padding="page" width="column">
        <Stack gap="lg">
          <Box centered>
            <Stack gap="sm" align="center">
              <Logo size="lg" />
              <Heading level={1}>Find your flowchart</Heading>
              <Text tone="muted">Every term, course and prerequisite of your program on one page.</Text>
            </Stack>
          </Box>
          <ProgramFinder><LastOpened /></ProgramFinder>
          <Box centered><Text size="xs" tone="muted">This is unofficial. Confirm with your college before you enlist.</Text></Box>
        </Stack>
      </Box>
    </AppShell>
  );
}

/** One click for someone who comes back. Read after the page is ready, because only the browser knows. */
function LastOpened() {
  const [opened, setOpened] = useState<Opened[]>([]);
  useEffect(() => setOpened(recallOpened()), []);
  if (!opened.length) return null;
  const forget = () => {
    forgetOpened();
    setOpened([]);
  };
  return (
    <Stack direction="row" gap="md" justify="center" align="center" wrap>
      <Text as="span" tone="muted">Last opened</Text>
      <Stack as="ul" label="Last opened" direction="row" gap="md" wrap>
        {opened.map(({ program, id }) => <Box key={`${program} ${id}`} as="li"><Text as="span"><Link href={flowchartPath(program, id)}>{`${program}, ID ${id}`}</Link></Text></Box>)}
      </Stack>
      <Button size="sm" variant="ghost" onClick={forget}>Forget these</Button>
    </Stack>
  );
}
