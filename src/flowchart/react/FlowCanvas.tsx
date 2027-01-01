import '@xyflow/react/dist/base.css';
import { Background, Handle, Position, ReactFlow, type Node, type NodeProps, type ReactFlowInstance, type Viewport } from '@xyflow/react';
import { createContext, use, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type FocusEvent, type Ref } from 'react';
import { CourseBox, TermColumn } from '@/design-system';
import { BOX, cellAt, freeRow, type Cell, type PlacedBox, type Point, type Scene } from '../engine';
import { Arrow, ArrowHeads } from './Arrow';
import { firstView, PADDING } from './first-view';
import { toReactFlow, type CourseNodeData, type FlowEdge, type FlowNode, type Marks, type TermNodeData } from './to-react-flow';

export interface CanvasControls {
  zoomIn: () => void;
  zoomOut: () => void;
  fit: () => void;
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
}

const ZOOM = { min: 0.15, max: 2 };
const LOOK = { background: 'transparent', '--xy-attribution-background-color': 'transparent' } as CSSProperties;
const FIT = { padding: PADDING };
const Actions = createContext<{ select: (id: string) => void; reveal: (event: FocusEvent<HTMLElement>, id: string) => void }>({ select: () => {}, reveal: () => {} });

const hidden = { opacity: 0, pointerEvents: 'none' } as const;

function CourseNode({ id, data }: NodeProps<Node<CourseNodeData, 'course'>>) {
  const { select, reveal } = use(Actions);
  const { course, note, color, comment, selected, dimmed } = data;
  return (
    <>
      <Handle type="target" position={Position.Left} style={hidden} isConnectable={false} />
      <CourseBox code={course.code} title={course.title} units={course.units} nonAcademic={course.unitType === 'non-academic'} note={note} color={color} comment={comment} selected={selected} dimmed={dimmed} onSelect={() => select(id)} onFocus={(event) => reveal(event, id)} />
      <Handle type="source" position={Position.Right} style={hidden} isConnectable={false} />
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

/** A flowchart: drag to move around, scroll or pinch to zoom, pick a course to follow its chain. */
export function FlowCanvas({ scene, selected, onSelect, controls, marks, onMove }: FlowCanvasProps) {
  const flow = useRef<ReactFlowInstance<FlowNode, FlowEdge>>(null);
  // With a finger, a drag scrolls the chart: boxes would move by accident all the time. The Term field moves them instead.
  const [finger] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches);
  const editable = onMove !== undefined && !finger;
  const chart = useMemo(() => toReactFlow(scene, selected, { ...(marks && { marks }), editable }), [scene, selected, marks, editable]);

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

  useImperativeHandle(controls, () => ({
    zoomIn: () => void flow.current?.zoomIn({ duration: 0 }),
    zoomOut: () => void flow.current?.zoomOut({ duration: 0 }),
    fit: () => void flow.current?.fitView({ ...FIT, duration: 0 }),
  }), []);

  const actions = useMemo(() => ({
    select: (id: string) => onSelect(id === selected ? null : id),
    /** Brings a box into view when the keyboard reaches it. */
    reveal: (event: FocusEvent<HTMLElement>, id: string) => {
      // A mouse press also focuses. Moving the chart then would pull the box away before the release.
      if (!event.currentTarget.matches(':focus-visible')) return;
      const frame = event.currentTarget.closest('.react-flow');
      const box = scene.boxes.find((b) => b.id === id);
      const view = flow.current?.getViewport();
      if (!frame || !box || !view) return;
      // Worked out from the view, not the page: by now the browser may have scrolled the box in by itself.
      const inside = (at: number, size: number, offset: number, room: number) => at * view.zoom + offset >= 0 && (at + size) * view.zoom + offset <= room;
      if (inside(box.x, BOX.width, view.x, frame.clientWidth) && inside(box.y, BOX.height, view.y, frame.clientHeight)) return;
      void flow.current?.setCenter(box.x + BOX.width / 2, box.y + BOX.height / 2, { zoom: flow.current.getZoom(), duration: 0 });
    },
  }), [onSelect, scene, selected]);

  // Measured before anything is drawn, so the chart appears in its place and never jumps.
  const room = useRef<SVGSVGElement>(null);
  const [view, setView] = useState<Viewport | null>(null);
  useLayoutEffect(() => {
    const size = room.current?.getBoundingClientRect();
    if (size) setView(firstView(scene, size));
  }, [scene]);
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
        nodesConnectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        zoomOnDoubleClick={false}
        deleteKeyCode={null}
        style={LOOK}
      >
        <Background color="var(--color-line)" bgColor="transparent" gap={18} size={1} />
      </ReactFlow>
    </Actions>
  );
}
