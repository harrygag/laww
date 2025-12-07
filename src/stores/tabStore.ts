import { create } from 'zustand';

export interface Tab {
  id: string;
  caseId: string;
  caseName: string;
  caseNumber: string;
  isActive: boolean;
}

interface TabStore {
  tabs: Tab[];
  activeTabId: string | null;
  openTab: (caseId: string, caseName: string, caseNumber: string) => void;
  closeTab: (tabId: string) => void;
  setActiveTab: (tabId: string) => void;
  closeAllTabs: () => void;
}

export const useTabStore = create<TabStore>((set, get) => ({
  tabs: [],
  activeTabId: null,

  openTab: (caseId, caseName, caseNumber) => {
    const existing = get().tabs.find(t => t.caseId === caseId);
    if (existing) {
      set({ 
        tabs: get().tabs.map(t => ({ ...t, isActive: t.id === existing.id })),
        activeTabId: existing.id 
      });
      return;
    }

    const tabId = 'tab-' + Date.now();
    const newTab: Tab = {
      id: tabId,
      caseId,
      caseName,
      caseNumber,
      isActive: true
    };

    set({
      tabs: [...get().tabs.map(t => ({ ...t, isActive: false })), newTab],
      activeTabId: newTab.id
    });
  },

  closeTab: (tabId) => {
    const tabs = get().tabs.filter(t => t.id !== tabId);
    const wasActive = get().activeTabId === tabId;

    if (wasActive && tabs.length > 0) {
      const newActiveTab = tabs[tabs.length - 1];
      set({
        tabs: tabs.map(t => ({ ...t, isActive: t.id === newActiveTab.id })),
        activeTabId: newActiveTab.id
      });
    } else {
      set({ tabs, activeTabId: tabs.length > 0 ? tabs[0].id : null });
    }
  },

  setActiveTab: (tabId) => {
    set({
      tabs: get().tabs.map(t => ({ ...t, isActive: t.id === tabId })),
      activeTabId: tabId
    });
  },

  closeAllTabs: () => {
    set({ tabs: [], activeTabId: null });
  }
}));
