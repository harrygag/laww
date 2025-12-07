import { create } from 'zustand';
import { Case } from '../types';

interface CaseStore {
  cases: Case[];
  currentCase: Case | null;
  isLoading: boolean;
  setCases: (cases: Case[]) => void;
  setCurrentCase: (caseData: Case | null) => void;
  addCase: (caseData: Case) => void;
  updateCase: (id: string, updates: Partial<Case>) => void;
  deleteCase: (id: string) => void;
  setLoading: (loading: boolean) => void;
}

export const useCaseStore = create<CaseStore>((set, get) => ({
  cases: [],
  currentCase: null,
  isLoading: false,

  setCases: (cases) => set({ cases }),

  setCurrentCase: (caseData) => set({ currentCase: caseData }),

  addCase: (caseData) => {
    set({ cases: [...get().cases, caseData] });
  },

  updateCase: (id, updates) => {
    set({
      cases: get().cases.map(c => c.id === id ? { ...c, ...updates } : c),
      currentCase: get().currentCase?.id === id 
        ? { ...get().currentCase!, ...updates } 
        : get().currentCase
    });
  },

  deleteCase: (id) => {
    set({
      cases: get().cases.filter(c => c.id !== id),
      currentCase: get().currentCase?.id === id ? null : get().currentCase
    });
  },

  setLoading: (isLoading) => set({ isLoading })
}));
