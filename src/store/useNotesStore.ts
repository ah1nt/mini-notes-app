import { create } from 'zustand'

import type { NoteItem, SummaryData } from '@/types/anna'

type NotesState = {
  draft: string
  notes: NoteItem[]
  summary: SummaryData | null
  isBusy: boolean
  statusMessage: string
  errorMessage: string
  setDraft: (draft: string) => void
  setNotes: (notes: NoteItem[]) => void
  addNote: (note: NoteItem) => void
  setSummary: (summary: SummaryData | null) => void
  setBusy: (isBusy: boolean) => void
  setStatusMessage: (statusMessage: string) => void
  setErrorMessage: (errorMessage: string) => void
  clearDraft: () => void
}

export const useNotesStore = create<NotesState>((set) => ({
  draft: '',
  notes: [],
  summary: null,
  isBusy: false,
  statusMessage: '正在准备 Anna runtime...',
  errorMessage: '',
  setDraft: (draft) => set({ draft }),
  setNotes: (notes) => set({ notes }),
  addNote: (note) => set((state) => ({ notes: [...state.notes, note] })),
  setSummary: (summary) => set({ summary }),
  setBusy: (isBusy) => set({ isBusy }),
  setStatusMessage: (statusMessage) => set({ statusMessage }),
  setErrorMessage: (errorMessage) => set({ errorMessage }),
  clearDraft: () => set({ draft: '' }),
}))
