"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { Calendar, LayoutGrid, MoreHorizontal } from "lucide-react"
import Sidebar from "./Sidebar"
import Header from "./Header"
import ChatPane from "./ChatPane"
import GhostIconButton from "./GhostIconButton"
import ThemeToggle from "./ThemeToggle"
import { INITIAL_CONVERSATIONS, INITIAL_TEMPLATES, INITIAL_FOLDERS } from "./mockData"

type AIAssistantUIProps = {
  children?: React.ReactNode
}

type MessageRole = "user" | "assistant"

type Message = {
  id: string
  role: MessageRole
  content: string
  createdAt: string
  editedAt?: string
}

type Conversation = {
  id: string
  title: string
  updatedAt: string
  messageCount?: number
  preview: string
  pinned: boolean
  folder: string | null
  messages?: Message[]
}

type Template = {
  id: string
  name: string
  content: string
  snippet?: string
  createdAt?: string
  updatedAt?: string
}

type Folder = {
  id: string
  name: string
  count?: number
}

type CollapsedState = {
  pinned: boolean
  recent: boolean
  folders: boolean
  templates: boolean
}

type ComposerHandle = {
  insertTemplate: (content: string) => void
}

export default function AIAssistantUI({ children }: AIAssistantUIProps) {
  const hasCustomContent = children !== null && children !== undefined
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const themePersistedRef = useRef(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme")
      if (saved === "light" || saved === "dark") {
        setTheme(saved)
        return
      }
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setTheme("dark")
      }
    } catch {}
  }, [])

  useEffect(() => {
    try {
      if (theme === "dark") document.documentElement.classList.add("dark")
      else document.documentElement.classList.remove("dark")
      document.documentElement.setAttribute("data-theme", theme)
      document.documentElement.style.colorScheme = theme
    } catch {}
  }, [theme])

  useEffect(() => {
    if (!themePersistedRef.current) {
      themePersistedRef.current = true
      return
    }
    try {
      localStorage.setItem("theme", theme)
    } catch {}
  }, [theme])

  useEffect(() => {
    try {
      const media = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)")
      if (!media) return
      const listener = (e: MediaQueryListEvent) => {
        const saved = localStorage.getItem("theme")
        if (!saved) setTheme(e.matches ? "dark" : "light")
      }
      media.addEventListener("change", listener)
      return () => media.removeEventListener("change", listener)
    } catch {}
  }, [])

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const defaultCollapsed: CollapsedState = { pinned: true, recent: false, folders: true, templates: true }
  const [collapsed, setCollapsed] = useState<CollapsedState>(defaultCollapsed)
  const collapsedPersistedRef = useRef(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem("sidebar-collapsed")
      if (raw) setCollapsed(JSON.parse(raw) as CollapsedState)
    } catch {}
  }, [])

  useEffect(() => {
    if (!collapsedPersistedRef.current) {
      collapsedPersistedRef.current = true
      return
    }
    try {
      localStorage.setItem("sidebar-collapsed", JSON.stringify(collapsed))
    } catch {}
  }, [collapsed])

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const sidebarCollapsedPersistedRef = useRef(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sidebar-collapsed-state")
      if (saved != null) setSidebarCollapsed(JSON.parse(saved) as boolean)
    } catch {}
  }, [])

  useEffect(() => {
    if (!sidebarCollapsedPersistedRef.current) {
      sidebarCollapsedPersistedRef.current = true
      return
    }
    try {
      localStorage.setItem("sidebar-collapsed-state", JSON.stringify(sidebarCollapsed))
    } catch {}
  }, [sidebarCollapsed])

  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS as Conversation[])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [templates, setTemplates] = useState<Template[]>(INITIAL_TEMPLATES as Template[])
  const [folders, setFolders] = useState<Folder[]>(INITIAL_FOLDERS as Folder[])

  const [query, setQuery] = useState("")
  const searchRef = useRef<HTMLInputElement | null>(null)

  const [isThinking, setIsThinking] = useState(false)
  const [thinkingConvId, setThinkingConvId] = useState<string | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "n") {
        e.preventDefault()
        createNewChat()
      }
      if (!e.metaKey && !e.ctrlKey && e.key === "/") {
        const tag = document.activeElement?.tagName?.toLowerCase()
        if (tag !== "input" && tag !== "textarea") {
          e.preventDefault()
          searchRef.current?.focus()
        }
      }
      if (e.key === "Escape" && sidebarOpen) setSidebarOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [sidebarOpen, conversations])

  useEffect(() => {
    if (!selectedId && conversations.length > 0) {
      createNewChat()
    }
  }, [])

  const filtered = useMemo(() => {
    if (!query.trim()) return conversations
    const q = query.toLowerCase()
    return conversations.filter((c) => c.title.toLowerCase().includes(q) || c.preview.toLowerCase().includes(q))
  }, [conversations, query])

  const pinned = filtered.filter((c) => c.pinned).sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))

  const recent = filtered
    .filter((c) => !c.pinned)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .slice(0, 10)

  const folderCounts = React.useMemo(() => {
    const explicitCounts = new Set<string>()
    const map = {} as Record<string, number>
    for (const folder of folders) {
      if (typeof folder.count === "number") {
        explicitCounts.add(folder.name)
        map[folder.name] = folder.count
      } else {
        map[folder.name] = 0
      }
    }
    for (const c of conversations) {
      if (c.folder && map[c.folder] != null && !explicitCounts.has(c.folder)) {
        map[c.folder] += 1
      }
    }
    return map
  }, [conversations, folders])

  function togglePin(id: string) {
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, pinned: !c.pinned } : c)))
  }

  function createNewChat() {
    const id = Math.random().toString(36).slice(2)
    const item = {
      id,
      title: "New Chat",
      updatedAt: new Date().toISOString(),
      messageCount: 0,
      preview: "Say hello to start...",
      pinned: false,
      folder: folders[0]?.name ?? null,
      messages: [], // Ensure messages array is empty for new chats
    }
    setConversations((prev) => [item, ...prev])
    setSelectedId(id)
    setSidebarOpen(false)
  }

  function createFolder(name?: string) {
    const folderName = name ?? prompt("Folder name")
    if (!folderName) return
    if (folders.some((f) => f.name.toLowerCase() === folderName.toLowerCase())) return alert("Folder already exists.")
    setFolders((prev) => [...prev, { id: Math.random().toString(36).slice(2), name: folderName }])
  }

  function sendMessage(convId: string, content: string) {
    if (!content.trim()) return
    const now = new Date().toISOString()
    const userMsg = { id: Math.random().toString(36).slice(2), role: "user", content, createdAt: now }

    setConversations((prev:any) =>
      prev.map((c:any) => {
        if (c.id !== convId) return c
        const msgs = [...(c.messages || []), userMsg]
        return {
          ...c,
          messages: msgs,
          updatedAt: now,
          messageCount: msgs.length,
          preview: content.slice(0, 80),
        }
      }),
    )

    setIsThinking(true)
    setThinkingConvId(convId)

    const currentConvId = convId
    setTimeout(() => {
      // Always clear thinking state and generate response for this specific conversation
      setIsThinking(false)
      setThinkingConvId(null)
      setConversations((prev:any) =>
        prev.map((c:any) => {
          if (c.id !== currentConvId) return c
          const ack = `Got it — I'll help with that.`
          const asstMsg = {
            id: Math.random().toString(36).slice(2),
            role: "assistant",
            content: ack,
            createdAt: new Date().toISOString(),
          }
          const msgs = [...(c.messages || []), asstMsg]
          return {
            ...c,
            messages: msgs,
            updatedAt: new Date().toISOString(),
            messageCount: msgs.length,
            preview: asstMsg.content.slice(0, 80),
          }
        }),
      )
    }, 2000)
  }

  function editMessage(convId: string, messageId: string, newContent: string) {
    const now = new Date().toISOString()
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c
        const msgs = (c.messages || []).map((m) =>
          m.id === messageId ? { ...m, content: newContent, editedAt: now } : m,
        )
        return {
          ...c,
          messages: msgs,
          preview: msgs[msgs.length - 1]?.content?.slice(0, 80) || c.preview,
        }
      }),
    )
  }

  function resendMessage(convId: string, messageId: string) {
    const conv = conversations.find((c) => c.id === convId)
    const msg = conv?.messages?.find((m) => m.id === messageId)
    if (!msg) return
    sendMessage(convId, msg.content)
  }

  function pauseThinking() {
    setIsThinking(false)
    setThinkingConvId(null)
  }

  function handleUseTemplate(template: Template) {
    // This will be passed down to the Composer component
    // The Composer will handle inserting the template content
    composerRef.current?.insertTemplate(template.content)
  }

  const composerRef = useRef<ComposerHandle | null>(null)

  const selected = conversations.find((c) => c.id === selectedId) || null

  return (
    <div className="h-screen w-full overflow-hidden bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <div
        className="md:hidden sticky top-0 z-40 flex items-center gap-2 border-b border-zinc-200/60 bg-white/80 bg-cover bg-center bg-no-repeat px-3 py-2 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/70"
        style={{ backgroundImage: "url('/chinese/image.png')" }}
      >
        <div className="ml-1 flex items-center gap-2 text-sm font-semibold tracking-tight">
          <span className="inline-flex h-4 w-4 items-center justify-center">✱</span> AI Assistant
        </div>
        <div className="ml-auto flex items-center gap-2">
          <GhostIconButton label="Schedule">
            <Calendar className="h-4 w-4" />
          </GhostIconButton>
          <GhostIconButton label="Apps">
            <LayoutGrid className="h-4 w-4" />
          </GhostIconButton>
          <GhostIconButton label="More">
            <MoreHorizontal className="h-4 w-4" />
          </GhostIconButton>
          <ThemeToggle theme={theme} setTheme={setTheme} />
        </div>
      </div>

      <div className="flex h-full w-full">
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          theme={theme}
          setTheme={setTheme}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
          conversations={conversations}
          pinned={pinned}
          recent={recent}
          folders={folders}
          folderCounts={folderCounts}
          selectedId={selectedId}
          // onSelect={(id) => setSelectedId(id)}
          togglePin={togglePin}
          query={query}
          setQuery={setQuery}
          searchRef={searchRef}
          createFolder={createFolder}
          createNewChat={createNewChat}
          templates={templates}
          setTemplates={setTemplates}
          onUseTemplate={handleUseTemplate}
        />

        <main className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <Header createNewChat={createNewChat} sidebarCollapsed={sidebarCollapsed} setSidebarOpen={setSidebarOpen} />
          <div className={`flex min-h-0 flex-1 ${hasCustomContent ? "overflow-y-auto" : "overflow-hidden"}`}>
            {hasCustomContent ? (
              children
            ) : (
              <ChatPane
                ref={composerRef}
                conversation={selected}
                onSend={(content: string) => {
                  if (selected) sendMessage(selected.id, content)
                }}
                onEditMessage={(messageId: string, newContent: string) => {
                  if (selected) editMessage(selected.id, messageId, newContent)
                }}
                onResendMessage={(messageId: string) => {
                  if (selected) resendMessage(selected.id, messageId)
                }}
                isThinking={isThinking && thinkingConvId === selected?.id}
                onPauseThinking={pauseThinking}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
