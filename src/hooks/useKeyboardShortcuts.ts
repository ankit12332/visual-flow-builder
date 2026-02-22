import { useEffect } from 'react';
import useFlowStore from '../store/useFlowStore';

/**
 * Global keyboard shortcuts — attached once at the App level.
 *
 * Ctrl/Cmd + Z          → Undo
 * Ctrl/Cmd + Shift + Z  → Redo
 * Escape                → Deselect node
 */
export function useKeyboardShortcuts() {
  const undo = useFlowStore(s => s.undo);
  const redo = useFlowStore(s => s.redo);
  const selectNode = useFlowStore(s => s.selectNode);

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const mod = e.metaKey || e.ctrlKey;

      // don't intercept when user is typing in an input
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (mod && e.shiftKey && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        redo();
      } else if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        undo();
      } else if (e.key === 'Escape') {
        selectNode(null);
      }
    }

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo, selectNode]);
}
