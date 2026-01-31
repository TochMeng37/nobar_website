import * as React from "react"

export type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  createdAt: string
  editedAt?: string
}

export type ChatConversation = {
  id: string
  title: string
  updatedAt: string
  messageCount?: number
  preview?: string
  messages?: ChatMessage[]
}

export type ChatPaneHandle = {
  insertTemplate: (content: string) => void
}

export type ChatPaneProps = {
  conversation: ChatConversation | null
  onSend?: (content: string) => void | Promise<void>
  onEditMessage?: (messageId: string, newContent: string) => void
  onResendMessage?: (messageId: string) => void
  isThinking?: boolean
  onPauseThinking?: () => void
}

declare const ChatPane: React.ForwardRefExoticComponent<ChatPaneProps & React.RefAttributes<ChatPaneHandle>>
export default ChatPane
