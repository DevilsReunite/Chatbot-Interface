"use client"

import type React from "react"
import { createContext, useContext, useReducer, useEffect } from "react"
import { chatApi } from "@/api/chatApi"

export interface Message {
  id: string
  content: string
  sender: "user" | "bot"
  timestamp: Date
  session_id: string
}

export interface Session {
  id: string
  title: string
  created_at: Date
  updated_at: Date
  message_count: number
}

interface ChatState {
  messages: Message[]
  sessions: Session[]
  currentSessionId: string | null
  isLoading: boolean
  isTyping: boolean
  error: string | null
}

type ChatAction =
  | { type: "SET_MESSAGES"; payload: Message[] }
  | { type: "ADD_MESSAGE"; payload: Message }
  | { type: "SET_SESSIONS"; payload: Session[] }
  | { type: "SET_CURRENT_SESSION"; payload: string }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_TYPING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "CLEAR_MESSAGES" }

const initialState: ChatState = {
  messages: [],
  sessions: [],
  currentSessionId: null,
  isLoading: false,
  isTyping: false,
  error: null,
}

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case "SET_MESSAGES":
      return { ...state, messages: action.payload }
    case "ADD_MESSAGE":
      return { ...state, messages: [...state.messages, action.payload] }
    case "SET_SESSIONS":
      return { ...state, sessions: action.payload }
    case "SET_CURRENT_SESSION":
      return { ...state, currentSessionId: action.payload }
    case "SET_LOADING":
      return { ...state, isLoading: action.payload }
    case "SET_TYPING":
      return { ...state, isTyping: action.payload }
    case "SET_ERROR":
      return { ...state, error: action.payload }
    case "CLEAR_MESSAGES":
      return { ...state, messages: [] }
    default:
      return state
  }
}

interface ChatContextType extends ChatState {
  sendMessage: (content: string) => Promise<void>
  createNewSession: () => Promise<void>
  loadSession: (sessionId: string) => Promise<void>
  loadSessions: () => Promise<void>
}

const ChatContext = createContext<ChatContextType | undefined>(undefined)

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(chatReducer, initialState)

  const sendMessage = async (content: string) => {
    try {
      dispatch({ type: "SET_ERROR", payload: null })

      // Add user message immediately
      const userMessage: Message = {
        id: Date.now().toString(),
        content,
        sender: "user",
        timestamp: new Date(),
        session_id: state.currentSessionId || "",
      }
      dispatch({ type: "ADD_MESSAGE", payload: userMessage })

      // Show typing indicator
      dispatch({ type: "SET_TYPING", payload: true })

      // Send to backend
      const response = await chatApi.sendMessage({
        session_id: state.currentSessionId || "",
        user_input: content,
      })

      // Add bot response
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: response.bot_response,
        sender: "bot",
        timestamp: new Date(),
        session_id: state.currentSessionId || "",
      }
      dispatch({ type: "ADD_MESSAGE", payload: botMessage })
    } catch (error) {
      dispatch({ type: "SET_ERROR", payload: "Failed to send message. Please try again." })
    } finally {
      dispatch({ type: "SET_TYPING", payload: false })
    }
  }

  const createNewSession = async () => {
    try {
      dispatch({ type: "SET_LOADING", payload: true })
      const session = await chatApi.createSession()
      dispatch({ type: "SET_CURRENT_SESSION", payload: session.id })
      dispatch({ type: "CLEAR_MESSAGES" })
      await loadSessions()
    } catch (error) {
      dispatch({ type: "SET_ERROR", payload: "Failed to create new session." })
    } finally {
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  const loadSession = async (sessionId: string) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true })
      const messages = await chatApi.getSessionMessages(sessionId)
      dispatch({ type: "SET_MESSAGES", payload: messages })
      dispatch({ type: "SET_CURRENT_SESSION", payload: sessionId })
    } catch (error) {
      dispatch({ type: "SET_ERROR", payload: "Failed to load session." })
    } finally {
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  const loadSessions = async () => {
    try {
      const sessions = await chatApi.getSessions()
      dispatch({ type: "SET_SESSIONS", payload: sessions })
    } catch (error) {
      dispatch({ type: "SET_ERROR", payload: "Failed to load sessions." })
    }
  }

  useEffect(() => {
    // Initialize with a new session
    createNewSession()
    loadSessions()
  }, [])

  const contextValue: ChatContextType = {
    ...state,
    sendMessage,
    createNewSession,
    loadSession,
    loadSessions,
  }

  return <ChatContext.Provider value={contextValue}>{children}</ChatContext.Provider>
}

export function useChat() {
  const context = useContext(ChatContext)
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider")
  }
  return context
}
