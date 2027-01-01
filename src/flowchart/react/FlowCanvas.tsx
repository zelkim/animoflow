import '@xyflow/react/dist/base.css';
import { Background, ConnectionLineType, Handle, Position, ReactFlow, type Node, type NodeProps, type ReactFlowInstance, type Viewport } from '@xyflow/react';
import { createContext, use, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FocusEvent, type Ref } from 'react';
import { CourseBox, TermColumn } from '@/design-system';
import { BOX, cellAt, freeRow, type Cell, type PlacedBox, type Point, type Scene } from '../engine';
import { Arrow, ArrowHeads } from './Arrow';
import { turnWheel } from './wheel';
import { firstView, PADDING } from './first-view';
import { toReactFlow, type CourseNodeData, type FlowEdge, type FlowNode, type Marks, type TermNodeData } from './to-react-flow';

export interface CanvasControls {
  zoomIn: () => void;
  zoomOut: () => void;
  fit: () => void;
  /** Brings a box into view, if it is not. */
  show: (id: string) => void;
}
export interface FlowCanvasProps {
  scene: Scene;
  /** The id of the chosen box. Its whole chain is lit and the rest is dimmed. */
  selected: string | null;
  onSelect: (id: string | null) => void;
  controls?: Ref<CanvasControls>;
  marks?: Marks;
  /** Given, courses can be dragged. They always land in a free cell. */
  onMove?: ((box: PlacedBox, to: Cell) => void) | undefined;
  /** Given, an arrow can be drawn from one course to another. */
  onConnect?: ((from: PlacedBox, to: PlacedBox) => void) | undefined;
}

/** Space left around a box that is brought into view. */
const MARGIN = 24;
const ZOOM = { min: 0.15, max: 2 };
const LOOK = { background: 'transparent', '--xy-attribution-background-color': 'transparent' } as CSSProperties;
const FIT = { padding: PADDING };
const Actions = createContext<{ select: (id: string) => void; reveal: (event: FocusEvent<HTMLElement>, id: string) => void }>({ select: () => {}, reveal: () => {} });

const hidden = { opacity: 0, pointerEvents: 'none' } as const;
/** Where arrows are drawn from: a small dot in a target large enough to hit. */
const dot = { width: 16, height: 16, border: 0, borderRadius: 8, background: 'radial-gradient(circle, var(--color-muted) 3px, transparent 3.5px)' } as const;
/** Arrows snap to the left side of a box. Showing that on every box would hide the arrowheads. */
const target = { opacity: 0 } as const;
const DRAWN = { stroke: 'var(--color-accent)', strokeWidth: 2 };

function CourseNode({ id, data, isConnectable }: NodeProps<Node<CourseNodeData, 'course'>>) {
  const { select, reveal } = use(Actions);
  const { course, note, color, comment, selected, dimmed } = data;
  return (
    <>
      <Handle type="target" position={Position.Left} style={isConnectable ? target : hidden} isConnectable={isConnectable} />
      <CourseBox code={course.code} title={course.title} units={course.units} nonAcademic={course.unitType === 'non-academic'} note={note} color={color} comment={comment} selected={selected} dimmed={dimmed} onSelect={() => select(id)} onFocus={(event) => reveal(event, id)} />
      <Handle type="source" position={Position.Right} style={isConnectable ? dot : hidden} isConnectable={isConnectable} />
    </>
  );
}
function TermNode({ data: { column, startsYear } }: NodeProps<Node<TermNodeData, 'term'>>) {
  return <TermColumn {...(startsYear ? { year: column.year } : {})} term={column.term} academicYear={column.academicYear} units={column.units} nonAcademicUnits={column.nonAcademicUnits} count={column.count} />;
}
/** Shows where a dragged course will land. */
function SlotNode() {
  return (
    <svg width={BOX.width} height={BOX.height} aria-hidden="true">
      <rect x="0.5" y="0.5" width={BOX.width - 1} height={BOX.height - 1} rx="8" fill="var(--color-accent-soft)" stroke="var(--color-accent)" strokeDasharray="4 4" />
    </svg>
  );
}
const nodeTypes = { course: CourseNode, term: TermNode, slot: SlotNode };
const edgeTypes = { arrow: Arrow };

/** A flowchart: drag or scroll to move around, pinch or hold Ctrl or Alt to zoom, pick a course to follow its chain. */
export function FlowCanvas({ scene, selected, onSelect, controls, marks, onMove, onConnect }: FlowCanvasProps) {
  const flow = useRef<ReactFlowInstance<FlowNode, FlowEdge>>(null);
  // With a finger, a drag scrolls the chart: boxes would move by accident all the time. The Term field moves them instead.
  const [finger] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches);
  const editable = onMove !== undefined && !finger;
  const connectable = onConnect !== undefined && !finger;
  const chart = useMemo(() => toReactFlow(scene, selected, { ...(marks && { marks }), editable, connectable }), [scene, selected, marks, editable, connectable]);

  // While a course is dragged, it follows the pointer, its arrows are hidden, and a slot shows where it will land.
  const [drag, setDrag] = useState<{ id: string; at: Point } | null>(null);
  const landing = (id: string, at: Point): Cell => {
    const cell = cellAt(scene, { x: at.x + BOX.width / 2, y: at.y + BOX.height / 2 });
    return { ...cell, row: freeRow(scene, cell, id) };
  };
  const { nodes, edges } = drag ? dragged() : chart;
  function dragged() {
    if (!drag) return chart;
    const cell = landing(drag.id, drag.at);
    const column = scene.columns.find((c) => c.year === cell.year && c.term === cell.term);
    const lane = scene.boxes.find((b) => b.id !== drag.id && scene.columns[b.column] === column);
    // The box sits in the middle of its column, unless another box there says exactly where.
    const x = lane?.x ?? (column ? column.x + (column.width - BOX.width) / 2 : drag.at.x);
    const y = scene.rows[cell.row] ?? (scene.rows.at(-1) ?? 0) + BOX.height;
    const slot: FlowNode = { id: 'slot', type: 'slot', position: { x, y }, width: BOX.width, height: BOX.height, data: {}, draggable: false, selectable: false, focusable: false, zIndex: 0 };
    return {
      nodes: [...chart.nodes.map((n) => (n.id === drag.id ? { ...n, position: drag.at, zIndex: 2 } : n)), slot],
      edges: chart.edges.filter((e) => e.source !== drag.id && e.target !== drag.id),
    };
  }

  const frame = useRef<Element | null>(null);
  const show = (id: string) => {
    const box = scene.boxes.find((b) => b.id === id);
    const view = flow.current?.getViewport();
    if (!frame.current || !box || !view) return;
    // Worked out from the view, not the page: by now the browser may have scrolled the box in by itself.
    // Moves no further than it has to, so people keep their bearings.
    const shift = (at: number, size: number, offset: number, room: number) => {
      const [start, end] = [at * view.zoom + offset, (at + size) * view.zoom + offset];
      return start < 0 ? MARGIN - start : end > room ? room - MARGIN - end : 0;
    };
    const [x, y] = [shift(box.x, BOX.width, view.x, frame.current.clientWidth), shift(box.y, BOX.height, view.y, frame.current.clientHeight)];
    if (x || y) void flow.current?.setViewport({ x: view.x + x, y: view.y + y, zoom: view.zoom }, { duration: 0 });
  };

  useImperativeHandle(controls, () => ({
    show,
    zoomIn: () => void flow.current?.zoomIn({ duration: 0 }),
    zoomOut: () => void flow.current?.zoomOut({ duration: 0 }),
    fit: () => void flow.current?.fitView({ ...FIT, duration: 0 }),
  }), [scene]);

  const actions = useMemo(() => ({
    select: (id: string) => onSelect(id === selected ? null : id),
    /** Brings a box into view when the keyboard reaches it. */
    reveal: (event: FocusEvent<HTMLElement>, id: string) => {
      // A mouse press also focuses. Moving the chart then would pull the box away before the release.
      if (!event.currentTarget.matches(':focus-visible')) return;
      show(id);
    },
  }), [onSelect, scene, selected]);

  // Measured before anything is drawn, so the chart appears in its place and never jumps.
  const room = useRef<SVGSVGElement>(null);
  const [view, setView] = useState<Viewport | null>(null);
  useLayoutEffect(() => {
    frame.current = room.current?.parentElement ?? frame.current;
    const size = room.current?.getBoundingClientRect();
    if (size) setView(firstView(scene, size));
  }, [scene]);
  const ready = view !== null;
  useEffect(() => {
    const canvas = frame.current;
    if (!ready || !canvas) return;
    const turn = (event: Event) => {
      const now = flow.current?.getViewport();
      if (!(event instanceof WheelEvent) || !now) return;
      const { left, top } = canvas.getBoundingClientRect();
      const next = turnWheel(now, event, { x: event.clientX - left, y: event.clientY - top }, ZOOM);
      if (!next) return;
      // Neither the page nor the browser's history moves along.
      event.preventDefault();
      event.stopPropagation();
      void flow.current?.setViewport(next, { duration: 0 });
    };
    // Not React's onWheel: that one cannot keep the page from scrolling.
    canvas.addEventListener('wheel', turn, { capture: true, passive: false });
    return () => canvas.removeEventListener('wheel', turn, { capture: true });
  }, [ready]);
  if (!view) return <svg ref={room} width="100%" height="100%" aria-hidden="true" />;

  return (
    <Actions value={actions}>
      <ArrowHeads />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultViewport={view}
        onInit={(instance) => {
          flow.current = instance;
        }}
        onPaneClick={() => onSelect(null)}
        // Without a handler, React Flow lets clicks fall through nodes that cannot be dragged.
        onNodeClick={() => {}}
        onNodeDrag={(_, node) => setDrag({ id: node.id, at: node.position })}
        onNodeDragStop={(_, node) => {
          setDrag(null);
          const box = scene.boxes.find((b) => b.id === node.id);
          const to = landing(node.id, node.position);
          const from = scene.columns[box?.column ?? -1];
          if (box && drag && (from?.year !== to.year || from.term !== to.term || box.row !== to.row)) onMove?.(box, to);
        }}
        nodeDragThreshold={4}
        minZoom={ZOOM.min}
        maxZoom={ZOOM.max}
        nodesConnectable={connectable}
        connectionRadius={40}
        // Scrolling by itself near the edge would move the target away from under the pointer.
        autoPanOnConnect={false}
        connectionLineType={ConnectionLineType.SmoothStep}
        connectionLineStyle={DRAWN}
        isValidConnection={({ source, target }) => source !== target}
        onConnect={({ source, target }) => {
          const [from, to] = [source, target].map((id) => scene.boxes.find((b) => b.id === id));
          if (from && to) onConnect?.(from, to);
        }}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        zoomOnDoubleClick={false}
        panOnScroll
        // As far as a page would scroll. React Flow goes half as far by itself.
        panOnScrollSpeed={1}
        deleteKeyCode={null}
        style={LOOK}
      >
        <Background color="var(--color-line)" bgColor="transparent" gap={18} size={1} />
      </ReactFlow>
    </Actions>
  );
}
