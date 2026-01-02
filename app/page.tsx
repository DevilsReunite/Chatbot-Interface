"use client"

import { useState } from "react"
import ChatWindow from "@/components/ChatWindow"
import SessionSidebar from "@/components/SessionSidebar"
import { ChatProvider } from "@/contexts/ChatContext"
import { Button } from "@/components/ui/button"
import { Menu } from "lucide-react"

export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <ChatProvider>
      <div className="flex h-screen bg-gray-50">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Sidebar */}
        <div
          className={`
          fixed lg:static inset-y-0 left-0 z-50 w-80 bg-white border-r border-gray-200
          transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
        >
          <SessionSidebar onClose={() => setSidebarOpen(false)} />
        </div>

        {/* Main chat area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
                <Menu className="h-5 w-5" />
              </Button>
              <h1 className="text-xl font-semibold text-gray-900">AI Assistant</h1>
            </div>
            <div className="text-sm text-gray-500">Powered by FastAPI & MongoDB</div>
          </div>

          {/* Chat window */}
          <div className="flex-1 min-h-0">
            <ChatWindow />
          </div>
        </div>
      </div>
    </ChatProvider>
  )
}
