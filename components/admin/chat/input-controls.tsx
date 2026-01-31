"use client"

import { Send } from "lucide-react"
import { Button } from "@/components/ui/button"

interface InputControlsProps {
  modelName?: string
  onGenerate?: () => void
  isGenerating?: boolean
}

export function InputControls({
  modelName = "Polar 4.5",
  onGenerate,
  isGenerating,
}: InputControlsProps) {
  return (
    <div className="flex w-full items-center justify-between px-4">
      <span className="text-xs text-white/60">{modelName}</span>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          disabled
          className="h-8 w-8 text-white/60"
        />
        <Button
          variant="outline"
          onClick={onGenerate}
          disabled={isGenerating}
          className="flex-1 border border-white/30 bg-white/10 text-white transition hover:border-white/60 hover:bg-white/20 disabled:cursor-not-allowed disabled:border-slate-400 disabled:bg-white/5"
        >
          <Send className="h-4 w-4" />
          <span className="sr-only">{isGenerating ? "Generating…" : "Generate article"}</span>
        </Button>
      </div>
    </div>
  )
}
