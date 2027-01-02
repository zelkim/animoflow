import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { AppHeader, AppShell, Box, Button, DataRegion, EmptyState, Grid, Heading, Link, Section, Select, Skeleton, Stack, Text } from '@/design-system';
import { ApiError, getCourse } from '@/shared/animoapi';
import { getFlowchart } from '@/shared/flowcharts';
import { formatIds, formatTotal, formatUnits } from '@/shared/format';
import { colorOfId } from '@/shared/id-color';
import { coursePath, flowchartPath, LINKS } from '@/shared/navigation';
import { useResource } from '@/shared/useResource';
import { factsOf, placeIn, type Facts, type Link as To, type Place } from '../model/facts';

interface Where {
  program: string;
  id: string;
}
const FIRST = 24;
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
        {(found) => (found.found ? <Course facts={factsOf(found.value)} start={where} /> : null)}
      </DataRegion>
    </Box>
  );
}

function Course({ facts, start }: { facts: Facts; start: Where | null }) {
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
        <Codes before="Was " codes={former} after=" before" />
        <Codes before="Now " codes={later} />
        <Codes before="Also offered as " codes={related} />
      </Stack>
      {where && <InProgram code={code} programs={programs} where={where} onChange={go} />}
      <Programs programs={programs} />
      <Text tone="muted">This is unofficial. Confirm with your college before you enlist.</Text>
    </Stack>
  );
}

/** Other codes of this course in one sentence, each leading to its page. */
function Codes({ before, codes, after = '' }: { before: string; codes: To[]; after?: string }) {
  if (!codes.length) return null;
  return <Text>{before}{codes.map((c, i) => <Fragment key={c.code}>{i > 0 && ', '}<Link href={coursePath(c.code)}>{c.code}</Link></Fragment>)}{after}</Text>;
}

/** The same course can need different things in another program or for another ID number. */
function InProgram({ code, programs, where, onChange }: { code: string; programs: Facts['programs']; where: Where; onChange: (where: Where) => void }) {
  const { data, error, refreshing, retry } = useResource((signal) => getFlowchart(where.program, where.id, signal), `${where.program} ${where.id}`);
  const ids = programs.find((p) => p.program === where.program)?.ids ?? [];
  const choose = (program: string) => {
    const has = programs.find((p) => p.program === program)?.ids ?? [];
    onChange({ program, id: has.includes(where.id) ? where.id : (has[0] ?? '') });
  };
  return (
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
  );
}

function Around({ place, where }: { place: Place; where: Where }) {
  const needs = place.hard.length + place.soft.length + place.together.length > 0 || place.notes !== '';
  const leads = place.opens.length + place.opensSoft.length > 0;
  return (
    <Stack gap="md">
      <Text tone="muted">{place.when.join(' and ') || 'No fixed term'}. <Link href={flowchartPath(where.program, where.id)}>Open this flowchart</Link></Text>
      <Box>
        <Section title="Required to take">
          <Stack gap="md">
            <Courses title="Pass first" items={place.hard} where={where} />
            <Courses title="Take first, passing is not needed" items={place.soft} where={where} />
            <Courses title="Take together with" items={place.together} where={where} />
            {place.notes && <Group title="Also printed on the checklist"><Text>{place.notes}</Text></Group>}
            {!needs && <Text tone="muted">Nothing. It can be taken right away.</Text>}
          </Stack>
        </Section>
        <Section title="Pre-requisite to">
          <Stack gap="md">
            <Courses title="Has to be passed for" items={place.opens} where={where} />
            <Courses title="Has to be taken for" items={place.opensSoft} where={where} />
            {!leads && <Text tone="muted">No other course in this program needs it.</Text>}
          </Stack>
        </Section>
      </Box>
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
      <Stack as="ul" gap="none">
        {items.map((c) => (
          <Box key={c.code} as="li">
            <Link kind="item" href={coursePath(c.code, where)}>
              <Stack as="span" gap="none">
                <Text as="span" weight="semibold">{c.code}</Text>
                {c.title && <Text as="span" tone="muted">{c.title}</Text>}
              </Stack>
            </Link>
          </Box>
        ))}
      </Stack>
    </Group>
  );
}

function Programs({ programs }: { programs: Facts['programs'] }) {
  const [all, setAll] = useState(false);
  return (
    <Section title="Programs" description="Where this course is on the checklist, and for which ID numbers.">
      <Stack gap="md">
        <Grid as="ul" size="sm" gap="none">
          {(all ? programs : programs.slice(0, FIRST)).map(({ program, name, ids }) => (
            <Box key={program} as="li">
              <Link kind="item" href={flowchartPath(program, ids[0] ?? '')}>
                <Stack as="span" gap="none">
                  <Text as="span" weight="medium">{program}</Text>
                  <Text as="span" tone="muted">{name}</Text>
                  <Text as="span" size="xs" tone="muted">{`ID ${formatIds(ids)}`}</Text>
                </Stack>
              </Link>
            </Box>
          ))}
        </Grid>
        {!all && programs.length > FIRST && <Stack direction="row" justify="center"><Button onClick={() => setAll(true)}>{`Show all ${programs.length} programs`}</Button></Stack>}
      </Stack>
    </Section>
  );
}
