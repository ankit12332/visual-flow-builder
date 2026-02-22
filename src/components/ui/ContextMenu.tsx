import { useEffect, useRef } from 'react';

export interface ContextMenuItem {
  label: string;
  shortcut?: string;
  danger?: boolean;
  onClick: () => void;
}

interface Props {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}

export function ContextMenu({ x, y, items, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    const id = requestAnimationFrame(() => {
      window.addEventListener('mousedown', handleClick);
      window.addEventListener('keydown', handleKey);
    });
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('mousedown', handleClick);
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      style={{ top: y, left: x, position: 'fixed', zIndex: 50 }}
      className="animate-fade-scale-in min-w-[180px] rounded-lg bg-bolna-card shadow-xl shadow-black/40 border border-bolna-border py-1 text-sm"
      role="menu"
    >
      {items.map((item, i) => (
        <button
          key={i}
          role="menuitem"
          className={`w-full text-left px-3 py-1.5 flex items-center justify-between gap-4 transition-colors ${
            item.danger
              ? 'text-red-400 hover:bg-red-400/10'
              : 'text-slate-300 hover:bg-bolna-border/50 hover:text-white'
          }`}
          onClick={() => { item.onClick(); onClose(); }}
        >
          <span>{item.label}</span>
          {item.shortcut && <span className="text-xs text-slate-500">{item.shortcut}</span>}
        </button>
      ))}
    </div>
  );
}
