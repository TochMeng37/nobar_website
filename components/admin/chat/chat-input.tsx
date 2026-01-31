"use client"

import { useEffect, useRef } from "react"
import type React from "react"

interface ChatInputProps {
  placeholder?: string
  value?: string
  onChange?: (value: string) => void
  onSubmit?: (value: string) => void
  disabled?: boolean
}

export function ChatInput({
  placeholder = "Ask me anything...",
  value: externalValue,
  onChange: externalOnChange,
  onSubmit,
  disabled,
}: ChatInputProps) {
  const value = externalValue ?? ""
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = "0px"
    textarea.style.height = `${textarea.scrollHeight}px`
  }, [value])

  const handleSubmit = () => {
    if (value.trim() && onSubmit) {
      onSubmit(value)
      externalOnChange?.("")
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="w-full">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={event => externalOnChange?.(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={1}
        disabled={disabled}
        className="w-full resize-none border-0 bg-white/10 px-4 py-3 text-white placeholder:text-white/50 backdrop-blur-sm focus:outline-none focus:ring-1 focus:ring-white/30 rounded-2xl overflow-hidden disabled:cursor-not-allowed disabled:opacity-60"
      />
    </div>
  )
}
