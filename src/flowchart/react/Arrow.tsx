import type { EdgeProps } from '@xyflow/react';
import type { FlowEdge, Tone } from './to-react-flow';

const STROKE: Record<Tone, string> = { plain: 'var(--color-wire)', odd: 'var(--color-warning)', strong: 'var(--color-accent)', dimmed: 'var(--color-line)' };
const DOTS = '2 4';

/** Arrow heads, one per tone. Drawn once per canvas. */
export function ArrowHeads() {
  return (
    <svg style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden="true">
      <defs>
        {(Object.keys(STROKE) as Tone[]).map((tone) => (
          <marker key={tone} id={`arrow-${tone}`} viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
            <path d="M0 0.5L7.5 4L0 7.5z" fill={STROKE[tone]} />
          </marker>
        ))}
      </defs>
    </svg>
  );
}

/** Follows the engine's route. React Flow's own paths would run through boxes. */
export function Arrow({ data }: EdgeProps<FlowEdge>) {
  if (!data) return null;
  return (
    <path
      data-arrow={data.soft ? 'soft' : 'hard'}
      d={data.path}
      fill="none"
      stroke={STROKE[data.tone]}
      strokeWidth={data.tone === 'strong' ? 1.75 : 1.25}
      strokeDasharray={data.soft ? DOTS : undefined}
      strokeLinejoin="round"
      markerEnd={`url(#arrow-${data.tone})`}
    />
  );
}

/** One arrow for the legend, drawn exactly as on the canvas. */
export function ArrowSample({ soft = false, odd = false }: { soft?: boolean; odd?: boolean }) {
  return (
    <svg width="40" height="12" viewBox="0 0 40 12" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M0 6H32" stroke={STROKE[odd ? 'odd' : 'plain']} strokeWidth="1.25" strokeDasharray={soft ? DOTS : undefined} />
      <path d="M32 2.5L39.5 6L32 9.5z" fill={STROKE[odd ? 'odd' : 'plain']} />
    </svg>
  );
}
