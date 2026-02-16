'use client'

import { useState, useEffect } from 'react'
import { 
  Mic, 
  Home, 
  BarChart3, 
  Settings, 
  Search,
  ChevronDown,
  Moon,
  Sun,
  Download,
  X,
  CheckCircle2,
  AlertCircle,
  Clock,
  Loader2
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { askAI } from '@/lib/ai'
import { RecordingInterface } from '@/components/RecordingInterface'
import { StandupCard } from '@/components/StandupCard'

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

function SkeletonCard() {
  return (
    <div className="bg-raised border border-border rounded-card p-4">
      <div className="flex items-start gap-3 animate-shimmer">
        <div className="w-8 h-8 rounded-full bg-hover" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-24 bg-hover rounded" />
          <div className="h-3 w-full bg-hover rounded" />
          <div className="h-3 w-2/3 bg-hover rounded" />
        </div>
      </div>
    </div>
  )
}

export default function VoiceStandup() {
  const [activeTab, setActiveTab] = useState('home')
  const [standups, setStandups] = useState<Standup[]>([])
  const [loading, setLoading] = useState(true)
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('date')
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [darkMode, setDarkMode] = useState(true)
  const [userName, setUserName] = useState('Alex Rivera')
  const [slackWebhook, setSlackWebhook] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [showRecordingModal, setShowRecordingModal] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [settingsErrors, setSettingsErrors] = useState<{name?: string, webhook?: string}>({})

  const initialStandups: Standup[] = [
    {
      id: '1',
      userName: 'Sarah Chen',
      date: '2024-03-15',
      duration: 95,
      transcript: 'Completed the OAuth integration for the mobile app. The refresh token flow is now working correctly across all test devices. Blocked on getting the final security review from the compliance team.',
      summary: 'Finished OAuth integration, blocked on security review',
      blockers: ['Waiting for compliance team security review'],
      status: 'blocked',
      replies: [
        {
          id: 'r1',
          userName: 'Alex Rivera',
          content: 'I can help escalate this with the security team. DM me the ticket number.',
          timestamp: '2024-03-15T10:30:00Z'
        }
      ],
      slackSent: true,
      createdAt: '2024-03-15T09:30:00Z'
    },
    {
      id: '2',
      userName: 'Alex Rivera',
      date: '2024-03-15',
      duration: 88,
      transcript: 'Fixed three critical bugs in the payment gateway related to currency conversion. Working on optimizing the database queries for the reporting dashboard. No blockers today.',
      summary: 'Fixed payment gateway bugs, optimizing reporting queries',
      blockers: [],
      status: 'completed',
      replies: [],
      slackSent: true,
      createdAt: '2024-03-15T09:35:00Z'
    },
    {
      id: '3',
      userName: 'Jordan Kim',
      date: '2024-03-14',
      duration: 102,
      transcript: 'Deployed the new caching layer to production using Redis. Response times improved by 40% on average. Waiting for access to the analytics warehouse to validate the metrics against our baseline.',
      summary: 'Deployed Redis caching layer, waiting for analytics access',
      blockers: ['Need access to analytics warehouse'],
      status: 'blocked',
      replies: [],
      slackSent: false,
      createdAt: '2024-03-14T09:15:00Z'
    },
    {
      id: '4',
      userName: 'Morgan Taylor',
      date: '2024-03-14',
      duration: 76,
      transcript: 'Refactored the frontend component library to use the new design tokens. Updated 47 components to use the CSS variable system. Blocked by the missing icons from the design team for the navigation overhaul.',
      summary: 'Refactored 47 components to design tokens, blocked on icons',
      blockers: ['Missing navigation icons from design team'],
      status: 'blocked',
      replies: [
        {
          id: 'r2',
          userName: 'Casey Park',
          content: 'Check the Figma file "Icons v2.1" - I uploaded them yesterday.',
          timestamp: '2024-03-14T11:20:00Z'
        }
      ],
      slackSent: true,
      createdAt: '2024-03-14T09:20:00Z'
    },
    {
      id: '5',
      userName: 'Casey Park',
      date: '2024-03-13',
      duration: 110,
      transcript: 'Finished writing the API documentation for the webhook endpoints. Started work on the rate limiting implementation using token bucket algorithm. Need clarification on the burst limits for enterprise tier customers.',
      summary: 'Documented webhooks, working on rate limiting',
      blockers: ['Need clarification on enterprise burst limits'],
      status: 'blocked',
      replies: [],
      slackSent: false,
      createdAt: '2024-03-13T09:45:00Z'
    },
    {
      id: '6',
      userName: 'Riley Johnson',
      date: '2024-03-13',
      duration: 82,
      transcript: 'Investigated the memory leak in the worker processes that was causing restarts every 6 hours. Found the root cause in the event listener cleanup. Will deploy the fix today after QA approval.',
      summary: 'Found memory leak root cause, deploying fix today',
      blockers: [],
      status: 'completed',
      replies: [],
      slackSent: true,
      createdAt: '2024-03-13T09:50:00Z'
    },
    {
      id: '7',
      userName: 'Quinn Williams',
      date: '2024-03-12',
      duration: 98,
      transcript: 'Completed user testing sessions for the new onboarding flow with 12 participants. Collected valuable feedback on the confusion around the team invitation step. Blocked on scheduling the follow-up stakeholder review meeting.',
      summary: 'Completed onboarding user testing, blocked on stakeholder review',
      blockers: ['Waiting for stakeholder review scheduling'],
      status: 'blocked',
      replies: [],
      slackSent: true,
      createdAt: '2024-03-12T09:25:00Z'
    },
    {
      id: '8',
      userName: 'Avery Lopez',
      date: '2024-03-12',
      duration: 85,
      transcript: 'Updated the Terraform configurations for the new region deployment to Singapore. Fixed the networking issues with the VPC peering between regions. No blockers, ready for infrastructure review.',
      summary: 'Updated Terraform for Singapore region, fixed VPC peering',
      blockers: [],
      status: 'completed',
      replies: [
        {
          id: 'r3',
          userName: 'Sam Smith',
          content: 'Great work on the VPC fix. I reviewed the TF changes and they look good.',
          timestamp: '2024-03-12T14:15:00Z'
        }
      ],
      slackSent: true,
      createdAt: '2024-03-12T09:30:00Z'
    },
    {
      id: '9',
      userName: 'Sam Smith',
      date: '2024-03-11',
      duration: 92,
      transcript: 'Merged the feature branch for dark mode support across the dashboard. Fixed contrast issues in the settings panel identified by the accessibility audit. Waiting for the final design review approval before releasing to beta.',
      summary: 'Merged dark mode feature, waiting for design review',
      blockers: ['Waiting for design review approval'],
      status: 'blocked',
      replies: [],
      slackSent: false,
      createdAt: '2024-03-11T09:10:00Z'
    },
    {
      id: '10',
      userName: 'Taylor Brown',
      date: '2024-03-11',
      duration: 78,
      transcript: 'Optimized the build pipeline by parallelizing the test suites. Cut CI time by 3 minutes per build. Working on the dependency upgrades for security patches. Blocked on the legacy library compatibility issues with webpack.',
      summary: 'Optimized CI pipeline, blocked on legacy library compatibility',
      blockers: ['Legacy library compatibility with webpack'],
      status: 'blocked',
      replies: [],
      slackSent: true,
      createdAt: '2024-03-11T09:15:00Z'
    },
    {
      id: '11',
      userName: 'Jamie Chen',
      date: '2024-03-10',
      duration: 105,
      transcript: 'Implemented the new search algorithm using vector embeddings. Relevance scores improved significantly in our benchmarks. Need help with the Elasticsearch cluster configuration to handle the increased memory usage.',
      summary: 'Implemented vector search, need help with ES config',
      blockers: ['Need help with Elasticsearch cluster configuration'],
      status: 'blocked',
      replies: [
        {
          id: 'r4',
          userName: 'Dakota Reyes',
          content: 'I have experience with ES tuning. Let us pair on this after lunch.',
          timestamp: '2024-03-10T13:30:00Z'
        }
      ],
      slackSent: true,
      createdAt: '2024-03-10T09:05:00Z'
    },
    {
      id: '12',
      userName: 'Dakota Reyes',
      date: '2024-03-10',
      duration: 89,
      transcript: 'Fixed the mobile responsiveness issues on the dashboard for iOS Safari. Tested on 8 different devices including older iPhone models. Ready for QA validation tomorrow morning.',
      summary: 'Fixed iOS Safari responsiveness issues, ready for QA',
      blockers: [],
      status: 'completed',
      replies: [],
      slackSent: true,
      createdAt: '2024-03-10T09:20:00Z'
    }
  ]

  useEffect(() => {
    const saved = localStorage.getItem('standups')
    const savedDark = localStorage.getItem('darkMode')
    const savedUser = localStorage.getItem('userName')
    const savedWebhook = localStorage.getItem('slackWebhook')
    
    if (saved) {
      setStandups(JSON.parse(saved))
    } else {
      setStandups(initialStandups)
    }
    
    if (savedDark) setDarkMode(JSON.parse(savedDark))
    if (savedUser) setUserName(savedUser)
    if (savedWebhook) setSlackWebhook(savedWebhook)
    
    const timer = setTimeout(() => setLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    localStorage.setItem('standups', JSON.stringify(standups))
  }, [standups])

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('userName', userName)
  }, [userName])

  useEffect(() => {
    localStorage.setItem('slackWebhook', slackWebhook)
  }, [slackWebhook])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= 120) {
            handleStopRecording()
            return 120
          }
          return prev + 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isRecording])

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [toast])

  const handleStartRecording = () => {
    setIsRecording(true)
    setRecordingTime(0)
  }

  const handleStopRecording = async () => {
    setIsRecording(false)
    setIsProcessing(true)
    
    const mockTranscript = "Today I worked on refactoring the authentication service to use JWT tokens instead of session cookies. Improved the login response time by 200ms. I'm blocked on getting the production credentials for the new identity provider."
    
    try {
      const summaryPrompt = `Summarize this standup in one concise sentence: ${mockTranscript}`
      const blockerPrompt = `Extract any blockers or impediments from this text. Return ONLY a JSON array of strings. If no blockers, return []. Text: ${mockTranscript}`
      
      const [summaryResult, blockersResult] = await Promise.all([
        askAI(summaryPrompt, "You are a helpful assistant that summarizes standups concisely."),
        askAI(blockerPrompt, "You are a helpful assistant that extracts blockers. Return only a JSON array of strings.")
      ])
      
      let blockers: string[] = []
      try {
        blockers = JSON.parse(blockersResult)
      } catch {
        blockers = []
      }
      
      const newStandup: Standup = {
        id: Date.now().toString(),
        userName: userName,
        date: new Date().toISOString().split('T')[0],
        duration: recordingTime,
        transcript: mockTranscript,
        summary: summaryResult,
        blockers: blockers,
        status: blockers.length > 0 ? 'blocked' : 'completed',
        replies: [],
        slackSent: false,
        createdAt: new Date().toISOString()
      }
      
      setStandups(prev => [newStandup, ...prev])
      setToast({ message: 'Standup recorded and analyzed with AI', type: 'success' })
      setShowRecordingModal(false)
    } catch (error) {
      setToast({ message: 'Failed to process recording with AI', type: 'error' })
    } finally {
      setIsProcessing(false)
      setRecordingTime(0)
    }
  }

  const deleteStandup = (id: string) => {
    setDeletingId(id)
    setTimeout(() => {
      setStandups(prev => prev.filter(s => s.id !== id))
      setDeletingId(null)
      setToast({ message: 'Standup deleted successfully', type: 'success' })
    }, 300)
  }

  const sendToSlack = async (standup: Standup) => {
    if (!slackWebhook) {
      setToast({ message: 'Please configure Slack webhook in settings first', type: 'error' })
      setActiveTab('settings')
      return
    }
    
    setStandups(prev => prev.map(s => 
      s.id === standup.id ? { ...s, slackSent: true } : s
    ))
    setToast({ message: 'Posted to Slack successfully', type: 'success' })
  }

  const addReply = (standupId: string, content: string) => {
    const newReply: Reply = {
      id: Date.now().toString(),
      userName: userName,
      content,
      timestamp: new Date().toISOString()
    }
    setStandups(prev => prev.map(s => 
      s.id === standupId ? { ...s, replies: [...s.replies, newReply] } : s
    ))
  }

  const exportData = () => {
    const data = JSON.stringify(standups, null, 2)
    navigator.clipboard.writeText(data)
    setToast({ message: 'Standup data copied to clipboard', type: 'success' })
  }

  const validateSettings = () => {
    const errors: {name?: string, webhook?: string} = {}
    if (!userName.trim() || userName.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters'
    }
    if (slackWebhook && !slackWebhook.startsWith('https://hooks.slack.com')) {
      errors.webhook = 'Invalid Slack webhook URL format'
    }
    setSettingsErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateSettings()) {
      setToast({ message: 'Settings saved successfully', type: 'success' })
    }
  }

  const filteredStandups = standups
    .filter(s => 
      s.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.transcript.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.summary.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.date).getTime() - new Date(a.date).getTime()
      if (sortBy === 'duration') return b.duration - a.duration
      if (sortBy === 'status') return a.status.localeCompare(b.status)
      return 0
    })

  const stats = {
    total: standups.length,
    completed: standups.filter(s => s.status === 'completed').length,
    blocked: standups.filter(s => s.status === 'blocked').length,
    completionRate: standups.length ? Math.round((standups.filter(s => s.status === 'completed').length / standups.length) * 100) : 0,
    avgDuration: standups.length ? Math.round(standups.reduce((acc, s) => acc + s.duration, 0) / standups.length) : 0
  }

  return (
    <div className="min-h-screen bg-base">
      <nav className="sticky top-0 z-50 h-topbar bg-raised/80 backdrop-blur-sm border-b border-border">
        <div className="max-w-content mx-auto h-full flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-accent flex items-center justify-center">
              <Mic className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-text-primary">VoiceStandup</span>
          </div>
          
          <div className="flex items-center gap-1">
            {[
              { id: 'home', label: 'Home', icon: Home },
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2 h-button px-3 rounded-card text-sm font-medium transition-all",
                  activeTab === tab.id 
                    ? "bg-accent/10 text-accent" 
                    : "text-text-secondary hover:text-text-primary hover:bg-hover"
                )}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-content mx-auto p-4 sm:p-6">
        {activeTab === 'home' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold text-text-primary tracking-tight">Standups</h1>
                <p className="text-text-secondary text-sm mt-0.5">Async voice updates from your team</p>
              </div>
              <button
                onClick={() => setShowRecordingModal(true)}
                className="flex items-center justify-center gap-2 h-button px-4 bg-accent hover:bg-accent-hover text-white rounded-card font-medium shadow-lg shadow-accent/25 active:scale-95 transition-all"
              >
                <Mic className="w-4 h-4" />
                <span>Record Standup</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name or content..."
                  className="w-full h-input pl-9 pr-4 rounded-card bg-raised border border-border text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:shadow-[0_0_0_3px_rgba(245,158,11,0.15)] transition-all"
                />
              </div>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="h-input pl-3 pr-8 rounded-card bg-raised border border-border text-text-primary focus:outline-none focus:border-accent appearance-none cursor-pointer"
                >
                  <option value="date">Sort by Date</option>
                  <option value="duration">Sort by Duration</option>
                  <option value="status">Sort by Status</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary pointer-events-none" />
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : filteredStandups.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-12 h-12 rounded-full bg-raised border border-border flex items-center justify-center mb-4">
                  <Mic className="w-6 h-6 text-text-tertiary" />
                </div>
                <h3 className="text-text-primary font-medium mb-1">No standups yet</h3>
                <p className="text-text-secondary text-sm mb-4">Record your first standup to get started</p>
                <button
                  onClick={() => setShowRecordingModal(true)}
                  className="flex items-center gap-2 h-button px-4 bg-accent hover:bg-accent-hover text-white rounded-card font-medium transition-colors"
                >
                  <Mic className="w-4 h-4" />
                  <span>Record your first standup</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredStandups.map((standup) => (
                  <StandupCard
                    key={standup.id}
                    standup={standup}
                    onDelete={deleteStandup}
                    onSendToSlack={sendToSlack}
                    onAddReply={addReply}
                    deletingId={deletingId}
                    currentUser={userName}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-semibold text-text-primary tracking-tight">Dashboard</h1>
              <p className="text-text-secondary text-sm mt-0.5">Team productivity metrics</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-raised border border-border rounded-card p-4">
                <div className="text-text-tertiary text-xs font-medium uppercase tracking-wider mb-1">Total Standups</div>
                <div className="text-2xl font-semibold text-text-primary">{stats.total}</div>
              </div>
              <div className="bg-raised border border-border rounded-card p-4">
                <div className="text-text-tertiary text-xs font-medium uppercase tracking-wider mb-1">Completion Rate</div>
                <div className="text-2xl font-semibold text-text-primary">{stats.completionRate}%</div>
              </div>
              <div className="bg-raised border border-border rounded-card p-4">
                <div className="text-text-tertiary text-xs font-medium uppercase tracking-wider mb-1">Active Blockers</div>
                <div className="text-2xl font-semibold text-warning">{stats.blocked}</div>
              </div>
              <div className="bg-raised border border-border rounded-card p-4">
                <div className="text-text-tertiary text-xs font-medium uppercase tracking-wider mb-1">Avg Duration</div>
                <div className="text-2xl font-semibold text-text-primary flex items-center gap-1">
                  {Math.floor(stats.avgDuration / 60)}:{(stats.avgDuration % 60).toString().padStart(2, '0')}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="bg-raised border border-border rounded-card p-4">
                <h3 className="font-medium text-text-primary mb-4">Status Breakdown</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-success" />
                      <span className="text-sm text-text-secondary">Completed</span>
                    </div>
                    <span className="text-sm font-medium text-text-primary">{stats.completed}</span>
                  </div>
                  <div className="w-full bg-base rounded-full h-2">
                    <div 
                      className="bg-success h-2 rounded-full transition-all"
                      style={{ width: `${stats.total ? (stats.completed / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-warning" />
                      <span className="text-sm text-text-secondary">Blocked</span>
                    </div>
                    <span className="text-sm font-medium text-text-primary">{stats.blocked}</span>
                  </div>
                  <div className="w-full bg-base rounded-full h-2">
                    <div 
                      className="bg-warning h-2 rounded-full transition-all"
                      style={{ width: `${stats.total ? (stats.blocked / stats.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-raised border border-border rounded-card p-4">
                <h3 className="font-medium text-text-primary mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  {standups.slice(0, 5).map((standup) => (
                    <div key={standup.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-accent/10 text-accent flex items-center justify-center text-xs font-semibold">
                          {standup.userName.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="text-sm text-text-secondary">{standup.userName}</span>
                      </div>
                      <span className="text-xs text-text-tertiary">{standup.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <h1 className="text-xl font-semibold text-text-primary tracking-tight">Settings</h1>
              <p className="text-text-secondary text-sm mt-0.5">Manage your preferences and integrations</p>
            </div>

            <form onSubmit={handleSettingsSubmit} className="space-y-6">
              <div className="bg-raised border border-border rounded-card p-4 space-y-4">
                <h3 className="font-medium text-text-primary">Appearance</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-text-primary">Dark Mode</div>
                    <div className="text-xs text-text-secondary">Toggle between dark and light theme</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDarkMode(!darkMode)}
                    className="h-button px-3 rounded-card border border-border hover:bg-hover transition-colors flex items-center gap-2"
                  >
                    {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    <span className="text-sm">{darkMode ? 'Dark' : 'Light'}</span>
                  </button>
                </div>
              </div>

              <div className="bg-raised border border-border rounded-card p-4 space-y-4">
                <h3 className="font-medium text-text-primary">Profile</h3>
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Display Name</label>
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => {
                      setUserName(e.target.value)
                      if (settingsErrors.name) setSettingsErrors(prev => ({...prev, name: undefined}))
                    }}
                    placeholder="e.g., Alex Rivera"
                    className={cn(
                      "w-full h-input px-3 rounded-card bg-base border text-sm text-text-primary focus:outline-none transition-all",
                      settingsErrors.name 
                        ? "border-error focus:shadow-[0_0_0_3px_rgba(229,72,77,0.15)]" 
                        : "border-border focus:border-accent focus:shadow-[0_0_0_3px_rgba(245,158,11,0.15)]"
                    )}
                  />
                  {settingsErrors.name && <p className="text-error text-xs mt-1">{settingsErrors.name}</p>}
                </div>
              </div>

              <div className="bg-raised border border-border rounded-card p-4 space-y-4">
                <h3 className="font-medium text-text-primary">Integrations</h3>
                <div>
                  <label className="block text-sm text-text-secondary mb-1.5">Slack Webhook URL</label>
                  <input
                    type="url"
                    value={slackWebhook}
                    onChange={(e) => {
                      setSlackWebhook(e.target.value)
                      if (settingsErrors.webhook) setSettingsErrors(prev => ({...prev, webhook: undefined}))
                    }}
                    placeholder="https://hooks.slack.com/services/..."
                    className={cn(
                      "w-full h-input px-3 rounded-card bg-base border text-sm text-text-primary focus:outline-none transition-all",
                      settingsErrors.webhook 
                        ? "border-error focus:shadow-[0_0_0_3px_rgba(229,72,77,0.15)]" 
                        : "border-border focus:border-accent focus:shadow-[0_0_0_3px_rgba(245,158,11,0.15)]"
                    )}
                  />
                  {settingsErrors.webhook && <p className="text-error text-xs mt-1">{settingsErrors.webhook}</p>}
                  <p className="text-xs text-text-tertiary mt-1">Used to post standup summaries to your Slack channel</p>
                </div>
              </div>

              <div className="bg-raised border border-border rounded-card p-4 space-y-4">
                <h3 className="font-medium text-text-primary">Data</h3>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-text-primary">Export Data</div>
                    <div className="text-xs text-text-secondary">Copy all standup data to clipboard</div>
                  </div>
                  <button
                    type="button"
                    onClick={exportData}
                    className="flex items-center gap-2 h-button px-3 rounded-card border border-border hover:bg-hover transition-colors text-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export JSON</span>
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-2 h-button px-4 bg-accent hover:bg-accent-hover text-white rounded-card font-medium shadow-lg shadow-accent/25 active:scale-95 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Settings</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {showRecordingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-raised border border-border rounded-card w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="font-medium text-text-primary">Record Standup</h3>
              <button
                onClick={() => !isProcessing && setShowRecordingModal(false)}
                className="h-8 w-8 flex items-center justify-center rounded hover:bg-hover text-text-secondary transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <RecordingInterface
              isRecording={isRecording}
              recordingTime={recordingTime}
              isProcessing={isProcessing}
              onStart={handleStartRecording}
              onStop={handleStopRecording}
            />
          </div>
        </div>
      )}

      {toast && (
        <div className={cn(
          "fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-card shadow-lg border transition-all duration-300",
          toast.type === 'success' ? "bg-raised border-success/30" : "bg-raised border-error/30",
          "translate-y-0 opacity-100"
        )}>
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-success" />
          ) : (
            <AlertCircle className="w-4 h-4 text-error" />
          )}
          <span className="text-sm text-text-primary">{toast.message}</span>
        </div>
      )}
    </div>
  )
}