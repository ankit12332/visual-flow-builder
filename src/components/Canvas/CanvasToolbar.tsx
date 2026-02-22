import { Plus, Upload, RotateCcw, Undo2, Redo2, LayoutGrid, Code } from 'lucide-react';
import { useRef } from 'react';
import useFlowStore from '../../store/useFlowStore';
import useToastStore from '../../store/useToastStore';

interface Props {
  onToggleJSON: () => void;
  mobileJSONOpen: boolean;
}

export function CanvasToolbar({ onToggleJSON, mobileJSONOpen }: Props) {
  const addNode = useFlowStore(s => s.addNode);
  const reset = useFlowStore(s => s.reset);
  const importJSON = useFlowStore(s => s.importJSON);
  const undo = useFlowStore(s => s.undo);
  const redo = useFlowStore(s => s.redo);
  const autoLayout = useFlowStore(s => s.applyAutoLayout);
  const canUndo = useFlowStore(s => s._past.length > 0);
  const canRedo = useFlowStore(s => s._future.length > 0);
  const nodeCount = useFlowStore(s => s.nodes.length);
  const edgeCount = useFlowStore(s => s.edges.length);
  const push = useToastStore(s => s.push);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      file.text().then(text => {
        importJSON(text);
        push('Flow imported', 'success');
      });
    }
    e.target.value = '';
  };

  const btn = 'flex items-center gap-1.5 px-2 py-1.5 rounded text-sm transition-colors sm:px-2.5';
  const btnGhost = `${btn} text-slate-400 hover:text-bolna-teal hover:bg-bolna-card`;

  return (
    <div className="h-12 bg-bolna-surface border-b border-bolna-border flex items-center gap-1 px-2 sm:px-4 shrink-0 overflow-x-auto">
      {/* Brand */}
      <span className="text-sm font-semibold text-bolna-teal tracking-tight mr-1 sm:mr-3 shrink-0">
        <span className="hidden sm:inline">Bolna </span>Flow
      </span>

      <div className="w-px h-5 bg-bolna-border mx-0.5 sm:mx-1 shrink-0" />

      {/* Add Node */}
      <button
        onClick={() => addNode()}
        className={`${btn} bg-bolna-teal text-black font-medium hover:brightness-110 shrink-0`}
      >
        <Plus size={15} />
        <span className="hidden sm:inline">Add Node</span>
      </button>

      <div className="w-px h-5 bg-bolna-border mx-0.5 sm:mx-1 shrink-0" />

      {/* Undo / Redo */}
      <button
        onClick={undo}
        disabled={!canUndo}
        className={`${btnGhost} disabled:opacity-25 disabled:cursor-default disabled:hover:bg-transparent disabled:hover:text-slate-400 shrink-0`}
        title="Undo (Ctrl+Z)"
        aria-label="Undo"
      >
        <Undo2 size={15} />
      </button>
      <button
        onClick={redo}
        disabled={!canRedo}
        className={`${btnGhost} disabled:opacity-25 disabled:cursor-default disabled:hover:bg-transparent disabled:hover:text-slate-400 shrink-0`}
        title="Redo (Ctrl+Shift+Z)"
        aria-label="Redo"
      >
        <Redo2 size={15} />
      </button>

      <div className="w-px h-5 bg-bolna-border mx-0.5 sm:mx-1 shrink-0" />

      {/* Layout */}
      <button
        onClick={() => { autoLayout(); push('Layout applied', 'info'); }}
        disabled={nodeCount === 0}
        className={`${btnGhost} disabled:opacity-25 disabled:cursor-default shrink-0`}
        title="Auto-layout nodes"
      >
        <LayoutGrid size={15} />
        <span className="hidden md:inline">Layout</span>
      </button>

      {/* Import */}
      <button onClick={() => fileInputRef.current?.click()} className={`${btnGhost} shrink-0`} title="Import JSON file">
        <Upload size={15} />
        <span className="hidden md:inline">Import</span>
      </button>

      {/* Reset */}
      <button onClick={reset} className={`${btnGhost} shrink-0`} title="Clear canvas">
        <RotateCcw size={15} />
        <span className="hidden md:inline">Reset</span>
      </button>

      <div className="w-px h-5 bg-bolna-border mx-0.5 sm:mx-1 shrink-0 lg:hidden" />

      {/* JSON toggle — mobile/tablet only */}
      <button
        onClick={onToggleJSON}
        className={`${btn} shrink-0 lg:hidden ${
          mobileJSONOpen
            ? 'bg-bolna-teal-dark text-bolna-teal'
            : 'text-slate-400 hover:text-bolna-teal hover:bg-bolna-card'
        }`}
        title="Toggle JSON panel"
        aria-label="Toggle JSON panel"
      >
        <Code size={15} />
        <span className="hidden sm:inline">JSON</span>
      </button>

      <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileChange} className="hidden" />

      {/* Stats — hidden on very small screens */}
      <div className="ml-auto text-xs text-slate-500 tabular-nums select-none hidden sm:block shrink-0">
        {nodeCount} node{nodeCount !== 1 && 's'} &middot; {edgeCount} edge{edgeCount !== 1 && 's'}
      </div>
    </div>
  );
}
