"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { GridLayout } from "react-grid-layout"
import "react-grid-layout/css/styles.css"

type Layout = { i: string; x: number; y: number; w: number; h: number; minW?: number; minH?: number }

// Widget components
import WeatherWidget from "@/components/widgets/WeatherWidget"
import CountdownsWidget from "@/components/widgets/CountdownsWidget"
import GroceriesWidget from "@/components/widgets/GroceriesWidget"
import QuoteWidget from "@/components/widgets/QuoteWidget"
import TodayWidget from "@/components/widgets/TodayWidget"
import TomorrowWidget from "@/components/widgets/TomorrowWidget"
import WeekWidget from "@/components/widgets/WeekWidget"
import MonthWidget from "@/components/widgets/MonthWidget"
import FamilyCardWidget from "@/components/widgets/FamilyCardWidget"
import ClockWidget from "@/components/widgets/ClockWidget"

import {
  WeatherData, CalendarEvent, GroceryItem, Goal, FamilyMember,
  Countdown, EventDisplay, WeekDay, MonthDay,
  toLocalDateStr, eventIsOnDate, getCalendarColor, getUserFromCalendar,
  formatEventTime, formatShortTime, getEventIcon, getDaysUntil,
} from "@/components/widgets/widget-styles"

// Width measurement for the grid

// ═══════════════════════════════════════════════════════════════════════════════
// STATIC DATA
// ═══════════════════════════════════════════════════════════════════════════════

const COUNTDOWN_DATES = [
  { icon: '🌴', title: 'Spring Break', date: '2026-03-25', color: '#22c55e' },
  { icon: '⚾', title: 'MLB Opening', date: '2026-03-26', color: '#3b82f6' },
  { icon: '🏈', title: 'Summer Camp', date: '2026-06-08', color: '#a855f7' },
]

function buildDemoEvents(): CalendarEvent[] {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  function dayOffset(offset: number, hour: number, min: number): string {
    const d = new Date(today)
    d.setDate(d.getDate() + offset)
    d.setHours(hour, min, 0, 0)
    return d.toISOString().slice(0, 19)
  }
  const dow = today.getDay()
  const daysToMon = dow === 0 ? 1 : dow === 1 ? 0 : 8 - dow
  return [
    { id: 'demo-meeting', title: 'Team Standup', start: dayOffset(0, 9, 0), end: dayOffset(0, 9, 30), calendar: 'Nate', color: '#3b82f6' },
    { id: 'demo-practice-today', title: 'Baseball Practice', start: dayOffset(0, 16, 0), end: dayOffset(0, 18, 0), calendar: 'Dalton', color: '#ef4444' },
    { id: 'demo-dentist', title: 'Dentist Appt', start: dayOffset(1, 10, 0), end: dayOffset(1, 11, 0), calendar: 'Mason', color: '#f97316' },
    { id: 'demo-workout', title: 'Gym', start: dayOffset(1, 6, 0), end: dayOffset(1, 7, 0), calendar: 'Nate', color: '#3b82f6' },
    { id: 'demo-work-mon', title: 'Work', start: dayOffset(daysToMon, 9, 0), end: dayOffset(daysToMon, 17, 0), calendar: 'Nate', color: '#3b82f6' },
    { id: 'demo-work-tue', title: 'Work', start: dayOffset(daysToMon + 1, 9, 0), end: dayOffset(daysToMon + 1, 17, 0), calendar: 'Nate', color: '#3b82f6' },
    { id: 'demo-work-wed', title: 'Work', start: dayOffset(daysToMon + 2, 9, 0), end: dayOffset(daysToMon + 2, 17, 0), calendar: 'Nate', color: '#3b82f6' },
    { id: 'demo-game-sat', title: 'vs Eagles', start: dayOffset((6 - dow + 7) % 7 || 7, 10, 0), end: dayOffset((6 - dow + 7) % 7 || 7, 13, 0), calendar: 'Dalton', color: '#ef4444' },
    { id: 'demo-mason-flight', title: 'SLC → PHX', start: dayOffset(daysToMon + 2, 15, 30), end: dayOffset(daysToMon + 2, 17, 30), location: 'Salt Lake City Airport', calendar: 'Mason', color: '#f97316' },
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
// GRID LAYOUT CONFIG
// ═══════════════════════════════════════════════════════════════════════════════

const STORAGE_KEY = 'tv-grid-layout'

// 12-column grid default layout
const DEFAULT_LAYOUT: Layout[] = [
  // Left column (cols 0-2)
  { i: 'clock',       x: 0, y: 0, w: 3, h: 2, minW: 2, minH: 1 },
  { i: 'weather',     x: 0, y: 2, w: 3, h: 5, minW: 2, minH: 3 },
  { i: 'countdowns',  x: 0, y: 7, w: 3, h: 4, minW: 2, minH: 2 },
  { i: 'groceries',   x: 0, y: 11, w: 3, h: 4, minW: 2, minH: 3 },
  { i: 'quote',       x: 0, y: 15, w: 3, h: 3, minW: 2, minH: 2 },

  // Center area (cols 3-8)
  { i: 'today',       x: 3, y: 0, w: 3, h: 5, minW: 2, minH: 3 },
  { i: 'tomorrow',    x: 6, y: 0, w: 3, h: 5, minW: 2, minH: 3 },
  { i: 'week',        x: 3, y: 5, w: 6, h: 5, minW: 4, minH: 3 },
  { i: 'month',       x: 3, y: 10, w: 6, h: 8, minW: 4, minH: 5 },

  // Right column (cols 9-11)
  { i: 'family-nate',   x: 9, y: 0, w: 3, h: 6, minW: 2, minH: 4 },
  { i: 'family-dalton', x: 9, y: 6, w: 3, h: 6, minW: 2, minH: 4 },
  { i: 'family-mason',  x: 9, y: 12, w: 3, h: 6, minW: 2, minH: 4 },
]

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════════

export default function TVGridPage() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [events, setEvents] = useState<CalendarEvent[]>(DEMO_EVENTS)
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>([])
  const [family, setFamily] = useState<FamilyMember[]>(FAMILY_DATA)
  const [editMode, setEditMode] = useState(false)
  const [hiddenWidgets, setHiddenWidgets] = useState<Set<string>>(new Set())
  const [layouts, setLayouts] = useState<{ lg: Layout[] }>({ lg: DEFAULT_LAYOUT })
  const [mounted, setMounted] = useState(false)
  const [containerWidth, setContainerWidth] = useState(1200)
  const containerRef = useRef<HTMLDivElement>(null)

  // Measure container width
  useEffect(() => {
    const measure = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth - 16) // minus padding
      }
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  // Load saved layout
  useEffect(() => {
    setMounted(true)
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.layouts) setLayouts(parsed.layouts)
        if (parsed.hidden) setHiddenWidgets(new Set(parsed.hidden))
      }
    } catch (e) {
      console.error('Failed to load layout:', e)
    }
  }, [])

  // Save layout changes
  const saveLayout = useCallback((newLayouts: { lg: Layout[] }, hidden?: Set<string>) => {
    setLayouts(newLayouts)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        layouts: newLayouts,
        hidden: Array.from(hidden || hiddenWidgets),
      }))
    } catch (e) {
      console.error('Failed to save layout:', e)
    }
  }, [hiddenWidgets])

  const handleLayoutChange = useCallback((newLayout: Layout[]) => {
    const newLayouts = { lg: newLayout }
    saveLayout(newLayouts)
  }, [saveLayout])

  const resetLayout = () => {
    setLayouts({ lg: DEFAULT_LAYOUT })
    setHiddenWidgets(new Set())
    localStorage.removeItem(STORAGE_KEY)
  }

  const hideWidget = (id: string) => {
    const newHidden = new Set(hiddenWidgets)
    newHidden.add(id)
    setHiddenWidgets(newHidden)
    saveLayout(layouts, newHidden)
  }

  const showWidget = (id: string) => {
    const newHidden = new Set(hiddenWidgets)
    newHidden.delete(id)
    setHiddenWidgets(newHidden)
    saveLayout(layouts, newHidden)
  }

  // Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Data fetching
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
          id: e.id, title: e.title, start: e.start_time,
          end: e.end_time || e.start_time, location: e.location || undefined,
          calendar: e.calendar_name || 'Family', color: e.color || '#22c55e',
        }))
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
  const todayEvents: EventDisplay[] = events
    .filter(e => eventIsOnDate(e.start, todayStr))
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, 3)
    .map(e => ({
      time: formatEventTime(e.start), title: e.title, icon: getEventIcon(e.title),
      color: getCalendarColor(e.calendar), initial: getUserFromCalendar(e.calendar),
      live: new Date(e.start) <= currentTime && new Date(e.end) > currentTime,
    }))

  const tomorrow = new Date(currentTime)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const tomorrowStr = toLocalDateStr(tomorrow)
  const tomorrowEvents: EventDisplay[] = events
    .filter(e => eventIsOnDate(e.start, tomorrowStr))
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, 3)
    .map(e => ({
      time: formatEventTime(e.start), title: e.title, icon: getEventIcon(e.title),
      color: getCalendarColor(e.calendar), initial: getUserFromCalendar(e.calendar),
    }))

  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
  const week: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(currentTime)
    d.setDate(d.getDate() + i)
    const dateStr = toLocalDateStr(d)
    return {
      d: dayNames[d.getDay()], n: d.getDate(), today: i === 0,
      events: events
        .filter(e => eventIsOnDate(e.start, dateStr))
        .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
        .slice(0, 3)
        .map(e => ({ time: formatShortTime(e.start), t: e.title, c: getCalendarColor(e.calendar), icon: getEventIcon(e.title) })),
    }
  })

  const calStart = new Date(currentTime)
  calStart.setDate(calStart.getDate() - calStart.getDay())
  calStart.setHours(0, 0, 0, 0)
  const monthDays: MonthDay[] = Array.from({ length: 28 }, (_, i) => {
    const d = new Date(calStart)
    d.setDate(calStart.getDate() + i)
    const dateStr = toLocalDateStr(d)
    return {
      num: d.getDate(),
      isToday: d.toDateString() === currentTime.toDateString(),
      events: events
        .filter(e => eventIsOnDate(e.start, dateStr))
        .slice(0, 3)
        .map(e => ({ time: formatShortTime(e.start), t: e.title.length > 16 ? e.title.substring(0, 14) + '…' : e.title, c: getCalendarColor(e.calendar), icon: getEventIcon(e.title) })) || undefined,
    }
  }).map(d => ({ ...d, events: d.events && d.events.length > 0 ? d.events : undefined }))

  const groceries = groceryItems.filter(i => !i.is_checked).map(i => i.name)
  const groceryDisplay = groceries.length > 0 ? groceries.slice(0, 6) : ['Milk', 'Eggs', 'Bread', 'Bananas', 'Chicken', 'Gatorade']

  const countdowns: Countdown[] = COUNTDOWN_DATES.map(c => ({
    icon: c.icon, title: c.title, days: getDaysUntil(c.date), color: c.color,
  })).filter(c => c.days >= 0)

  const liveEvent = todayEvents.find(e => e.live)
  const nextEvent = todayEvents.length > 0 ? todayEvents[0] : null

  // Widget definitions
  const allWidgets: Record<string, { label: string; render: () => React.ReactNode }> = {
    'clock':         { label: 'Clock',          render: () => <ClockWidget currentTime={currentTime} liveEvent={liveEvent ? { title: liveEvent.title } : null} nextEvent={nextEvent ? { title: nextEvent.title, time: nextEvent.time } : null} /> },
    'weather':       { label: 'Weather',        render: () => <WeatherWidget weather={weather} /> },
    'countdowns':    { label: 'Countdowns',     render: () => <CountdownsWidget countdowns={countdowns} /> },
    'groceries':     { label: 'Groceries',      render: () => <GroceriesWidget items={groceryDisplay} count={groceries.length > 0 ? groceries.length : groceryDisplay.length} /> },
    'quote':         { label: 'Quote',          render: () => <QuoteWidget /> },
    'today':         { label: 'Today',          render: () => <TodayWidget events={todayEvents} /> },
    'tomorrow':      { label: 'Tomorrow',       render: () => <TomorrowWidget events={tomorrowEvents} /> },
    'week':          { label: 'This Week',      render: () => <WeekWidget week={week} /> },
    'month':         { label: 'Monthly',        render: () => <MonthWidget monthDays={monthDays} /> },
    'family-nate':   { label: 'Nate',           render: () => <FamilyCardWidget member={family[0]} /> },
    'family-dalton': { label: 'Dalton',         render: () => <FamilyCardWidget member={family[1]} /> },
    'family-mason':  { label: 'Mason',          render: () => <FamilyCardWidget member={family[2]} /> },
  }

  const visibleWidgets = Object.keys(allWidgets).filter(id => !hiddenWidgets.has(id))
  const hiddenList = Object.keys(allWidgets).filter(id => hiddenWidgets.has(id))

  if (!mounted) return <div style={{ height: '100vh', backgroundColor: '#08080c' }} />

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#08080c',
      color: 'white',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background orbs */}
      <div style={{ position: 'absolute', width: '600px', height: '600px', borderRadius: '50%', backgroundColor: 'rgba(147, 51, 234, 0.25)', filter: 'blur(128px)', top: '-200px', left: '-200px' }} />
      <div style={{ position: 'absolute', width: '500px', height: '500px', borderRadius: '50%', backgroundColor: 'rgba(59, 130, 246, 0.2)', filter: 'blur(128px)', bottom: '-150px', right: '-100px' }} />
      <div style={{ position: 'absolute', width: '300px', height: '300px', borderRadius: '50%', backgroundColor: 'rgba(249, 115, 22, 0.15)', filter: 'blur(100px)', top: '30%', right: '25%' }} />

      {/* Edit mode toggle */}
      <button
        onClick={() => setEditMode(!editMode)}
        style={{
          position: 'fixed', top: '16px', right: '16px', zIndex: 1000,
          padding: '10px 20px', borderRadius: '12px', border: 'none', cursor: 'pointer',
          backgroundColor: editMode ? '#3b82f6' : 'rgba(255,255,255,0.1)',
          color: 'white', fontSize: '14px', fontWeight: 600,
          backdropFilter: 'blur(12px)',
          transition: 'all 0.2s',
        }}
      >
        {editMode ? '✓ Done Editing' : '✏️ Edit Layout'}
      </button>

      {/* Edit mode toolbar */}
      {editMode && (
        <div style={{
          position: 'fixed', top: '16px', right: '160px', zIndex: 1000,
          display: 'flex', gap: '8px', alignItems: 'center',
        }}>
          <button
            onClick={resetLayout}
            style={{
              padding: '10px 16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.2)',
              cursor: 'pointer', backgroundColor: 'rgba(255,255,255,0.05)', color: 'white',
              fontSize: '14px', fontWeight: 600, backdropFilter: 'blur(12px)',
            }}
          >
            ↺ Reset
          </button>
          {hiddenList.length > 0 && (
            <div style={{ display: 'flex', gap: '6px', marginLeft: '8px' }}>
              {hiddenList.map(id => (
                <button
                  key={id}
                  onClick={() => showWidget(id)}
                  style={{
                    padding: '8px 14px', borderRadius: '10px', border: '1px solid rgba(74,222,128,0.3)',
                    cursor: 'pointer', backgroundColor: 'rgba(74,222,128,0.1)', color: '#4ade80',
                    fontSize: '13px', fontWeight: 600,
                  }}
                >
                  + {allWidgets[id].label}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Grid */}
      <div ref={containerRef} style={{ position: 'relative', zIndex: 10, padding: '8px' }}>
        <GridLayout
          className="layout"
          layout={layouts.lg}
          cols={12}
          rowHeight={50}
          width={containerWidth}
          isDraggable={editMode}
          isResizable={editMode}
          onLayoutChange={handleLayoutChange}
          compactType="vertical"
          margin={[12, 12]}
          containerPadding={[8, 8]}
          draggableHandle=".widget-drag-handle"
        >
          {visibleWidgets.map(id => (
            <div key={id} style={{ position: 'relative' }}>
              {/* Edit mode overlay */}
              {editMode && (
                <>
                  {/* Drag handle */}
                  <div
                    className="widget-drag-handle"
                    style={{
                      position: 'absolute', top: 0, left: 0, right: 0, height: '28px',
                      backgroundColor: 'rgba(59,130,246,0.15)', borderTopLeftRadius: '24px', borderTopRightRadius: '24px',
                      cursor: 'grab', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      zIndex: 20, borderBottom: '1px solid rgba(59,130,246,0.3)',
                    }}
                  >
                    <span style={{ fontSize: '16px', color: 'rgba(59,130,246,0.6)', letterSpacing: '3px' }}>⋮⋮⋮</span>
                  </div>
                  {/* Hide button */}
                  <button
                    onClick={(e) => { e.stopPropagation(); hideWidget(id) }}
                    style={{
                      position: 'absolute', top: '4px', right: '8px', zIndex: 30,
                      width: '22px', height: '22px', borderRadius: '50%',
                      backgroundColor: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)',
                      color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '12px', fontWeight: 700, lineHeight: 1,
                    }}
                  >
                    ×
                  </button>
                  {/* Edit border */}
                  <div style={{
                    position: 'absolute', inset: 0, borderRadius: '24px',
                    border: '2px dashed rgba(59,130,246,0.3)', pointerEvents: 'none', zIndex: 15,
                  }} />
                </>
              )}
              {/* Widget content */}
              <div style={{ height: '100%', paddingTop: editMode ? '28px' : 0, boxSizing: 'border-box' }}>
                {allWidgets[id].render()}
              </div>
            </div>
          ))}
        </GridLayout>
      </div>

      {/* Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .react-grid-item.react-grid-placeholder {
          background: rgba(59, 130, 246, 0.2) !important;
          border: 2px dashed rgba(59, 130, 246, 0.5) !important;
          border-radius: 24px !important;
        }
        .react-grid-item > .react-resizable-handle::after {
          border-right-color: rgba(59, 130, 246, 0.5) !important;
          border-bottom-color: rgba(59, 130, 246, 0.5) !important;
        }
      `}</style>
    </div>
  )
}
