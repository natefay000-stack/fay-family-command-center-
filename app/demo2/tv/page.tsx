"use client"

import { useState, useEffect, useCallback } from "react"

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

interface WeatherData {
  location: string
  current: { temp: number; condition: string; icon: string; high: number; low: number }
  hourly: Array<{ time: string; temp: number; icon: string }>
}

interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  location?: string
  calendar: string
  color: string
}

interface Goal {
  id: string
  title: string
  current_value: number
  target_value: number
  unit?: string
  is_completed: boolean
  is_starred: boolean
}

interface GroceryItem {
  id: string
  name: string
  is_checked: boolean
}

interface HealthData {
  user_id: string
  weight?: number
  body_fat_pct?: number
  muscle_mass?: number
  bmi?: number
  bmr?: number
  hydration_pct?: number
  visceral_fat?: number
  metabolic_age?: number
  health_score?: number
  steps?: number
  move_calories?: number
  move_goal?: number
  exercise_minutes?: number
  exercise_goal?: number
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════════════════

const COLORS: Record<string, string> = {
  nate: '#3b82f6',
  dalton: '#ef4444',
  mason: '#f97316',
  family: '#22c55e',
  tournament: '#8b5cf6',
}

const MOCK_GOALS = [
  { name: 'Nate', initial: 'N', color: '#3b82f6', overall: 47, items: [
    { title: 'Lose 7 lbs', progress: 29, detail: '2/7 lbs', starred: false },
    { title: 'Golf Simulator', progress: 50, detail: '2/4 milestones', starred: false },
    { title: 'Side Project', progress: 63, detail: '5/8 milestones', starred: false },
  ]},
  { name: 'Dalton', initial: 'D', color: '#ef4444', overall: 63, items: [
    { title: 'Hit 93 MPH', progress: 95, detail: '88/93 mph', starred: true },
    { title: 'Straight A\'s', progress: 93, detail: '93/100 %', starred: false },
    { title: 'Make Varsity', progress: 0, detail: '0/1', starred: true },
  ]},
  { name: 'Mason', initial: 'M', color: '#f97316', overall: 76, items: [
    { title: 'Mid-70s Velo', progress: 94, detail: '72/77 mph', starred: true },
    { title: 'Sub 5:40 Mile', progress: 100, detail: '5:42/5:40 sec', starred: false },
    { title: 'Read 12 Books', progress: 33, detail: '4/12 books', starred: false },
  ]},
]

const COUNTDOWNS = [
  { icon: '🏆', title: 'Presidents Day Tournament', date: 'Feb 14', targetDate: '2026-02-14', color: '#8b5cf6' },
  { icon: '⚾', title: 'MLB Opening Day', date: 'Mar 26', targetDate: '2026-03-26', color: '#22c55e' },
  { icon: '🌴', title: 'Summer Break', date: 'May 29', targetDate: '2026-05-29', color: '#f97316' },
]

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

function toLocalDateStr(date: Date): string {
  const y = date.getFullYear()
  const m = (date.getMonth() + 1).toString().padStart(2, '0')
  const d = date.getDate().toString().padStart(2, '0')
  return `${y}-${m}-${d}`
}

function eventIsOnDate(eventStart: string, dateStr: string): boolean {
  if (eventStart.includes('T')) return eventStart.split('T')[0] === dateStr
  return eventStart.startsWith(dateStr)
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
}

function formatDuration(start: string, end: string): string {
  const diffMs = new Date(end).getTime() - new Date(start).getTime()
  const diffHrs = Math.round(diffMs / (1000 * 60 * 60) * 10) / 10
  if (diffHrs < 1) return `${Math.round(diffMs / (1000 * 60))}m`
  return `${diffHrs}h`
}

function getDaysUntil(dateStr: string): number {
  const target = new Date(dateStr)
  const now = new Date()
  target.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}

function getCalendarColor(calendar: string): string {
  const cal = calendar.toLowerCase()
  if (cal.includes('nate')) return COLORS.nate
  if (cal.includes('dalton')) return COLORS.dalton
  if (cal.includes('mason')) return COLORS.mason
  return COLORS.family
}

function getPersonName(calendar: string): string {
  const cal = calendar.toLowerCase()
  if (cal.includes('nate')) return 'Nate'
  if (cal.includes('dalton')) return 'Dalton'
  if (cal.includes('mason')) return 'Mason'
  return 'Family'
}

function getPersonInitial(calendar: string): string {
  return getPersonName(calendar)[0]
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export default function FayFamilyCommandCenter() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [goals, setGoals] = useState(MOCK_GOALS)
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([])
  const [healthData, setHealthData] = useState<HealthData[]>([])

  const fetchHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health-sync')
      if (res.ok) {
        const json = await res.json()
        if (json.data && Array.isArray(json.data)) setHealthData(json.data)
      }
    } catch (e) { console.error('Health fetch error:', e) }
  }, [])

  const fetchGrocery = useCallback(async () => {
    try {
      const res = await fetch('/api/grocery')
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data)) setGroceryItems(data)
      }
    } catch (e) { console.error('Grocery fetch error:', e) }
  }, [])

  const fetchWeather = useCallback(async () => {
    try {
      const res = await fetch('/api/weather')
      if (res.ok) setWeather(await res.json())
    } catch (e) { console.error('Weather fetch error:', e) }
  }, [])

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch('/api/google-calendar')
      if (res.ok) {
        const data = await res.json()
        const mapped: CalendarEvent[] = (Array.isArray(data) ? data : []).map((e: any) => ({
          id: e.id,
          title: e.title,
          start: e.start_time,
          end: e.end_time || e.start_time,
          location: e.location || undefined,
          calendar: e.calendar_name || 'Family',
          color: e.color || '#22c55e',
        }))
        setEvents(mapped)
      }
    } catch (e) { console.error('Calendar fetch error:', e) }
  }, [])

  const fetchGoals = useCallback(async () => {
    try {
      const res = await fetch('/api/goals')
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data) && data.length > 0) {
          // Transform API data into display format
          const grouped: Record<string, any[]> = {}
          for (const g of data) {
            const userId = g.user_id || 'nate'
            if (!grouped[userId]) grouped[userId] = []
            grouped[userId].push(g)
          }
          const personMap: Record<string, { name: string; initial: string; color: string }> = {
            nate: { name: 'Nate', initial: 'N', color: COLORS.nate },
            dalton: { name: 'Dalton', initial: 'D', color: COLORS.dalton },
            mason: { name: 'Mason', initial: 'M', color: COLORS.mason },
          }
          const transformed = Object.entries(grouped).map(([userId, items]) => {
            const person = personMap[userId] || { name: userId, initial: userId[0]?.toUpperCase(), color: '#888' }
            const goalItems = items.map((g: any) => {
              const pct = g.target_value ? Math.min(100, Math.round((g.current_value / g.target_value) * 100)) : (g.is_completed ? 100 : 0)
              return {
                title: g.title,
                progress: pct,
                detail: `${g.current_value}/${g.target_value} ${g.unit || ''}`.trim(),
                starred: g.is_starred || false,
              }
            })
            const overall = goalItems.length > 0
              ? Math.round(goalItems.reduce((s: number, g: any) => s + g.progress, 0) / goalItems.length)
              : 0
            return { ...person, overall, items: goalItems }
          })
          if (transformed.length > 0) setGoals(transformed)
        }
      }
    } catch (e) { console.error('Goals fetch error:', e) }
  }, [])

  useEffect(() => {
    fetchWeather(); fetchEvents(); fetchGoals(); fetchGrocery(); fetchHealth()
    const ti = setInterval(() => setCurrentTime(new Date()), 1000)
    const wi = setInterval(fetchWeather, 30 * 60 * 1000)
    const ei = setInterval(fetchEvents, 5 * 60 * 1000)
    const gi = setInterval(fetchGoals, 5 * 60 * 1000)
    const gri = setInterval(fetchGrocery, 5 * 60 * 1000)
    const hi = setInterval(fetchHealth, 10 * 60 * 1000)
    return () => { clearInterval(ti); clearInterval(wi); clearInterval(ei); clearInterval(gi); clearInterval(gri); clearInterval(hi) }
  }, [fetchWeather, fetchEvents, fetchGoals, fetchGrocery, fetchHealth])

  // Derived data
  const todayStr = toLocalDateStr(currentTime)
  const todayEvents = events.filter(e => eventIsOnDate(e.start, todayStr))
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
  const nextEvent = todayEvents.find(e => new Date(e.start) > currentTime)

  // Week data
  const weekDays: { day: string; date: number; fullDate: Date; today: boolean; events: CalendarEvent[] }[] = []
  const dayOfWeek = currentTime.getDay()
  for (let i = 0; i < 7; i++) {
    const d = new Date(currentTime)
    d.setDate(currentTime.getDate() - dayOfWeek + i)
    const dateStr = toLocalDateStr(d)
    weekDays.push({
      day: d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
      date: d.getDate(),
      fullDate: d,
      today: dateStr === todayStr,
      events: events.filter(e => eventIsOnDate(e.start, dateStr)),
    })
  }

  const weekEventCount = weekDays.reduce((sum, d) => sum + d.events.length, 0)

  // Month calendar
  const year = currentTime.getFullYear()
  const month = currentTime.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startPadding = firstDay.getDay()
  const monthDays: { day: number | null; highlight: string | null; dots: { color: string }[]; events: CalendarEvent[] }[] = []
  for (let i = 0; i < startPadding; i++) monthDays.push({ day: null, highlight: null, dots: [], events: [] })
  for (let i = 1; i <= lastDay.getDate(); i++) {
    const dateStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${i.toString().padStart(2, '0')}`
    const dayEvents = events.filter(e => eventIsOnDate(e.start, dateStr))
    const isToday = dateStr === todayStr
    const isTournament = i >= 13 && i <= 15 && month === 1
    const dots = dayEvents.slice(0, 3).map(e => ({ color: getCalendarColor(e.calendar) }))
    monthDays.push({
      day: i,
      highlight: isToday ? 'today' : isTournament ? 'tournament' : null,
      dots,
      events: dayEvents,
    })
  }

  // Goals totals
  const totalGoals = goals.reduce((s, p) => s + p.items.length, 0)
  const completedGoals = goals.reduce((s, p) => s + p.items.filter(g => g.progress >= 100).length, 0)
  const overallProgress = totalGoals > 0
    ? Math.round(goals.reduce((s, p) => s + p.items.reduce((gs, g) => gs + g.progress, 0), 0) / totalGoals)
    : 0

  const clockStr = currentTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
  const dateStr = currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="bg-[#0a0a0a] text-white font-sans overflow-hidden flex flex-col" style={{ fontSize: '1.125rem', width: '200vw', height: '200vh', transform: 'scale(0.5)', transformOrigin: 'top left', padding: '3rem' }}>

      {/* ===== TOP HEADER ===== */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-green-500 rounded-xl flex items-center justify-center text-black font-bold text-4xl">FG</div>
          <span className="text-6xl font-semibold">Fay Goals</span>
        </div>
        <div className="flex items-center gap-10 text-gray-400">
          <span className="text-4xl">{weather?.current.icon || '☀️'} {weather?.current.temp || '--'}°F</span>
          <span className="text-4xl">{dateStr}</span>
          <span className="text-6xl font-light">{clockStr}</span>
        </div>
      </div>

      {/* ===== HERO STATS ROW ===== */}
      <div className="bg-gradient-to-r from-[#0a1a0a] to-[#0a0a0a] border border-[#1a2a1a] rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-12">
            <div>
              <div className="text-gray-400 text-2xl mb-1">📅 Events Today</div>
              <div className="text-8xl font-light text-green-400">{todayEvents.length}</div>
            </div>
            <div className="h-20 w-px bg-[#222]" />
            <div>
              <div className="text-gray-400 text-2xl mb-1">This Week</div>
              <div className="text-7xl font-light">{weekEventCount}</div>
            </div>
            <div className="h-20 w-px bg-[#222]" />
            <div>
              <div className="text-gray-400 text-2xl mb-1">Goals Complete</div>
              <div className="text-7xl font-light"><span className="text-green-400">{completedGoals}</span>/{totalGoals}</div>
            </div>
            <div className="h-20 w-px bg-[#222]" />
            <div>
              <div className="text-gray-400 text-2xl mb-1">Family Progress</div>
              <div className="text-7xl font-light text-green-400">{overallProgress}%</div>
            </div>
          </div>

          {/* Next Event */}
          {nextEvent ? (
            <div className="bg-[#111] border border-[#222] rounded-xl p-6 flex items-center gap-5">
              <div className="w-20 h-20 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: getCalendarColor(nextEvent.calendar) + '25' }}>
                <span className="text-5xl font-bold" style={{ color: getCalendarColor(nextEvent.calendar) }}>
                  {getPersonInitial(nextEvent.calendar)}
                </span>
              </div>
              <div>
                <div className="text-gray-400 text-2xl">Next Up</div>
                <div className="text-4xl font-semibold" style={{ color: getCalendarColor(nextEvent.calendar) }}>
                  {nextEvent.title}
                </div>
                <div className="text-gray-500 text-3xl">{formatTime(nextEvent.start)}{nextEvent.location ? ` at ${nextEvent.location}` : ''}</div>
              </div>
            </div>
          ) : (
            <div className="bg-[#111] border border-[#222] rounded-xl p-6 flex items-center gap-5">
              <div className="w-20 h-20 bg-green-500/20 rounded-xl flex items-center justify-center">
                <span className="text-5xl">✅</span>
              </div>
              <div>
                <div className="text-gray-400 text-2xl">Next Up</div>
                <div className="text-4xl text-gray-500">No more events today</div>
              </div>
            </div>
          )}
        </div>
        <div className="mt-5 h-2.5 bg-gradient-to-r from-green-600 via-green-400 to-emerald-300 rounded-full" />
      </div>

      {/* ===== MAIN 3-COLUMN LAYOUT ===== */}
      <div className="flex-1 gap-5 min-h-0" style={{ display: 'grid', gridTemplateColumns: '2fr 8.8fr 2.7fr' }}>

        {/* ===== LEFT COLUMN ===== */}
        <div className="flex flex-col gap-5 overflow-hidden">

          {/* Weather Card */}
          <div className="bg-[#111] border border-[#1a1a1a] rounded-2xl p-6">
            <div className="flex justify-between items-start mb-3">
              <div className="text-blue-400 text-2xl font-medium">{weather?.location || 'HERRIMAN, UT'}</div>
              <div className="text-yellow-400 text-2xl">✨</div>
            </div>
            <div className="flex items-center gap-5 mb-4">
              <div className="text-9xl font-light">{weather?.current.temp || '--'}°</div>
              <div className="text-8xl">{weather?.current.icon || '☀️'}</div>
            </div>
            <div className="text-gray-400 text-3xl mb-1">{weather?.current.condition || 'Loading...'}</div>
            <div className="text-gray-600 text-2xl mb-4">H:{weather?.current.high || '--'}° L:{weather?.current.low || '--'}°</div>
            {weather?.hourly && weather.hourly.length > 0 && (
              <div className="flex justify-between text-center">
                {weather.hourly.slice(0, 4).map((h, i) => (
                  <div key={i}>
                    <div className="text-gray-500 text-xl">{h.time}</div>
                    <div className="text-4xl my-1">{h.icon}</div>
                    <div className="text-2xl">{h.temp}°</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Countdowns */}
          <div className="bg-[#111] border border-[#1a1a1a] rounded-2xl p-6 flex-1">
            <div className="text-gray-400 text-2xl font-medium mb-5">COUNTDOWNS</div>
            <div className="space-y-6">
              {COUNTDOWNS.map((item, i) => {
                const days = getDaysUntil(item.targetDate)
                if (days < 0) return null
                return (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="text-5xl">{item.icon}</span>
                      <div>
                        <div className="font-medium text-3xl">{item.title}</div>
                        <div className="text-gray-600 text-2xl">{item.date}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-6xl font-bold" style={{ color: item.color }}>{days}</div>
                      <div className="text-gray-600 text-xl">DAYS</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Hume Health - Body Composition */}
          <div className="bg-[#111] border border-[#1a1a1a] rounded-2xl p-6 flex-1">
            <div className="text-gray-400 text-2xl font-medium mb-4">💪 HUME HEALTH</div>
            <div className="space-y-4">
              {(healthData.length > 0 ? healthData : []).map((person) => {
                const name = person.user_id.charAt(0).toUpperCase() + person.user_id.slice(1)
                const color = person.user_id === 'nate' ? COLORS.nate : person.user_id === 'dalton' ? COLORS.dalton : COLORS.mason
                const score = person.health_score || 0
                const scoreColor = score >= 85 ? '#22c55e' : score >= 70 ? '#f97316' : '#ef4444'
                return (
                  <div key={person.user_id} className="bg-[#0a0a0a] rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg flex items-center justify-center text-xl font-bold" style={{ backgroundColor: color + '25', color }}>
                          {name[0]}
                        </div>
                        <span className="font-medium text-2xl">{name}</span>
                      </div>
                      <div className="text-4xl font-bold" style={{ color: scoreColor }}>{score}</div>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div>
                        <div className="text-3xl font-semibold">{person.weight || '--'}</div>
                        <div className="text-gray-600 text-lg">LBS</div>
                      </div>
                      <div>
                        <div className="text-3xl font-semibold" style={{ color: (person.body_fat_pct || 0) < 15 ? '#22c55e' : color }}>{person.body_fat_pct || '--'}%</div>
                        <div className="text-gray-600 text-lg">FAT</div>
                      </div>
                      <div>
                        <div className="text-3xl font-semibold">{person.hydration_pct || '--'}%</div>
                        <div className="text-gray-600 text-lg">H₂O</div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Grocery List */}
          {(() => {
            const unchecked = groceryItems.filter(i => !i.is_checked)
            return unchecked.length > 0 ? (
              <div className="bg-[#111] border border-[#1a1a1a] rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-gray-400 text-2xl font-medium">🛒 GROCERY LIST</div>
                  <div className="bg-cyan-500/20 text-cyan-400 text-xl px-4 py-1.5 rounded-full font-bold">{unchecked.length}</div>
                </div>
                <div className="grid grid-cols-2 gap-x-5 gap-y-3">
                  {unchecked.slice(0, 8).map(item => (
                    <div key={item.id} className="flex items-center gap-3 text-2xl">
                      <div className="w-3 h-3 rounded-full bg-cyan-500/50" />
                      <span className="text-gray-400 truncate">{item.name}</span>
                    </div>
                  ))}
                </div>
                {unchecked.length > 8 && (
                  <div className="text-gray-600 text-xl mt-3">+{unchecked.length - 8} more</div>
                )}
              </div>
            ) : null
          })()}

          {/* Tournament Alert */}
          {getDaysUntil('2026-02-14') > 0 && getDaysUntil('2026-02-14') <= 14 && (
            <div className="bg-purple-500/20 border border-purple-500/30 rounded-2xl p-6 flex items-center gap-5">
              <span className="text-6xl">🏆</span>
              <div>
                <div className="text-purple-400 font-bold text-4xl">Tournament in {getDaysUntil('2026-02-14')} Days!</div>
                <div className="text-gray-400 text-3xl">St. George • Feb 13-15</div>
              </div>
            </div>
          )}
        </div>

        {/* ===== CENTER COLUMN ===== */}
        <div className="flex flex-col gap-5 overflow-hidden min-h-0">

          {/* Today */}
          <div className="bg-[#111] border border-[#1a1a1a] rounded-2xl p-6">
            <div className="flex justify-between items-center mb-5">
              <div className="flex items-center gap-4">
                <div className="w-3 h-14 bg-green-500 rounded-full" />
                <div>
                  <div className="text-4xl font-bold">TODAY</div>
                  <div className="text-gray-500 text-3xl">{dateStr}</div>
                </div>
              </div>
              <div className="bg-green-500/20 text-green-400 px-5 py-2 rounded-full text-2xl font-medium">
                {todayEvents.length} event{todayEvents.length !== 1 ? 's' : ''}
              </div>
            </div>

            {todayEvents.length > 0 ? (
              <div className="space-y-4">
                {todayEvents.slice(0, 4).map((event) => {
                  const color = getCalendarColor(event.calendar)
                  return (
                    <div
                      key={event.id}
                      className="flex items-center gap-5 p-5 bg-[#0a0a0a] rounded-xl border-l-[6px]"
                      style={{ borderLeftColor: color }}
                    >
                      <div
                        className="w-20 h-20 rounded-xl flex items-center justify-center text-5xl font-bold"
                        style={{ backgroundColor: color + '25', color }}
                      >
                        {getPersonInitial(event.calendar)}
                      </div>
                      <div className="flex-1">
                        <div className="text-5xl font-bold" style={{ color }}>{formatTime(event.start)}</div>
                        <div className="text-3xl">{event.title}</div>
                        {event.location && <div className="text-gray-500 text-2xl">📍 {event.location}</div>}
                      </div>
                    </div>
                  )
                })}
                {todayEvents.length > 4 && (
                  <div className="text-gray-500 text-2xl text-center">+{todayEvents.length - 4} more events</div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-gray-500">
                <div className="text-7xl mb-3">📅</div>
                <div className="text-3xl">No events scheduled</div>
              </div>
            )}
          </div>

          {/* This Week */}
          <div className="bg-[#111] border border-[#1a1a1a] rounded-2xl p-6 flex-[2]">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-3 h-14 bg-blue-500 rounded-full" />
              <div className="text-4xl font-bold">THIS WEEK</div>
            </div>

            <div className="grid grid-cols-7 gap-4">
              {weekDays.map((day, i) => {
                const isTournament = day.fullDate.getDate() >= 13 && day.fullDate.getDate() <= 15 && day.fullDate.getMonth() === 1
                return (
                  <div
                    key={i}
                    className="flex flex-col"
                  >
                    {/* Day header */}
                    <div
                      className={`text-center pb-4 mb-4 border-b ${
                        day.today ? 'border-green-500/50' :
                        isTournament ? 'border-purple-500/50' :
                        'border-[#222]'
                      }`}
                    >
                      <div className={`text-xl font-semibold uppercase tracking-wider ${
                        day.today ? 'text-green-400' :
                        isTournament ? 'text-purple-400' :
                        'text-gray-500'
                      }`}>{day.day}</div>
                      <div className={`text-5xl font-bold mt-1 ${
                        day.today ? 'text-green-400' :
                        isTournament ? 'text-purple-400' : 'text-white'
                      }`}>{day.date}</div>
                      {day.events.length > 0 && (
                        <div className="flex justify-center gap-2 mt-3">
                          {day.events.slice(0, 7).map((event, j) => (
                            <div
                              key={j}
                              className="w-4 h-4 rounded-full"
                              style={{ background: getCalendarColor(event.calendar) }}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Events */}
                    <div className="space-y-3 flex-1">
                      {day.events.length > 0 ? day.events.slice(0, 7).map((event, j) => {
                        const color = getCalendarColor(event.calendar)
                        return (
                          <div
                            key={j}
                            className="rounded-lg p-4"
                            style={{
                              background: color + '0d',
                              borderLeft: `6px solid ${color}`,
                            }}
                          >
                            {/* Time + Avatar */}
                            <div className="flex items-center gap-3 mb-2">
                              <div
                                className="w-10 h-10 rounded flex items-center justify-center text-lg font-bold text-white flex-shrink-0"
                                style={{ background: color }}
                              >
                                {getPersonInitial(event.calendar)}
                              </div>
                              <div className="text-2xl font-bold" style={{ color }}>
                                {formatTime(event.start).replace(':00 ', '').replace(' ', '')}
                              </div>
                            </div>
                            {/* Title */}
                            <div className="text-xl font-medium leading-tight text-white">
                              {event.title}
                            </div>
                            {/* Location */}
                            {event.location && (
                              <div className="text-lg mt-1 flex items-center gap-1.5 text-gray-500">
                                <span>📍</span>
                                <span className="truncate">{event.location}</span>
                              </div>
                            )}
                            {/* Duration */}
                            <div className="text-lg mt-1 text-gray-600">
                              {formatDuration(event.start, event.end)}
                            </div>
                          </div>
                        )
                      }) : (
                        <div className="flex-1 flex items-center justify-center">
                          <div className="text-xl text-gray-600">No events</div>
                        </div>
                      )}
                      {day.events.length > 7 && (
                        <div className="text-xl text-center font-semibold text-gray-500">
                          +{day.events.length - 7} more
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* February Calendar */}
          <div className="bg-[#111] border border-[#1a1a1a] rounded-2xl p-6 flex-[1]">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-3 h-14 bg-purple-500 rounded-full" />
              <div className="text-4xl font-bold">
                {currentTime.toLocaleDateString('en-US', { month: 'long' }).toUpperCase()} {year}
              </div>
            </div>

            <div className="grid grid-cols-7 gap-4">
              {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d, i) => (
                <div key={i} className="text-center text-gray-500 text-3xl font-medium py-3">{d}</div>
              ))}
              {monthDays.map((day, i) => (
                <div
                  key={i}
                  className={`rounded-xl p-4 min-h-[14rem] flex flex-col ${
                    day.highlight === 'today' ? 'bg-green-500/20 border border-green-500/60' :
                    day.highlight === 'tournament' ? 'bg-purple-500/20 border border-purple-500/50' :
                    day.day ? 'bg-[#0a0a0a]' : ''
                  }`}
                >
                  {day.day && (
                    <>
                      <div className={`text-5xl font-bold mb-3 ${
                        day.highlight === 'today' ? 'text-green-400' :
                        day.highlight === 'tournament' ? 'text-purple-400' :
                        'text-gray-300'
                      }`}>
                        {day.day}
                        {day.events.length > 0 && (
                          <span className="text-2xl font-normal text-gray-500 ml-2">({day.events.length})</span>
                        )}
                      </div>
                      <div className="flex-1 space-y-2 overflow-hidden">
                        {day.events.slice(0, 3).map((evt, j) => {
                          const color = getCalendarColor(evt.calendar)
                          const timeStr = formatTime(evt.start).replace(':00 ', '').replace(' ', '')
                          return (
                            <div
                              key={j}
                              className="px-3 py-2.5 rounded-lg"
                              style={{ backgroundColor: color + '20' }}
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-xl font-bold" style={{ color }}>{timeStr}</span>
                                <span className="text-xl text-gray-300 truncate">{evt.title.replace(/^(Mason Baseball - |⚾ Dalton - )/, '')}</span>
                              </div>
                              {evt.location && (
                                <div className="text-lg text-gray-500 truncate mt-1">📍 {evt.location}</div>
                              )}
                            </div>
                          )
                        })}
                        {day.events.length > 3 && (
                          <div className="text-2xl text-gray-500 pl-1">+{day.events.length - 3} more</div>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ===== RIGHT COLUMN - GOALS ===== */}
        <div className="flex flex-col gap-5 overflow-hidden">

          {/* Goals Header */}
          <div className="bg-gradient-to-r from-[#111] to-[#0a1a0a] border border-[#1a2a1a] rounded-2xl p-5">
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <span className="text-4xl">🏆</span>
                <span className="text-3xl font-semibold text-gray-400">2026 GOALS</span>
              </div>
              <div className="text-right">
                <div className="text-5xl font-light"><span className="text-green-400">{completedGoals}</span>/{totalGoals}</div>
                <div className="text-gray-500 text-xl">complete</div>
              </div>
            </div>
            <div className="h-10 bg-[#1a1a1a] rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-green-600 to-green-400 rounded-full transition-all" style={{ width: `${overallProgress}%` }} />
            </div>
            <div className="text-right text-green-400 text-xl mt-2">{overallProgress}% OVERALL</div>
          </div>

          {/* Person Goal Cards */}
          {goals.map((person, i) => (
            <div
              key={i}
              className="bg-[#111] border border-[#1a1a1a] rounded-2xl p-5 flex-1"
            >
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-14 h-14 rounded-lg flex items-center justify-center text-3xl font-bold"
                    style={{ backgroundColor: person.color + '25', color: person.color }}
                  >
                    {person.initial}
                  </div>
                  <span className="text-3xl font-semibold">{person.name}</span>
                </div>
                <div className="text-4xl font-bold" style={{ color: person.color }}>{person.overall}%</div>
              </div>

              <div className="space-y-4">
                {person.items.slice(0, 3).map((item, j) => (
                  <div key={j}>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2">
                        {item.starred && <span className="text-yellow-400 text-2xl">★</span>}
                        <span className="text-gray-300 text-2xl">{item.title}</span>
                      </div>
                      <span style={{ color: item.progress >= 90 ? '#22c55e' : person.color }} className="font-semibold text-2xl">
                        {item.progress}%
                      </span>
                    </div>
                    <div className="h-10 bg-[#1a1a1a] rounded-lg overflow-hidden">
                      <div
                        className="h-full rounded-lg transition-all"
                        style={{
                          width: `${item.progress}%`,
                          backgroundColor: item.progress >= 90 ? '#22c55e' : person.color
                        }}
                      />
                    </div>
                    <div className="text-gray-600 text-lg mt-1">{item.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
