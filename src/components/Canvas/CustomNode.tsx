import { Handle, Position } from '@xyflow/react';
import type { NodeProps } from '@xyflow/react';
import type { FlowNode } from '../../store/types';
import { Star, Trash2 } from 'lucide-react';
import useFlowStore from '../../store/useFlowStore';

export function CustomNode({ id, data, selected }: NodeProps<FlowNode>) {
  const deleteNode = useFlowStore(s => s.deleteNode);
  const setStartNode = useFlowStore(s => s.setStartNode);
  const validationErrors = useFlowStore(s => s.validationErrors);

  const nodeErrors = validationErrors.filter(e => e.nodeId === id);
  const hasError = nodeErrors.some(e => e.type === 'error');
  const hasWarning = !hasError && nodeErrors.some(e => e.type === 'warning');

  // Left accent color — mirrors Bolna's section badges
  let accent = 'border-l-bolna-teal-dark';
  if (data.isStart) accent = 'border-l-emerald-500';
  else if (hasError) accent = 'border-l-red-400';
  else if (hasWarning) accent = 'border-l-amber-400';

  return (
    <div
      className={`
        animate-node-enter
        rounded-lg bg-bolna-card min-w-[170px]
        border border-bolna-border border-l-[3px] ${accent}
        transition-shadow duration-150
        ${selected ? 'shadow-lg shadow-bolna-teal/10 ring-1 ring-bolna-teal/40' : 'hover:shadow-md hover:shadow-black/30'}
      `}
    >
      <Handle type="target" position={Position.Top} className="!bg-bolna-teal !w-2.5 !h-2.5 !border-2 !border-bolna-card" />

      <div className="px-3 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {data.isStart && (
              <span className="shrink-0 bg-[rgba(10,72,71,0.4)] text-bolna-teal text-[10px] font-semibold tracking-widest uppercase px-1.5 py-0.5 border border-bolna-teal-dark">
                Start
              </span>
            )}
            <span className="font-medium text-sm text-white truncate">{data.nodeId}</span>
          </div>
          <div className="flex gap-0.5 shrink-0">
            {!data.isStart && (
              <button
                onClick={(e) => { e.stopPropagation(); setStartNode(id); }}
                className="p-1 rounded text-slate-500 hover:text-bolna-teal hover:bg-bolna-teal-dark/30 transition-colors"
                title="Set as start node"
                aria-label="Set as start node"
              >
                <Star size={13} />
              </button>
            )}
            <button
              onClick={(e) => { e.stopPropagation(); deleteNode(id); }}
              className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-colors"
              title="Delete node"
              aria-label="Delete node"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {data.name && data.name !== data.nodeId && (
          <p className="text-xs text-slate-400 mt-1 leading-snug">{data.name}</p>
        )}

        {data.description && (
          <p className="text-[11px] text-slate-500 mt-1 truncate max-w-[190px] leading-snug">
            {data.description}
          </p>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-bolna-teal !w-2.5 !h-2.5 !border-2 !border-bolna-card" />
    </div>
  );
}
