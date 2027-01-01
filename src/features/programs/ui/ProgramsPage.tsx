import { useState } from 'react';
import { AppHeader, AppShell, Box, DataRegion, EmptyState, Grid, Heading, Link, SearchField, Section, Select, Skeleton, Stack, Text } from '@/design-system';
import { ApiError, type Program } from '@/shared/animoapi';
import { getAllPrograms } from '@/shared/flowcharts';
import { plural } from '@/shared/format';
import { LINKS } from '@/shared/navigation';
import { useResource } from '@/shared/useResource';
import { allIds, filterPrograms } from '../model/filter';

const ANY = '';

export function ProgramsPage() {
  const { data, error, refreshing, retry } = useResource(getAllPrograms, 'programs');
  const [query, setQuery] = useState('');
  const [id, setId] = useState(ANY);

  return (
    <AppShell header={<AppHeader links={LINKS} current="/" />}>
      <Box padding="lg">
        <Stack gap="lg">
          <Stack gap="sm">
            <Heading level={1}>Find your flowchart</Heading>
            <Text tone="muted">Every term, course and prerequisite of your program on one page. This is unofficial: confirm with your college before you enlist.</Text>
          </Stack>
          <Grid size="md">
            <Select
              label="Your ID number"
              value={id}
              options={[{ value: ANY, label: 'Any, show the newest' }, ...allIds(data ?? []).map((n) => ({ value: n, label: `ID ${n}` }))]}
              onChange={setId}
            />
            <SearchField label="Find a program" visibleLabel placeholder="BSCS-ST or Computer Science" value={query} onChange={setQuery} />
          </Grid>
          <DataRegion
            label="Programs"
            data={data}
            error={error && { what: 'The programs could not be loaded', fault: error instanceof ApiError ? error.fault : 'us' }}
            refreshing={refreshing}
            onRetry={retry}
            skeleton={<Skeleton shape="row" count={8} />}
            isEmpty={(programs) => filterPrograms(programs, query, id).length === 0}
            empty={<EmptyState reason="no-results" things="programs" query={query} onClear={() => setQuery('')} />}
          >
            {(programs) => <Groups programs={programs} query={query} id={id} />}
          </DataRegion>
        </Stack>
      </Box>
    </AppShell>
  );
}

function Groups({ programs, query, id }: { programs: Program[]; query: string; id: string }) {
  return filterPrograms(programs, query, id).map((group) => (
    <Section key={group.college} title={group.title} description={plural(group.programs.length, 'program', 'programs')}>
      <Grid as="ul" size="md" gap="sm">
        {group.programs.map((p) => (
          <Box key={p.program} as="li">
            <Link kind="item" href={p.href}>
              <Stack as="span" gap="none">
                <Text as="span" weight="medium">{p.program}</Text>
                <Text as="span" lines={3}>{p.name}</Text>
                <Text as="span" size="xs" tone="muted">{p.ids}</Text>
              </Stack>
            </Link>
          </Box>
        ))}
      </Grid>
    </Section>
  ));
}
