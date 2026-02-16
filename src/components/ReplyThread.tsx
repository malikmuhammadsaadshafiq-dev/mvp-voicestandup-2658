'use client'

import { useState } from 'react'
import { Send } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Reply {
  id: string
  userName: string
  content: string
  timestamp: string
}

interface ReplyThreadProps {
  replies: Reply[]
  onAddReply: (content: string) => void
  currentUser: string
}

export function ReplyThread({ replies, onAddReply, currentUser }: ReplyThreadProps) {
  const [content, setContent] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) {
      setError('Reply cannot be empty')
      return
    }
    onAddReply(content.trim())
    setContent('')
    setError('')
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="space-y-3">
      <div className="space-y-2 max-h-48 overflow-y-auto">
        {replies.length === 0 ? (
          <p className="text-sm text-text-tertiary text-center py-2">No follow-up questions yet</p>
        ) : (
          replies.map((reply) => (
            <div key={reply.id} className="flex gap-2 text-sm">
              <div className="w-6 h-6 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-semibold flex-shrink-0">
                {reply.userName.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-medium text-text-primary text-xs">{reply.userName}</span>
                  <span className="text-text-tertiary text-xs">{formatTime(reply.timestamp)}</span>
                </div>
                <p className="text-text-secondary text-xs">{reply.content}</p>
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1">
          <input
            type="text"
            value={content}
            onChange={(e) => {
              setContent(e.target.value)
              if (error) setError('')
            }}
            placeholder="Ask a follow-up question..."
            className={cn(
              "w-full h-input px-3 rounded-card bg-base border text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none transition-all",
              error 
                ? "border-error focus:shadow-[0_0_0_3px_rgba(229,72,77,0.15)]" 
                : "border-border focus:border-accent focus:shadow-[0_0_0_3px_rgba(245,158,11,0.15)]"
            )}
          />
          {error && <p className="text-error text-xs mt-1">{error}</p>}
        </div>
        <button
          type="submit"
          disabled={!content.trim()}
          className="h-input px-3 bg-accent hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-card transition-all active:scale-95"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  )
}