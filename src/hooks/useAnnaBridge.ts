import { useEffect, useMemo, useState } from 'react'

import { STORAGE_KEY } from '@/types/anna'
import type { AnnaHostApi, NoteItem } from '@/types/anna'

type RuntimeMode = 'host' | 'standalone'
const ANNA_SDK_SRC = '/static/anna-apps/_sdk/0.1.0/index.js'

function loadStandaloneNotes() {
  const raw = window.localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return []
  }

  try {
    return JSON.parse(raw) as NoteItem[]
  } catch {
    return []
  }
}

function saveStandaloneNotes(notes: NoteItem[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
}

async function ensureAnnaRuntime() {
  if (window.AnnaAppRuntime?.connect) {
    return window.AnnaAppRuntime
  }

  const existingScript = document.querySelector<HTMLScriptElement>(
    `script[data-anna-sdk="true"]`,
  )

  if (existingScript) {
    await new Promise<void>((resolve, reject) => {
      if (window.AnnaAppRuntime?.connect) {
        resolve()
        return
      }

      existingScript.addEventListener('load', () => resolve(), { once: true })
      existingScript.addEventListener('error', () => reject(new Error('Anna SDK load failed')), {
        once: true,
      })
    })
    return window.AnnaAppRuntime
  }

  await new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = ANNA_SDK_SRC
    script.async = true
    script.dataset.annaSdk = 'true'
    script.onload = () => resolve()
    script.onerror = () => reject(new Error(`无法加载 Anna SDK: ${ANNA_SDK_SRC}`))
    document.head.appendChild(script)
  })

  return window.AnnaAppRuntime
}

export function useAnnaBridge() {
  const [anna, setAnna] = useState<AnnaHostApi | null>(null)
  const [mode, setMode] = useState<RuntimeMode>('standalone')
  const [ready, setReady] = useState(false)
  const [runtimeMessage, setRuntimeMessage] = useState('正在连接 Anna host...')

  useEffect(() => {
    let active = true

    async function connect() {
      try {
        await ensureAnnaRuntime()
      } catch {
        setMode('standalone')
        setRuntimeMessage('未检测到 Anna host，当前运行在独立预览模式。')
        setReady(true)
        return
      }

      try {
        const api = await window.AnnaAppRuntime!.connect()
        if (!active) {
          return
        }

        setAnna(api)
        setMode('host')
        setRuntimeMessage('已连接 Anna host，可直接使用 storage 与 tools.invoke。')
        setReady(true)
        await api.window?.set_title?.({ title: 'Mini Notes App' })
      } catch (error) {
        if (!active) {
          return
        }

        setMode('standalone')
        setRuntimeMessage(
          `Anna runtime 连接失败，已回退到独立预览模式：${error instanceof Error ? error.message : 'unknown error'}`,
        )
        setReady(true)
      }
    }

    void connect()

    return () => {
      active = false
    }
  }, [])

  const storage = useMemo(
    () => ({
      loadNotes: async () => {
        if (anna) {
          const response = await anna.storage.get({ key: STORAGE_KEY })
          return Array.isArray(response.value) ? response.value : []
        }

        return loadStandaloneNotes()
      },
      saveNotes: async (notes: NoteItem[]) => {
        if (anna) {
          await anna.storage.set({ key: STORAGE_KEY, value: notes })
          return
        }

        saveStandaloneNotes(notes)
      },
    }),
    [anna],
  )

  return {
    anna,
    mode,
    ready,
    runtimeMessage,
    storage,
  }
}
