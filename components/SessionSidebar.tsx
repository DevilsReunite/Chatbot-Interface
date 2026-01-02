"use client"

import { useChat } from "@/contexts/ChatContext"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Plus, MessageSquare, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface SessionSidebarProps {
  onClose: () => void
}

export default function SessionSidebar({ onClose }: SessionSidebarProps) {
  const { sessions, currentSessionId, createNewSession, loadSession, isLoading } = useChat()

  const handleSessionClick = async (sessionId: string) => {
    if (sessionId !== currentSessionId) {
      await loadSession(sessionId)
    }
    onClose()
  }

  const handleNewSession = async () => {
    await createNewSession()
    onClose()
  }

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Conversations</h2>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <Button onClick={handleNewSession} disabled={isLoading} className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          New Conversation
        </Button>
      </div>

      {/* Sessions List */}
      <ScrollArea className="flex-1">
        <div className="p-2">
          {sessions.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No conversations yet</p>
            </div>
          ) : (
            <div className="space-y-1">
              {sessions.map((session) => (
                <Button
                  key={session.id}
                  variant="ghost"
                  className={cn(
                    "w-full justify-start h-auto p-3 text-left",
                    currentSessionId === session.id && "bg-blue-50 text-blue-700 border border-blue-200",
                  )}
                  onClick={() => handleSessionClick(session.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate mb-1">{session.title}</div>
                    <div className="text-xs text-gray-500 flex items-center justify-between">
                      <span>{session.message_count} messages</span>
                      <span>{new Date(session.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <div className="text-xs text-gray-500 text-center">Powered by FastAPI & MongoDB</div>
      </div>
    </div>
  )
}
