import { useEffect, useState } from 'react';
import { AppHeader, AppShell, Box, Button, DataRegion, Disclosure, EmptyState, Grid, Heading, Icon, Link, Logo, SearchField, Select, Skeleton, Stack, Text } from '@/design-system';
import { ApiError, type Program } from '@/shared/animoapi';
import { getAllPrograms } from '@/shared/flowcharts';
import { plural } from '@/shared/format';
import { colorOfId } from '@/shared/id-color';
import { flowchartPath, LINKS } from '@/shared/navigation';
import { forgetOpened, recallId, recallOpened, rememberId, type Opened } from '@/shared/recall';
import { useResource } from '@/shared/useResource';
import { collegeIcon, iconOf } from '../model/icons';
import { allIds, browse, searchPrograms, type College, type Item } from '../model/filter';

const ANY = '';
const FIRST = 8;

export function ProgramsPage() {
  const { data, error, refreshing, retry } = useResource(getAllPrograms, 'programs');
  const [query, setQuery] = useState('');
  const [id, setId] = useState(ANY);
  useEffect(() => setId(recallId()), []);
  const chooseId = (next: string) => {
    setId(next);
    rememberId(next);
  };

  const searching = query.trim() !== '';
  const matches = data && searching ? searchPrograms(data, query, id) : [];
  const best = matches[0];
  const ids = allIds(data ?? []);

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
          <Stack gap="sm">
            <SearchField
              label="Find a program"
              placeholder="Program code or name"
              size="lg"
              value={query}
              onChange={setQuery}
              onEnter={() => best && window.location.assign(best.href)}
              status={best ? `${plural(matches.length, 'program', 'programs')}. Enter opens ${best.program}.` : ''}
            />
            <Stack direction="row" justify="center">
              <Select
                label="ID number"
                inline
                value={id}
                // A remembered number is shown before the list of numbers arrives.
                options={[{ value: ANY, label: 'Any, show the newest', quiet: true }, ...(id && !ids.includes(id) ? [id] : []).concat(ids).map((n) => ({ value: n, label: `ID ${n}`, color: colorOfId(n) }))]}
                onChange={chooseId}
              />
            </Stack>
          </Stack>
          {!searching && <LastOpened />}
          <DataRegion
            label="Programs"
            data={data}
            error={error && { what: 'The programs could not be loaded', fault: error instanceof ApiError ? error.fault : 'us' }}
            refreshing={refreshing}
            onRetry={retry}
            skeleton={<Skeleton shape="row" count={4} />}
            isEmpty={() => searching && !best}
            empty={<Nothing programs={data ?? []} query={query} id={id} onClear={() => setQuery('')} onAnyId={() => chooseId(ANY)} />}
          >
            {(programs) => (searching ? <Results key={`${query} ${id}`} items={matches} /> : <Box>{browse(programs, id).map((c) => <CollegePrograms key={c.title} college={c} />)}</Box>)}
          </DataRegion>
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

function Results({ items }: { items: Item[] }) {
  const [all, setAll] = useState(false);
  return (
    <Stack gap="sm">
      <Stack as="ul" gap="none" label="Matching programs">
        {(all ? items : items.slice(0, FIRST)).map((p) => <ProgramLink key={p.program} item={p} withIds />)}
      </Stack>
      {!all && items.length > FIRST && <Stack direction="row" justify="center"><Button onClick={() => setAll(true)}>{`Show all ${items.length}`}</Button></Stack>}
    </Stack>
  );
}

function ProgramLink({ item, withIds = false }: { item: Item; withIds?: boolean }) {
  return (
    <Box as="li">
      <Link kind="item" href={item.href}>
        <Stack as="span" direction="row" gap="md">
          <Icon name={iconOf(item.program)} size="lg" tone="muted" />
          <Stack as="span" gap="none">
            <Text as="span" weight="semibold">{item.program}</Text>
            <Text as="span" tone="muted">{item.name}</Text>
            {withIds && <Text as="span" size="xs" tone="muted">{item.ids}</Text>}
          </Stack>
        </Stack>
      </Link>
    </Box>
  );
}

function CollegePrograms({ college: { college, title, count, single, combined, legend } }: { college: College }) {
  return (
    <Disclosure icon={collegeIcon(college)} title={title} detail={plural(count, 'program', 'programs')}>
      <Stack gap="lg">
        {single.length > 0 && <Grid as="ul" gap="sm">{single.map((p) => <ProgramLink key={p.program} item={p} />)}</Grid>}
        {combined.length > 0 && (
          <Box padding="item">
            <Stack gap="lg">
              <Stack gap="sm">
                <Heading level={3} size="sm">With a second degree</Heading>
                <Grid as="ul" gap="sm">
                  {legend.map(({ code, name }) => <Box key={code} as="li"><Text size="xs" tone="muted">{`${code}: ${name}`}</Text></Box>)}
                </Grid>
              </Stack>
              <Stack as="ul" gap="md">
                {combined.map(({ first, seconds }) => (
                  <Stack key={seconds[0]?.item.program ?? first} as="li" gap="xs">
                    <Stack direction="row" gap="sm" align="center">
                      <Icon name={iconOf(seconds[0]?.item.program ?? '')} size="md" tone="muted" />
                      <Text weight="medium">{first}</Text>
                    </Stack>
                    <Grid size="xs" gap="none">
                      {seconds.map(({ item }) => <Link key={item.program} kind="code" href={item.href} label={`${item.program}, ${item.name}`}>{item.program}</Link>)}
                    </Grid>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Box>
        )}
      </Stack>
    </Disclosure>
  );
}

interface NothingProps {
  programs: Program[];
  query: string;
  id: string;
  onClear: () => void;
  onAnyId: () => void;
}
/** The ID number is remembered, so someone can forget that it is narrowing the search. */
function Nothing({ programs, query, id, onClear, onAnyId }: NothingProps) {
  const elsewhere = id ? searchPrograms(programs, query, ANY).length : 0;
  if (!elsewhere) return <EmptyState reason="no-results" things="programs" query={query} onClear={onClear} />;
  return <EmptyState reason="first-use" title={`Not for ID ${id}`} body={`${plural(elsewhere, 'program matches', 'programs match')}, but only for other ID numbers.`} action={{ label: 'Search every ID number', onClick: onAnyId }} />;
}
