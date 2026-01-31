"use client"

import { useLanguage } from "@/hook/useLanguage"
import { useState } from "react"

export default function AdminAiTaskPage() {
  const t = useLanguage((state) => state.t)

  const [loading, setLoading] = useState(false)
  const [tasks, setTasks] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)

  async function generateTasks() {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch("/api/admin/ai/daily-tasks", {
        method: "POST",
      })
      const json = await res.json()

      if (!json.success) {
        throw new Error(json.message || "Failed to generate tasks")
      }

      setTasks(json.ai.tasks || [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold lexend-400">
          {t("adminNavAiTask")}
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 lexend-400">
          {t("adminAiTaskSubtitle")}
        </p>
      </div>

      {/* Action Bar */}
      <div className="flex items-center gap-3">
        <button
          onClick={generateTasks}
          disabled={loading}
          className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-black hover:opacity-90 disabled:opacity-50 dark:bg-zinc-100"
        >
          {loading ? t("loading") ?? "Generating…" : t("generateTodayTasks") ?? "Generate Today Tasks"}
        </button>

        {loading && (
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            {t("aiWorking") ?? "AI is analyzing data…"}
          </span>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && tasks.length === 0 && !error && (
        <div className="rounded-xl border border-dashed border-zinc-200 bg-white/50 p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400">
          {t("adminAiTaskEmpty")}
        </div>
      )}

      {/* Tasks */}
      {tasks.length > 0 && (
        <div className="grid max-w-5xl grid-cols-1 gap-4">
          {tasks.map((task, i) => (
            <div
              key={i}
              className="rounded-xl border border-zinc-200 bg-white/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {task.title}
                </div>

                {task.priority && (
                  <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {task.priority}
                  </span>
                )}
              </div>

              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                {task.reason}
              </p>

              {task.payload && Object.keys(task.payload).length > 0 && (
                <pre className="mt-3 max-h-48 overflow-auto rounded-lg bg-black/40 p-3 text-xs text-zinc-200">
                  {JSON.stringify(task.payload, null, 2)}
                </pre>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
