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

interface FamilyMember {
  name: string
  initial: string
  color: string
  health: { weight: number; bf: number; muscle: number; score: number; change: number }
  goals: Array<{ title: string; pct: number; star?: boolean }>
  streak?: number
  game?: { vs: string; days: number }
}

interface WeekDay {
  d: string
  n: number
  today?: boolean
  hl?: boolean
  events: Array<{ time: string; t: string; c: string; icon: string }>
}

interface MonthDay {
  num: number
  isToday?: boolean
  isTourney?: boolean
  events?: Array<{ time: string; t: string; c: string; icon: string }>
}

interface Countdown {
  icon: string
  title: string
  days: number
  color: string
  date?: string
}

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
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

function getCalendarColor(calendar: string): string {
  const cal = calendar.toLowerCase()
  if (cal.includes('nate')) return '#3b82f6'
  if (cal.includes('dalton')) return '#ef4444'
  if (cal.includes('mason')) return '#f97316'
  return '#22c55e'
}

function getUserFromCalendar(calendar: string): string {
  const cal = calendar.toLowerCase()
  if (cal.includes('nate')) return 'N'
  if (cal.includes('dalton')) return 'D'
  if (cal.includes('mason')) return 'M'
  return 'F'
}

function formatEventTime(dateStr: string): string {
  const date = new Date(dateStr)
  const h = date.getHours()
  const m = date.getMinutes()
  const ampm = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  if (m === 0) return `${hour}${ampm}`
  return `${hour}:${m.toString().padStart(2, '0')}`
}

function formatShortTime(dateStr: string): string {
  const date = new Date(dateStr)
  const h = date.getHours()
  const m = date.getMinutes()
  const ampm = h >= 12 ? 'p' : 'a'
  const hour = h % 12 || 12
  if (m === 0) return `${hour}${ampm}`
  return `${hour}:${m.toString().padStart(2, '0')}${ampm}`
}

function getEventIcon(title: string): string {
  const t = title.toLowerCase()
  if (t.includes('hockey')) return '🏒'
  if (t.includes('baseball') || t.includes('game') || t.includes('vs ') || t.includes('tournament')) return '⚾'
  if (t.includes('practice') || t.includes('training') || t.includes('workout')) return '💪'
  if (t.includes('work')) return '💼'
  if (t.includes('flight') || t.includes('phx') || t.includes('slc') || t.includes('→') || t.includes('airport')) return '✈️'
  if (t.includes('school') || t.includes('class')) return '📚'
  if (t.includes('doctor') || t.includes('dentist') || t.includes('appointment')) return '🏥'
  if (t.includes('birthday') || t.includes('party')) return '🎉'
  if (t.includes('church') || t.includes('sunday')) return '⛪'
  if (t.includes('meeting') || t.includes('zoom') || t.includes('call')) return '📞'
  if (t.includes('dinner') || t.includes('lunch') || t.includes('restaurant')) return '🍽️'
  if (t.includes('gym') || t.includes('lift')) return '🏋️'
  if (t.includes('golf')) return '⛳'
  if (t.includes('swim')) return '🏊'
  if (t.includes('piano') || t.includes('music') || t.includes('lesson')) return '🎵'
  if (t.includes('scout')) return '⚜️'
  if (t.includes('camp')) return '🏕️'
  if (t.includes('travel') || t.includes('trip') || t.includes('vacation')) return '🧳'
  return '📅'
}

function getDaysUntil(dateStr: string): number {
  const target = new Date(dateStr)
  const now = new Date()
  target.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}

// ═══════════════════════════════════════════════════════════════════════════════
// STATIC DATA (fallbacks)
// ═══════════════════════════════════════════════════════════════════════════════

const COUNTDOWN_DATES = [
  { icon: '🌴', title: 'Spring Break', date: '2026-03-25', color: '#22c55e' },
  { icon: '⚾', title: 'MLB Opening', date: '2026-03-26', color: '#3b82f6' },
  { icon: '🏈', title: 'Summer Camp', date: '2026-06-08', color: '#a855f7' },
]

// Build demo events relative to today so they always show
function buildDemoEvents(): CalendarEvent[] {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())

  function dayOffset(offset: number, hour: number, min: number): string {
    const d = new Date(today)
    d.setDate(d.getDate() + offset)
    d.setHours(hour, min, 0, 0)
    return d.toISOString().slice(0, 19)
  }

  // Find next Monday from today (0=today if Monday, else next week)
  const dow = today.getDay() // 0=Sun
  const daysToMon = dow === 0 ? 1 : dow === 1 ? 0 : 8 - dow

  return [
    // Today events
    { id: 'demo-meeting', title: 'Team Standup', start: dayOffset(0, 9, 0), end: dayOffset(0, 9, 30), calendar: 'Nate', color: '#3b82f6' },
    { id: 'demo-practice-today', title: 'Baseball Practice', start: dayOffset(0, 16, 0), end: dayOffset(0, 18, 0), calendar: 'Dalton', color: '#ef4444' },
    // Tomorrow
    { id: 'demo-dentist', title: 'Dentist Appt', start: dayOffset(1, 10, 0), end: dayOffset(1, 11, 0), calendar: 'Mason', color: '#f97316' },
    { id: 'demo-workout', title: 'Gym', start: dayOffset(1, 6, 0), end: dayOffset(1, 7, 0), calendar: 'Nate', color: '#3b82f6' },
    // Work Mon-Wed
    { id: 'demo-work-mon', title: 'Work', start: dayOffset(daysToMon, 9, 0), end: dayOffset(daysToMon, 17, 0), calendar: 'Nate', color: '#3b82f6' },
    { id: 'demo-work-tue', title: 'Work', start: dayOffset(daysToMon + 1, 9, 0), end: dayOffset(daysToMon + 1, 17, 0), calendar: 'Nate', color: '#3b82f6' },
    { id: 'demo-work-wed', title: 'Work', start: dayOffset(daysToMon + 2, 9, 0), end: dayOffset(daysToMon + 2, 17, 0), calendar: 'Nate', color: '#3b82f6' },
    // Game this Saturday
    { id: 'demo-game-sat', title: 'vs Eagles', start: dayOffset((6 - dow + 7) % 7 || 7, 10, 0), end: dayOffset((6 - dow + 7) % 7 || 7, 13, 0), calendar: 'Dalton', color: '#ef4444' },
    // Mason flight Wed
    { id: 'demo-mason-flight', title: 'SLC → PHX', start: dayOffset(daysToMon + 2, 15, 30), end: dayOffset(daysToMon + 2, 17, 30), location: 'Salt Lake City Airport', calendar: 'Mason', color: '#f97316' },
    // Family dinner Friday
    { id: 'demo-family-dinner', title: 'Family Dinner', start: dayOffset((5 - dow + 7) % 7 || 7, 18, 30), end: dayOffset((5 - dow + 7) % 7 || 7, 20, 0), calendar: 'Family', color: '#22c55e' },
  ]
}

const DEMO_EVENTS: CalendarEvent[] = buildDemoEvents()

const FAMILY_DATA: FamilyMember[] = [
  {
    name: 'NATE', initial: 'N', color: '#3b82f6',
    health: { weight: 189, bf: 22.1, muscle: 56.3, score: 74, change: -2.1 },
    goals: [
      { title: 'Lose 7 lbs', pct: 29 },
      { title: 'Golf Simulator', pct: 50 },
      { title: 'Side Project', pct: 63 },
    ],
  },
  {
    name: 'DALTON', initial: 'D', color: '#ef4444',
    health: { weight: 165, bf: 12.8, muscle: 62.1, score: 89, change: +2.8 },
    goals: [
      { title: 'Hit 93 MPH', pct: 95, star: true },
      { title: "Straight A's", pct: 93 },
      { title: 'Make Varsity', pct: 0 },
    ],
    streak: 5,
    game: { vs: 'Eagles', days: Math.max(0, 6 - new Date().getDay()) },
  },
  {
    name: 'MASON', initial: 'M', color: '#f97316',
    health: { weight: 113, bf: 14.2, muscle: 64.8, score: 92, change: +4.2 },
    goals: [
      { title: 'Mid-70s Velo', pct: 94, star: true },
      { title: '5:40 Mile', pct: 100 },
      { title: '12 Books', pct: 33 },
    ],
    streak: 12,
    game: { vs: 'Stallions', days: Math.max(0, 5 - new Date().getDay()) },
  },
]

// ═══════════════════════════════════════════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════════════════════════════════════════

const styles: Record<string, React.CSSProperties> = {
  container: {
    height: '100vh',
    width: '100vw',
    backgroundColor: '#08080c',
    color: 'white',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    overflow: 'hidden',
    position: 'relative',
  },
  orb1: {
    position: 'absolute',
    width: '600px',
    height: '600px',
    borderRadius: '50%',
    backgroundColor: 'rgba(147, 51, 234, 0.25)',
    filter: 'blur(128px)',
    top: '-200px',
    left: '-200px',
  },
  orb2: {
    position: 'absolute',
    width: '500px',
    height: '500px',
    borderRadius: '50%',
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    filter: 'blur(128px)',
    bottom: '-150px',
    right: '-100px',
  },
  orb3: {
    position: 'absolute',
    width: '300px',
    height: '300px',
    borderRadius: '50%',
    backgroundColor: 'rgba(249, 115, 22, 0.15)',
    filter: 'blur(100px)',
    top: '30%',
    right: '25%',
  },
  content: {
    position: 'relative',
    zIndex: 10,
    height: `${100 / 1.3}vh`,
    width: `${100 / 1.3}vw`,
    padding: '15px',
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
    transform: 'scale(1.3)',
    transformOrigin: 'top left',
  },
  glass: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '24px',
  },
  glassInner: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '16px',
  },
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════

export default function TVPage() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [events, setEvents] = useState<CalendarEvent[]>(DEMO_EVENTS)
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([])
  const [goals, setGoals] = useState<Record<string, Goal[]>>({})
  const [family, setFamily] = useState<FamilyMember[]>(FAMILY_DATA)

  // Clock tick
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const formatTime = (date: Date) => date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

  // ─── Data fetching ───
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
        // Merge API events with demo events (avoid duplicates by id)
        const apiIds = new Set(mapped.map(e => e.id))
        const demoOnly = DEMO_EVENTS.filter(d => !apiIds.has(d.id))
        setEvents([...mapped, ...demoOnly])
      }
    } catch (e) { console.error('Calendar fetch error:', e) }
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

  const fetchGoals = useCallback(async () => {
    try {
      const res = await fetch('/api/goals')
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data) && data.length > 0) {
          const grouped: Record<string, Goal[]> = {}
          for (const g of data) {
            const userId = g.user_id || 'nate'
            if (!grouped[userId]) grouped[userId] = []
            grouped[userId].push({
              id: g.id, title: g.title,
              current_value: g.current_value || 0, target_value: g.target_value || 1,
              unit: g.unit, is_completed: g.is_completed || false, is_starred: g.is_starred || false,
            })
          }
          setGoals(grouped)
          // Update family goals from API data
          setFamily(prev => prev.map(member => {
            const memberGoals = grouped[member.name.toLowerCase()]
            if (memberGoals) {
              return {
                ...member,
                goals: memberGoals.map(g => ({
                  title: g.title,
                  pct: g.target_value ? Math.min(100, Math.round((g.current_value / g.target_value) * 100)) : (g.is_completed ? 100 : 0),
                  star: g.is_starred,
                })),
              }
            }
            return member
          }))
        }
      }
    } catch (e) { console.error('Goals fetch error:', e) }
  }, [])

  useEffect(() => {
    fetchWeather(); fetchEvents(); fetchGrocery(); fetchGoals()
    const wi = setInterval(fetchWeather, 30 * 60 * 1000)
    const ei = setInterval(fetchEvents, 5 * 60 * 1000)
    const gi = setInterval(fetchGrocery, 5 * 60 * 1000)
    const oi = setInterval(fetchGoals, 5 * 60 * 1000)
    return () => { clearInterval(wi); clearInterval(ei); clearInterval(gi); clearInterval(oi) }
  }, [fetchWeather, fetchEvents, fetchGrocery, fetchGoals])

  // ─── Derived data ───
  const todayStr = toLocalDateStr(currentTime)
  const todayDate = currentTime.getDate()
  const todayDow = currentTime.getDay() // 0=Sun

  // Today's events from API
  const todayEvents = events
    .filter(e => eventIsOnDate(e.start, todayStr))
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, 3)
    .map(e => ({
      time: formatEventTime(e.start),
      title: e.title,
      icon: getEventIcon(e.title),
      color: getCalendarColor(e.calendar),
      initial: getUserFromCalendar(e.calendar),
      live: new Date(e.start) <= currentTime && new Date(e.end) > currentTime,
    }))

  // Tomorrow's events from API
  const tomorrow = new Date(currentTime)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = toLocalDateStr(tomorrow)
  const tomorrowEvents = events
    .filter(e => eventIsOnDate(e.start, tomorrowStr))
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, 3)
    .map(e => ({
      time: formatEventTime(e.start),
      title: e.title,
      icon: getEventIcon(e.title),
      color: getCalendarColor(e.calendar),
      initial: getUserFromCalendar(e.calendar),
    }))

  // Week data (7 days starting from today)
  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
  const week: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(currentTime)
    d.setDate(d.getDate() + i)
    const dateStr = toLocalDateStr(d)
    const dayEvents = events
      .filter(e => eventIsOnDate(e.start, dateStr))
      .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
      .slice(0, 3)
      .map(e => ({
        time: formatShortTime(e.start),
        t: e.title,
        c: getCalendarColor(e.calendar),
        icon: getEventIcon(e.title),
      }))
    return {
      d: dayNames[d.getDay()],
      n: d.getDate(),
      today: i === 0,
      events: dayEvents,
    }
  })

  // Monthly calendar — forward-looking, starting from the Sunday of the current week
  // Find the Sunday at or before today
  const calStart = new Date(currentTime)
  calStart.setDate(calStart.getDate() - calStart.getDay()) // back to Sunday
  calStart.setHours(0, 0, 0, 0)

  // Show 4 weeks (28 days) forward from that Sunday
  const monthDays: MonthDay[] = []
  for (let i = 0; i < 28; i++) {
    const d = new Date(calStart)
    d.setDate(calStart.getDate() + i)
    const dayNum = d.getDate()
    const dateStr = toLocalDateStr(d)
    const dayEvents = events
      .filter(e => eventIsOnDate(e.start, dateStr))
      .slice(0, 3)
      .map(e => ({
        time: formatShortTime(e.start),
        t: e.title.length > 16 ? e.title.substring(0, 14) + '…' : e.title,
        c: getCalendarColor(e.calendar),
        icon: getEventIcon(e.title),
      }))
    monthDays.push({
      num: dayNum,
      isToday: d.toDateString() === currentTime.toDateString(),
      events: dayEvents.length > 0 ? dayEvents : undefined,
    })
  }

  // Groceries from API
  const groceries = groceryItems.filter(i => !i.is_checked).map(i => i.name)
  const groceryDisplay = groceries.length > 0 ? groceries.slice(0, 6) : ['Milk', 'Eggs', 'Bread', 'Bananas', 'Chicken', 'Gatorade']

  // Countdowns
  const countdowns: Countdown[] = COUNTDOWN_DATES.map(c => ({
    icon: c.icon,
    title: c.title,
    days: getDaysUntil(c.date),
    color: c.color,
  })).filter(c => c.days >= 0)

  // Live event for header
  const liveEvent = todayEvents.find(e => e.live)
  const nextEvent = todayEvents.length > 0 ? todayEvents[0] : null

  // Weather display data
  const weatherTemp = weather ? `${weather.current.temp}°` : '30°'
  const weatherHourly = weather?.hourly?.slice(0, 4).map((h, i) => ({
    t: i === 0 ? 'Now' : h.time,
    i: h.icon,
    d: `${h.temp}°`,
  })) || [
    { t: 'Now', i: '☀️', d: '30°' },
    { t: '3PM', i: '☀️', d: '34°' },
    { t: '6PM', i: '🌅', d: '31°' },
    { t: '9PM', i: '🌙', d: '26°' },
  ]

  // Date display
  const dateDisplay = currentTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

  return (
    <div style={styles.container}>
      {/* Gradient orbs */}
      <div style={styles.orb1}></div>
      <div style={styles.orb2}></div>
      <div style={styles.orb3}></div>

      {/* Content */}
      <div style={styles.content}>

        {/* HEADER */}
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '18px', background: 'linear-gradient(135deg, #4ade80, #16a34a)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 32px rgba(74, 222, 128, 0.3)' }}>
              <span style={{ color: 'black', fontWeight: 900, fontSize: '28px' }}>F</span>
            </div>
            <div>
              <div style={{ fontSize: '28px', fontWeight: 700 }}>Fay Family</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            {(liveEvent || nextEvent) && (
              <div style={{ ...styles.glass, padding: '10px 20px', borderRadius: '999px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: liveEvent ? '#ef4444' : '#f97316', boxShadow: `0 0 12px ${liveEvent ? '#ef4444' : '#f97316'}`, animation: 'pulse 2s infinite' }}></div>
                <span style={{ color: liveEvent ? '#ef4444' : '#fb923c', fontSize: '18px', fontWeight: 600 }}>
                  {liveEvent ? `🔴 ${liveEvent.title}` : `${nextEvent!.title} ${nextEvent!.time}`}
                </span>
              </div>
            )}
            <div style={{ ...styles.glass, padding: '12px 24px' }}>
              <span style={{ fontSize: '40px', fontWeight: 300 }}>{formatTime(currentTime)}</span>
              <span style={{ color: 'rgba(255,255,255,0.4)', marginLeft: '14px', fontSize: '18px' }}>{dateDisplay}</span>
            </div>
          </div>
        </header>

        {/* MAIN - Left/Center 75% + Right 25% */}
        <div style={{ flex: 1, display: 'flex', gap: '16px', minHeight: 0 }}>

          {/* LEFT + CENTER AREA (75%) */}
          <div style={{ width: '75%', display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {/* TOP ROW - 60% height */}
            <div style={{ height: '60%', display: 'flex', gap: '16px' }}>

              {/* LEFT COLUMN - 20% */}
              <div style={{ width: '20%', display: 'flex', flexDirection: 'column', gap: '16px' }}>

                {/* Weather */}
                <div style={{ ...styles.glass, overflow: 'hidden', flexShrink: 0 }}>
                  <div style={{ height: '120px', position: 'relative', background: 'linear-gradient(135deg, rgba(14,165,233,0.3), rgba(59,130,246,0.2))' }}>
                    <div style={{ position: 'absolute', top: '12px', right: '12px', width: '60px', height: '60px', borderRadius: '50%', background: 'radial-gradient(circle, #ffd700, #ff8c00)', boxShadow: '0 0 50px rgba(255,215,0,0.5)' }}></div>
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '14px', background: 'linear-gradient(to top, rgba(0,0,0,0.7), transparent)' }}>
                      <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '2px' }}>
                        {weather?.location || 'Herriman, UT'}
                      </div>
                      <div style={{ fontSize: '48px', fontWeight: 300, lineHeight: 1 }}>{weatherTemp}</div>
                    </div>
                  </div>
                  <div style={{ padding: '12px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', textAlign: 'center' }}>
                    {weatherHourly.map((h, i) => (
                      <div key={i}>
                        <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)' }}>{h.t}</div>
                        <div style={{ fontSize: '24px', margin: '2px 0' }}>{h.i}</div>
                        <div style={{ fontSize: '18px', fontWeight: 600 }}>{h.d}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Countdowns */}
                <div style={{ ...styles.glass, padding: '20px' }}>
                  <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '16px' }}>Countdowns</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {countdowns.map((c, i) => (
                      <div key={i} style={{ ...styles.glassInner, padding: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ fontSize: '32px' }}>{c.icon}</span>
                          <span style={{ fontSize: '18px', fontWeight: 600 }}>{c.title}</span>
                        </div>
                        <span style={{ fontSize: '40px', fontWeight: 900, color: c.color }}>{c.days}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Groceries */}
                <div style={{ ...styles.glass, padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '2px' }}>🛒 Groceries</span>
                    <span style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 700 }}>
                      {groceries.length > 0 ? groceries.length : groceryDisplay.length}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {groceryDisplay.map((item, i) => (
                      <div key={i} style={{ ...styles.glassInner, padding: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '20px', height: '20px', border: '2px solid rgba(255,255,255,0.3)', borderRadius: '6px', flexShrink: 0 }}></div>
                        <span style={{ fontSize: '16px', color: 'rgba(255,255,255,0.7)' }}>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Inspirational Quote */}
                <div style={{ ...styles.glass, padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '12px' }}>✨ Daily Inspiration</div>
                  <div style={{ fontSize: '20px', fontStyle: 'italic', color: 'rgba(255,255,255,0.8)', lineHeight: 1.5 }}>
                    &ldquo;The only way to do great work is to love what you do.&rdquo;
                  </div>
                  <div style={{ fontSize: '16px', color: 'rgba(255,255,255,0.4)', marginTop: '12px' }}>
                    — Steve Jobs
                  </div>
                </div>
              </div>

              {/* CENTER COLUMN - 80% */}
              <div style={{ width: '80%', display: 'flex', flexDirection: 'column', gap: '16px' }}>

                {/* TODAY + TOMORROW ROW */}
                <div style={{ display: 'flex', gap: '16px', height: '43%' }}>

                  {/* TODAY */}
                  <div style={{ ...styles.glass, padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexShrink: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '6px', height: '32px', borderRadius: '4px', background: 'linear-gradient(to bottom, #4ade80, #16a34a)' }}></div>
                        <span style={{ fontWeight: 700, fontSize: '24px' }}>Today</span>
                      </div>
                      <span style={{ color: '#4ade80', fontSize: '20px', fontWeight: 600 }}>{todayEvents.length}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                      {todayEvents.length === 0 ? (
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)' }}>
                          <span style={{ fontSize: '18px' }}>No events today</span>
                        </div>
                      ) : todayEvents.map((e, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                          <div style={{ width: '60px', textAlign: 'right', fontSize: '18px', fontWeight: 700, color: e.color, flexShrink: 0 }}>{e.time}</div>
                          <div style={{ ...styles.glassInner, padding: '12px', display: 'flex', alignItems: 'center', gap: '12px', borderLeft: `5px solid ${e.color}`, flex: 1 }}>
                            <div style={{ width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 700, backgroundColor: `${e.color}25`, color: e.color }}>{e.icon}</div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: '18px', fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>{e.title}</div>
                            </div>
                            {e.live && <span style={{ fontSize: '12px', backgroundColor: '#ef4444', padding: '5px 12px', borderRadius: '999px', fontWeight: 700 }}>LIVE</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* TOMORROW */}
                  <div style={{ ...styles.glass, padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexShrink: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '6px', height: '32px', borderRadius: '4px', background: 'linear-gradient(to bottom, #60a5fa, #3b82f6)' }}></div>
                        <span style={{ fontWeight: 700, fontSize: '24px' }}>Tomorrow</span>
                      </div>
                      <span style={{ color: '#60a5fa', fontSize: '20px', fontWeight: 600 }}>{tomorrowEvents.length}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                      {tomorrowEvents.length === 0 ? (
                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)' }}>
                          <span style={{ fontSize: '18px' }}>No events</span>
                        </div>
                      ) : tomorrowEvents.map((e, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                          <div style={{ width: '60px', textAlign: 'right', fontSize: '18px', fontWeight: 700, color: e.color, flexShrink: 0 }}>{e.time}</div>
                          <div style={{ ...styles.glassInner, padding: '12px', display: 'flex', alignItems: 'center', gap: '12px', borderLeft: `5px solid ${e.color}`, flex: 1 }}>
                            <div style={{ width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 700, backgroundColor: `${e.color}25`, color: e.color }}>{e.icon}</div>
                            <div style={{ flex: 1 }}>
                              <div style={{ fontSize: '18px', fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>{e.title}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* THIS WEEK */}
                <div style={{ ...styles.glass, padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', flexShrink: 0 }}>
                    <div style={{ width: '6px', height: '32px', borderRadius: '4px', background: 'linear-gradient(to bottom, #60a5fa, #3b82f6)' }}></div>
                    <span style={{ fontWeight: 700, fontSize: '24px' }}>This Week</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px', flex: 1 }}>
                    {week.map((day, i) => (
                      <div key={i} style={{
                        ...styles.glassInner,
                        padding: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        backgroundColor: day.today ? 'rgba(74, 222, 128, 0.2)' : day.hl ? 'rgba(168, 85, 247, 0.2)' : 'rgba(255,255,255,0.03)',
                        border: day.today ? '2px solid rgba(74, 222, 128, 0.5)' : day.hl ? '2px solid rgba(168, 85, 247, 0.5)' : '1px solid rgba(255,255,255,0.05)',
                      }}>
                        {/* Day + Number INLINE at TOP */}
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '8px' }}>
                          <span style={{ fontSize: '18px', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>{day.d}</span>
                          <span style={{ fontSize: '42px', fontWeight: 700, color: day.today ? '#4ade80' : day.hl ? '#a855f7' : 'white' }}>{day.n}</span>
                        </div>
                        {/* Events with time outside */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', width: '100%' }}>
                          {day.events && day.events.map((ev, j) => (
                            <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              {ev.time && <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, minWidth: '34px' }}>{ev.time}</span>}
                              <div style={{
                                fontSize: '14px',
                                padding: '4px 6px',
                                borderRadius: '6px',
                                backgroundColor: `${ev.c}25`,
                                color: ev.c,
                                fontWeight: 600,
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                flex: 1
                              }}>
                                {ev.icon} {ev.t}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* BOTTOM - MONTHLY CALENDAR - 40% height */}
            <div style={{ height: '40%', ...styles.glass, padding: '16px 20px', display: 'flex', flexDirection: 'column' }}>
              {/* Header + Days of week row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px', marginBottom: '8px', flexShrink: 0 }}>
                {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d, i) => (
                  <div key={i} style={{ textAlign: 'center', fontSize: '18px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, paddingBottom: '4px' }}>{d}</div>
                ))}
              </div>
              {/* Calendar grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gridTemplateRows: 'repeat(4, 1fr)', gap: '10px', flex: 1 }}>
                {monthDays.map((day, i) => (
                  <div key={i} style={{
                    ...styles.glassInner,
                    borderRadius: '12px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    justifyContent: 'flex-start',
                    padding: '6px 8px',
                    backgroundColor: day.isToday ? '#22c55e' : day.isTourney ? 'rgba(168,85,247,0.3)' : day.events && day.events.length > 0 ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.02)',
                    color: day.isToday ? 'black' : 'white',
                    fontWeight: day.isToday ? 700 : 600,
                    fontSize: '28px',
                    border: day.isToday ? 'none' : day.isTourney ? '2px solid rgba(168,85,247,0.5)' : '1px solid rgba(255,255,255,0.05)',
                    overflow: 'hidden',
                  }}>
                    {/* Date in top left */}
                    <div style={{ marginBottom: '4px' }}>{day.num}</div>
                    {/* Event pills with time outside */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', width: '100%', overflow: 'hidden' }}>
                      {day.events && day.events.slice(0, 2).map((ev, j) => (
                        <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                          {ev.time && <span style={{ fontSize: '14px', color: day.isToday ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.5)', fontWeight: 600, minWidth: '34px' }}>{ev.time}</span>}
                          <div style={{
                            fontSize: '15px',
                            padding: '2px 4px',
                            borderRadius: '4px',
                            backgroundColor: day.isToday ? 'rgba(0,0,0,0.2)' : `${ev.c}25`,
                            color: day.isToday ? 'black' : ev.c,
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            flex: 1
                          }}>
                            {ev.icon} {ev.t}
                          </div>
                        </div>
                      ))}
                      {day.events && day.events.length > 2 && (
                        <div style={{ fontSize: '14px', color: day.isToday ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.4)' }}>+{day.events.length - 2} more</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN - 25% FULL HEIGHT (Family Cards) */}
          <div style={{ width: '25%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {family.map((p, idx) => (
              <div key={idx} style={{ ...styles.glass, padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', borderTop: `4px solid ${p.color}` }}>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexShrink: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '52px', height: '52px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '26px', background: `linear-gradient(135deg, ${p.color}, ${p.color}88)`, boxShadow: `0 6px 20px ${p.color}40` }}>{p.initial}</div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 700, fontSize: '22px' }}>{p.name}</span>
                        {p.streak && <span style={{ color: '#fb923c', fontSize: '16px' }}>🔥{p.streak}d</span>}
                      </div>
                      {p.game?.days === 0 && <span style={{ fontSize: '12px', backgroundColor: 'white', color: 'black', padding: '4px 10px', borderRadius: '999px', fontWeight: 700 }}>GAME TODAY</span>}
                    </div>
                  </div>
                  <span style={{ fontSize: '44px', fontWeight: 900, color: p.color }}>{p.health.score}</span>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '12px', flexShrink: 0 }}>
                  {[
                    { l: 'LBS', v: String(p.health.weight), c: false },
                    { l: 'CHG', v: String(p.health.change), c: true },
                    { l: 'BF', v: p.health.bf + '%', c: false },
                    { l: 'MUS', v: p.health.muscle + '%', c: false }
                  ].map((s, i) => (
                    <div key={i} style={{ ...styles.glassInner, padding: '10px', textAlign: 'center' }}>
                      <div style={{ fontSize: '18px', fontWeight: 700, color: s.c ? (parseFloat(s.v) < 0 ? '#4ade80' : '#fb923c') : 'white' }}>
                        {s.c && parseFloat(s.v) > 0 ? '+' : ''}{s.v}
                      </div>
                      <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>{s.l}</div>
                    </div>
                  ))}
                </div>

                {/* Goals */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {p.goals.map((g, j) => (
                    <div key={j}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', marginBottom: '6px' }}>
                        <span style={{ color: 'rgba(255,255,255,0.6)' }}>{g.star && '★ '}{g.title}</span>
                        <span style={{ fontWeight: 700, color: g.pct >= 90 ? '#22c55e' : p.color }}>{g.pct}%</span>
                      </div>
                      <div style={{ height: '24px', borderRadius: '12px', backgroundColor: 'rgba(0,0,0,0.3)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', borderRadius: '12px', width: `${g.pct}%`, background: g.pct >= 90 ? 'linear-gradient(90deg, #16a34a, #4ade80)' : `linear-gradient(90deg, ${p.color}aa, ${p.color})` }}></div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Game */}
                {p.game && p.game.days > 0 && (
                  <div style={{ ...styles.glassInner, padding: '12px', marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
                    <span style={{ fontSize: '18px' }}>⚾ vs {p.game.vs}</span>
                    <span style={{ fontSize: '28px', fontWeight: 900, color: p.color }}>{p.game.days}d</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pulse animation for live indicator */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  )
}
