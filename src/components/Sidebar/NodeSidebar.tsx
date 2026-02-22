import useFlowStore from '../../store/useFlowStore';
import { NodeDetailsForm } from './NodeDetailsForm';
import { EdgeManager } from './EdgeManager';
import { X } from 'lucide-react';

export function NodeSidebar() {
  const selectedNodeId = useFlowStore(s => s.selectedNodeId);
  const selectNode = useFlowStore(s => s.selectNode);
  const node = useFlowStore(s => s.nodes.find(n => n.id === s.selectedNodeId));

  if (!selectedNodeId || !node) return null;

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-white text-sm tracking-tight">Node Properties</h2>
        <button
          onClick={() => selectNode(null)}
          className="p-1 text-slate-500 hover:text-bolna-teal transition-colors"
          aria-label="Close sidebar"
        >
          <X size={18} />
        </button>
      </div>
      <NodeDetailsForm node={node} />
      <div className="mt-6">
        <EdgeManager nodeId={selectedNodeId} />
      </div>
    </div>
  );
}
