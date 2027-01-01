import type { Edge, Node } from '@xyflow/react';
import type { Scene } from '../engine';
export const toReactFlow = (_scene: Scene, _selected: string | null): { nodes: Node[]; edges: Edge[] } => ({ nodes: [], edges: [] });
