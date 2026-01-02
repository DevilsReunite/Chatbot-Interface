// Mock API implementation - Replace with actual FastAPI endpoints
// In production, replace these with actual HTTP calls to your FastAPI backend

import type { Message, Session } from "@/contexts/ChatContext"

// Mock data for demonstration
const mockSessions: Session[] = []
const mockMessages: { [sessionId: string]: Message[] } = {}
let sessionCounter = 1
const messageCounter = 1

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// Mock responses for demonstration
const mockBotResponses = [
  "I understand your question. Let me help you with that.",
  "That's an interesting point. Here's what I think about it...",
  "Based on the context of our conversation, I would suggest...",
  "I can help you with that. Let me break it down for you.",
  "That's a great question! Here's my perspective on this topic.",
  "I see what you're asking. Let me provide you with a detailed response.",
  "Thanks for sharing that with me. Here's how I would approach this...",
]

export const chatApi = {
  async sendMessage(data: { session_id: string; user_input: string }) {
    await delay(1000 + Math.random() * 2000) // Simulate network delay

    // Simulate occasional errors (5% chance)
    if (Math.random() < 0.05) {
      throw new Error("Network error")
    }

    const botResponse = mockBotResponses[Math.floor(Math.random() * mockBotResponses.length)]

    // Store the messages in mock storage
    if (!mockMessages[data.session_id]) {
      mockMessages[data.session_id] = []
    }

    // Update session
    const session = mockSessions.find((s) => s.id === data.session_id)
    if (session) {
      session.updated_at = new Date()
      session.message_count += 2 // user + bot message
    }

    return {
      bot_response: botResponse,
      updated_memory: "Context updated successfully",
    }
  },

  async getSessions(): Promise<Session[]> {
    await delay(500)
    return [...mockSessions].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
  },

  async getSessionMessages(sessionId: string): Promise<Message[]> {
    await delay(800)
    return mockMessages[sessionId] || []
  },

  async createSession(): Promise<Session> {
    await delay(300)

    const newSession: Session = {
      id: `session_${sessionCounter++}`,
      title: `Conversation ${sessionCounter - 1}`,
      created_at: new Date(),
      updated_at: new Date(),
      message_count: 0,
    }

    mockSessions.push(newSession)
    mockMessages[newSession.id] = []

    return newSession
  },
}

// In production, replace with actual API calls like:
/*
export const chatApi = {
  async sendMessage(data: { session_id: string; user_input: string }) {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}` // if using JWT
      },
      body: JSON.stringify(data)
    })
    
    if (!response.ok) {
      throw new Error('Failed to send message')
    }
    
    return response.json()
  },

  async getSessions(): Promise<Session[]> {
    const response = await fetch('/api/sessions', {
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`
      }
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch sessions')
    }
    
    return response.json()
  },

  async getSessionMessages(sessionId: string): Promise<Message[]> {
    const response = await fetch(`/api/session/${sessionId}/messages`, {
      headers: {
        'Authorization': `Bearer ${getAuthToken()}`
      }
    })
    
    if (!response.ok) {
      throw new Error('Failed to fetch messages')
    }
    
    return response.json()
  },

  async createSession(): Promise<Session> {
    const response = await fetch('/api/session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getAuthToken()}`
      }
    })
    
    if (!response.ok) {
      throw new Error('Failed to create session')
    }
    
    return response.json()
  }
}
*/
