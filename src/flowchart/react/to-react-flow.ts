import type { Edge, Node } from '@xyflow/react';
import type { CourseColor } from '@/design-system';
import { BOX, related, type Course, type PlacedColumn, type Scene } from '../engine';

/** A student's own color and note, by box key. */
export type Marks = Record<string, { color?: CourseColor | undefined; note?: string | undefined; /** The color says how it was graded. Nobody picked it. */ fromGrade?: boolean }>;
export type CourseNodeData = { course: Course; note: string; color: CourseColor | null; comment: string; selected: boolean; dimmed: boolean };
export type TermNodeData = { column: PlacedColumn; startsYear: boolean };
/** `odd`: the prerequisite comes in the same or a later term. */
export type Tone = 'plain' | 'odd' | 'strong' | 'dimmed';
export type ArrowData = { path: string; soft: boolean; tone: Tone };
export type FlowNode = Node<CourseNodeData, 'course'> | Node<TermNodeData, 'term'> | Node<Record<string, never>, 'slot'>;
export type FlowEdge = Edge<ArrowData, 'arrow'>;

/** The engine's scene as React Flow nodes and edges. Positions and routes are passed on untouched. */
export function toReactFlow(scene: Scene, selected: string | null, { marks = {}, editable = false, connectable = false }: { marks?: Marks; editable?: boolean; connectable?: boolean } = {}): { nodes: FlowNode[]; edges: FlowEdge[] } {
  const chosen = selected && scene.boxes.some((b) => b.id === selected) ? related(scene.lines, selected) : null;
  const still = { draggable: false, selectable: false, focusable: false, connectable: false, deletable: false };

  const terms = scene.columns.map((column, i): FlowNode => ({
    ...still,
    id: `term-${column.year}-${column.term}`,
    type: 'term',
    position: { x: column.x, y: 0 },
    width: column.width,
    height: scene.height,
    zIndex: -1,
    data: { column, startsYear: column.year !== scene.columns[i - 1]?.year },
  }));
  const courses = scene.boxes.map((box): FlowNode => ({
    ...still,
    draggable: editable,
    connectable,
    id: box.id,
    type: 'course',
    position: { x: box.x, y: box.y },
    width: BOX.width,
    height: BOX.height,
    data: {
      course: box.course,
      note: [box.course.preNotes, box.unlinked.length ? `also needs ${box.unlinked.map((u) => u.code).join(', ')}` : ''].filter(Boolean).join('; '),
      color: marks[box.key]?.color ?? null,
      comment: marks[box.key]?.note ?? '',
      selected: box.id === selected,
      dimmed: chosen !== null && !chosen.has(box.id),
    },
  }));
  const edges = scene.lines.map((line): FlowEdge => {
    const tone: Tone = !chosen ? (line.direction === 'forward' ? 'plain' : 'odd') : chosen.has(line.from) && chosen.has(line.to) ? 'strong' : 'dimmed';
    return {
    id: line.id,
    type: 'arrow',
    source: line.from,
    target: line.to,
    focusable: false,
    selectable: false,
    data: {
      path: `M${line.points.map((p) => `${p.x} ${p.y}`).join('L')}`,
      soft: line.kind === 'soft',
      tone,
    },
    // Arrows of one course share a stretch, so the lit one has to be on top.
    zIndex: tone === 'strong' ? 1 : 0,
    };
  });
  return { nodes: [...terms, ...courses], edges };
}
