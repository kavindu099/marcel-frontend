'use client'

import { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react'
import { ChatMessage, ImageAttachment } from '@/lib/types'
import { generateId } from '@/lib/utils'

interface ChatContextValue {
  messages: ChatMessage[]
  isOpen: boolean
  isLoading: boolean
  openChat: () => void
  closeChat: () => void
  sendMessage: (content: string, image?: ImageAttachment) => Promise<void>
  clearMessages: () => void
}

const ChatContext = createContext<ChatContextValue | null>(null)

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: "Hi! I'm your personal shopping assistant. Describe what you're looking for, or upload a photo for a personalised style analysis.",
  timestamp: new Date(),
}

export function ChatProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const openChat = useCallback(() => setIsOpen(true), [])
  const closeChat = useCallback(() => setIsOpen(false), [])

  const sendMessage = useCallback(async (content: string, image?: ImageAttachment) => {
    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: content || 'Analyse my style and recommend products for me',
      image: image?.preview,
      timestamp: new Date(),
    }

    setMessages(prev => [...prev, userMsg])
    setIsLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: content || 'Analyse my style and recommend products that would suit me based on this photo',
          history: messages.slice(-6).map(m => ({ role: m.role, content: m.content })),
          image: image?.base64,
          mediaType: image?.mediaType,
        }),
      })

      if (!res.ok) throw new Error('Chat request failed')

      const data = await res.json()
      const assistantMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: data.message,
        products: data.products,
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, assistantMsg])
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: generateId(),
          role: 'assistant',
          content: "I'm having trouble connecting right now. Please try again in a moment.",
          timestamp: new Date(),
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }, [messages])

  const clearMessages = useCallback(() => setMessages([WELCOME_MESSAGE]), [])

  const value = useMemo(
    () => ({ messages, isOpen, isLoading, openChat, closeChat, sendMessage, clearMessages }),
    [messages, isOpen, isLoading, openChat, closeChat, sendMessage, clearMessages],
  )

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  )
}

export function useChat() {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used within ChatProvider')
  return ctx
}
