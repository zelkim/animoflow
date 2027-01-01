import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppShell, Box, CanvasPage, DataRegion, EmptyState, IconButton, Skeleton, Tooltip } from '@/design-system';
import { ApiError, getChecklist } from '@/shared/animoapi';
import { useResource } from '@/shared/useResource';
import { layout, type Cell, type Moves, type PlacedBox, type Scene } from '../engine';
import { details, type Details } from './details';
import { FlowCanvas, type CanvasControls } from './FlowCanvas';
import type { Marks } from './to-react-flow';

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
  /** Buttons before the zoom buttons. */
  tools?: ReactNode;
  sideLabel: string;
  /** The side content. `scene` and `programName` are null until the checklist is here. */
  side: (now: { scene: Scene | null; programName: string | null; picked: Details | null; select: (id: string | null) => void }) => ReactNode;
}

/** A page with one flowchart: loads the checklist, draws it, and handles every way that can go wrong. */
export function Workspace({ header, title, program, id, moves = NO_MOVES, marks, onMove, tools, sideLabel, side }: WorkspaceProps) {
  const chart = useResource((signal) => getChecklist(program, id, signal), `${program} ${id}`);
  const [selected, setSelected] = useState<string | null>(null);
  const canvas = useRef<CanvasControls>(null);
  const editing = onMove !== undefined;
  const scene = useMemo(() => (chart.data?.found ? layout(chart.data.value, { moves, editing }) : null), [chart.data, moves, editing]);

  useEffect(() => {
    const letGo = (event: KeyboardEvent) => event.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', letGo);
    return () => window.removeEventListener('keydown', letGo);
  }, []);

  if (chart.data && !chart.data.found) return <AppShell header={header}><NoFlowchart why={chart.data.message} /></AppShell>;

  return (
    <AppShell header={header} fill>
      <CanvasPage
        title={title}
        canvasLabel="Flowchart"
        tools={
          <>
            {tools}
            <Tooltip text="Zoom out"><IconButton icon="minus" label="Zoom out" onClick={() => canvas.current?.zoomOut()} /></Tooltip>
            <Tooltip text="Zoom in"><IconButton icon="plus" label="Zoom in" onClick={() => canvas.current?.zoomIn()} /></Tooltip>
            <Tooltip text="Fit to screen"><IconButton icon="fit" label="Fit to screen" onClick={() => canvas.current?.fit()} /></Tooltip>
          </>
        }
        canvas={
          <DataRegion
            fill
            label="Courses by term"
            data={scene}
            error={chart.error && { what: 'The flowchart could not be loaded', fault: chart.error instanceof ApiError ? chart.error.fault : 'us' }}
            refreshing={chart.refreshing}
            onRetry={chart.retry}
            skeleton={<Box padding="lg"><Skeleton shape="course" count={24} /></Box>}
            isEmpty={(s) => s.boxes.length === 0}
            empty={<NoFlowchart why="This checklist has no courses with a term, so there is nothing to draw." />}
          >
            {(s) => <FlowCanvas scene={s} selected={selected} onSelect={setSelected} controls={canvas} onMove={onMove} {...(marks && { marks })} />}
          </DataRegion>
        }
        sideLabel={sideLabel}
        side={side({ scene, programName: chart.data?.found ? chart.data.value.programName : null, picked: scene && selected ? details(scene, selected) : null, select: setSelected })}
      />
    </AppShell>
  );
}

export function NoFlowchart({ why }: { why: string }) {
  return <EmptyState reason="first-use" title="No such flowchart" body={why} action={{ label: 'Pick a program', onClick: goHome }} />;
}
