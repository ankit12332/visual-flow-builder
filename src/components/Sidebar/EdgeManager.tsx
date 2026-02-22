import useFlowStore from '../../store/useFlowStore';
import { Plus, Trash2 } from 'lucide-react';

interface Props {
  nodeId: string;
}

export function EdgeManager({ nodeId }: Props) {
  const nodes = useFlowStore(s => s.nodes);
  const edges = useFlowStore(s => s.edges);
  const addEdge = useFlowStore(s => s.addEdge);
  const updateEdgeData = useFlowStore(s => s.updateEdgeData);
  const deleteEdge = useFlowStore(s => s.deleteEdge);

  const outgoingEdges = edges.filter(e => e.source === nodeId);
  const availableTargets = nodes.filter(n => n.id !== nodeId);

  const handleAddEdge = () => {
    const first = availableTargets.find(t => !outgoingEdges.some(e => e.target === t.id));
    if (first) addEdge(nodeId, first.id);
  };

  const selectCls = 'w-full px-2 py-1 text-xs bg-bolna-input border border-bolna-border rounded text-white focus:outline-none focus:ring-1 focus:ring-bolna-teal';
  const inputCls = 'w-full px-2 py-1 text-xs bg-bolna-input border border-bolna-border rounded text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-bolna-teal';

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-slate-300">Outgoing Edges</h3>
        <button
          onClick={handleAddEdge}
          disabled={availableTargets.length === 0 || outgoingEdges.length >= availableTargets.length}
          className="p-1 text-bolna-teal hover:text-bolna-teal-muted disabled:text-slate-600 transition-colors"
          title="Add edge"
          aria-label="Add edge"
        >
          <Plus size={16} />
        </button>
      </div>

      {outgoingEdges.length === 0 ? (
        <p className="text-xs text-slate-500">No outgoing edges</p>
      ) : (
        <div className="space-y-2">
          {outgoingEdges.map(edge => {
            const targetNode = nodes.find(n => n.id === edge.target);
            return (
              <div key={edge.id} className="border border-bolna-border rounded p-2 space-y-2 bg-bolna-card/50">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">
                    &rarr; {targetNode?.data.nodeId ?? 'Unknown'}
                  </span>
                  <button
                    onClick={() => deleteEdge(edge.id)}
                    className="p-0.5 text-slate-500 hover:text-red-400 transition-colors"
                    aria-label="Remove edge"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <select
                  value={edge.target}
                  onChange={e => {
                    deleteEdge(edge.id);
                    addEdge(nodeId, e.target.value, edge.data?.condition ?? '');
                  }}
                  className={selectCls}
                >
                  {availableTargets.map(t => (
                    <option key={t.id} value={t.id}>{t.data.nodeId}</option>
                  ))}
                </select>
                <input
                  type="text"
                  value={edge.data?.condition ?? ''}
                  onChange={e => updateEdgeData(edge.id, { condition: e.target.value })}
                  placeholder="Condition..."
                  className={inputCls}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
