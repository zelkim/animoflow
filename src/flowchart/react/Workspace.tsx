import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppShell, Box, Button, CanvasPage, DataRegion, EmptyState, Notice, Skeleton, Tabs } from '@/design-system';
import { ApiError } from '@/shared/animoapi';
import { getClosestFlowchart } from '@/shared/flowcharts';
import { dismissBorrowed, isBorrowedDismissed } from '@/shared/recall';
import { useView } from '@/shared/useView';
import { useResource } from '@/shared/useResource';
import { layout, type Cell, type Moves, type PlacedBox, type Scene } from '../engine';
import { ZoomTools } from './ZoomTools';
import { Checklist, type ChecklistExtra } from './Checklist';
import { details, type Details } from './details';
import { ExportDialog } from './ExportDialog';
import { colorsOf, gradeColorsOf } from './export-model';
import { FlowCanvas, type CanvasControls } from './FlowCanvas';
import type { Marks } from './to-react-flow';

const VIEWS = [{ value: 'flowchart', label: 'Flowchart' }, { value: 'checklist', label: 'Checklist' }];
const NO_MOVES: Moves = {};
const goHome = () => window.location.assign('/');

export interface WorkspaceProps {
  header: ReactNode;
  title: string;
  program: string;
  id: string;
  moves?: Moves;
  marks?: Marks;
  /** Given, the chart can be edited: courses can be dragged, and there are empty terms to drag them to. */
  onMove?: (box: PlacedBox, to: Cell) => void;
  /** One more column in the checklist. */
  extra?: (scene: Scene) => ChecklistExtra | undefined;
  /** Buttons before the zoom buttons. */
  tools?: ReactNode;
  /** Called once the flowchart is found. */
  onFound?: () => void;
  sideLabel: string;
  /** The side content. `submitted`: a student sent it in and a reviewer approved it. `scene` and `programName` are null until the checklist is here. */
  side: (now: { scene: Scene | null; programName: string | null; submitted: boolean; picked: Details | null; select: (id: string | null) => void }) => ReactNode;
}

/** A page with one flowchart: loads the checklist, draws it, and handles every way that can go wrong. */
export function Workspace({ header, title, program, id, moves = NO_MOVES, marks, onMove, extra, tools, onFound, sideLabel, side }: WorkspaceProps) {
  const chart = useResource((signal) => getClosestFlowchart(program, id, signal), `${program} ${id}`);
  const [selected, setSelected] = useState<string | null>(null);
  const canvas = useRef<CanvasControls>(null);
  const [view, setView] = useView();
  const [exporting, setExporting] = useState(false);
  const editing = onMove !== undefined;
  const scene = useMemo(() => (chart.data?.found ? layout(chart.data.value, { moves, editing }) : null), [chart.data, moves, editing]);

  const checklist = chart.data?.found ? chart.data.value : null;
  const paper = useMemo(() => {
    if (!checklist || !scene) return null;
    const grades = extra?.(scene)?.paper;
    return { checklist, programName: checklist.programName, moves, colors: colorsOf(marks ?? {}), gradeColors: gradeColorsOf(marks ?? {}), ...(grades && { grades }) };
  }, [checklist, scene, moves, marks]);
  const found = chart.data?.found === true;
  useEffect(() => {
    if (found) onFound?.();
  }, [found]);
  useEffect(() => {
    const letGo = (event: KeyboardEvent) => event.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', letGo);
    return () => window.removeEventListener('keydown', letGo);
  }, []);

  if (chart.data && !chart.data.found) return <AppShell header={header}><NoFlowchart why={chart.data.message} /></AppShell>;

  const reads = view === 'checklist';
  const failure = chart.error && { what: 'The flowchart could not be loaded', fault: chart.error instanceof ApiError ? chart.error.fault : ('us' as const) };
  const region = { label: 'Courses by term', data: scene, error: failure, refreshing: chart.refreshing, onRetry: chart.retry };
  return (
    <AppShell header={header} fill>
      <Tabs label="View" value={view} options={VIEWS} onChange={setView}>
        {({ list, panel }) => (
          <CanvasPage
            title={title}
            switcher={list}
            reads={reads}
            notice={checklist?.standsInFor && <Borrowed key={`${program} ${id}`} program={program} id={id} from={checklist.batchId} />}
            canvasLabel={reads ? 'Checklist' : 'Flowchart'}
            tools={<>{tools}<Button size="sm" icon="download" disabled={!checklist} onClick={() => setExporting(true)}>Export</Button>{!reads && <ZoomTools canvas={canvas} />}</>}
            canvas={panel(
              reads ? (
                <Box padding="lg">
                  <DataRegion {...region} skeleton={<Skeleton shape="row" count={12} />} isEmpty={(s) => !s.boxes.length && !s.options.length} empty={<NoFlowchart why="This checklist has no courses." />}>
                    {(s) => <Checklist scene={s} selected={selected} onSelect={setSelected} extra={extra?.(s)} {...(marks && { marks })} />}
                  </DataRegion>
                </Box>
              ) : (
                <DataRegion
                  {...region}
                  fill
                  skeleton={<Box padding="lg"><Skeleton shape="course" count={24} /></Box>}
                  isEmpty={(s) => s.boxes.length === 0}
                  empty={<NoFlowchart why="This checklist has no courses with a term, so there is nothing to draw." />}
                >
                  {(s) => <FlowCanvas scene={s} selected={selected} onSelect={setSelected} controls={canvas} onMove={onMove} {...(marks && { marks })} />}
                </DataRegion>
              ),
            )}
            sideLabel={sideLabel}
            side={side({ scene, programName: chart.data?.found ? chart.data.value.programName : null, submitted: chart.data?.found ? chart.data.value.submitted : false, picked: scene && selected ? details(scene, selected) : null, select: setSelected })}
          />
        )}
      </Tabs>
      {paper && <ExportDialog open={exporting} onClose={() => setExporting(false)} input={paper} own={editing} />}
    </AppShell>
  );
}

export function NoFlowchart({ why }: { why: string }) {
  return <EmptyState reason="first-use" icon="flow" title="No such flowchart" body={why} action={{ label: 'Pick a program', onClick: goHome }} />;
}

function Borrowed({ program, id, from }: { program: string; id: string; from: string }) {
  const [dismissed, setDismissed] = useState(() => isBorrowedDismissed(program, id));
  if (dismissed) return null;
  const dismiss = () => {
    dismissBorrowed(program, id);
    setDismissed(true);
  };
  return (
    <Notice tone="warning" title={`This is the ID ${from} flowchart`} onDismiss={dismiss}>
      {`animoFlow does not have a copy of the ID ${id} flowchart yet, so we yoinked the one from the closest batch, ID ${from}. Some courses may be different.`}
    </Notice>
  );
}
