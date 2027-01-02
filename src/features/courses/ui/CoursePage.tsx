import { Fragment, useEffect, useState } from 'react';
import { AppHeader, AppShell, Box, CoursePath, DataRegion, EmptyState, Facts as FactList, Heading, Icon, Link, Section, ShowMore, Skeleton, Stack, Text } from '@/design-system';
import { collegeIcon, courseIcon, iconOf } from '@/flowchart/react';
import { ApiError, getColleges, getCourse, type ApiCourse } from '@/shared/animoapi';
import { collegeTitle } from '@/shared/colleges';
import { formatIds, formatUnits, plural } from '@/shared/format';
import { coursePath, flowchartPath, LINKS } from '@/shared/navigation';
import { useResource } from '@/shared/useResource';
import { factsOf, versionsOf, type Facts, type Link as To, type Opened, type Version } from '../model/facts';
import { byCollege, eitherOf, otherUnits, takenOf, type Taking } from '../model/usage';

/** How much of each long list is shown at first. */
const FIRST = { versions: 3, courses: 6, programs: 4 };
/** So many programs still fit in one sentence. */
const FEW = 3;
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
        {(found) => (found.found ? <Course course={found.value} /> : null)}
      </DataRegion>
    </Box>
  );
}

function Course({ course }: { course: ApiCourse }) {
  const facts = factsOf(course);
  const [usual, ...exceptions] = versionsOf(course);
  const { code, title, otherTitles, units, nonAcademic, span, former, later, related, programs } = facts;
  const groups = byCollege(course, programs);
  // Without the names, the codes still say enough.
  const colleges = useResource(getColleges, 'colleges').data ?? [];
  const named = (college: string) => collegeTitle(college, colleges);
  const either = eitherOf(course);
  return (
    <Stack gap="lg">
      <Stack gap="md">
        <Stack direction="row" gap="md" align="start">
          <Icon name={courseIcon(groups.map((g) => g.college))} size="xl" tone="muted" />
          <Stack gap="none">
            <Heading level={1}>{code}</Heading>
            <Text size="md">{title || 'No title'}</Text>
            {otherTitles.length > 0 && <Text tone="muted">{`Also printed as ${otherTitles.slice(0, NAMES).join('; ')}${otherTitles.length > NAMES ? `, and ${otherTitles.length - NAMES} more ways` : ''}`}</Text>}
          </Stack>
        </Stack>
        <FactList
          items={[
            { label: 'Units', value: formatUnits(units, nonAcademic), detail: otherUnits(course) || (nonAcademic ? 'non-academic' : undefined) },
            { label: 'Taken', value: takenOf(course) || 'Not known' },
            { label: 'Programs', value: `${programs.length}`, detail: groups.length > 1 ? `in ${groups.length} colleges` : groups.map((g) => `in ${named(g.college)}`).join('') },
            { label: 'On checklists', value: span || 'None' },
          ]}
        />
        <Stack gap="xs">
          {either.length > 0 && <Text>Take this or <Codes codes={either} last="or" />. Their units count once.</Text>}
          <OtherCodes before="Was " codes={former} after=" before" />
          <OtherCodes before="Now " codes={later} />
          <OtherCodes before="Also offered as " codes={related} />
        </Stack>
      </Stack>
      <Path facts={facts} usual={usual} />
      <Box>
        {exceptions.length > 0 && <Exceptions versions={exceptions} />}
        <Section title="Programs">
          <Stack gap="lg">{groups.map((g) => <College key={g.college} title={named(g.college)} college={g.college} programs={g.programs} />)}</Stack>
        </Section>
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

/** Codes in a sentence: "A, B and C", each leading to its page. */
function Codes({ codes, last = 'and' }: { codes: string[]; last?: 'and' | 'or' }) {
  return codes.map((code, i) => <Fragment key={code}>{i > 0 && (i === codes.length - 1 ? ` ${last} ` : ', ')}<Link href={coursePath(code)}>{code}</Link></Fragment>);
}

/** What most programs require, and every course that needs this one. */
function Path({ facts: { code, title, units, nonAcademic, about, opens, opensSoft }, usual }: { facts: Facts; usual: Version | undefined }) {
  const required = (codes: string[] = [], soft = false) => codes.map((c) => ({ ...(about.get(c) ?? { code: c }), href: coursePath(c), soft }));
  const needing = (courses: Opened[], soft: boolean) => courses.map(({ programCount, ids, ...c }) => ({ ...c, href: coursePath(c.code), soft, detail: `${plural(programCount, 'program', 'programs')}, ID ${formatIds(ids)}` }));
  return (
    <Stack gap="md">
      <CoursePath
        first={FIRST.courses}
        course={{ code, title, units, nonAcademic }}
        before={[...required(usual?.hard), ...required(usual?.soft, true)]}
        together={required(usual?.together)}
        after={[...needing(opens, false), ...needing(opensSoft, true)]}
        noneBefore={usual?.notes ? 'No other course.' : 'Nothing. It can be taken right away.'}
        noneAfter="No other course needs it."
      />
      {usual?.notes && <Text tone="muted">{`The checklist also says: ${usual.notes}`}</Text>}
    </Stack>
  );
}

/** Programs and ID numbers that require something else than most. */
function Exceptions({ versions }: { versions: Version[] }) {
  return (
    <Section title="Different in some programs" description="The chart shows what is required most often. These require something else.">
      <ShowMore first={FIRST.versions} apart items={versions.map((v) => ({ key: JSON.stringify(v), content: <Exception version={v} /> }))} />
    </Section>
  );
}

function Exception({ version: { hard, soft, together, notes, programs } }: { version: Version }) {
  const names = programs.map(({ program, ids }) => `${program} (ID ${formatIds(ids)})`);
  const few = names.length <= FEW;
  const parts = [
    hard.length > 0 && <>pass <Codes codes={hard} /> first</>,
    soft.length > 0 && <>take <Codes codes={soft} /> first, passing is not needed</>,
    together.length > 0 && <>take it together with <Codes codes={together} /></>,
    notes && `the checklist says "${notes}"`,
  ].filter(Boolean);
  return (
    <Stack gap="xs">
      <Text>{few ? names.join(', ') : `In ${names.length} programs`}: {parts.length ? parts.map((part, i) => <Fragment key={i}>{i > 0 && '; '}{part}</Fragment>) : 'nothing is required'}</Text>
      {!few && <ShowMore layout="flow" first={FIRST.courses} items={names.map((name) => ({ key: name, content: <Text size="xs" tone="muted">{name}</Text> }))} />}
    </Stack>
  );
}

function College({ title, college, programs }: { title: string; college: string; programs: Taking[] }) {
  return (
    <Section nested title={title} icon={collegeIcon(college)} actions={<Text tone="muted">{plural(programs.length, 'program', 'programs')}</Text>}>
      <ShowMore
        layout="grid"
        first={FIRST.programs}
        items={programs.map(({ program, name, ids, when }) => ({
          key: program,
          content: (
            <Link kind="item" href={flowchartPath(program, ids[0] ?? '')}>
              <Stack as="span" direction="row" gap="md">
                <Icon name={iconOf(program)} size="lg" tone="muted" />
                <Stack as="span" gap="none">
                  <Text as="span" weight="semibold">{program}</Text>
                  <Text as="span" tone="muted">{name}</Text>
                  <Text as="span" size="xs" tone="muted">{`${when}, ID ${formatIds(ids)}`}</Text>
                </Stack>
              </Stack>
            </Link>
          ),
        }))}
      />
    </Section>
  );
}
