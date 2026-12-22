'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Lang } from '@/i18n';

interface AppState {
  currentEventId: string | null;
  language: Lang;
  sidebarOpen: boolean;
  setCurrentEventId: (id: string | null) => void;
  setLanguage: (lang: Lang) => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentEventId: null,
      language: 'uz',
      sidebarOpen: true,
      setCurrentEventId: (id) => set({ currentEventId: id }),
      setLanguage: (language) => set({ language }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    }),
    { name: 'toyypro_app' }
  )
);

export function useDictionary() {
  const lang = useAppStore((s) => s.language);
  return { lang, t: dictionaries[lang] };
}

import { dictionaries } from '@/i18n';
