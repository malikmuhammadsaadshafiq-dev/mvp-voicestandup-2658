'use client';

import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { X, Mic, Square, Loader2 } from 'lucide-react';
import { askAI } from '@/lib/ai';

interface RecordingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    transcript: string;
    blockers: string[];
    duration: number;
  }) => void;
  userName: string;
}

export function RecordingModal({ isOpen, onClose, onSubmit, userName }: RecordingModalProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const MAX_DURATION = 120;

  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= MAX_DURATION) {
            handleStop();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const handleStart = () => {
    setIsRecording(true);
    setRecordingTime(0);
    setError('');
  };

  const handleStop = async () => {
    setIsRecording(false);
    if (recordingTime < 5) {
      setError('Recording too short. Please record at least 5 seconds.');
      return;
    }
    
    setIsProcessing(true);
    try {
      const systemPrompt = `You are an AI assistant that generates realistic daily standup transcripts based on user context. 
      Generate a concise 2-3 sentence standup update for a remote team member. Include:
      1. What they worked on yesterday
      2. What they're working on today
      3. Any blockers (if applicable, 30% chance of having a blocker)
      
      Format: Natural speech style, conversational but professional.
      If there's a blocker, make it specific and technical.`;
      
      const prompt = `Generate a standup transcript for ${userName}, a software engineer working on a distributed systems project.`;
      
      const result = await askAI(prompt, systemPrompt);
      
      const blockers: string[] = [];
      if (result.toLowerCase().includes('blocker') || result.toLowerCase().includes('stuck') || result.toLowerCase().includes('waiting')) {
        const lines = result.split('.');
        const blockerLine = lines.find(l => 
          l.toLowerCase().includes('blocker') || 
          l.toLowerCase().includes('stuck') ||
          l.toLowerCase().includes('waiting for')
        );
        if (blockerLine) {
          blockers.push(blockerLine.trim());
        }
      }
      
      onSubmit({
        transcript: result,
        blockers,
        duration: recordingTime
      });
    } catch (err) {
      setError('Failed to process recording. Please try again.');
    } finally {
      setIsProcessing(false);
      setRecordingTime(0);
      onClose();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-bg-raised border border-border-default rounded-8 w-full max-w-md p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-text-primary">Record Standup</h2>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-bg-hover rounded text-text-secondary"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col items-center py-8">
          {isProcessing ? (
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="w-12 h-12 text-accent animate-spin" />
              <p className="text-sm text-text-secondary">Transcribing with AI...</p>
            </div>
          ) : (
            <>
              <div className={cn(
                "w-24 h-24 rounded-full flex items-center justify-center mb-6 transition-all duration-300",
                isRecording ? "bg-error/20 animate-pulse" : "bg-accent/10"
              )}>
                {isRecording ? (
                  <button
                    onClick={handleStop}
                    className="p-4 bg-error text-white rounded-full hover:bg-error/90 transition-colors"
                  >
                    <Square className="w-6 h-6 fill-current" />
                  </button>
                ) : (
                  <button
                    onClick={handleStart}
                    className="p-4 bg-accent text-white rounded-full hover:bg-accent-hover transition-colors"
                  >
                    <Mic className="w-6 h-6" />
                  </button>
                )}
              </div>

              <div className="text-3xl font-semibold text-text-primary tabular-nums mb-2">
                {formatTime(recordingTime)}
              </div>
              <p className="text-sm text-text-secondary">
                {isRecording ? 'Recording... Click stop when done' : 'Click to start recording (max 2 min)'}
              </p>
              
              {error && (
                <p className="mt-4 text-sm text-error">{error}</p>
              )}
            </>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}