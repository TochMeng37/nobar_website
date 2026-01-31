"use client"

import { useState } from "react"
import { SnowflakeIcon } from "./snowflake-icon"
import { ChatInput } from "./chat-input"
import { InputControls } from "./input-controls"
import { cn } from "@/lib/utils"

interface ChatCardProps {
  userName?: string
  className?: string
  onGenerate?: (prompt: string) => Promise<void>
  isGenerating?: boolean
}

export function ChatCard({
  userName = "Juan",
  className,
  onGenerate,
  isGenerating,
}: ChatCardProps) {
  const [inputValue, setInputValue] = useState("")

  const handlePromptSubmit = async (value: string) => {
    if (!value.trim() || !onGenerate) return false
    try {
      await onGenerate(value.trim())
      return true
    } catch (error) {
      console.error("Failed to generate AI content", error)
      return false
    }
  }

  const handleGenerateClick = async () => {
    const success = await handlePromptSubmit(inputValue)
    if (success) {
      setInputValue("")
    }
  }

  return (
    <div
      className={cn(
        "w-full rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md",
        className,
      )}
    >
      <div className="flex flex-col gap-6 items-start">
        {/* Header with logo and greeting */}
        <div className="flex flex-col gap-2 items-start">
          <div className="flex items-center gap-2">
            <SnowflakeIcon className="h-5 w-5 text-sky-400" />
            <p className="text-sm text-white/80">Hello {userName}!</p>
          </div>
          <h1 className="text-center text-2xl font-semibold text-white">What can I help you today?</h1>
        </div>

        {/* Input section */}
        <div className="flex w-full flex-col gap-1">
          <ChatInput
            placeholder="Ask me anything..."
            value={inputValue}
            onChange={setInputValue}
            onSubmit={handlePromptSubmit}
            disabled={isGenerating}
          />
          <InputControls onGenerate={handleGenerateClick} isGenerating={isGenerating} />
        </div>
      </div>
    </div>
  )
}
