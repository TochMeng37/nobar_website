"use client"
import { motion, AnimatePresence } from "framer-motion"
import {
  PanelLeftClose,
  PanelLeftOpen,
  SearchIcon,
  FolderIcon,
  FileText,
  FilePlus,
  ListOrdered,
  Settings,
  Asterisk,
  ChevronRight,
  Trophy,
  Megaphone,
  Layers,
  Tag,
  Users,
  IterationCw,
  ArrowLeft,
  Bot
} from "lucide-react"
import ThemeToggle from "./ThemeToggle"
import CreateFolderModal from "./CreateFolderModal"
import CreateTemplateModal from "./CreateTemplateModal"
import SearchModal from "./SearchModal"
import SettingsPopover from "./SettingsPopover"
import { cls } from "./utils"
import { supabase } from "@/lib/supabase/client"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useLanguage } from "@/hook/useLanguage"
import { localizedHref } from "@/lib/route-map"
import { localizedAdminHref } from "@/lib/admin-route-map"

/**
 * @typedef {{ id: string, name: string, content: string, snippet?: string, createdAt?: string, updatedAt?: string }} Template
 * @typedef {{ pinned: boolean, recent: boolean, folders: boolean, templates: boolean }} CollapsedState
 * @typedef {{ id: string, name: string, count?: number }} Folder
 * @typedef {{ id: string, title?: string, updatedAt?: string, pinned?: boolean, folder?: string | null }} Conversation
 * @typedef {{ current: HTMLInputElement | null }} InputRef
 * @typedef {{
 *   open: boolean,
 *   onClose: () => void,
 *   theme: "light" | "dark",
 *   setTheme: (next: "light" | "dark" | ((prev: "light" | "dark") => "light" | "dark")) => void,
 *   collapsed: CollapsedState,
 *   setCollapsed: (next: CollapsedState | ((prev: CollapsedState) => CollapsedState)) => void,
 *   conversations: Conversation[],
 *   pinned: Conversation[],
 *   recent: Conversation[],
 *   folders: Folder[],
 *   folderCounts: Record<string, number>,
 *   selectedId: string | null,
 *   onSelect?: (id: string) => void,
 *   togglePin?: (id: string) => void,
 *   query: string,
 *   setQuery: (value: string) => void,
 *   searchRef: InputRef,
 *   createFolder: (name?: string) => void,
 *   createNewChat: () => void,
 *   templates: Template[],
 *   setTemplates: (next: Template[] | ((prev: Template[]) => Template[])) => void,
 *   onUseTemplate: (template: Template) => void,
 *   sidebarCollapsed: boolean,
 *   setSidebarCollapsed: (next: boolean | ((prev: boolean) => boolean)) => void,
 * }} SidebarProps
 */

/** @param {SidebarProps} props */
export default function Sidebar({
  open,
  onClose,
  theme,
  setTheme,
  collapsed,
  setCollapsed,
  conversations,
  pinned,
  recent,
  folders,
  folderCounts,
  selectedId,
  onSelect,
  togglePin,
  query,
  setQuery,
  searchRef,
  createFolder,
  createNewChat,
  templates = [],
  setTemplates = () => { },
  onUseTemplate = () => { },
  sidebarCollapsed = false,
  setSidebarCollapsed = () => { },
}) {
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false)
  const [showCreateTemplateModal, setShowCreateTemplateModal] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState(null)
  const [showSearchModal, setShowSearchModal] = useState(false)
  const [userInfo, setUserInfo] = useState(null)
  const t = useLanguage((state) => state.t)
  const locale = useLanguage((state) => state.lang)
  const router = useRouter()

  useEffect(() => {
    let isMounted = true

    const loadUser = async () => {
      const { data } = await supabase.auth.getUser()
      const user = data?.user

      if (!isMounted) return

      if (!user) {
        setUserInfo(null)
        return
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single()

      if (!isMounted) return

      const name =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        (user.email ? user.email.split("@")[0] : "") ||
        "User"

      setUserInfo({
        name,
        email: user.email || "",
        role: profileError ? "" : profile?.role || "",
      })
    }

    loadUser()

    return () => {
      isMounted = false
    }
  }, [])

  const getInitials = (value) => {
    if (!value) return "?"
    const parts = value.trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return "?"
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
    const first = parts[0][0] || ""
    const last = parts[parts.length - 1][0] || ""
    return `${first}${last}`.toUpperCase()
  }

  const roleLabel = userInfo?.role
    ? `${userInfo.role.charAt(0).toUpperCase()}${userInfo.role.slice(1)} workspace`
    : ""
  const displayName = userInfo?.name || "User"
  const displaySecondary = roleLabel || userInfo?.email || "Workspace"
  const displayInitials = getInitials(userInfo?.name || userInfo?.email || "User")

  const focusSearchInput = () => {
    if (!searchRef?.current) return
    searchRef.current.focus()
    searchRef.current.select?.()
  }

  const handleSearchClick = () => {
    if (sidebarCollapsed) {
      setSidebarCollapsed(false)
      setTimeout(() => {
        focusSearchInput()
      }, 0)
      return
    }
    focusSearchInput()
  }

  const handleNewChatClick = () => {
    createNewChat()
  }

  const handleFoldersClick = () => {
    // Expand sidebar and open folders section
    setSidebarCollapsed(false)
    setCollapsed((s) => ({ ...s, folders: false }))
  }

  const getConversationsByFolder = (folderName) => {
    return conversations.filter((conv) => conv.folder === folderName)
  }

  const handleCreateFolder = (folderName) => {
    createFolder(folderName)
  }

  const handleDeleteFolder = (folderName) => {
    const updatedConversations = conversations.map((conv) =>
      conv.folder === folderName ? { ...conv, folder: null } : conv,
    )
    console.log("Delete folder:", folderName, "Updated conversations:", updatedConversations)
  }

  const handleRenameFolder = (oldName, newName) => {
    const updatedConversations = conversations.map((conv) =>
      conv.folder === oldName ? { ...conv, folder: newName } : conv,
    )
    console.log("Rename folder:", oldName, "to", newName, "Updated conversations:", updatedConversations)
  }

  const handleCreateTemplate = (templateData) => {
    if (editingTemplate) {
      const updatedTemplates = templates.map((t) =>
        t.id === editingTemplate.id ? { ...templateData, id: editingTemplate.id } : t,
      )
      setTemplates(updatedTemplates)
      setEditingTemplate(null)
    } else {
      const newTemplate = {
        ...templateData,
        id: Date.now().toString(),
      }
      setTemplates([...templates, newTemplate])
    }
    setShowCreateTemplateModal(false)
  }

  const handleEditTemplate = (template) => {
    setEditingTemplate(template)
    setShowCreateTemplateModal(true)
  }

  const handleRenameTemplate = (templateId, newName) => {
    const updatedTemplates = templates.map((t) =>
      t.id === templateId ? { ...t, name: newName, updatedAt: new Date().toISOString() } : t,
    )
    setTemplates(updatedTemplates)
  }

  const handleDeleteTemplate = (templateId) => {
    const updatedTemplates = templates.filter((t) => t.id !== templateId)
    setTemplates(updatedTemplates)
  }

  const handleUseTemplate = (template) => {
    onUseTemplate(template)
  }

  const [openDropdown, setOpenDropdown] = useState(null)
  const toggleDropdown = (key) => setOpenDropdown((prev) => (prev === key ? null : key))

  const adminNavItems = [
    { key: "leagues", label: t("sectionLeagues"), icon: Trophy, href: localizedAdminHref(locale, "leagues") },
    { key: "ads", label: t("adminNavAds"), icon: Megaphone },
    {
      key: "articles",
      label: t("adminNavArticles"),
      icon: FileText,
      dropdown: [
        {
          key: "articles-create",
          label: t("adminNavArticlesCreate"),
          href: localizedAdminHref(locale, "articles", "new"),
          icon: FilePlus,
        },
        {
          key: "articles-list",
          label: t("adminNavArticlesList"),
          href: localizedAdminHref(locale, "articles"),
          icon: ListOrdered,
        },
      ],
    },
    { key: "categories", label: t("adminNavCategories"), icon: Layers },
    { key: "tags", label: t("adminNavTags"), icon: Tag },
    { key: "ai-task", label: t("adminNavAiTask"), icon: Bot, href: localizedAdminHref(locale, "ai-task") },
    { key: "settings", label: t("settings"), icon: Settings, href: localizedAdminHref(locale, "settings") },
    { key: "auth-users", label: t("adminNavAuthUsers"), icon: Users, href: localizedAdminHref(locale, "users") },
  ]
  const navQuery = query.trim().toLowerCase()
  const filteredNavItems = navQuery
    ? adminNavItems.filter((item) => item.label.toLowerCase().includes(navQuery))
    : adminNavItems

  if (sidebarCollapsed) {
    return (
      <>
        <motion.aside
          initial={{ width: 320 }}
          animate={{ width: 64 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="z-50 flex h-full shrink-0 flex-col border-r border-zinc-200/60 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        >
          <div className="flex items-center justify-center border-b border-zinc-200/60 px-3 py-3 dark:border-zinc-800">
            <button
              onClick={() => setSidebarCollapsed(false)}
              className="rounded-xl p-2 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800"
              aria-label="Open sidebar"
              title="Open sidebar"
            >
              <PanelLeftOpen className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-1 flex-col items-center gap-2 pt-4">
            <button
              onClick={handleSearchClick}
              className="rounded-xl p-2.5 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800 transition-colors"
              title={t("search")}
            >
              <SearchIcon className="h-5 w-5" />
            </button>

            {filteredNavItems.map((item) => {
              const linkHref = item.href ?? item.dropdown?.[0]?.href
              return linkHref ? (
                <Link
                  key={item.key}
                  href={linkHref}
                  className="rounded-xl p-2.5 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800 transition-colors"
                  title={item.label}
                  aria-label={item.label}
                >
                  <item.icon className="h-5 w-5" />
                </Link>
              ) : (
                <button
                  key={item.key}
                  type="button"
                  disabled
                  className="rounded-xl p-2.5 text-zinc-400 dark:text-zinc-500"
                  title={item.label}
                  aria-label={item.label}
                >
                  <item.icon className="h-5 w-5" />
                </button>
              )
            })}

          </div>

          <div className="mt-auto flex flex-col items-center gap-2 pb-4">
            <SettingsPopover>
              <button
                className="rounded-xl p-2.5 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800 transition-colors"
                title="Settings"
              >
                <Settings className="h-5 w-5" />
              </button>
            </SettingsPopover>
          </div>
        </motion.aside>

        <SearchModal
          isOpen={showSearchModal}
          onClose={() => setShowSearchModal(false)}
          conversations={conversations}
          selectedId={selectedId}
          onSelect={onSelect}
          togglePin={togglePin}
          createNewChat={createNewChat}
        />
      </>
    )
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 md:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        <motion.aside
          key="sidebar"
          initial={{ x: -340 }}
          animate={{ x: open ? 0 : 0 }}
          exit={{ x: -340 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className={cls(
            "z-50 flex h-full w-80 shrink-0 flex-col border-r border-zinc-200/60 bg-white dark:border-zinc-800 dark:bg-zinc-900",
            "fixed inset-y-0 left-0 md:static md:translate-x-0",
          )}
        >
          <div className="flex items-center gap-2 border-b border-zinc-200/60 px-3 py-3 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-sm dark:from-zinc-200 dark:to-zinc-300 dark:text-zinc-900">
                <Asterisk className="h-4 w-4" />
              </div>
              <div className="text-sm font-semibold tracking-tight lexend-400">NOBAR CMS</div>
            </div>
            <div className="ml-auto flex items-center gap-1">
              <button
                onClick={() => setSidebarCollapsed(true)}
                className="hidden md:block rounded-xl p-2 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800"
                aria-label="Close sidebar"
                title="Close sidebar"
              >
                <PanelLeftClose className="h-5 w-5" />
              </button>

              <button
                onClick={onClose}
                className="md:hidden rounded-xl p-2 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800"
                aria-label="Close sidebar"
              >
                <PanelLeftClose className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="px-3 pt-3">
            <label htmlFor="search" className="sr-only lexend-400">
              {t("search")}
            </label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 lexend-400" />
              <input
                id="search"
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`${t("search")}...`}
                className="w-full rounded-full border border-zinc-200 lexend-400 bg-white py-2 pl-9 pr-3 text-sm outline-none ring-0 placeholder:text-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-950/50"
              />
            </div>
          </div>
          <nav className="mt-4 flex-1 overflow-y-auto px-2">
            <div className="space-y-1">
              {filteredNavItems.map((item) => {
                if (item.dropdown) {
                  const isOpen = openDropdown === item.key
                  return (
                    <div key={item.key} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => toggleDropdown(item.key)}
                        className="group flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      >
                        <span className="flex items-center gap-2 text-left">
                          <span className="grid h-6 w-6 place-items-center rounded-md bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                            <item.icon className="h-3.5 w-3.5" />
                          </span>
                          <span className="truncate lexend-400">{item.label}</span>
                        </span>
                        <ChevronRight
                          className={cls(
                            "h-4 w-4 text-zinc-400 transition-transform",
                            isOpen ? "rotate-90" : "",
                          )}
                        />
                      </button>
                      {isOpen && (
                        <div className="space-y-1 pl-8">
                          {item.dropdown.map((child) => (
                            <Link
                              key={child.key}
                              href={child.href}
                              className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                              {child.icon && (
                                <span className="grid h-5 w-5 place-items-center rounded-md bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-300">
                                  <child.icon className="h-3.5 w-3.5" />
                                </span>
                              )}
                              <span className="truncate">{child.label}</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )
                }

                if (item.href) {
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      className="group flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      <span className="flex items-center gap-2 text-left">
                        <span className="grid h-6 w-6 place-items-center rounded-md bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                          <item.icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="truncate lexend-400">{item.label}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100" />
                    </Link>
                  )
                }

                return (
                  <div
                    key={item.key}
                    className="group flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm text-zinc-400 dark:text-zinc-500"
                    aria-disabled="true"
                  >
                    <span className="flex items-center gap-2 text-left">
                      <span className="grid h-6 w-6 place-items-center rounded-md bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500">
                        <item.icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="truncate lexend-400">{item.label}</span>
                    </span>
                  </div>
                )
              })}
            </div>
          </nav>

          <div className="mt-auto border-t border-zinc-200/60 px-3 py-3 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <SettingsPopover>
                <button className="inline-flex lexend-400 items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:hover:bg-zinc-800">
                  <Settings className="h-4 w-4 " />{t("settings")}
                </button>
              </SettingsPopover>
              <div className="ml-auto">
                <ThemeToggle theme={theme} setTheme={setTheme} />
              </div>
            </div>
            <button
              onClick={() => router.push(localizedHref(locale, "home"))}
              className="
              mt-1
                w-full
                flex items-center gap-3
                rounded-xl px-4 py-3
                text-left text-sm font-medium
                bg-zinc-900/40 hover:bg-zinc-900/60
                transition
                dark:bg-zinc-800/60 dark:hover:bg-zinc-800
              "
              aria-label={t("adminBackClientPage")}
            >
              <ArrowLeft className="h-4 w-4 opacity-80" />
              <span>{t("adminBackClientPage")}</span>
            </button>

            <div className="mt-2 flex items-center gap-2 rounded-xl bg-zinc-50 p-2 dark:bg-zinc-800/60">
              <div className="grid h-8 w-8 place-items-center rounded-full  bg-zinc-900 text-xs font-bold text-white dark:bg-white dark:text-zinc-900">
                {displayInitials}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-medium lexend-400">{displayName}</div>
                <div className="truncate text-xs text-zinc-500 dark:text-zinc-400 lexend-400">{displaySecondary}</div>
              </div>
            </div>
          </div>
        </motion.aside>
      </AnimatePresence>

      <CreateFolderModal
        isOpen={showCreateFolderModal}
        onClose={() => setShowCreateFolderModal(false)}
        onCreateFolder={handleCreateFolder}
      />

      <CreateTemplateModal
        isOpen={showCreateTemplateModal}
        onClose={() => {
          setShowCreateTemplateModal(false)
          setEditingTemplate(null)
        }}
        onCreateTemplate={handleCreateTemplate}
        editingTemplate={editingTemplate}
      />

      <SearchModal
        isOpen={showSearchModal}
        onClose={() => setShowSearchModal(false)}
        conversations={conversations}
        selectedId={selectedId}
        onSelect={onSelect}
        togglePin={togglePin}
        createNewChat={createNewChat}
      />
    </>
  )
}
