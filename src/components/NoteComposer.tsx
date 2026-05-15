import { NotebookPen, Save } from 'lucide-react'

type NoteComposerProps = {
  draft: string
  disabled: boolean
  onChange: (value: string) => void
  onSave: () => void
}

export function NoteComposer({ draft, disabled, onChange, onSave }: NoteComposerProps) {
  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Quick Input</p>
          <h2>创建笔记</h2>
        </div>
        <NotebookPen size={20} />
      </div>

      <p className="panel__hint">输入一条简短事项，保存后会同步到 Anna storage 或本地预览缓存。</p>

      <textarea
        aria-label="笔记内容"
        className="note-input"
        placeholder="例如：明天跟客户 follow up"
        value={draft}
        onChange={(event) => onChange(event.target.value)}
      />

      <button className="primary-button" type="button" onClick={onSave} disabled={disabled}>
        <Save size={16} />
        保存笔记
      </button>
    </section>
  )
}
