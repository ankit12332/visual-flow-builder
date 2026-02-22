import { useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { FlowCanvas } from './components/Canvas/FlowCanvas';
import { CanvasToolbar } from './components/Canvas/CanvasToolbar';
import { NodeSidebar } from './components/Sidebar/NodeSidebar';
import { JSONPreview } from './components/JSONPanel/JSONPreview';
import { ValidationBanner } from './components/Validation/ValidationBanner';
import { ToastContainer } from './components/ui/Toast';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import useFlowStore from './store/useFlowStore';

function AppInner() {
  useKeyboardShortcuts();

  const selectedNodeId = useFlowStore(s => s.selectedNodeId);
  const selectNode = useFlowStore(s => s.selectNode);
  const hasErrors = useFlowStore(s => s.validationErrors.length > 0);
  const [mobileJSON, setMobileJSON] = useState(false);

  return (
    <div className="h-screen flex flex-col bg-bolna-bg text-white font-sans">
      <CanvasToolbar
        onToggleJSON={() => setMobileJSON(p => !p)}
        mobileJSONOpen={mobileJSON}
      />

      <div className="flex flex-1 overflow-hidden relative">
        {/* Canvas — always visible, takes remaining space */}
        <div className="flex-1 relative min-w-0">
          <FlowCanvas />
        </div>

        {/* ── Sidebar (node properties) ─────────────────── */}
        {/* Desktop: inline panel */}
        {selectedNodeId && (
          <div className="hidden lg:block w-80 border-l border-bolna-border bg-bolna-surface overflow-y-auto animate-fade-in">
            <NodeSidebar />
          </div>
        )}
        {/* Mobile/tablet: overlay drawer */}
        {selectedNodeId && (
          <>
            <div
              className="fixed inset-0 bg-black/50 z-30 lg:hidden"
              onClick={() => selectNode(null)}
            />
            <div className="fixed right-0 top-12 bottom-0 w-full sm:w-80 z-40 lg:hidden border-l border-bolna-border bg-bolna-surface overflow-y-auto animate-fade-in">
              <NodeSidebar />
            </div>
          </>
        )}

        {/* ── JSON panel ────────────────────────────────── */}
        {/* Desktop: always visible inline */}
        <div className="hidden lg:flex lg:flex-col w-96 border-l border-bolna-border bg-bolna-surface overflow-y-auto">
          <JSONPreview />
        </div>
        {/* Mobile/tablet: overlay drawer (toggled) */}
        {mobileJSON && (
          <>
            <div
              className="fixed inset-0 bg-black/50 z-30 lg:hidden"
              onClick={() => setMobileJSON(false)}
            />
            <div className="fixed right-0 top-12 bottom-0 w-full sm:max-w-md z-40 lg:hidden border-l border-bolna-border bg-bolna-surface overflow-y-auto animate-fade-in">
              <JSONPreview />
            </div>
          </>
        )}
      </div>

      {hasErrors && <ValidationBanner />}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <AppInner />
    </ReactFlowProvider>
  );
}
