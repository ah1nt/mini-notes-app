import { Sparkles } from 'lucide-react'

import type { SummaryData } from '@/types/anna'

type SummaryPanelProps = {
  summary: SummaryData | null
  disabled: boolean
  isBusy: boolean
  onSummarize: () => void
}

export function SummaryPanel({ summary, disabled, isBusy, onSummarize }: SummaryPanelProps) {
  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Executa Tool</p>
          <h2>Summarize</h2>
        </div>
        <Sparkles size={20} />
      </div>

      <p className="panel__hint">按钮会通过 `anna.tools.invoke` 调用本地 Executa tool，而不是自建业务 API。</p>

      <button className="secondary-button" type="button" onClick={onSummarize} disabled={disabled}>
        <Sparkles size={16} />
        {isBusy ? '正在总结...' : 'Summarize'}
      </button>

      <div className="summary-box">
        {summary ? (
          <>
            <p className="summary-box__text">{summary.summary}</p>
            <div className="summary-tags">
              <span>{summary.count} 条笔记</span>
              {summary.categories.map((category) => (
                <span key={category}>{category}</span>
              ))}
            </div>
          </>
        ) : (
          <p className="summary-box__placeholder">保存至少一条笔记后，点击按钮即可生成规则总结。</p>
        )}
      </div>
    </section>
  )
}
