import '@xyflow/react/dist/base.css';
import { Background, Handle, Position, ReactFlow, type Node, type NodeProps, type ReactFlowInstance } from '@xyflow/react';
import { createContext, use, useImperativeHandle, useMemo, useRef, useState, type CSSProperties, type FocusEvent, type Ref } from 'react';
import { CourseBox, TermColumn } from '@/design-system';
import { BOX, type Scene } from '../engine';
import { Arrow, ArrowHeads } from './Arrow';
import { toReactFlow, type CourseNodeData, type FlowEdge, type FlowNode, type TermNodeData } from './to-react-flow';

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
}

const ZOOM = { min: 0.15, max: 2, readable: 0.6, start: 0.8 };
const LOOK = { background: 'transparent', '--xy-attribution-background-color': 'transparent' } as CSSProperties;
const FIT = { padding: 0.04 };
const Actions = createContext<{ select: (id: string) => void; reveal: (event: FocusEvent<HTMLElement>, id: string) => void }>({ select: () => {}, reveal: () => {} });

const hidden = { opacity: 0, pointerEvents: 'none' } as const;

function CourseNode({ id, data }: NodeProps<Node<CourseNodeData, 'course'>>) {
  const { select, reveal } = use(Actions);
  const { course, note, selected, dimmed } = data;
  return (
    <>
      <Handle type="target" position={Position.Left} style={hidden} isConnectable={false} />
      <CourseBox code={course.code} title={course.title} units={course.units} note={note} selected={selected} dimmed={dimmed} onSelect={() => select(id)} onFocus={(event) => reveal(event, id)} />
      <Handle type="source" position={Position.Right} style={hidden} isConnectable={false} />
    </>
  );
}
function TermNode({ data: { column, startsYear } }: NodeProps<Node<TermNodeData, 'term'>>) {
  return <TermColumn {...(startsYear ? { year: column.year } : {})} term={column.term} academicYear={column.academicYear} units={column.units} count={column.count} />;
}
const nodeTypes = { course: CourseNode, term: TermNode };
const edgeTypes = { arrow: Arrow };

/** A read-only flowchart: drag to move around, scroll or pinch to zoom, pick a course to follow its chain. */
export function FlowCanvas({ scene, selected, onSelect, controls }: FlowCanvasProps) {
  const [ready, setReady] = useState(false);
  const flow = useRef<ReactFlowInstance<FlowNode, FlowEdge>>(null);
  const { nodes, edges } = useMemo(() => toReactFlow(scene, selected), [scene, selected]);

  useImperativeHandle(controls, () => ({
    zoomIn: () => void flow.current?.zoomIn({ duration: 0 }),
    zoomOut: () => void flow.current?.zoomOut({ duration: 0 }),
    fit: () => void flow.current?.fitView({ ...FIT, duration: 0 }),
  }), []);

  const actions = useMemo(() => ({
    select: (id: string) => onSelect(id === selected ? null : id),
    /** Brings a box into view when the keyboard reaches it. */
    reveal: (event: FocusEvent<HTMLElement>, id: string) => {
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

  /** Shows the whole chart if it stays readable. If not, starts at Year 1 in a readable size. */
  const start = async (instance: ReactFlowInstance<FlowNode, FlowEdge>) => {
    flow.current = instance;
    await instance.fitView({ ...FIT, duration: 0 });
    if (instance.getZoom() < ZOOM.readable) await instance.setViewport({ x: 0, y: 0, zoom: ZOOM.start }, { duration: 0 });
    setReady(true);
  };

  return (
    <Actions value={actions}>
      <ArrowHeads />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onInit={start}
        onPaneClick={() => onSelect(null)}
        // Without a handler, React Flow lets clicks fall through nodes that cannot be dragged.
        onNodeClick={() => {}}
        minZoom={ZOOM.min}
        maxZoom={ZOOM.max}
        nodesDraggable={false}
        nodesConnectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        zoomOnDoubleClick={false}
        deleteKeyCode={null}
        // Hidden until it is in its first position, so it never jumps.
        style={{ ...LOOK, visibility: ready ? 'visible' : 'hidden' }}
      >
        <Background color="var(--color-line)" bgColor="transparent" gap={18} size={1} />
      </ReactFlow>
    </Actions>
  );
}
