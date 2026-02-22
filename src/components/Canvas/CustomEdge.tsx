import { BaseEdge, EdgeLabelRenderer, getBezierPath } from '@xyflow/react';
import type { EdgeProps } from '@xyflow/react';
import type { FlowEdge } from '../../store/types';

export function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps<FlowEdge>) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: selected ? '#7ED6DF' : '#1a3350',
          strokeWidth: selected ? 2.5 : 1.8,
          transition: 'stroke 0.15s, stroke-width 0.15s',
        }}
      />
      {data?.condition && (
        <EdgeLabelRenderer>
          <div
            className="absolute pointer-events-auto nodrag nopan bg-bolna-card text-[11px] font-medium text-bolna-teal px-2 py-0.5 rounded-full border border-bolna-border shadow-sm whitespace-nowrap"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            }}
          >
            {data.condition}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}
