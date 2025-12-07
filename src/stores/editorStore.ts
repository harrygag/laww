import { create } from 'zustand';
import { EditorState, Redaction } from '../types';

interface EditorStore extends EditorState {
  redactions: Redaction[];
  setContent: (content: string) => void;
  setOriginalContent: (content: string) => void;
  addRedaction: (redaction: Redaction) => void;
  removeRedaction: (id: string) => void;
  clearRedactions: () => void;
  setHasUnsavedChanges: (hasChanges: boolean) => void;
  setOfflineMode: (offline: boolean) => void;
  loadDocument: (id: string, name: string, content: string) => void;
  resetEditor: () => void;
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  content: '',
  originalContent: '',
  hasUnsavedChanges: false,
  isOfflineMode: true,
  documentId: undefined,
  documentName: undefined,
  redactions: [],

  setContent: (content) => set({ 
    content, 
    hasUnsavedChanges: content !== get().originalContent 
  }),

  setOriginalContent: (originalContent) => set({ originalContent }),

  addRedaction: (redaction) => {
    set({ redactions: [...get().redactions, redaction] });
  },

  removeRedaction: (id) => {
    set({ redactions: get().redactions.filter(r => r.id !== id) });
  },

  clearRedactions: () => set({ redactions: [] }),

  setHasUnsavedChanges: (hasUnsavedChanges) => set({ hasUnsavedChanges }),

  setOfflineMode: (isOfflineMode) => set({ isOfflineMode }),

  loadDocument: (documentId, documentName, content) => set({
    documentId,
    documentName,
    content,
    originalContent: content,
    hasUnsavedChanges: false,
    redactions: []
  }),

  resetEditor: () => set({
    content: '',
    originalContent: '',
    hasUnsavedChanges: false,
    documentId: undefined,
    documentName: undefined,
    redactions: []
  })
}));
