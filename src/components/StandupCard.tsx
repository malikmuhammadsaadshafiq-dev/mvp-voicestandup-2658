'use client'

import { useState } from 'react'
import { 
  Trash2, 
  Send, 
  MessageSquare, 
  ChevronDown, 
  Clock,
  AlertCircle,
  CheckCircle2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ReplyThread } from './ReplyThread'

interface Reply {
  id: string
  userName: string
  content: string
  timestamp: string
}

interface Standup {
  id: string
  userName: string
  date: string
  duration: number
  transcript: string
  summary: string
  blockers: string[]
  status: 'completed' | 'in-progress' | 'blocked'
  replies: Reply[]
  slackSent: boolean
  createdAt: string
}

interface StandupCardProps {
  standup: Standup
  onDelete: (id: string) => void
  onSendToSlack: (standup: Standup) => void
  onAddReply: (standupId: string, content: string) => void
  deletingId: string | null
  currentUser: string
}

export function StandupCard({ 
  standup, 
  onDelete, 
  onSendToSlack, 
  onAddReply,
  deletingId,
  currentUser
}: StandupCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [showReplies, setShowReplies] = useState(false)

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase()
  }

  const isDeleting = deletingId === standup.id

  return (
    <div 
      className={cn(
        "bg-raised border border-border rounded-card p-4 transition-all duration-150",
        isDeleting ? "opacity-0 scale-95" : "opacity-100",
        "hover:border-border-strong"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-8 h-8 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-semibold flex-shrink-0">
            {getInitials(standup.userName)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-medium text-text-primary text-sm">
                {standup.userName}
              </span>
              <span className="text-text-tertiary text-xs">
                {standup.date}
              </span>
              <span className="text-text-tertiary text-xs flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDuration(standup.duration)}
              </span>
              {standup.status === 'completed' && (
                <CheckCircle2 className="w-3 h-3 text-success" />
              )}
            </div>
            
            <p className="text-text-secondary text-sm mb-2">
              {standup.summary}
            </p>

            {standup.blockers.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {standup.blockers.map((blocker, idx) => (
                  <span 
                    key={idx}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-warning/10 text-warning text-xs font-medium"
                  >
                    <AlertCircle className="w-3 h-3" />
                    {blocker}
                  </span>
                ))}
              </div>
            )}

            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-1 text-xs text-text-tertiary hover:text-text-secondary transition-colors"
            >
              <ChevronDown className={cn("w-3 h-3 transition-transform", isExpanded && "rotate-180")} />
              {isExpanded ? 'Hide transcript' : 'Show transcript'}
            </button>

            {isExpanded && (
              <div className="mt-3 p-3 bg-base rounded border border-border text-sm text-text-secondary">
                {standup.transcript}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => setShowReplies(!showReplies)}
            className="h-8 w-8 flex items-center justify-center rounded hover:bg-hover text-text-secondary hover:text-text-primary transition-colors"
            title="View thread"
          >
            <MessageSquare className="w-4 h-4" />
            {standup.replies.length > 0 && (
              <span className="ml-0.5 text-xs">{standup.replies.length}</span>
            )}
          </button>
          
          <button
            onClick={() => onSendToSlack(standup)}
            disabled={standup.slackSent}
            className={cn(
              "h-8 w-8 flex items-center justify-center rounded transition-colors",
              standup.slackSent 
                ? "text-success cursor-default" 
                : "hover:bg-hover text-text-secondary hover:text-text-primary"
            )}
            title={standup.slackSent ? "Sent to Slack" : "Send to Slack"}
          >
            <Send className="w-4 h-4" />
          </button>

          <button
            onClick={() => onDelete(standup.id)}
            className="h-8 w-8 flex items-center justify-center rounded hover:bg-error/10 text-text-secondary hover:text-error transition-colors"
            title="Delete standup"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showReplies && (
        <div className="mt-4 pt-4 border-t border-border">
          <ReplyThread 
            replies={standup.replies}
            onAddReply={(content) => onAddReply(standup.id, content)}
            currentUser={currentUser}
          />
        </div>
      )}
    </div>
  )
}