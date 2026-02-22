import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import useToastStore from '../../store/useToastStore';
import type { ToastVariant } from '../../store/useToastStore';

const ICONS: Record<ToastVariant, React.ReactNode> = {
  success: <CheckCircle size={16} className="text-emerald-400" />,
  error: <AlertCircle size={16} className="text-red-400" />,
  info: <Info size={16} className="text-bolna-teal" />,
};

export function ToastContainer() {
  const toasts = useToastStore(s => s.toasts);
  const dismiss = useToastStore(s => s.dismiss);

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-2 px-4 py-2.5 bg-bolna-card rounded-lg shadow-xl shadow-black/30 border border-bolna-border text-sm text-slate-300 ${
            toast.exiting ? 'animate-toast-out' : 'animate-toast-in'
          }`}
        >
          {ICONS[toast.variant]}
          <span>{toast.message}</span>
          <button
            onClick={() => dismiss(toast.id)}
            className="ml-1 p-0.5 text-slate-500 hover:text-white transition-colors"
            aria-label="Dismiss"
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
