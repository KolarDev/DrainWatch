import { create } from 'zustand';

interface WorkspaceFilters {
  query: string;
  status: string;
  category: string;
}
interface UIState {
  mobileNavOpen: boolean;
  incidentFilters: WorkspaceFilters;
  setMobileNavOpen: (open: boolean) => void;
  setIncidentFilters: (filters: Partial<WorkspaceFilters>) => void;
  resetIncidentFilters: () => void;
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: number) => void;
}
export interface Toast { id: number; tone: 'success' | 'error' | 'info'; message: string; }
const emptyFilters: WorkspaceFilters = {
  query: '',
  status: 'All',
  category: 'All',
};

export const useUIStore = create<UIState>((set) => ({
  mobileNavOpen: false,
  incidentFilters: emptyFilters,
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
  setIncidentFilters: (filters) =>
    set((state) => ({
      incidentFilters: { ...state.incidentFilters, ...filters },
    })),
  resetIncidentFilters: () => set({ incidentFilters: emptyFilters }),
  toasts: [],
  addToast: (toast) => { const id = Date.now() + Math.random(); set((state) => ({ toasts: [...state.toasts, { ...toast, id }] })); window.setTimeout(() => useUIStore.getState().removeToast(id), 4500); },
  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));
