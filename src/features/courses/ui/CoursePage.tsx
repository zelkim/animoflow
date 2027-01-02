import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { AppHeader, AppShell, Box, DataRegion, EmptyState, Grid, Heading, Link, Section, Select, ShowMore, Skeleton, Stack, Text } from '@/design-system';
import { ApiError, getCourse } from '@/shared/animoapi';
import { getFlowchart } from '@/shared/flowcharts';
import { formatIds, formatTotal, formatUnits, plural } from '@/shared/format';
import { colorOfId } from '@/shared/id-color';
import { coursePath, flowchartPath, LINKS } from '@/shared/navigation';
import { useResource } from '@/shared/useResource';
import { factsOf, placeIn, versionsOf, type Facts, type Link as To, type Place, type Version } from '../model/facts';

interface Where {
  program: string;
  id: string;
}
/** How much of each long list is shown at first. */
const FIRST = { versions: 3, courses: 6, programs: 12 };
/** Most other names differ by a comma or a shortened word. */
const NAMES = 2;
const header = <AppHeader links={LINKS} current="/courses" />;
const faultOf = (error: Error) => (error instanceof ApiError ? error.fault : 'us');

export function CoursePage() {
  // The address is only known in the browser.
  const [wanted, setWanted] = useState<{ code: string; where: Where | null } | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const [program, id] = [params.get('program'), params.get('id')];
    setWanted({ code: params.get('code') ?? '', where: program && id ? { program, id } : null });
  }, []);
  return <AppShell header={header}>{wanted && <Load {...wanted} />}</AppShell>;
}

function Load({ code, where }: { code: string; where: Where | null }) {
  const { data, error, refreshing, retry } = useResource((signal) => getCourse(code, signal), code);
  if (data && !data.found) return <EmptyState reason="first-use" icon="search" title="No such course" body={data.message} action={{ label: 'See all courses', onClick: () => window.location.assign('/courses') }} />;
  return (
    <Box padding="page" width="reading">
      <DataRegion label="Course" data={data} error={error && { what: 'The course could not be loaded', fault: faultOf(error) }} refreshing={refreshing} onRetry={retry} skeleton={<Skeleton shape="row" count={6} />} empty={null}>
        {(found) => (found.found ? <Course facts={factsOf(found.value)} versions={versionsOf(found.value)} start={where} /> : null)}
      </DataRegion>
    </Box>
  );
}

function Course({ facts, versions, start }: { facts: Facts; versions: Version[]; start: Where | null }) {
  const { code, title, otherTitles, units, nonAcademic, span, former, later, related, programs } = facts;
  const has = ({ program, id }: Where) => programs.some((p) => p.program === program && p.ids.includes(id));
  const newest = programs[0] ? { program: programs[0].program, id: programs[0].ids[0] ?? '' } : null;
  const [where, setWhere] = useState(start && has(start) ? start : newest);
  const go = (next: Where) => {
    setWhere(next);
    window.history.replaceState(null, '', coursePath(code, next));
  };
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
      {where && (
        <Box>
          <Required versions={versions} where={where} />
          <LeadsTo code={code} programs={programs} where={where} onChange={go} />
          <Programs programs={programs} />
        </Box>
      )}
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
function Required({ versions, where }: { versions: Version[]; where: Where }) {
  return (
    <Section title="Required to take">
      <ShowMore
        first={FIRST.versions}
        apart
        items={versions.map((version) => ({ key: JSON.stringify(version), content: <OneVersion version={version} only={versions.length === 1} where={where} /> }))}
      />
    </Section>
  );
}

function OneVersion({ version: { hard, soft, together, notes, programs }, only, where }: { version: Version; only: boolean; where: Where }) {
  const nothing = hard.length + soft.length + together.length === 0 && !notes;
  const count = plural(programs.length, 'program', 'programs');
  return (
    <Stack gap="sm">
      {nothing && <Text>{only ? 'Nothing, in any program. It can be taken right away.' : 'Nothing. It can be taken right away.'}</Text>}
      <Codes title="Pass first" codes={hard} where={where} />
      <Codes title="Take first, passing is not needed" codes={soft} where={where} />
      <Codes title="Take together with" codes={together} where={where} />
      {notes && <Group title="Also printed on the checklist"><Text>{notes}</Text></Group>}
      {only ? !nothing && <Text size="xs" tone="muted">{programs.length === 1 ? 'In its only program' : `In all ${count}`}</Text> : (
        <Group title={`In ${count}`}>
          <ShowMore layout="flow" first={FIRST.programs} items={programs.map(({ program, ids }) => ({ key: program, content: <Text size="xs" tone="muted">{`${program} (ID ${formatIds(ids)})`}</Text> }))} />
        </Group>
      )}
    </Stack>
  );
}

function Codes({ title, codes, where }: { title: string; codes: string[]; where: Where }) {
  if (!codes.length) return null;
  return <Group title={title}><ShowMore layout="flow" first={FIRST.courses} items={codes.map((code) => ({ key: code, content: <Link href={coursePath(code, where)}>{code}</Link> }))} /></Group>;
}

/** What it leads to, in one program: animoAPI cannot answer that for all of them at once yet. */
function LeadsTo({ code, programs, where, onChange }: { code: string; programs: Facts['programs']; where: Where; onChange: (where: Where) => void }) {
  const { data, error, refreshing, retry } = useResource((signal) => getFlowchart(where.program, where.id, signal), `${where.program} ${where.id}`);
  const ids = programs.find((p) => p.program === where.program)?.ids ?? [];
  const choose = (program: string) => {
    const has = programs.find((p) => p.program === program)?.ids ?? [];
    onChange({ program, id: has.includes(where.id) ? where.id : (has[0] ?? '') });
  };
  return (
    <Section title="Pre-requisite to" description="In one program at a time.">
      <Stack gap="md">
        <Grid size="sm">
          <Select label="Program" value={where.program} options={programs.map((p) => ({ value: p.program, label: p.program })).sort((a, b) => a.label.localeCompare(b.label))} onChange={choose} />
          <Select label="ID number" value={where.id} options={ids.map((id) => ({ value: id, label: `ID ${id}`, color: colorOfId(id) }))} onChange={(id) => onChange({ ...where, id })} />
        </Grid>
        <DataRegion label="In this program" data={data} error={error && { what: 'This checklist could not be loaded', fault: faultOf(error) }} refreshing={refreshing} onRetry={retry} skeleton={<Skeleton shape="row" count={4} />} empty={null}>
          {(found) => {
            const place = found.found ? placeIn(found.value, code) : null;
            return place ? <Around place={place} where={where} /> : <Text tone="muted">{`This course is not on the ${where.program} checklist for ID ${where.id} anymore.`}</Text>;
          }}
        </DataRegion>
      </Stack>
    </Section>
  );
}

function Around({ place, where }: { place: Place; where: Where }) {
  const leads = place.opens.length + place.opensSoft.length > 0;
  return (
    <Stack gap="md">
      <Text tone="muted">{`Taken in ${place.when.join(' and ') || 'no fixed term'}. `}<Link href={flowchartPath(where.program, where.id)}>Open this flowchart</Link></Text>
      <Courses title="Has to be passed for" items={place.opens} where={where} />
      <Courses title="Has to be taken for" items={place.opensSoft} where={where} />
      {!leads && <Text tone="muted">No other course in this program needs it.</Text>}
    </Stack>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return <Stack gap="xs"><Text size="xs" tone="muted">{title}</Text>{children}</Stack>;
}

function Courses({ title, items, where }: { title: string; items: To[]; where: Where }) {
  if (!items.length) return null;
  return (
    <Group title={title}>
      <ShowMore
        first={FIRST.courses}
        items={items.map((c) => ({
          key: c.code,
          content: (
            <Link kind="item" href={coursePath(c.code, where)}>
              <Stack as="span" gap="none">
                <Text as="span" weight="semibold">{c.code}</Text>
                {c.title && <Text as="span" tone="muted">{c.title}</Text>}
              </Stack>
            </Link>
          ),
        }))}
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
