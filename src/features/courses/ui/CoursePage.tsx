import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { AppHeader, AppShell, Box, CourseBox, DataRegion, EmptyState, Heading, Link, Section, ShowMore, Skeleton, Stack, Text } from '@/design-system';
import { ApiError, getCourse } from '@/shared/animoapi';
import { formatIds, formatTotal, formatUnits, plural } from '@/shared/format';
import { coursePath, flowchartPath, LINKS } from '@/shared/navigation';
import { useResource } from '@/shared/useResource';
import { factsOf, versionsOf, type Facts, type Link as To, type Opened, type Version } from '../model/facts';
import { CourseRow } from './CourseRow';

/** How much of each long list is shown at first. */
const FIRST = { versions: 3, courses: 6, programs: 12 };
/** Most other names differ by a comma or a shortened word. */
const NAMES = 2;
const header = <AppHeader links={LINKS} current="/courses" />;
const faultOf = (error: Error) => (error instanceof ApiError ? error.fault : 'us');

export function CoursePage() {
  // The address is only known in the browser.
  const [code, setCode] = useState<string | null>(null);
  useEffect(() => setCode(new URLSearchParams(window.location.search).get('code') ?? ''), []);
  return <AppShell header={header}>{code !== null && <Load code={code} />}</AppShell>;
}

function Load({ code }: { code: string }) {
  const { data, error, refreshing, retry } = useResource((signal) => getCourse(code, signal), code);
  if (data && !data.found) return <EmptyState reason="first-use" icon="search" title="No such course" body={data.message} action={{ label: 'See all courses', onClick: () => window.location.assign('/courses') }} />;
  return (
    <Box padding="page" width="reading">
      <DataRegion label="Course" data={data} error={error && { what: 'The course could not be loaded', fault: faultOf(error) }} refreshing={refreshing} onRetry={retry} skeleton={<Skeleton shape="row" count={6} />} empty={null}>
        {(found) => (found.found ? <Course facts={factsOf(found.value)} versions={versionsOf(found.value)} /> : null)}
      </DataRegion>
    </Box>
  );
}

function Course({ facts, versions }: { facts: Facts; versions: Version[] }) {
  const { code, title, otherTitles, units, nonAcademic, span, former, later, related, opens, opensSoft, about, programs } = facts;
  return (
    <Stack gap="lg">
      <Stack gap="xs">
        <Heading level={1}>{code}</Heading>
        <Text size="md">{title || 'No title'}</Text>
        {otherTitles.length > 0 && <Text tone="muted">{`Also printed as ${otherTitles.slice(0, NAMES).join('; ')}${otherTitles.length > NAMES ? `, and ${otherTitles.length - NAMES} more ways` : ''}`}</Text>}
        <Text tone="muted">{units === null ? 'Units not set' : nonAcademic ? `${formatUnits(units, true)} non-academic units` : formatTotal(units, 0)}</Text>
        {span && <Text tone="muted">{`On checklists ${span}`}</Text>}
        <OtherCodes before="Was " codes={former} after=" before" />
        <OtherCodes before="Now " codes={later} />
        <OtherCodes before="Also offered as " codes={related} />
      </Stack>
      <Box>
        <Required versions={versions} about={about} />
        <LeadsTo opens={opens} opensSoft={opensSoft} />
        <Programs programs={programs} />
      </Box>
      <Text tone="muted">This is unofficial. Confirm with your college before you enlist.</Text>
    </Stack>
  );
}

/** Other codes of this course in one sentence, each leading to its page. */
function OtherCodes({ before, codes, after = '' }: { before: string; codes: To[]; after?: string }) {
  if (!codes.length) return null;
  return <Text>{before}{codes.map((c, i) => <Fragment key={c.code}>{i > 0 && ', '}<Link href={coursePath(c.code)}>{c.code}</Link></Fragment>)}{after}</Text>;
}

/** What it requires in every program at once. Programs that agree are together. */
function Required({ versions, about }: { versions: Version[]; about: Facts['about'] }) {
  return (
    <Section title="Required to take">
      <ShowMore
        first={FIRST.versions}
        apart
        items={versions.map((version) => ({ key: JSON.stringify(version), content: <OneVersion version={version} only={versions.length === 1} about={about} /> }))}
      />
    </Section>
  );
}

function OneVersion({ version: { hard, soft, together, notes, programs }, only, about }: { version: Version; only: boolean; about: Facts['about'] }) {
  const nothing = hard.length + soft.length + together.length === 0 && !notes;
  const count = plural(programs.length, 'program', 'programs');
  return (
    <Stack gap="sm">
      {nothing && <Text>{only ? 'Nothing, in any program. It can be taken right away.' : 'Nothing. It can be taken right away.'}</Text>}
      <Codes title="Pass first" codes={hard} about={about} />
      <Codes title="Take first, passing is not needed" codes={soft} about={about} />
      <Codes title="Take together with" codes={together} about={about} />
      {notes && <Group title="Also printed on the checklist"><Text>{notes}</Text></Group>}
      {only ? !nothing && <Text size="xs" tone="muted">{programs.length === 1 ? 'In its only program' : `In all ${count}`}</Text> : (
        <Group title={`In ${count}`}>
          <ShowMore layout="flow" first={FIRST.programs} items={programs.map(({ program, ids }) => ({ key: program, content: <Text size="xs" tone="muted">{`${program} (ID ${formatIds(ids)})`}</Text> }))} />
        </Group>
      )}
    </Stack>
  );
}

function Codes({ title, codes, about }: { title: string; codes: string[]; about: Facts['about'] }) {
  if (!codes.length) return null;
  return <Group title={title}><ShowMore layout="flow" first={FIRST.courses} items={codes.map((code) => ({ key: code, content: <CourseBox {...(about.get(code) ?? { code })} href={coursePath(code)} /> }))} /></Group>;
}

/** The courses that need it in some program. */
function LeadsTo({ opens, opensSoft }: { opens: Opened[]; opensSoft: Opened[] }) {
  return (
    <Section title="Pre-requisite to">
      <Stack gap="md">
        <Courses title="Has to be passed for" items={opens} />
        <Courses title="Has to be taken for" items={opensSoft} />
        {opens.length + opensSoft.length === 0 && <Text tone="muted">No other course needs it.</Text>}
      </Stack>
    </Section>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return <Stack gap="xs"><Text size="xs" tone="muted">{title}</Text>{children}</Stack>;
}

function Courses({ title, items }: { title: string; items: Opened[] }) {
  if (!items.length) return null;
  return (
    <Group title={title}>
      <ShowMore
        first={FIRST.courses}
        items={items.map(({ programCount, ids, ...course }) => ({ key: course.code, content: <CourseRow {...course} details={[`${plural(programCount, 'program', 'programs')}, ID ${formatIds(ids)}`]} /> }))}
      />
    </Group>
  );
}

function Programs({ programs }: { programs: Facts['programs'] }) {
  return (
    <Section title="Programs" description="Where this course is on the checklist, and for which ID numbers.">
      <ShowMore
        layout="grid"
        first={FIRST.programs}
        items={programs.map(({ program, name, ids }) => ({
          key: program,
          content: (
            <Link kind="item" href={flowchartPath(program, ids[0] ?? '')}>
              <Stack as="span" gap="none">
                <Text as="span" weight="medium">{program}</Text>
                <Text as="span" tone="muted">{name}</Text>
                <Text as="span" size="xs" tone="muted">{`ID ${formatIds(ids)}`}</Text>
              </Stack>
            </Link>
          ),
        }))}
      />
    </Section>
  );
}
