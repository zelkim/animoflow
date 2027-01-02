import { useEffect, useState, type ReactNode } from 'react';
import { Box, Button, DataRegion, Disclosure, EmptyState, Grid, Heading, Icon, Link, SearchField, Select, Skeleton, Stack, Text } from '@/design-system';
import { ApiError, type Program } from '@/shared/animoapi';
import { getAllPrograms } from '@/shared/flowcharts';
import { plural } from '@/shared/format';
import { colorOfId } from '@/shared/id-color';
import { flowchartPath } from '@/shared/navigation';
import { recallId, rememberId } from '@/shared/recall';
import { useResource } from '@/shared/useResource';
import { collegeIcon, iconOf } from './program-icons';
import { allIds, browse, searchPrograms, type College, type Item } from './programs';

const ANY = '';
const FIRST = 8;
/** A small window shows the best matches only. Typing more is faster than scrolling. */
const FIRST_COMPACT = 6;

export interface ProgramFinderProps {
  /** Where a program leads. */
  path?: (program: string, id: string) => string;
  /** For a small window instead of a page of its own. */
  compact?: boolean;
  /** Under the search box, until someone searches. */
  children?: ReactNode;
}

/** Finds a program by searching or by college, for one ID number or any. */
export function ProgramFinder({ path = flowchartPath, compact = false, children }: ProgramFinderProps) {
  const { data, error, refreshing, retry } = useResource(getAllPrograms, 'programs');
  const [query, setQuery] = useState('');
  const [id, setId] = useState(ANY);
  useEffect(() => setId(recallId()), []);
  const chooseId = (next: string) => {
    setId(next);
    rememberId(next);
  };

  const searching = query.trim() !== '';
  const matches = data && searching ? searchPrograms(data, query, id, path) : [];
  const best = matches[0];
  const ids = allIds(data ?? []);

  return (
    <Stack gap={compact ? 'sm' : 'lg'}>
      <Box pinned={compact}>
        <Stack gap="sm">
          <SearchField
            label="Find a program"
            placeholder="Program code or name"
            size={compact ? 'md' : 'lg'}
            value={query}
            onChange={setQuery}
            onEnter={() => best && window.location.assign(best.href)}
            hideStatus={compact}
            status={best ? `${plural(matches.length, 'program', 'programs')}. Enter opens ${best.program}.` : ''}
          />
          <Stack direction="row" justify={compact ? 'start' : 'center'}>
            <Select
              label="ID number"
              inline
              value={id}
              // A remembered number is shown before the list of numbers arrives.
              options={[{ value: ANY, label: 'Any', quiet: true }, ...(id && !ids.includes(id) ? [id] : []).concat(ids).map((n) => ({ value: n, label: `ID ${n}`, color: colorOfId(n) }))]}
              onChange={chooseId}
            />
          </Stack>
        </Stack>
      </Box>
      {!searching && children}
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
        {(programs) => (searching ? <Results key={`${query} ${id}`} items={matches} compact={compact} /> : compact ? <Text tone="muted">Search by code or name, such as BSCS or accountancy.</Text> : <Box>{browse(programs, id, path).map((c) => <CollegePrograms key={c.title} college={c} />)}</Box>)}
      </DataRegion>
    </Stack>
  );
}

function Results({ items, compact }: { items: Item[]; compact: boolean }) {
  const [all, setAll] = useState(false);
  const first = compact ? FIRST_COMPACT : FIRST;
  return (
    <Stack gap="sm">
      <Stack as="ul" gap="none" label="Matching programs">
        {(all ? items : items.slice(0, first)).map((p) => <ProgramLink key={p.program} item={p} withIds />)}
      </Stack>
      {compact && items.length > first && <Text tone="muted">{`${first} of ${items.length} programs. Type more to narrow it down.`}</Text>}
      {!compact && !all && items.length > first && <Stack direction="row" justify="center"><Button onClick={() => setAll(true)}>{`Show all ${items.length}`}</Button></Stack>}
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
  return <EmptyState reason="first-use" icon="search" title={`Not for ID ${id}`} body={`${plural(elsewhere, 'program matches', 'programs match')}, but only for other ID numbers.`} action={{ label: 'Search every ID number', onClick: onAnyId }} />;
}
