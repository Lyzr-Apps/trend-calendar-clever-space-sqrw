'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { FiHome, FiUser, FiZap, FiCalendar, FiChevronLeft, FiChevronRight, FiChevronDown, FiChevronUp, FiPlus, FiTrash2, FiX, FiCheck, FiDownload, FiFilter, FiMenu, FiExternalLink, FiClock, FiTrendingUp, FiTarget, FiActivity } from 'react-icons/fi'

// ─── Constants ────────────────────────────────────────────────────────────────

const IDEA_MANAGER_ID = '699c326490e0b7e238664e8e'
const CALENDAR_AGENT_ID = '699c32654cf62e98cbb061a4'

const THEME_VARS = {
  '--background': '0 0% 98%',
  '--foreground': '0 0% 8%',
  '--card': '0 0% 100%',
  '--card-foreground': '0 0% 8%',
  '--primary': '0 0% 8%',
  '--primary-foreground': '0 0% 98%',
  '--secondary': '0 0% 94%',
  '--secondary-foreground': '0 0% 12%',
  '--accent': '0 80% 45%',
  '--accent-foreground': '0 0% 98%',
  '--muted': '0 0% 92%',
  '--muted-foreground': '0 0% 40%',
  '--border': '0 0% 85%',
  '--input': '0 0% 80%',
  '--ring': '0 0% 8%',
  '--radius': '0rem',
  '--sidebar-background': '0 0% 96%',
  '--sidebar-border': '0 0% 88%',
} as React.CSSProperties

const FORMAT_COLORS: Record<string, string> = {
  Reel: '#3B82F6',
  Carousel: '#10B981',
  Story: '#8B5CF6',
  Post: '#6B7280',
  Thread: '#F97316',
  Live: '#EF4444',
  Poll: '#14B8A6',
}

const PLATFORM_LIST = ['Instagram', 'TikTok', 'LinkedIn', 'Twitter', 'Facebook']

const AGENTS_INFO = [
  { id: IDEA_MANAGER_ID, name: 'Idea Generation Manager', purpose: 'Coordinates trend research, competitor analysis, and content ideation' },
  { id: CALENDAR_AGENT_ID, name: 'Calendar Organizer Agent', purpose: 'Organizes content ideas into an optimized posting calendar' },
]

// ─── Types ────────────────────────────────────────────────────────────────────

type ScreenType = 'dashboard' | 'brand-profile' | 'idea-generation' | 'content-calendar'

interface Campaign {
  name: string
  startDate: string
  endDate: string
  description: string
  goals: string
}

interface BrandProfile {
  voice: string
  values: string[]
  campaigns: Campaign[]
  audience: string
  demographics: string[]
  competitors: string[]
  platforms: string[]
}

interface Idea {
  title: string
  description: string
  suggested_format: string
  engagement_score: number
  campaign_tie_in: string
  competitor_angle: string
  platforms: string[]
  priority: string
}

interface IdeaBatch {
  id: string
  date: string
  count: number
  topIdea: string
  executiveSummary: string
  trendsSummary: string
  competitorInsights: string
}

interface CalendarEntry {
  idea_title: string
  scheduled_date: string
  scheduled_time: string
  platform: string
  format: string
  engagement_score: number
  posting_notes: string
}

interface WeeklyBreakdown {
  day: string
  content_count: number
  formats: string[]
}

// ─── Sample Data ──────────────────────────────────────────────────────────────

const SAMPLE_IDEAS: Idea[] = [
  { title: 'Behind-the-Scenes Office Tour', description: 'Give followers an authentic look at your workspace and team culture. Show the human side of your brand with candid moments and real conversations.', suggested_format: 'Reel', engagement_score: 9, campaign_tie_in: 'Brand Awareness Q1', competitor_angle: 'Competitors rarely show authentic BTS content', platforms: ['Instagram', 'TikTok'], priority: 'high' },
  { title: 'Weekly Industry Trends Breakdown', description: 'Curate and analyze the top 3 trends each week in your industry. Position your brand as a thought leader with actionable insights.', suggested_format: 'Carousel', engagement_score: 8, campaign_tie_in: 'Thought Leadership', competitor_angle: 'Most competitors do monthly roundups; weekly gives edge', platforms: ['LinkedIn', 'Instagram'], priority: 'high' },
  { title: 'Customer Success Story Spotlight', description: 'Feature a real customer and their journey with your product. Use quotes, metrics, and before/after comparisons.', suggested_format: 'Post', engagement_score: 7, campaign_tie_in: 'Brand Awareness Q1', competitor_angle: 'Competitor testimonials lack depth and authenticity', platforms: ['LinkedIn', 'Facebook'], priority: 'medium' },
  { title: 'Quick Tips in 30 Seconds', description: 'Deliver a single actionable tip related to your niche in under 30 seconds. Fast-paced, visually engaging format.', suggested_format: 'Story', engagement_score: 8, campaign_tie_in: '', competitor_angle: 'Short-form tips are underutilized in this niche', platforms: ['Instagram', 'TikTok'], priority: 'high' },
  { title: 'Community Poll: What Should We Build Next?', description: 'Engage your audience by letting them vote on upcoming features or content topics. Builds investment and loyalty.', suggested_format: 'Poll', engagement_score: 6, campaign_tie_in: 'Product Launch Spring', competitor_angle: 'No competitors use polls for product direction', platforms: ['Twitter', 'Instagram'], priority: 'low' },
  { title: 'Live Q&A with the Founder', description: 'Host a live session where the founder answers community questions in real-time. Build trust and transparency.', suggested_format: 'Live', engagement_score: 9, campaign_tie_in: 'Brand Awareness Q1', competitor_angle: 'Live content creates FOMO that competitors miss', platforms: ['Instagram', 'LinkedIn'], priority: 'medium' },
]

const SAMPLE_CALENDAR_ENTRIES: CalendarEntry[] = [
  { idea_title: 'Behind-the-Scenes Office Tour', scheduled_date: '2026-02-24', scheduled_time: '10:00', platform: 'Instagram', format: 'Reel', engagement_score: 9, posting_notes: 'Post during morning peak engagement. Use trending audio.' },
  { idea_title: 'Weekly Industry Trends Breakdown', scheduled_date: '2026-02-25', scheduled_time: '09:00', platform: 'LinkedIn', format: 'Carousel', engagement_score: 8, posting_notes: 'B2B audience most active Tue-Thu mornings.' },
  { idea_title: 'Quick Tips in 30 Seconds', scheduled_date: '2026-02-26', scheduled_time: '12:00', platform: 'TikTok', format: 'Story', engagement_score: 8, posting_notes: 'Lunchtime posting for maximum reach.' },
  { idea_title: 'Customer Success Story Spotlight', scheduled_date: '2026-02-27', scheduled_time: '11:00', platform: 'LinkedIn', format: 'Post', engagement_score: 7, posting_notes: 'Tag the featured customer for amplification.' },
  { idea_title: 'Community Poll: What Should We Build Next?', scheduled_date: '2026-02-28', scheduled_time: '15:00', platform: 'Twitter', format: 'Poll', engagement_score: 6, posting_notes: 'Friday afternoon polls get high participation.' },
]

const SAMPLE_WEEKLY_BREAKDOWN: WeeklyBreakdown[] = [
  { day: 'Monday', content_count: 1, formats: ['Reel'] },
  { day: 'Tuesday', content_count: 1, formats: ['Carousel'] },
  { day: 'Wednesday', content_count: 1, formats: ['Story'] },
  { day: 'Thursday', content_count: 1, formats: ['Post'] },
  { day: 'Friday', content_count: 1, formats: ['Poll'] },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getDefaultBrandProfile(): BrandProfile {
  return {
    voice: '',
    values: [],
    campaigns: [],
    audience: '',
    demographics: [],
    competitors: [],
    platforms: [],
  }
}

function getFormatColor(format: string): string {
  return FORMAT_COLORS[format] ?? '#6B7280'
}

function getPriorityColor(priority: string): string {
  const p = (priority ?? '').toLowerCase()
  if (p === 'high') return '#EF4444'
  if (p === 'medium') return '#F59E0B'
  return '#22C55E'
}

function getProfileCompletion(profile: BrandProfile): number {
  let score = 0
  const total = 6
  if (profile.voice.trim().length > 0) score++
  if (profile.values.length > 0) score++
  if (profile.campaigns.length > 0) score++
  if (profile.audience.trim().length > 0) score++
  if (profile.competitors.length > 0) score++
  if (profile.platforms.length > 0) score++
  return Math.round((score / total) * 100)
}

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr + 'T00:00:00')
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
  } catch {
    return dateStr
  }
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}

function parseAgentResponse(result: any): any {
  let parsed = result?.response?.result
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed)
    } catch {
      // Try to extract JSON from markdown code blocks
      const jsonMatch = parsed.match(/```(?:json)?\s*([\s\S]*?)```/)
      if (jsonMatch?.[1]) {
        try {
          parsed = JSON.parse(jsonMatch[1].trim())
        } catch {
          // Return as-is
        }
      }
    }
  }
  return parsed
}

// ─── Markdown Renderer ───────────────────────────────────────────────────────

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">{part}</strong>
    ) : (
      part
    )
  )
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

// ─── ErrorBoundary ────────────────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Sub-Components ───────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="border border-border bg-card p-5 space-y-3 animate-pulse">
      <div className="h-5 bg-muted w-3/4" />
      <div className="h-3 bg-muted w-full" />
      <div className="h-3 bg-muted w-5/6" />
      <div className="flex gap-2 mt-3">
        <div className="h-5 bg-muted w-16" />
        <div className="h-5 bg-muted w-12" />
      </div>
    </div>
  )
}

function SkeletonCalendar() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="h-6 bg-muted" />
        ))}
      </div>
      {Array.from({ length: 4 }).map((_, row) => (
        <div key={row} className="grid grid-cols-7 gap-1">
          {Array.from({ length: 7 }).map((_, col) => (
            <div key={col} className="h-24 bg-muted border border-border" />
          ))}
        </div>
      ))}
    </div>
  )
}

function FormatBadge({ format }: { format: string }) {
  const color = getFormatColor(format)
  return (
    <span className="inline-block px-2 py-0.5 text-xs font-medium text-white" style={{ backgroundColor: color }}>
      {format}
    </span>
  )
}

function PriorityDot({ priority }: { priority: string }) {
  const color = getPriorityColor(priority)
  return (
    <span className="inline-flex items-center gap-1 text-xs capitalize" style={{ color }}>
      <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      {priority || 'medium'}
    </span>
  )
}

function EngagementBar({ score }: { score: number }) {
  const safeScore = typeof score === 'number' ? Math.min(Math.max(score, 0), 10) : 0
  const pct = safeScore * 10
  const isHigh = safeScore >= 8
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-muted overflow-hidden">
        <div className="h-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: isHigh ? 'hsl(0, 80%, 45%)' : 'hsl(0, 0%, 40%)' }} />
      </div>
      <span className="text-xs font-medium tabular-nums" style={{ color: isHigh ? 'hsl(0, 80%, 45%)' : undefined }}>{safeScore}/10</span>
    </div>
  )
}

function TagInput({ tags, onAdd, onRemove, placeholder }: { tags: string[]; onAdd: (v: string) => void; onRemove: (i: number) => void; placeholder: string }) {
  const [input, setInput] = useState('')
  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && input.trim()) {
      e.preventDefault()
      onAdd(input.trim())
      setInput('')
    }
  }
  return (
    <div>
      <div className="flex flex-wrap gap-1 mb-2">
        {Array.isArray(tags) && tags.map((tag, i) => (
          <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 bg-secondary text-secondary-foreground text-xs border border-border cursor-pointer hover:bg-muted transition-colors" onClick={() => onRemove(i)}>
            {tag}
            <FiX className="w-3 h-3" />
          </span>
        ))}
      </div>
      <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKey} placeholder={placeholder} className="w-full px-3 py-2 border border-border bg-card text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground placeholder:text-muted-foreground" />
    </div>
  )
}

function PlatformToggle({ selected, onChange }: { selected: string[]; onChange: (platforms: string[]) => void }) {
  const toggle = (p: string) => {
    const safe = Array.isArray(selected) ? selected : []
    if (safe.includes(p)) {
      onChange(safe.filter(x => x !== p))
    } else {
      onChange([...safe, p])
    }
  }
  const safe = Array.isArray(selected) ? selected : []
  return (
    <div className="flex flex-wrap gap-2">
      {PLATFORM_LIST.map((p) => (
        <button key={p} type="button" onClick={() => toggle(p)} className={`px-3 py-1.5 text-xs font-medium border transition-colors ${safe.includes(p) ? 'bg-primary text-primary-foreground border-primary' : 'bg-card text-foreground border-border hover:bg-secondary'}`}>
          {p}
        </button>
      ))}
    </div>
  )
}

// ─── Sidebar Component ────────────────────────────────────────────────────────

function Sidebar({ activeScreen, onNavigate, collapsed, onToggleCollapse }: { activeScreen: ScreenType; onNavigate: (s: ScreenType) => void; collapsed: boolean; onToggleCollapse: () => void }) {
  const navItems: { screen: ScreenType; icon: React.ReactNode; label: string }[] = [
    { screen: 'dashboard', icon: <FiHome className="w-4 h-4" />, label: 'Dashboard' },
    { screen: 'brand-profile', icon: <FiUser className="w-4 h-4" />, label: 'Brand Profile' },
    { screen: 'idea-generation', icon: <FiZap className="w-4 h-4" />, label: 'Idea Generation' },
    { screen: 'content-calendar', icon: <FiCalendar className="w-4 h-4" />, label: 'Content Calendar' },
  ]

  return (
    <aside className={`flex-shrink-0 border-r h-screen flex flex-col transition-all duration-200 ${collapsed ? 'w-14' : 'w-56'}`} style={{ borderColor: 'hsl(0, 0%, 88%)', backgroundColor: 'hsl(0, 0%, 96%)' }}>
      <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'hsl(0, 0%, 88%)' }}>
        {!collapsed && <h1 className="font-serif font-bold text-lg tracking-tight text-foreground">ContentPulse</h1>}
        <button onClick={onToggleCollapse} className="p-1 hover:bg-muted transition-colors text-foreground">
          <FiMenu className="w-4 h-4" />
        </button>
      </div>
      <nav className="flex-1 py-3 space-y-0.5 px-2">
        {navItems.map((item) => (
          <button key={item.screen} onClick={() => onNavigate(item.screen)} className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors ${activeScreen === item.screen ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'}`}>
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>
      {!collapsed && (
        <div className="p-3 border-t text-xs" style={{ borderColor: 'hsl(0, 0%, 88%)', color: 'hsl(0, 0%, 40%)' }}>
          <p className="font-medium mb-1 text-foreground">Agents</p>
          {AGENTS_INFO.map((a) => (
            <div key={a.id} className="flex items-center gap-1.5 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
              <span className="truncate">{a.name}</span>
            </div>
          ))}
        </div>
      )}
    </aside>
  )
}

// ─── Dashboard Screen ─────────────────────────────────────────────────────────

function DashboardScreen({ batches, calendarEntries, brandProfile, onNavigate, showSample }: { batches: IdeaBatch[]; calendarEntries: CalendarEntry[]; brandProfile: BrandProfile; onNavigate: (s: ScreenType) => void; showSample: boolean }) {
  const safeBatches = Array.isArray(batches) ? batches : []
  const safeEntries = Array.isArray(calendarEntries) ? calendarEntries : []
  const completion = getProfileCompletion(brandProfile)

  const displayBatches = showSample && safeBatches.length === 0
    ? [{ id: 'sample-1', date: '2026-02-22', count: 6, topIdea: 'Behind-the-Scenes Office Tour', executiveSummary: 'A comprehensive batch of engagement-focused content ideas targeting brand awareness.', trendsSummary: '', competitorInsights: '' }]
    : safeBatches

  const displayEntries = showSample && safeEntries.length === 0 ? SAMPLE_CALENDAR_ENTRIES : safeEntries

  // Get next 7 days starting today
  const [today, setToday] = useState('')
  useEffect(() => {
    setToday(new Date().toISOString().split('T')[0])
  }, [])

  const next7Days = useMemo(() => {
    if (!today) return []
    const days: string[] = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(today + 'T00:00:00')
      d.setDate(d.getDate() + i)
      days.push(d.toISOString().split('T')[0])
    }
    return days
  }, [today])

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-6xl">
      <div>
        <h2 className="font-serif font-bold text-2xl tracking-tight text-foreground">Dashboard</h2>
        <p className="text-sm mt-1" style={{ color: 'hsl(0, 0%, 40%)' }}>Overview of your content pipeline</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Recent batches */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-sans font-medium text-sm tracking-tight text-foreground uppercase">Recent Idea Batches</h3>
            <button onClick={() => onNavigate('idea-generation')} className="text-xs font-medium px-3 py-1.5 bg-primary text-primary-foreground hover:opacity-90 transition-opacity flex items-center gap-1.5">
              <FiZap className="w-3 h-3" />
              Generate New Ideas
            </button>
          </div>

          {displayBatches.length === 0 ? (
            <div className="border border-border bg-card p-8 text-center">
              <FiZap className="w-8 h-8 mx-auto mb-3" style={{ color: 'hsl(0, 0%, 40%)' }} />
              <p className="text-sm font-medium text-foreground mb-1">No idea batches yet</p>
              <p className="text-xs" style={{ color: 'hsl(0, 0%, 40%)' }}>Generate your first batch of content ideas to get started.</p>
            </div>
          ) : (
            displayBatches.slice(0, 5).map((batch) => (
              <div key={batch.id} className="border border-border bg-card p-4 hover:bg-secondary transition-colors cursor-pointer" onClick={() => onNavigate('idea-generation')}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium" style={{ color: 'hsl(0, 0%, 40%)' }}>{formatDate(batch.date)}</span>
                  <span className="text-xs font-medium px-2 py-0.5 bg-secondary text-secondary-foreground">{batch.count} ideas</span>
                </div>
                <p className="text-sm font-medium text-foreground mb-1">{batch.topIdea}</p>
                {batch.executiveSummary && <p className="text-xs line-clamp-2" style={{ color: 'hsl(0, 0%, 40%)' }}>{batch.executiveSummary}</p>}
              </div>
            ))
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Calendar Preview */}
          <div>
            <h3 className="font-sans font-medium text-sm tracking-tight text-foreground uppercase mb-3">Next 7 Days</h3>
            <div className="border border-border bg-card p-4">
              {next7Days.map((day) => {
                const entries = displayEntries.filter(e => e?.scheduled_date === day)
                return (
                  <div key={day} className="flex items-center gap-3 py-1.5 border-b border-border last:border-b-0">
                    <span className="text-xs w-16 font-medium tabular-nums" style={{ color: 'hsl(0, 0%, 40%)' }}>{formatDate(day)}</span>
                    <div className="flex gap-1 flex-1">
                      {entries.length > 0 ? entries.map((e, i) => (
                        <span key={i} className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getFormatColor(e?.format ?? '') }} title={e?.idea_title ?? ''} />
                      )) : (
                        <span className="text-xs" style={{ color: 'hsl(0, 0%, 40%)' }}>--</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Brand Profile Status */}
          <div>
            <h3 className="font-sans font-medium text-sm tracking-tight text-foreground uppercase mb-3">Brand Profile</h3>
            <div className="border border-border bg-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-foreground">{completion}% complete</span>
                <button onClick={() => onNavigate('brand-profile')} className="text-xs underline" style={{ color: 'hsl(0, 80%, 45%)' }}>Edit</button>
              </div>
              <div className="w-full h-2 bg-muted overflow-hidden">
                <div className="h-full transition-all duration-500" style={{ width: `${completion}%`, backgroundColor: completion === 100 ? '#22C55E' : 'hsl(0, 0%, 8%)' }} />
              </div>
              <div className="mt-3 space-y-1">
                <ProfileCheckItem label="Brand Voice" done={brandProfile.voice.trim().length > 0} />
                <ProfileCheckItem label="Values" done={brandProfile.values.length > 0} />
                <ProfileCheckItem label="Campaigns" done={brandProfile.campaigns.length > 0} />
                <ProfileCheckItem label="Audience" done={brandProfile.audience.trim().length > 0} />
                <ProfileCheckItem label="Competitors" done={brandProfile.competitors.length > 0} />
                <ProfileCheckItem label="Platforms" done={brandProfile.platforms.length > 0} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function ProfileCheckItem({ label, done }: { label: string; done: boolean }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className={`w-3.5 h-3.5 border flex items-center justify-center ${done ? 'bg-primary border-primary text-primary-foreground' : 'border-border'}`}>
        {done && <FiCheck className="w-2.5 h-2.5" />}
      </span>
      <span style={{ color: done ? undefined : 'hsl(0, 0%, 40%)' }}>{label}</span>
    </div>
  )
}

// ─── Brand Profile Screen ─────────────────────────────────────────────────────

function BrandProfileScreen({ profile, onSave }: { profile: BrandProfile; onSave: (p: BrandProfile) => void }) {
  const [local, setLocal] = useState<BrandProfile>(profile)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setLocal(profile)
  }, [profile])

  const handleSave = () => {
    onSave(local)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const addCampaign = () => {
    setLocal(prev => ({ ...prev, campaigns: [...prev.campaigns, { name: '', startDate: '', endDate: '', description: '', goals: '' }] }))
  }

  const removeCampaign = (idx: number) => {
    setLocal(prev => ({ ...prev, campaigns: prev.campaigns.filter((_, i) => i !== idx) }))
  }

  const updateCampaign = (idx: number, field: keyof Campaign, value: string) => {
    setLocal(prev => ({
      ...prev,
      campaigns: prev.campaigns.map((c, i) => i === idx ? { ...c, [field]: value } : c),
    }))
  }

  const completion = getProfileCompletion(local)

  return (
    <div className="p-6 lg:p-8 max-w-3xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif font-bold text-2xl tracking-tight text-foreground">Brand Profile</h2>
          <p className="text-sm mt-1" style={{ color: 'hsl(0, 0%, 40%)' }}>Define your brand context for AI-powered ideation</p>
        </div>
        <div className="text-right">
          <span className="text-sm font-medium text-foreground">{completion}%</span>
          <div className="w-24 h-1.5 bg-muted mt-1">
            <div className="h-full bg-primary transition-all" style={{ width: `${completion}%` }} />
          </div>
        </div>
      </div>

      {/* Brand Voice & Values */}
      <section className="border border-border bg-card p-5 space-y-4">
        <h3 className="font-serif font-semibold text-base tracking-tight text-foreground">Brand Voice & Values</h3>
        <div>
          <label className="block text-xs font-medium text-foreground mb-1.5">Voice Description</label>
          <textarea value={local.voice} onChange={(e) => setLocal(prev => ({ ...prev, voice: e.target.value }))} rows={3} placeholder="Describe your brand's tone and voice (e.g., professional yet approachable, witty and bold...)" className="w-full px-3 py-2 border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground placeholder:text-muted-foreground resize-none" />
        </div>
        <div>
          <label className="block text-xs font-medium text-foreground mb-1.5">Core Values (press Enter to add)</label>
          <TagInput tags={local.values} onAdd={(v) => setLocal(prev => ({ ...prev, values: [...prev.values, v] }))} onRemove={(i) => setLocal(prev => ({ ...prev, values: prev.values.filter((_, idx) => idx !== i) }))} placeholder="e.g., Innovation, Sustainability, Transparency" />
        </div>
      </section>

      {/* Active Campaigns */}
      <section className="border border-border bg-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif font-semibold text-base tracking-tight text-foreground">Active Campaigns</h3>
          <button type="button" onClick={addCampaign} className="flex items-center gap-1 text-xs font-medium px-2 py-1 border border-border hover:bg-secondary transition-colors">
            <FiPlus className="w-3 h-3" />
            Add Campaign
          </button>
        </div>
        {Array.isArray(local.campaigns) && local.campaigns.length === 0 && (
          <p className="text-xs" style={{ color: 'hsl(0, 0%, 40%)' }}>No campaigns yet. Add one to tie content ideas to specific goals.</p>
        )}
        {Array.isArray(local.campaigns) && local.campaigns.map((campaign, idx) => (
          <div key={idx} className="border border-border p-4 space-y-3 relative">
            <button type="button" onClick={() => removeCampaign(idx)} className="absolute top-3 right-3 text-muted-foreground hover:text-foreground transition-colors">
              <FiTrash2 className="w-3.5 h-3.5" />
            </button>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1">Campaign Name</label>
              <input type="text" value={campaign.name} onChange={(e) => updateCampaign(idx, 'name', e.target.value)} placeholder="e.g., Brand Awareness Q1" className="w-full px-3 py-2 border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground placeholder:text-muted-foreground" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Start Date</label>
                <input type="date" value={campaign.startDate} onChange={(e) => updateCampaign(idx, 'startDate', e.target.value)} className="w-full px-3 py-2 border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">End Date</label>
                <input type="date" value={campaign.endDate} onChange={(e) => updateCampaign(idx, 'endDate', e.target.value)} className="w-full px-3 py-2 border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1">Description</label>
              <textarea value={campaign.description} onChange={(e) => updateCampaign(idx, 'description', e.target.value)} rows={2} placeholder="Brief description of the campaign..." className="w-full px-3 py-2 border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground placeholder:text-muted-foreground resize-none" />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground mb-1">Goals</label>
              <input type="text" value={campaign.goals} onChange={(e) => updateCampaign(idx, 'goals', e.target.value)} placeholder="e.g., Increase engagement by 20%" className="w-full px-3 py-2 border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground placeholder:text-muted-foreground" />
            </div>
          </div>
        ))}
      </section>

      {/* Target Audience */}
      <section className="border border-border bg-card p-5 space-y-4">
        <h3 className="font-serif font-semibold text-base tracking-tight text-foreground">Target Audience</h3>
        <div>
          <label className="block text-xs font-medium text-foreground mb-1.5">Audience Description</label>
          <textarea value={local.audience} onChange={(e) => setLocal(prev => ({ ...prev, audience: e.target.value }))} rows={3} placeholder="Describe your target audience (e.g., Tech-savvy millennials aged 25-35 interested in productivity tools...)" className="w-full px-3 py-2 border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground placeholder:text-muted-foreground resize-none" />
        </div>
        <div>
          <label className="block text-xs font-medium text-foreground mb-1.5">Demographics & Interests (press Enter to add)</label>
          <TagInput tags={local.demographics} onAdd={(v) => setLocal(prev => ({ ...prev, demographics: [...prev.demographics, v] }))} onRemove={(i) => setLocal(prev => ({ ...prev, demographics: prev.demographics.filter((_, idx) => idx !== i) }))} placeholder="e.g., 25-34, Urban professionals, SaaS enthusiasts" />
        </div>
      </section>

      {/* Competitors */}
      <section className="border border-border bg-card p-5 space-y-4">
        <h3 className="font-serif font-semibold text-base tracking-tight text-foreground">Competitors</h3>
        <TagInput tags={local.competitors} onAdd={(v) => setLocal(prev => ({ ...prev, competitors: [...prev.competitors, v] }))} onRemove={(i) => setLocal(prev => ({ ...prev, competitors: prev.competitors.filter((_, idx) => idx !== i) }))} placeholder="Add competitor name or handle (press Enter)" />
      </section>

      {/* Platforms */}
      <section className="border border-border bg-card p-5 space-y-4">
        <h3 className="font-serif font-semibold text-base tracking-tight text-foreground">Platforms</h3>
        <PlatformToggle selected={local.platforms} onChange={(platforms) => setLocal(prev => ({ ...prev, platforms }))} />
      </section>

      {/* Save */}
      <div className="flex items-center gap-3">
        <button onClick={handleSave} className="px-5 py-2.5 bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
          Save Brand Profile
        </button>
        {saved && <span className="text-xs font-medium text-green-600 flex items-center gap-1"><FiCheck className="w-3 h-3" /> Saved successfully</span>}
      </div>
    </div>
  )
}

// ─── Idea Generation Screen ───────────────────────────────────────────────────

function IdeaGenerationScreen({
  ideas, setIdeas, selectedIdeas, setSelectedIdeas, isGenerating, setIsGenerating,
  brandProfile, batches, setBatches, onNavigate, showSample, activeAgentId, setActiveAgentId,
  calendarQueue, setCalendarQueue
}: {
  ideas: Idea[]; setIdeas: (i: Idea[]) => void;
  selectedIdeas: Set<number>; setSelectedIdeas: (s: Set<number>) => void;
  isGenerating: boolean; setIsGenerating: (b: boolean) => void;
  brandProfile: BrandProfile;
  batches: IdeaBatch[]; setBatches: (b: IdeaBatch[]) => void;
  onNavigate: (s: ScreenType) => void;
  showSample: boolean;
  activeAgentId: string | null; setActiveAgentId: (id: string | null) => void;
  calendarQueue: Idea[]; setCalendarQueue: (q: Idea[]) => void;
}) {
  const [topicFocus, setTopicFocus] = useState('')
  const [campaignTieIn, setCampaignTieIn] = useState('')
  const [platforms, setPlatforms] = useState<string[]>(Array.isArray(brandProfile.platforms) ? brandProfile.platforms : [])
  const [error, setError] = useState('')
  const [filterFormat, setFilterFormat] = useState('')
  const [filterCampaign, setFilterCampaign] = useState('')
  const [sortByScore, setSortByScore] = useState(false)
  const [expandedAngles, setExpandedAngles] = useState<Set<number>>(new Set())

  const [executiveSummary, setExecutiveSummary] = useState('')
  const [trendsSummary, setTrendsSummary] = useState('')
  const [competitorInsights, setCompetitorInsights] = useState('')

  const displayIdeas = showSample && ideas.length === 0 ? SAMPLE_IDEAS : ideas

  const handleGenerate = async () => {
    setError('')
    setIsGenerating(true)
    setActiveAgentId(IDEA_MANAGER_ID)

    const campaignsList = Array.isArray(brandProfile.campaigns) ? brandProfile.campaigns : []
    const message = `Generate content ideas based on this brand context:
Brand Voice: ${brandProfile.voice || 'Not specified'}
Brand Values: ${Array.isArray(brandProfile.values) ? brandProfile.values.join(', ') : 'Not specified'}
Target Audience: ${brandProfile.audience || 'Not specified'}
Active Campaigns: ${campaignsList.length > 0 ? JSON.stringify(campaignsList) : 'None'}
Competitors: ${Array.isArray(brandProfile.competitors) ? brandProfile.competitors.join(', ') : 'Not specified'}
Platforms: ${platforms.length > 0 ? platforms.join(', ') : 'All platforms'}
Topic Focus: ${topicFocus || 'General - cover trending topics'}
Campaign Tie-in: ${campaignTieIn || 'None specified'}`

    try {
      const result = await callAIAgent(message, IDEA_MANAGER_ID)
      setActiveAgentId(null)

      if (result.success) {
        const parsed = parseAgentResponse(result)
        const newIdeas = Array.isArray(parsed?.ideas) ? parsed.ideas : []
        setIdeas(newIdeas)
        setSelectedIdeas(new Set())
        setExecutiveSummary(parsed?.executive_summary ?? '')
        setTrendsSummary(parsed?.trends_summary ?? '')
        setCompetitorInsights(parsed?.competitor_insights ?? '')

        // Save to batches
        const batch: IdeaBatch = {
          id: generateId(),
          date: new Date().toISOString().split('T')[0],
          count: newIdeas.length,
          topIdea: newIdeas[0]?.title ?? 'Untitled',
          executiveSummary: parsed?.executive_summary ?? '',
          trendsSummary: parsed?.trends_summary ?? '',
          competitorInsights: parsed?.competitor_insights ?? '',
        }
        setBatches([batch, ...batches])

        if (newIdeas.length === 0) {
          setError('The agent returned no ideas. Try adjusting your brand profile or topic focus.')
        }
      } else {
        setError(result.error ?? 'Failed to generate ideas. Please try again.')
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.')
    }
    setIsGenerating(false)
    setActiveAgentId(null)
  }

  const toggleSelect = (idx: number) => {
    setSelectedIdeas((prev) => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  const selectAll = () => {
    setSelectedIdeas(new Set(filteredIdeas.map((_, i) => {
      // Map filtered index back to original index
      return displayIdeas.indexOf(filteredIdeas[i])
    })))
  }

  const deselectAll = () => setSelectedIdeas(new Set())

  const addToCalendar = () => {
    const selected = Array.from(selectedIdeas).map(i => displayIdeas[i]).filter(Boolean)
    setCalendarQueue(selected)
    onNavigate('content-calendar')
  }

  const toggleAngle = (idx: number) => {
    setExpandedAngles(prev => {
      const next = new Set(prev)
      if (next.has(idx)) next.delete(idx)
      else next.add(idx)
      return next
    })
  }

  // Filtered & sorted ideas
  const filteredIdeas = useMemo(() => {
    let list = [...displayIdeas]
    if (filterFormat) list = list.filter(i => (i?.suggested_format ?? '') === filterFormat)
    if (filterCampaign) list = list.filter(i => (i?.campaign_tie_in ?? '').toLowerCase().includes(filterCampaign.toLowerCase()))
    if (sortByScore) list.sort((a, b) => (b?.engagement_score ?? 0) - (a?.engagement_score ?? 0))
    return list
  }, [displayIdeas, filterFormat, filterCampaign, sortByScore])

  const allFormats = useMemo(() => {
    const formats = new Set<string>()
    displayIdeas.forEach(i => { if (i?.suggested_format) formats.add(i.suggested_format) })
    return Array.from(formats)
  }, [displayIdeas])

  const allCampaigns = useMemo(() => {
    const campaigns = new Set<string>()
    displayIdeas.forEach(i => { if (i?.campaign_tie_in) campaigns.add(i.campaign_tie_in) })
    if (Array.isArray(brandProfile.campaigns)) {
      brandProfile.campaigns.forEach(c => { if (c?.name) campaigns.add(c.name) })
    }
    return Array.from(campaigns).filter(Boolean)
  }, [displayIdeas, brandProfile.campaigns])

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl">
      <div>
        <h2 className="font-serif font-bold text-2xl tracking-tight text-foreground">Idea Generation</h2>
        <p className="text-sm mt-1" style={{ color: 'hsl(0, 0%, 40%)' }}>Generate AI-powered content ideas based on your brand context</p>
      </div>

      {/* Brief Input Panel */}
      <div className="border border-border bg-card p-5 space-y-4">
        <h3 className="font-sans font-medium text-sm tracking-tight text-foreground uppercase">Content Brief</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5">Topic Focus (optional)</label>
            <input type="text" value={topicFocus} onChange={(e) => setTopicFocus(e.target.value)} placeholder="e.g., AI productivity tips, summer product launch" className="w-full px-3 py-2 border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground placeholder:text-muted-foreground" />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5">Campaign Tie-in</label>
            <select value={campaignTieIn} onChange={(e) => setCampaignTieIn(e.target.value)} className="w-full px-3 py-2 border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground">
              <option value="">None</option>
              {Array.isArray(brandProfile.campaigns) && brandProfile.campaigns.map((c, i) => (
                <option key={i} value={c.name}>{c.name || `Campaign ${i + 1}`}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-foreground mb-1.5">Target Platforms</label>
          <PlatformToggle selected={platforms} onChange={setPlatforms} />
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleGenerate} disabled={isGenerating} className="px-5 py-2.5 bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2">
            {isGenerating ? (
              <>
                <span className="inline-block w-4 h-4 border-2 border-primary-foreground border-t-transparent animate-spin" style={{ borderRadius: '50%' }} />
                Generating...
              </>
            ) : (
              <>
                <FiZap className="w-4 h-4" />
                Generate Ideas
              </>
            )}
          </button>
          {isGenerating && (
            <span className="text-xs" style={{ color: 'hsl(0, 0%, 40%)' }}>
              <FiActivity className="w-3 h-3 inline mr-1" />
              Idea Generation Manager is coordinating sub-agents...
            </span>
          )}
        </div>
        {error && <p className="text-xs font-medium" style={{ color: 'hsl(0, 80%, 45%)' }}>{error}</p>}
      </div>

      {/* Summaries */}
      {(executiveSummary || trendsSummary || competitorInsights) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {executiveSummary && (
            <div className="border border-border bg-card p-4">
              <h4 className="font-sans font-medium text-xs uppercase tracking-tight text-foreground mb-2 flex items-center gap-1.5"><FiTarget className="w-3 h-3" /> Executive Summary</h4>
              <div className="text-xs leading-relaxed" style={{ color: 'hsl(0, 0%, 40%)' }}>{renderMarkdown(executiveSummary)}</div>
            </div>
          )}
          {trendsSummary && (
            <div className="border border-border bg-card p-4">
              <h4 className="font-sans font-medium text-xs uppercase tracking-tight text-foreground mb-2 flex items-center gap-1.5"><FiTrendingUp className="w-3 h-3" /> Trends Summary</h4>
              <div className="text-xs leading-relaxed" style={{ color: 'hsl(0, 0%, 40%)' }}>{renderMarkdown(trendsSummary)}</div>
            </div>
          )}
          {competitorInsights && (
            <div className="border border-border bg-card p-4">
              <h4 className="font-sans font-medium text-xs uppercase tracking-tight text-foreground mb-2 flex items-center gap-1.5"><FiExternalLink className="w-3 h-3" /> Competitor Insights</h4>
              <div className="text-xs leading-relaxed" style={{ color: 'hsl(0, 0%, 40%)' }}>{renderMarkdown(competitorInsights)}</div>
            </div>
          )}
        </div>
      )}

      {/* Loading State */}
      {isGenerating && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* Ideas Display */}
      {!isGenerating && displayIdeas.length > 0 && (
        <>
          {/* Filters & Bulk Actions */}
          <div className="flex flex-wrap items-center gap-3 border-b border-border pb-4">
            <div className="flex items-center gap-1.5 text-xs">
              <FiFilter className="w-3 h-3" style={{ color: 'hsl(0, 0%, 40%)' }} />
              <span className="font-medium" style={{ color: 'hsl(0, 0%, 40%)' }}>Filter:</span>
            </div>
            <select value={filterFormat} onChange={(e) => setFilterFormat(e.target.value)} className="px-2 py-1 border border-border bg-background text-foreground text-xs focus:outline-none">
              <option value="">All Formats</option>
              {allFormats.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
            <select value={filterCampaign} onChange={(e) => setFilterCampaign(e.target.value)} className="px-2 py-1 border border-border bg-background text-foreground text-xs focus:outline-none">
              <option value="">All Campaigns</option>
              {allCampaigns.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <label className="flex items-center gap-1 text-xs cursor-pointer">
              <input type="checkbox" checked={sortByScore} onChange={(e) => setSortByScore(e.target.checked)} className="accent-current" />
              Sort by Score
            </label>
            <div className="flex-1" />
            <span className="text-xs" style={{ color: 'hsl(0, 0%, 40%)' }}>{selectedIdeas.size} selected</span>
            <button onClick={selectAll} className="px-2 py-1 text-xs border border-border hover:bg-secondary transition-colors">Select All</button>
            <button onClick={deselectAll} className="px-2 py-1 text-xs border border-border hover:bg-secondary transition-colors">Deselect All</button>
            <button onClick={addToCalendar} disabled={selectedIdeas.size === 0} className="px-3 py-1 text-xs font-medium bg-primary text-primary-foreground disabled:opacity-30 hover:opacity-90 transition-opacity flex items-center gap-1">
              <FiCalendar className="w-3 h-3" />
              Add to Calendar
            </button>
          </div>

          {/* Ideas Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredIdeas.map((idea, filteredIdx) => {
              const originalIdx = displayIdeas.indexOf(idea)
              const isSelected = selectedIdeas.has(originalIdx)
              const isExpanded = expandedAngles.has(originalIdx)
              return (
                <div key={originalIdx} className={`border bg-card p-4 space-y-3 transition-colors ${isSelected ? 'border-primary ring-1 ring-primary' : 'border-border'}`}>
                  {/* Header */}
                  <div className="flex items-start gap-2">
                    <button onClick={() => toggleSelect(originalIdx)} className={`w-4 h-4 mt-0.5 border flex-shrink-0 flex items-center justify-center transition-colors ${isSelected ? 'bg-primary border-primary text-primary-foreground' : 'border-border hover:border-foreground'}`}>
                      {isSelected && <FiCheck className="w-3 h-3" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-serif font-semibold text-sm tracking-tight text-foreground leading-tight">{idea?.title ?? 'Untitled'}</h4>
                    </div>
                    <PriorityDot priority={idea?.priority ?? 'medium'} />
                  </div>

                  {/* Description */}
                  <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'hsl(0, 0%, 40%)' }}>{idea?.description ?? ''}</p>

                  {/* Format & Score */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FormatBadge format={idea?.suggested_format ?? 'Post'} />
                      {idea?.campaign_tie_in && (
                        <span className="text-xs px-1.5 py-0.5 bg-secondary text-secondary-foreground border border-border truncate max-w-[140px]">{idea.campaign_tie_in}</span>
                      )}
                    </div>
                    <EngagementBar score={idea?.engagement_score ?? 0} />
                  </div>

                  {/* Platforms */}
                  <div className="flex flex-wrap gap-1">
                    {Array.isArray(idea?.platforms) && idea.platforms.map((p, pi) => (
                      <span key={pi} className="text-xs px-1.5 py-0.5 bg-muted text-muted-foreground">{p}</span>
                    ))}
                  </div>

                  {/* Competitor Angle */}
                  {idea?.competitor_angle && (
                    <div>
                      <button onClick={() => toggleAngle(originalIdx)} className="flex items-center gap-1 text-xs font-medium hover:underline" style={{ color: 'hsl(0, 80%, 45%)' }}>
                        {isExpanded ? <FiChevronUp className="w-3 h-3" /> : <FiChevronDown className="w-3 h-3" />}
                        Competitor Angle
                      </button>
                      {isExpanded && (
                        <p className="text-xs mt-1.5 leading-relaxed pl-4 border-l-2" style={{ color: 'hsl(0, 0%, 40%)', borderColor: 'hsl(0, 80%, 45%)' }}>{idea.competitor_angle}</p>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* Empty State */}
      {!isGenerating && displayIdeas.length === 0 && (
        <div className="border border-border bg-card p-12 text-center">
          <FiZap className="w-10 h-10 mx-auto mb-4" style={{ color: 'hsl(0, 0%, 40%)' }} />
          <p className="text-sm font-medium text-foreground mb-2">No ideas generated yet</p>
          <p className="text-xs" style={{ color: 'hsl(0, 0%, 40%)' }}>Configure your Brand Profile and generate your first batch of content ideas.</p>
        </div>
      )}
    </div>
  )
}

// ─── Content Calendar Screen ──────────────────────────────────────────────────

function ContentCalendarScreen({
  calendarEntries, setCalendarEntries, isBuildingCalendar, setIsBuildingCalendar,
  calendarView, setCalendarView, currentDate, setCurrentDate,
  calendarQueue, setCalendarQueue, brandProfile, showSample,
  activeAgentId, setActiveAgentId,
  weeklyBreakdown, setWeeklyBreakdown,
  calendarSummary, setCalendarSummary,
  optimizationNotes, setOptimizationNotes,
}: {
  calendarEntries: CalendarEntry[]; setCalendarEntries: (e: CalendarEntry[]) => void;
  isBuildingCalendar: boolean; setIsBuildingCalendar: (b: boolean) => void;
  calendarView: 'week' | 'month'; setCalendarView: (v: 'week' | 'month') => void;
  currentDate: Date; setCurrentDate: (d: Date) => void;
  calendarQueue: Idea[]; setCalendarQueue: (q: Idea[]) => void;
  brandProfile: BrandProfile;
  showSample: boolean;
  activeAgentId: string | null; setActiveAgentId: (id: string | null) => void;
  weeklyBreakdown: WeeklyBreakdown[]; setWeeklyBreakdown: (w: WeeklyBreakdown[]) => void;
  calendarSummary: string; setCalendarSummary: (s: string) => void;
  optimizationNotes: string; setOptimizationNotes: (s: string) => void;
}) {
  const [error, setError] = useState('')
  const [selectedEntry, setSelectedEntry] = useState<CalendarEntry | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editTime, setEditTime] = useState('')
  const [editNotes, setEditNotes] = useState('')
  const [dateRangeStart, setDateRangeStart] = useState('')
  const [dateRangeEnd, setDateRangeEnd] = useState('')

  const displayEntries = showSample && calendarEntries.length === 0 ? SAMPLE_CALENDAR_ENTRIES : calendarEntries
  const displayBreakdown = showSample && weeklyBreakdown.length === 0 ? SAMPLE_WEEKLY_BREAKDOWN : weeklyBreakdown

  useEffect(() => {
    const now = new Date()
    const start = now.toISOString().split('T')[0]
    const end = new Date(now.getTime() + 14 * 86400000).toISOString().split('T')[0]
    setDateRangeStart(start)
    setDateRangeEnd(end)
  }, [])

  const handleBuildCalendar = async () => {
    if (calendarQueue.length === 0) {
      setError('No ideas selected. Go to Idea Generation and add ideas to the calendar.')
      return
    }
    setError('')
    setIsBuildingCalendar(true)
    setActiveAgentId(CALENDAR_AGENT_ID)

    const ideasData = calendarQueue.map(i => ({
      title: i?.title ?? '',
      description: i?.description ?? '',
      format: i?.suggested_format ?? '',
      platforms: Array.isArray(i?.platforms) ? i.platforms : [],
      engagement_score: i?.engagement_score ?? 0,
    }))

    const message = `Organize these content ideas into a calendar:
Ideas: ${JSON.stringify(ideasData)}
Date Range: ${dateRangeStart} to ${dateRangeEnd}
Platform Preferences: ${Array.isArray(brandProfile.platforms) ? brandProfile.platforms.join(', ') : 'All platforms'}`

    try {
      const result = await callAIAgent(message, CALENDAR_AGENT_ID)
      setActiveAgentId(null)

      if (result.success) {
        const parsed = parseAgentResponse(result)
        const entries = Array.isArray(parsed?.scheduled_entries) ? parsed.scheduled_entries : []
        setCalendarEntries(entries)
        setWeeklyBreakdown(Array.isArray(parsed?.weekly_breakdown) ? parsed.weekly_breakdown : [])
        setCalendarSummary(parsed?.calendar_summary ?? '')
        setOptimizationNotes(parsed?.optimization_notes ?? '')

        if (entries.length === 0) {
          setError('The agent returned no calendar entries. Try again with different ideas.')
        }
      } else {
        setError(result.error ?? 'Failed to build calendar. Please try again.')
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.')
    }
    setIsBuildingCalendar(false)
    setActiveAgentId(null)
  }

  const removeQueueItem = (idx: number) => {
    setCalendarQueue(calendarQueue.filter((_, i) => i !== idx))
  }

  const openEntryDetail = (entry: CalendarEntry) => {
    setSelectedEntry(entry)
    setEditTitle(entry?.idea_title ?? '')
    setEditTime(entry?.scheduled_time ?? '')
    setEditNotes(entry?.posting_notes ?? '')
  }

  const saveEntryEdit = () => {
    if (!selectedEntry) return
    setCalendarEntries(displayEntries.map(e => {
      if (e === selectedEntry) {
        return { ...e, idea_title: editTitle, scheduled_time: editTime, posting_notes: editNotes }
      }
      return e
    }))
    setSelectedEntry(null)
  }

  const removeEntry = () => {
    if (!selectedEntry) return
    setCalendarEntries(displayEntries.filter(e => e !== selectedEntry))
    setSelectedEntry(null)
  }

  const exportCSV = () => {
    const headers = ['Date', 'Time', 'Title', 'Platform', 'Format', 'Engagement Score', 'Notes']
    const rows = displayEntries.map(e => [
      e?.scheduled_date ?? '', e?.scheduled_time ?? '', e?.idea_title ?? '',
      e?.platform ?? '', e?.format ?? '', String(e?.engagement_score ?? ''),
      (e?.posting_notes ?? '').replace(/,/g, ';')
    ])
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `content-calendar-${dateRangeStart}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Calendar navigation
  const navigateDate = (dir: number) => {
    const newDate = new Date(currentDate)
    if (calendarView === 'week') newDate.setDate(newDate.getDate() + dir * 7)
    else newDate.setMonth(newDate.getMonth() + dir)
    setCurrentDate(newDate)
  }

  // Week view: get start of week (Monday)
  const getWeekDays = useCallback(() => {
    const d = new Date(currentDate)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Monday start
    const monday = new Date(d)
    monday.setDate(diff)
    const days: Date[] = []
    for (let i = 0; i < 7; i++) {
      const dd = new Date(monday)
      dd.setDate(monday.getDate() + i)
      days.push(dd)
    }
    return days
  }, [currentDate])

  // Month view: get calendar grid
  const getMonthGrid = useCallback(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDay = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1 // Monday=0
    const totalDays = lastDay.getDate()
    const weeks: (Date | null)[][] = []
    let week: (Date | null)[] = []
    for (let i = 0; i < startDay; i++) week.push(null)
    for (let d = 1; d <= totalDays; d++) {
      week.push(new Date(year, month, d))
      if (week.length === 7) { weeks.push(week); week = [] }
    }
    if (week.length > 0) {
      while (week.length < 7) week.push(null)
      weeks.push(week)
    }
    return weeks
  }, [currentDate])

  const getEntriesForDate = (dateObj: Date) => {
    const dateStr = dateObj.toISOString().split('T')[0]
    return displayEntries.filter(e => e?.scheduled_date === dateStr)
  }

  const weekDays = getWeekDays()
  const monthGrid = getMonthGrid()

  const dateLabel = calendarView === 'week'
    ? `${weekDays[0]?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekDays[6]?.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
    : currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-serif font-bold text-2xl tracking-tight text-foreground">Content Calendar</h2>
          <p className="text-sm mt-1" style={{ color: 'hsl(0, 0%, 40%)' }}>Schedule and organize your content pipeline</p>
        </div>
        <div className="flex items-center gap-2">
          {displayEntries.length > 0 && (
            <button onClick={exportCSV} className="px-3 py-1.5 text-xs font-medium border border-border hover:bg-secondary transition-colors flex items-center gap-1">
              <FiDownload className="w-3 h-3" />
              Export CSV
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Calendar Area */}
        <div className="flex-1 space-y-4">
          {/* Toolbar */}
          <div className="flex items-center justify-between border border-border bg-card p-3">
            <div className="flex items-center gap-1">
              <button onClick={() => setCalendarView('week')} className={`px-3 py-1 text-xs font-medium transition-colors ${calendarView === 'week' ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'}`}>Week</button>
              <button onClick={() => setCalendarView('month')} className={`px-3 py-1 text-xs font-medium transition-colors ${calendarView === 'month' ? 'bg-primary text-primary-foreground' : 'hover:bg-secondary'}`}>Month</button>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => navigateDate(-1)} className="p-1 hover:bg-secondary transition-colors"><FiChevronLeft className="w-4 h-4" /></button>
              <span className="text-sm font-medium text-foreground min-w-[180px] text-center">{dateLabel}</span>
              <button onClick={() => navigateDate(1)} className="p-1 hover:bg-secondary transition-colors"><FiChevronRight className="w-4 h-4" /></button>
            </div>
            <button onClick={handleBuildCalendar} disabled={isBuildingCalendar} className="px-4 py-1.5 bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-1.5">
              {isBuildingCalendar ? (
                <>
                  <span className="inline-block w-3 h-3 border-2 border-primary-foreground border-t-transparent animate-spin" style={{ borderRadius: '50%' }} />
                  Building...
                </>
              ) : (
                <>
                  <FiCalendar className="w-3 h-3" />
                  Build Calendar
                </>
              )}
            </button>
          </div>

          {error && <p className="text-xs font-medium" style={{ color: 'hsl(0, 80%, 45%)' }}>{error}</p>}

          {isBuildingCalendar ? (
            <SkeletonCalendar />
          ) : calendarView === 'week' ? (
            /* Week View */
            <div className="border border-border bg-card overflow-hidden">
              <div className="grid grid-cols-7">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
                  <div key={d} className="px-2 py-2 text-xs font-medium text-center border-b border-r border-border last:border-r-0" style={{ color: 'hsl(0, 0%, 40%)' }}>
                    {d}
                    <div className="text-foreground text-sm font-medium">{weekDays[i]?.getDate()}</div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 min-h-[300px]">
                {weekDays.map((day, i) => {
                  const entries = getEntriesForDate(day)
                  return (
                    <div key={i} className="border-r border-border last:border-r-0 p-1.5 space-y-1 min-h-[200px]">
                      {entries.map((entry, ei) => (
                        <button key={ei} onClick={() => openEntryDetail(entry)} className="w-full text-left p-1.5 border border-border hover:bg-secondary transition-colors">
                          <div className="flex items-center gap-1 mb-0.5">
                            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: getFormatColor(entry?.format ?? '') }} />
                            <span className="text-xs font-medium text-foreground truncate">{entry?.idea_title ?? ''}</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs" style={{ color: 'hsl(0, 0%, 40%)' }}>
                            <FiClock className="w-2.5 h-2.5" />
                            {entry?.scheduled_time ?? ''}
                            <span className="ml-auto truncate">{entry?.platform ?? ''}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            /* Month View */
            <div className="border border-border bg-card overflow-hidden">
              <div className="grid grid-cols-7">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                  <div key={d} className="px-2 py-2 text-xs font-medium text-center border-b border-r border-border last:border-r-0" style={{ color: 'hsl(0, 0%, 40%)' }}>{d}</div>
                ))}
              </div>
              {monthGrid.map((week, wi) => (
                <div key={wi} className="grid grid-cols-7">
                  {week.map((day, di) => {
                    if (!day) return <div key={di} className="border-r border-b border-border last:border-r-0 min-h-[80px] bg-muted/30" />
                    const entries = getEntriesForDate(day)
                    const isToday = day.toISOString().split('T')[0] === new Date().toISOString().split('T')[0]
                    return (
                      <div key={di} className={`border-r border-b border-border last:border-r-0 min-h-[80px] p-1 ${isToday ? 'bg-secondary/50' : ''}`}>
                        <span className={`text-xs font-medium ${isToday ? 'text-foreground' : ''}`} style={isToday ? {} : { color: 'hsl(0, 0%, 40%)' }}>{day.getDate()}</span>
                        <div className="space-y-0.5 mt-0.5">
                          {entries.slice(0, 2).map((entry, ei) => (
                            <button key={ei} onClick={() => openEntryDetail(entry)} className="w-full text-left px-1 py-0.5 border-l-2 hover:bg-secondary transition-colors" style={{ borderColor: getFormatColor(entry?.format ?? '') }}>
                              <span className="text-xs truncate block text-foreground">{entry?.idea_title ?? ''}</span>
                            </button>
                          ))}
                          {entries.length > 2 && (
                            <span className="text-xs pl-1" style={{ color: 'hsl(0, 0%, 40%)' }}>+{entries.length - 2} more</span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          )}

          {/* Summary & Notes */}
          {(calendarSummary || optimizationNotes) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {calendarSummary && (
                <div className="border border-border bg-card p-4">
                  <h4 className="font-sans font-medium text-xs uppercase tracking-tight text-foreground mb-2">Calendar Summary</h4>
                  <div className="text-xs leading-relaxed" style={{ color: 'hsl(0, 0%, 40%)' }}>{renderMarkdown(calendarSummary)}</div>
                </div>
              )}
              {optimizationNotes && (
                <div className="border border-border bg-card p-4">
                  <h4 className="font-sans font-medium text-xs uppercase tracking-tight text-foreground mb-2">Optimization Notes</h4>
                  <div className="text-xs leading-relaxed" style={{ color: 'hsl(0, 0%, 40%)' }}>{renderMarkdown(optimizationNotes)}</div>
                </div>
              )}
            </div>
          )}

          {/* Weekly Breakdown */}
          {displayBreakdown.length > 0 && (
            <div className="border border-border bg-card p-4">
              <h4 className="font-sans font-medium text-xs uppercase tracking-tight text-foreground mb-3">Weekly Breakdown</h4>
              <div className="grid grid-cols-7 gap-2">
                {displayBreakdown.map((wb, i) => (
                  <div key={i} className="text-center border border-border p-2">
                    <span className="text-xs font-medium text-foreground block">{wb?.day ?? ''}</span>
                    <span className="text-lg font-bold text-foreground">{wb?.content_count ?? 0}</span>
                    <div className="flex flex-wrap gap-0.5 justify-center mt-1">
                      {Array.isArray(wb?.formats) && wb.formats.map((f, fi) => (
                        <span key={fi} className="w-2 h-2 rounded-full" style={{ backgroundColor: getFormatColor(f) }} title={f} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {displayEntries.length === 0 && !isBuildingCalendar && (
            <div className="border border-border bg-card p-12 text-center">
              <FiCalendar className="w-10 h-10 mx-auto mb-4" style={{ color: 'hsl(0, 0%, 40%)' }} />
              <p className="text-sm font-medium text-foreground mb-2">No calendar entries yet</p>
              <p className="text-xs" style={{ color: 'hsl(0, 0%, 40%)' }}>Select ideas from the Idea Generation screen and click Build Calendar to create your schedule.</p>
            </div>
          )}
        </div>

        {/* Right Sidebar - Ideas Queue */}
        <div className="w-full lg:w-64 flex-shrink-0 space-y-3">
          <h3 className="font-sans font-medium text-xs tracking-tight text-foreground uppercase">Ideas Queue ({calendarQueue.length})</h3>
          <div className="space-y-2">
            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Start Date</label>
                <input type="date" value={dateRangeStart} onChange={(e) => setDateRangeStart(e.target.value)} className="w-full px-2 py-1.5 border border-border bg-background text-foreground text-xs focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">End Date</label>
                <input type="date" value={dateRangeEnd} onChange={(e) => setDateRangeEnd(e.target.value)} className="w-full px-2 py-1.5 border border-border bg-background text-foreground text-xs focus:outline-none" />
              </div>
            </div>
          </div>

          {calendarQueue.length === 0 ? (
            <div className="border border-border bg-card p-4 text-center">
              <p className="text-xs" style={{ color: 'hsl(0, 0%, 40%)' }}>No ideas in queue. Select ideas from the Idea Generation screen.</p>
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[60vh] overflow-y-auto">
              {calendarQueue.map((idea, i) => (
                <div key={i} className="border border-border bg-card p-2.5 group">
                  <div className="flex items-start justify-between gap-1">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{idea?.title ?? ''}</p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <FormatBadge format={idea?.suggested_format ?? 'Post'} />
                        <span className="text-xs tabular-nums" style={{ color: 'hsl(0, 0%, 40%)' }}>{idea?.engagement_score ?? 0}/10</span>
                      </div>
                    </div>
                    <button onClick={() => removeQueueItem(i)} className="p-0.5 opacity-0 group-hover:opacity-100 transition-opacity hover:text-foreground" style={{ color: 'hsl(0, 0%, 40%)' }}>
                      <FiX className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Entry Detail Modal */}
      {selectedEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setSelectedEntry(null)}>
          <div className="bg-card border border-border w-full max-w-md p-6 space-y-4 mx-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-serif font-semibold text-base tracking-tight text-foreground">Entry Details</h3>
              <button onClick={() => setSelectedEntry(null)} className="p-1 hover:bg-secondary transition-colors"><FiX className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Title</label>
                <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full px-3 py-2 border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Date</label>
                  <p className="text-sm text-foreground px-3 py-2 bg-muted border border-border">{formatDate(selectedEntry?.scheduled_date ?? '')}</p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Time</label>
                  <input type="time" value={editTime} onChange={(e) => setEditTime(e.target.value)} className="w-full px-3 py-2 border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground" />
                </div>
              </div>
              <div className="flex gap-2">
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Platform</label>
                  <p className="text-xs px-2 py-1 bg-secondary text-secondary-foreground border border-border">{selectedEntry?.platform ?? ''}</p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Format</label>
                  <FormatBadge format={selectedEntry?.format ?? ''} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-foreground mb-1">Score</label>
                  <span className="text-xs font-medium">{selectedEntry?.engagement_score ?? 0}/10</span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Posting Notes</label>
                <textarea value={editNotes} onChange={(e) => setEditNotes(e.target.value)} rows={3} className="w-full px-3 py-2 border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-foreground resize-none" />
              </div>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <button onClick={saveEntryEdit} className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">Save Changes</button>
              <button onClick={removeEntry} className="px-4 py-2 border border-border text-sm font-medium hover:bg-secondary transition-colors flex items-center gap-1" style={{ color: 'hsl(0, 80%, 45%)' }}>
                <FiTrash2 className="w-3 h-3" />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Main Page Component ──────────────────────────────────────────────────────

export default function Page() {
  // Navigation
  const [activeScreen, setActiveScreen] = useState<ScreenType>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Sample data toggle
  const [showSample, setShowSample] = useState(false)

  // Brand Profile
  const [brandProfile, setBrandProfile] = useState<BrandProfile>(getDefaultBrandProfile())

  // Ideas
  const [ideas, setIdeas] = useState<Idea[]>([])
  const [selectedIdeas, setSelectedIdeas] = useState<Set<number>>(new Set())
  const [isGenerating, setIsGenerating] = useState(false)

  // Batches
  const [ideaBatches, setIdeaBatches] = useState<IdeaBatch[]>([])

  // Calendar
  const [calendarEntries, setCalendarEntries] = useState<CalendarEntry[]>([])
  const [isBuildingCalendar, setIsBuildingCalendar] = useState(false)
  const [calendarView, setCalendarView] = useState<'week' | 'month'>('week')
  const [currentDate, setCurrentDate] = useState<Date>(new Date())
  const [calendarQueue, setCalendarQueue] = useState<Idea[]>([])
  const [weeklyBreakdown, setWeeklyBreakdown] = useState<WeeklyBreakdown[]>([])
  const [calendarSummary, setCalendarSummary] = useState('')
  const [optimizationNotes, setOptimizationNotes] = useState('')

  // Active agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Load from localStorage
  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem('contentpulse_brand_profile')
      if (storedProfile) {
        const parsed = JSON.parse(storedProfile)
        setBrandProfile({ ...getDefaultBrandProfile(), ...parsed })
      }
    } catch { /* ignore */ }
    try {
      const storedBatches = localStorage.getItem('contentpulse_batches')
      if (storedBatches) {
        const parsed = JSON.parse(storedBatches)
        if (Array.isArray(parsed)) setIdeaBatches(parsed)
      }
    } catch { /* ignore */ }
  }, [])

  // Save brand profile to localStorage
  const saveBrandProfile = useCallback((profile: BrandProfile) => {
    setBrandProfile(profile)
    try {
      localStorage.setItem('contentpulse_brand_profile', JSON.stringify(profile))
    } catch { /* ignore */ }
  }, [])

  // Save batches to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('contentpulse_batches', JSON.stringify(ideaBatches))
    } catch { /* ignore */ }
  }, [ideaBatches])

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans flex">
        {/* Sidebar */}
        <Sidebar
          activeScreen={activeScreen}
          onNavigate={setActiveScreen}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto h-screen">
          {/* Top Bar */}
          <div className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur px-6 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {activeAgentId && (
                <span className="flex items-center gap-1.5 text-xs font-medium px-2 py-1 bg-secondary text-secondary-foreground border border-border">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  {AGENTS_INFO.find(a => a.id === activeAgentId)?.name ?? 'Agent'} working...
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="text-xs font-medium" style={{ color: 'hsl(0, 0%, 40%)' }}>Sample Data</span>
                <div className="relative">
                  <input type="checkbox" checked={showSample} onChange={(e) => setShowSample(e.target.checked)} className="sr-only" />
                  <div className={`w-8 h-4 rounded-full transition-colors ${showSample ? 'bg-primary' : 'bg-muted'}`}>
                    <div className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${showSample ? 'translate-x-4' : ''}`} />
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Screen Content */}
          {activeScreen === 'dashboard' && (
            <DashboardScreen
              batches={ideaBatches}
              calendarEntries={calendarEntries}
              brandProfile={brandProfile}
              onNavigate={setActiveScreen}
              showSample={showSample}
            />
          )}

          {activeScreen === 'brand-profile' && (
            <BrandProfileScreen
              profile={brandProfile}
              onSave={saveBrandProfile}
            />
          )}

          {activeScreen === 'idea-generation' && (
            <IdeaGenerationScreen
              ideas={ideas}
              setIdeas={setIdeas}
              selectedIdeas={selectedIdeas}
              setSelectedIdeas={setSelectedIdeas}
              isGenerating={isGenerating}
              setIsGenerating={setIsGenerating}
              brandProfile={brandProfile}
              batches={ideaBatches}
              setBatches={setIdeaBatches}
              onNavigate={setActiveScreen}
              showSample={showSample}
              activeAgentId={activeAgentId}
              setActiveAgentId={setActiveAgentId}
              calendarQueue={calendarQueue}
              setCalendarQueue={setCalendarQueue}
            />
          )}

          {activeScreen === 'content-calendar' && (
            <ContentCalendarScreen
              calendarEntries={calendarEntries}
              setCalendarEntries={setCalendarEntries}
              isBuildingCalendar={isBuildingCalendar}
              setIsBuildingCalendar={setIsBuildingCalendar}
              calendarView={calendarView}
              setCalendarView={setCalendarView}
              currentDate={currentDate}
              setCurrentDate={setCurrentDate}
              calendarQueue={calendarQueue}
              setCalendarQueue={setCalendarQueue}
              brandProfile={brandProfile}
              showSample={showSample}
              activeAgentId={activeAgentId}
              setActiveAgentId={setActiveAgentId}
              weeklyBreakdown={weeklyBreakdown}
              setWeeklyBreakdown={setWeeklyBreakdown}
              calendarSummary={calendarSummary}
              setCalendarSummary={setCalendarSummary}
              optimizationNotes={optimizationNotes}
              setOptimizationNotes={setOptimizationNotes}
            />
          )}
        </main>
      </div>
    </ErrorBoundary>
  )
}
