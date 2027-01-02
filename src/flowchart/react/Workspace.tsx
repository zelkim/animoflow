import { useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import { AppShell, Box, Button, CanvasPage, DataRegion, EmptyState, Notice, Skeleton, Tabs } from '@/design-system';
import { ApiError } from '@/shared/animoapi';
import { getClosestFlowchart } from '@/shared/flowcharts';
import { dismissBorrowed, isBorrowedDismissed } from '@/shared/recall';
import { useView } from '@/shared/useView';
import { useResource } from '@/shared/useResource';
import { layout, type Cell, type Course, type Moves, type PlacedBox, type Scene } from '../engine';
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

export interface WorkspaceHandle {
  /** Picks a course by its box key and brings it into view. */
  pick: (key: string) => void;
  /** The picked course has a new key. */
  follow: (key: string) => void;
}
export interface WorkspaceProps {
  header: ReactNode;
  title: string;
  program: string;
  id: string;
  moves?: Moves;
  marks?: Marks;
  /** Given, the chart can be edited: courses can be dragged, and there are empty terms to drag them to. */
  onMove?: (box: PlacedBox, to: Cell) => void;
  /** A flowchart with its own courses. Nothing is loaded from animoAPI then. */
  own?: { program: string; batchId: string; courses: Course[] } | undefined;
  /** Given, an arrow can be drawn from one course to another. */
  onConnect?: ((from: PlacedBox, to: PlacedBox) => void) | undefined;
  /** What to show while there is nothing to draw. */
  empty?: ReactNode;
  handle?: Ref<WorkspaceHandle>;
  /** One more column in the checklist. */
  extra?: (scene: Scene) => ChecklistExtra | undefined;
  /** Buttons before the zoom buttons. */
  tools?: ReactNode;
  /** Called once the flowchart is found. */
  onFound?: () => void;
  sideLabel: string;
  /** The side content. `submitted`: a student sent it in and a reviewer approved it. `scene` and `programName` are null until the checklist is here. */
  side: (now: { scene: Scene | null; programName: string | null; submitted: boolean; picked: Details | null; /** The key of what is picked, also when it has no box. `turn` goes up with each pick. */ selected: { key: string; turn: number } | null; select: (id: string | null) => void }) => ReactNode;
}

/** A page with one flowchart: loads the checklist, draws it, and handles every way that can go wrong. */
export function Workspace({ header, title, program, id, moves = NO_MOVES, marks, onMove, own, onConnect, empty, handle, extra, tools, onFound, sideLabel, side }: WorkspaceProps) {
  const chart = useResource((signal) => (own ? Promise.resolve(null) : getClosestFlowchart(program, id, signal)), own ? 'own' : `${program} ${id}`);
  // By key, which survives a move to another term.
  const [picked, setPicked] = useState<{ key: string; turn: number } | null>(null);
  const pick = (key: string | null) => setPicked((now) => (key === null ? null : { key, turn: (now?.turn ?? 0) + 1 }));
  const [shown, setShown] = useState(0);
  const canvas = useRef<CanvasControls>(null);
  const [view, setView] = useView();
  const [exporting, setExporting] = useState(false);
  const editing = onMove !== undefined;
  const loaded = chart.data?.found ? chart.data.value : null;
  const checklist = useMemo(() => (own ? { ...own, programName: own.program, submitted: false, standsInFor: null } : loaded), [own?.courses, loaded]);
  const scene = useMemo(() => checklist && layout(checklist, { moves, editing }), [checklist, moves, editing]);
  const selected = scene?.boxes.find((b) => b.key === picked?.key)?.id ?? null;
  const setSelected = (boxId: string | null) => pick(scene?.boxes.find((b) => b.id === boxId)?.key ?? boxId);
  useImperativeHandle(handle, () => ({
    pick: (key) => {
      pick(key);
      setShown((n) => n + 1);
    },
    follow: (key) => setPicked((now) => now && { ...now, key }),
  }));
  // A course picked in a list, or just added, can be anywhere on the chart.
  useEffect(() => {
    if (shown && selected) canvas.current?.show(selected);
  }, [shown]);
  const paper = useMemo(() => {
    if (!checklist || !scene) return null;
    const grades = extra?.(scene)?.paper;
    return { checklist, programName: checklist.programName, moves, colors: colorsOf(marks ?? {}), gradeColors: gradeColorsOf(marks ?? {}), own: own !== undefined, ...(grades && { grades }) };
  }, [checklist, scene, moves, marks]);
  const found = chart.data?.found === true;
  useEffect(() => {
    if (found) onFound?.();
  }, [found]);
  useEffect(() => {
    const letGo = (event: KeyboardEvent) => event.key === 'Escape' && setPicked(null);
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
            tools={<>{tools}<Button size="sm" icon="download" disabled={!scene?.boxes.length && !scene?.options.length} onClick={() => setExporting(true)}>Export</Button>{!reads && <ZoomTools canvas={canvas} />}</>}
            canvas={panel(
              reads ? (
                <Box padding="lg">
                  <DataRegion {...region} skeleton={<Skeleton shape="row" count={12} />} isEmpty={(s) => !s.boxes.length && !s.options.length} empty={empty ?? <NoFlowchart why="This checklist has no courses." />}>
                    {(s) => <Checklist scene={s} selected={selected} onSelect={setSelected} extra={extra?.(s)} {...(marks && { marks })} />}
                  </DataRegion>
                </Box>
              ) : (
                <DataRegion
                  {...region}
                  fill
                  skeleton={<Box padding="lg"><Skeleton shape="course" count={24} /></Box>}
                  isEmpty={(s) => s.boxes.length === 0}
                  empty={empty ?? <NoFlowchart why="This checklist has no courses with a term, so there is nothing to draw." />}
                >
                  {(s) => <FlowCanvas scene={s} selected={selected} onSelect={setSelected} controls={canvas} onMove={onMove} onConnect={onConnect} {...(marks && { marks })} />}
                </DataRegion>
              ),
            )}
            sideLabel={sideLabel}
            side={side({ scene, programName: checklist?.programName ?? null, submitted: checklist?.submitted ?? false, selected: picked, picked: scene && selected ? details(scene, selected) : null, select: setSelected })}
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
