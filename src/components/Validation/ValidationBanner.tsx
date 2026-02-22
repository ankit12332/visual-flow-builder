import useFlowStore from '../../store/useFlowStore';
import { AlertCircle, AlertTriangle } from 'lucide-react';

export function ValidationBanner() {
  const validationErrors = useFlowStore(s => s.validationErrors);
  const selectNode = useFlowStore(s => s.selectNode);

  const errors = validationErrors.filter(e => e.type === 'error');
  const warnings = validationErrors.filter(e => e.type === 'warning');

  return (
    <div className="border-t border-bolna-border bg-bolna-surface px-4 py-2 flex flex-wrap gap-2 text-xs shrink-0">
      {errors.map((err, i) => (
        <button
          key={`e-${i}`}
          onClick={() => err.nodeId && selectNode(err.nodeId)}
          className="flex items-center gap-1 px-2 py-1 bg-red-400/10 text-red-400 border border-red-400/20 rounded hover:bg-red-400/20 transition-colors"
        >
          <AlertCircle size={12} />
          {err.message}
        </button>
      ))}
      {warnings.map((warn, i) => (
        <button
          key={`w-${i}`}
          onClick={() => warn.nodeId && selectNode(warn.nodeId)}
          className="flex items-center gap-1 px-2 py-1 bg-amber-400/10 text-amber-400 border border-amber-400/20 rounded hover:bg-amber-400/20 transition-colors"
        >
          <AlertTriangle size={12} />
          {warn.message}
        </button>
      ))}
    </div>
  );
}
