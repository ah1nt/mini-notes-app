import { useEffect } from 'react'
import { Link2, ShieldCheck, WifiOff } from 'lucide-react'

import { NoteComposer } from '@/components/NoteComposer'
import { NotesList } from '@/components/NotesList'
import { StatusBadge } from '@/components/StatusBadge'
import { SummaryPanel } from '@/components/SummaryPanel'
import { useAnnaBridge } from '@/hooks/useAnnaBridge'
import { useNotesStore } from '@/store/useNotesStore'
import type { AnnaToolResponse, SummaryData } from '@/types/anna'
import { TOOL_ID } from '@/types/anna'
import { summarizeNotes } from '@/utils/summary'

function isSummaryData(value: unknown): value is SummaryData {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as Partial<SummaryData>
  return (
    typeof candidate.summary === 'string' &&
    typeof candidate.count === 'number' &&
    Array.isArray(candidate.categories)
  )
}

function extractSummaryData(response: AnnaToolResponse): SummaryData | null {
  if (isSummaryData(response.data)) {
    return response.data
  }

  if (isSummaryData(response.result?.data)) {
    return response.result.data
  }

  if (isSummaryData(response.result)) {
    return response.result
  }

  if (isSummaryData(response as unknown)) {
    return response as unknown as SummaryData
  }

  return null
}

export default function Home() {
  const { anna, mode, ready, runtimeMessage, storage } = useAnnaBridge()
  const {
    draft,
    notes,
    summary,
    isBusy,
    statusMessage,
    errorMessage,
    setDraft,
    setNotes,
    setSummary,
    setBusy,
    setStatusMessage,
    setErrorMessage,
    clearDraft,
  } = useNotesStore()

  useEffect(() => {
    setStatusMessage(runtimeMessage)
  }, [runtimeMessage, setStatusMessage])

  useEffect(() => {
    if (!ready) {
      return
    }

    async function loadNotes() {
      try {
        const storedNotes = await storage.loadNotes()
        setNotes(storedNotes)
        setStatusMessage(
          storedNotes.length > 0
            ? `已加载 ${storedNotes.length} 条笔记。`
            : runtimeMessage,
        )
      } catch (error) {
        setErrorMessage(
          `读取笔记失败：${error instanceof Error ? error.message : 'unknown error'}`,
        )
      }
    }

    void loadNotes()
  }, [ready, runtimeMessage, setErrorMessage, setNotes, setStatusMessage, storage])

  async function handleSave() {
    const content = draft.trim()
    if (!content) {
      setErrorMessage('请输入笔记内容后再保存。')
      return
    }

    const nextNotes = [
      ...notes,
      {
        id: `note-${Date.now()}`,
        content,
        createdAt: new Date().toISOString(),
      },
    ]

    try {
      await storage.saveNotes(nextNotes)
      setNotes(nextNotes)
      clearDraft()
      setErrorMessage('')
      setStatusMessage(`已保存第 ${nextNotes.length} 条笔记。`)
    } catch (error) {
      setErrorMessage(
        `保存笔记失败：${error instanceof Error ? error.message : 'unknown error'}`,
      )
    }
  }

  async function handleSummarize() {
    if (notes.length === 0) {
      setErrorMessage('至少保存一条笔记后才能生成总结。')
      return
    }

    setBusy(true)
    setErrorMessage('')

    try {
      if (anna) {
        setStatusMessage('已通过 anna.tools.invoke 调用本地 Executa tool...')
        const response = await anna.tools.invoke({
          tool_id: TOOL_ID,
          method: 'summarize_notes',
          args: { notes },
        })
        const summaryData = extractSummaryData(response)
        if (!summaryData) {
          throw new Error(`工具返回结构无法识别：${JSON.stringify(response)}`)
        }
        setSummary(summaryData)
        setStatusMessage('总结已返回，可在 Anna harness 的 RPC log 中查看 tools.invoke。')
      } else {
        setStatusMessage('当前为独立预览模式，使用本地规则模拟 summarize。')
        setSummary(summarizeNotes(notes))
      }
    } catch (error) {
      setErrorMessage(
        `总结失败：${error instanceof Error ? error.message : 'unknown error'}`,
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="app-shell">
      <section className="hero-card">
        <div className="hero-card__copy">
          <p className="eyebrow">Anna Local MiniApp</p>
          <h1>Mini Notes App</h1>
          <p className="hero-card__description">
            一个最小可运行的 Anna 风格应用：前端输入笔记、持久化列表，并通过本地 Executa
            tool 生成规则总结。
          </p>
        </div>

        <div className="hero-card__meta">
          <StatusBadge
            label={mode === 'host' ? 'Anna Host Connected' : 'Standalone Preview'}
            tone={mode === 'host' ? 'host' : 'standalone'}
          />
          <div className="hero-card__facts">
            <span>
              <Link2 size={14} />
              `tools.invoke`
            </span>
            <span>
              <ShieldCheck size={14} />
              JSON-RPC over stdio
            </span>
            <span>
              {mode === 'host' ? <ShieldCheck size={14} /> : <WifiOff size={14} />}
              {mode === 'host' ? 'Anna storage' : 'localStorage fallback'}
            </span>
          </div>
        </div>
      </section>

      <section className="status-strip">
        <span>{statusMessage}</span>
        <span>Tool ID: {TOOL_ID}</span>
      </section>

      {errorMessage ? <section className="error-banner">{errorMessage}</section> : null}

      <section className="content-grid">
        <div className="content-grid__column">
          <NoteComposer
            draft={draft}
            disabled={isBusy}
            onChange={setDraft}
            onSave={handleSave}
          />
          <SummaryPanel
            summary={summary}
            disabled={isBusy || notes.length === 0}
            isBusy={isBusy}
            onSummarize={handleSummarize}
          />
        </div>

        <NotesList notes={notes} />
      </section>
    </main>
  )
}
