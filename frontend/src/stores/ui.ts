import { create } from 'zustand';
import type { Tab } from '../types';

export const useUI = create<{ tab: Tab; setTab: (tab: Tab) => void }>(set => ({ tab: 'mine', setTab: tab => set({ tab }) }));
