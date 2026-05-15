import type { NoteItem, SummaryData } from '@/types/anna'

const CATEGORY_RULES = [
  { name: '开发', keywords: ['bug', '修复', '开发', '登录', '接口', '代码', '测试'] },
  { name: '协作', keywords: ['客户', '沟通', '设计', '需求', '会议', 'follow', '对齐'] },
  { name: '内容', keywords: ['workshop', '提纲', '文档', '分享', '内容', '方案'] },
] as const

function pickCategories(notes: NoteItem[]) {
  const matched = new Set<string>()

  notes.forEach((note) => {
    const text = note.content.toLowerCase()
    CATEGORY_RULES.forEach((rule) => {
      if (rule.keywords.some((keyword) => text.includes(keyword.toLowerCase()))) {
        matched.add(rule.name)
      }
    })
  })

  return matched.size > 0 ? Array.from(matched) : ['待办整理']
}

export function summarizeNotes(notes: NoteItem[]): SummaryData {
  if (notes.length === 0) {
    return {
      summary: '当前还没有笔记，先记录一条待处理事项再生成总结。',
      count: 0,
      categories: [],
    }
  }

  const categories = pickCategories(notes)
  const preview = notes
    .slice(0, 3)
    .map((note) => note.content)
    .join('、')

  return {
    summary: `当前共有 ${notes.length} 条待处理事项，主要集中在${categories.join('、')}。重点包括：${preview}。`,
    count: notes.length,
    categories,
  }
}
