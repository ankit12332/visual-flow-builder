import type { FlowNode } from '../../store/types';
import useFlowStore from '../../store/useFlowStore';

interface Props {
  node: FlowNode;
}

const inputCls = 'w-full px-3 py-1.5 text-sm bg-bolna-input border border-bolna-border rounded text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-bolna-teal focus:border-bolna-teal';

export function NodeDetailsForm({ node }: Props) {
  const updateNodeData = useFlowStore(s => s.updateNodeData);
  const setStartNode = useFlowStore(s => s.setStartNode);
  const deleteNode = useFlowStore(s => s.deleteNode);
  const selectNode = useFlowStore(s => s.selectNode);
  const validationErrors = useFlowStore(s => s.validationErrors);

  const nodeErrors = validationErrors.filter(e => e.nodeId === node.id);

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Node ID</label>
        <input
          type="text"
          value={node.data.nodeId}
          onChange={e => updateNodeData(node.id, { nodeId: e.target.value })}
          className={inputCls}
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Name</label>
        <input
          type="text"
          value={node.data.name}
          onChange={e => updateNodeData(node.id, { name: e.target.value })}
          className={inputCls}
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1">Description</label>
        <textarea
          value={node.data.description}
          onChange={e => updateNodeData(node.id, { description: e.target.value })}
          rows={3}
          className={`${inputCls} resize-none`}
          placeholder="Enter description..."
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
        <input
          type="checkbox"
          checked={node.data.isStart}
          onChange={() => setStartNode(node.id)}
          className="rounded border-bolna-border bg-bolna-input accent-bolna-teal"
        />
        Start Node
      </label>

      {nodeErrors.length > 0 && (
        <div className="space-y-1">
          {nodeErrors.map((err, i) => (
            <div
              key={i}
              className={`text-xs px-2 py-1 rounded ${
                err.type === 'error'
                  ? 'bg-red-400/10 text-red-400 border border-red-400/20'
                  : 'bg-amber-400/10 text-amber-400 border border-amber-400/20'
              }`}
            >
              {err.message}
            </div>
          ))}
        </div>
      )}

      <button
        onClick={() => { deleteNode(node.id); selectNode(null); }}
        className="w-full mt-2 px-3 py-1.5 text-sm text-red-400 border border-red-400/20 rounded hover:bg-red-400/10 transition-colors"
      >
        Delete Node
      </button>
    </div>
  );
}
