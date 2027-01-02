import { useEffect, useRef, useState } from 'react';
import { AppHeader, AppShell, Box, Button, DataRegion, EmptyState, Heading, Link, SearchField, Skeleton, Stack, Text } from '@/design-system';
import { ApiError, getCourses, MOST_COURSES, type CourseItem } from '@/shared/animoapi';
import { formatIds, plural } from '@/shared/format';
import { coursePath, coursesPath, LINKS } from '@/shared/navigation';
import { useResource } from '@/shared/useResource';

const PAGE = 50;
/** Long enough that a word typed at normal speed is one request. */
const PAUSE = 250;

export function CoursesPage() {
  // The address is only known in the browser.
  const [start, setStart] = useState<string | null>(null);
  useEffect(() => setStart(new URLSearchParams(window.location.search).get('q') ?? ''), []);
  return (
    <AppShell header={<AppHeader links={LINKS} current="/courses" />}>
      <Box padding="page" width="reading">
        <Stack gap="lg">
          <Stack gap="sm">
            <Heading level={1}>Courses</Heading>
            <Text tone="muted">Every course on the checklists we have, with what it needs and where it leads.</Text>
          </Stack>
          {start !== null && <List start={start} />}
        </Stack>
      </Box>
    </AppShell>
  );
}

function List({ start }: { start: string }) {
  const [typed, setTyped] = useState(start);
  const [query, setQuery] = useState(start);
  const [limit, setLimit] = useState(PAGE);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (typed === query) return;
      setQuery(typed);
      setLimit(PAGE);
      window.history.replaceState(null, '', coursesPath(typed.trim()));
    }, PAUSE);
    return () => clearTimeout(timer);
  }, [typed, query]);

  const { data, error, retry } = useResource((signal) => getCourses(query, limit, signal), `${query} ${limit}`);
  // What was found before stays until the next answer, so the page does not blink with every letter.
  const last = useRef(data);
  if (data) last.current = data;
  const shown = data ?? last.current;

  return (
    <Stack gap="md">
      <SearchField label="Find a course" placeholder="Course code or name" value={typed} onChange={setTyped} status={shown ? plural(shown.total, 'course', 'courses') : ''} />
      <DataRegion
        label="Courses found"
        data={shown}
        error={error && { what: 'The courses could not be loaded', fault: error instanceof ApiError ? error.fault : 'us' }}
        refreshing={!data && shown !== null && !error}
        onRetry={retry}
        skeleton={<Skeleton shape="row" count={12} />}
        isEmpty={(found) => found.items.length === 0}
        empty={<EmptyState reason="no-results" things="courses" query={query} onClear={() => setTyped('')} />}
      >
        {({ items, total }) => (
          <Stack gap="md">
            <Stack as="ul" gap="none" label="Courses">{items.map((c) => <Row key={c.code} course={c} />)}</Stack>
            {total > items.length && (limit < MOST_COURSES ? (
              <Stack direction="row" justify="center"><Button onClick={() => setLimit(Math.min(limit + PAGE, MOST_COURSES))}>Show more</Button></Stack>
            ) : (
              <Text tone="muted">{`These are the first ${items.length} of ${total}. Search to find the others.`}</Text>
            ))}
          </Stack>
        )}
      </DataRegion>
    </Stack>
  );
}

function Row({ course: { code, title, formerCodes, batchIds, programCount } }: { course: CourseItem }) {
  return (
    <Box as="li">
      <Link kind="item" href={coursePath(code)}>
        <Stack as="span" gap="none">
          <Text as="span" weight="semibold">{code}</Text>
          <Text as="span" tone="muted">{title || 'No title'}</Text>
          {formerCodes.length > 0 && <Text as="span" size="xs" tone="muted">{`Was ${formerCodes.join(', ')} before`}</Text>}
          <Text as="span" size="xs" tone="muted">{`${plural(programCount, 'program', 'programs')}, ID ${formatIds(batchIds)}`}</Text>
        </Stack>
      </Link>
    </Box>
  );
}
