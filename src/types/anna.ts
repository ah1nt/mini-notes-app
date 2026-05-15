export const TOOL_ID = 'tool-local-mini-notes-summary'
export const STORAGE_KEY = 'mini-notes/notes'

export type NoteItem = {
  id: string
  content: string
  createdAt: string
}

export type SummaryData = {
  summary: string
  count: number
  categories: string[]
}

export type AnnaToolResponse = {
  success?: boolean
  data?: SummaryData
  tool?: string
  result?: {
    success?: boolean
    data?: SummaryData
    tool?: string
  }
}

export type AnnaHostApi = {
  tools: {
    invoke: (payload: {
      tool_id: string
      method: string
      args: Record<string, unknown>
    }) => Promise<AnnaToolResponse>
  }
  storage: {
    get: (payload: { key: string }) => Promise<{ value?: NoteItem[] | null }>
    set: (payload: { key: string; value: NoteItem[] }) => Promise<void>
  }
  window?: {
    set_title?: (payload: { title: string }) => Promise<void>
  }
}

declare global {
  interface Window {
    AnnaAppRuntime?: {
      connect: () => Promise<AnnaHostApi>
    }
  }
}
