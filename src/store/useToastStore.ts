import { create } from 'zustand';
import { nanoid } from 'nanoid';

export type ToastVariant = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  message: string;
  variant: ToastVariant;
  exiting?: boolean;
}

interface ToastStore {
  toasts: Toast[];
  push: (message: string, variant?: ToastVariant) => void;
  dismiss: (id: string) => void;
}

const TOAST_LIFETIME_MS = 2800;

const useToastStore = create<ToastStore>((set) => ({
  toasts: [],

  push: (message, variant = 'info') => {
    const id = nanoid(8);
    set(state => ({ toasts: [...state.toasts, { id, message, variant }] }));

    // auto-dismiss after timeout
    setTimeout(() => {
      set(state => ({
        toasts: state.toasts.map(t => (t.id === id ? { ...t, exiting: true } : t)),
      }));
      // actually remove after exit animation
      setTimeout(() => {
        set(state => ({ toasts: state.toasts.filter(t => t.id !== id) }));
      }, 220);
    }, TOAST_LIFETIME_MS);
  },

  dismiss: (id) => {
    set(state => ({
      toasts: state.toasts.map(t => (t.id === id ? { ...t, exiting: true } : t)),
    }));
    setTimeout(() => {
      set(state => ({ toasts: state.toasts.filter(t => t.id !== id) }));
    }, 220);
  },
}));

export default useToastStore;
