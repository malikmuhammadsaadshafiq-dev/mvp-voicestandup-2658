'use client'

import { Mic, Square, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface RecordingInterfaceProps {
  isRecording: boolean
  recordingTime: number
  isProcessing: boolean
  onStart: () => void
  onStop: () => void
}

export function RecordingInterface({ 
  isRecording, 
  recordingTime, 
  isProcessing,
  onStart, 
  onStop 
}: RecordingInterfaceProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const progress = (recordingTime / 120) * 100

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      {isProcessing ? (
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
          <p className="text-text-secondary">Processing transcription with AI...</p>
        </div>
      ) : (
        <>
          <div className="relative">
            <div className="text-5xl font-semibold tracking-tight text-text-primary font-variant-numeric tabular-nums">
              {formatTime(recordingTime)}
            </div>
            <div className="absolute -bottom-2 left-0 right-0 h-1 bg-border rounded-full overflow-hidden">
              <div 
                className="h-full bg-accent transition-all duration-1000 ease-linear"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
          
          <div className="text-sm text-text-secondary">
            {isRecording ? 'Recording... Click stop when done (max 2 minutes)' : 'Ready to record'}
          </div>

          {!isRecording ? (
            <button
              onClick={onStart}
              className="flex items-center gap-2 h-button px-4 bg-accent hover:bg-accent-hover text-white rounded-card font-medium shadow-lg shadow-accent/25 active:scale-95 transition-all"
            >
              <Mic className="w-4 h-4" />
              <span>Start Recording</span>
            </button>
          ) : (
            <button
              onClick={onStop}
              className="flex items-center gap-2 h-button px-4 bg-error hover:opacity-90 text-white rounded-card font-medium active:scale-95 transition-all"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>Stop Recording</span>
            </button>
          )}
        </>
      )}
    </div>
  )
}