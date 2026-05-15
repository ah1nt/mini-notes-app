import { ListTodo } from 'lucide-react'

import type { NoteItem } from '@/types/anna'

type NotesListProps = {
  notes: NoteItem[]
}

function formatTime(value: string) {
  return new Date(value).toLocaleString('zh-CN', {
    hour12: false,
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function NotesList({ notes }: NotesListProps) {
  return (
    <section className="panel panel--stretch">
      <div className="panel__header">
        <div>
          <p className="eyebrow">Notes Queue</p>
          <h2>笔记列表</h2>
        </div>
        <ListTodo size={20} />
      </div>

      {notes.length === 0 ? (
        <div className="empty-state">还没有笔记，先添加一条内容试试。</div>
      ) : (
        <ol className="notes-list">
          {notes.map((note, index) => (
            <li className="note-card" key={note.id}>
              <div className="note-card__index">{String(index + 1).padStart(2, '0')}</div>
              <div className="note-card__body">
                <p>{note.content}</p>
                <span>{formatTime(note.createdAt)}</span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
