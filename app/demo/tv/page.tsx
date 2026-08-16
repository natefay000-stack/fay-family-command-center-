"use client"

import { useState, useEffect, useCallback } from "react"
import RadarMap from "./RadarMap"

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

interface WeatherData {
  location: string
  current: { temp: number; condition: string; icon: string; high: number; low: number; feelsLike?: number; windMph?: number; windDir?: number; isDay?: boolean }
  sunrise?: string
  sunset?: string
  daily?: Array<{ date: string; high: number; low: number; icon: string; precipPct: number }>
  hourly: Array<{ time: string; temp: number; icon: string; precipPct?: number }>
}

interface AqiData { aqi: number | null; pollutant?: string; label?: string; color?: string; configured?: boolean }

interface SportItem {
  id: string; team: string
  status: 'live' | 'upcoming' | 'final' | 'idle'
  opponent?: string; homeAway?: 'home' | 'away'
  startISO?: string; scoreUs?: number; scoreThem?: number
  result?: 'W' | 'L' | 'T'; detail?: string
}

interface CalendarEvent {
  id: string; title: string; start: string; end: string
  location?: string; calendar: string; color: string
}

interface FamilyConfig {
  name: string; initial: string; accent: string; weight: number; calendarKeys: string[]
}

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

const toDateStr = (d: Date) => `${d.getFullYear()}-${(d.getMonth()+1).toString().padStart(2,'0')}-${d.getDate().toString().padStart(2,'0')}`

const onDate = (start: string, ds: string) => start.includes('T') ? start.split('T')[0] === ds : start.startsWith(ds)

const calColor = (cal: string) => {
  const c = cal.toLowerCase()
  if (c.includes('dalton')) return '#e85d5d'
  if (c.includes('mason')) return '#e8953c'
  if (c.includes('nate')) return '#5b9bf5'
  return '#4bbe8a'
}

const fmtTime = (s: string) => {
  if (!s.includes('T')) return 'ALL DAY'
  const d = new Date(s), h = d.getHours(), m = d.getMinutes()
  const hr = h % 12 || 12, ap = h >= 12 ? 'PM' : 'AM'
  return m ? `${hr}:${m.toString().padStart(2,'0')} ${ap}` : `${hr} ${ap}`
}

const fmtShort = (s: string) => {
  if (!s.includes('T')) return ''
  const d = new Date(s), h = d.getHours(), m = d.getMinutes()
  const hr = h % 12 || 12, ap = h >= 12 ? 'p' : 'a'
  return m ? `${hr}:${m.toString().padStart(2,'0')}${ap}` : `${hr}${ap}`
}

const evIcon = (title: string, cal?: string) => {
  const t = title.toLowerCase(), c = (cal||'').toLowerCase()
  if (c.includes('baseball') || t.includes('tournament') || t.includes('vs ') || t.includes('@ ')) return '⚾'
  if (t.includes('practice') || t.includes('training')) return '💪'
  if (t.includes('no school')) return '🏫'
  if (t.includes('flight') || t.includes('airport')) return '✈️'
  if (t.includes('doctor') || t.includes('dentist')) return '🏥'
  if (t.includes('dinner') || t.includes('lunch')) return '🍽️'
  if (t.includes('gym') || t.includes('lift')) return '🏋️'
  if (t.includes('golf')) return '⛳'
  if (t.includes('camp')) return '🏕️'
  return '📅'
}

const relDate = (s: string, today: string) => {
  const ed = s.includes('T') ? s.split('T')[0] : s
  if (ed === today) return 'Today'
  // Use noon to avoid UTC midnight → previous-day-in-local-timezone bug
  const diff = Math.round((new Date(ed + 'T12:00:00').getTime() - new Date(today + 'T12:00:00').getTime()) / 86400000)
  if (diff === 1) return 'Tmrw'
  if (diff < 7) return new Date(ed + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short' })
  return new Date(ed + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const isGame = (t: string, c: string) => {
  const tl = t.toLowerCase(), cl = c.toLowerCase()
  return tl.includes('vs ') || tl.includes('@ ') || tl.includes('tournament') || (cl.includes('baseball') && !tl.includes('practice'))
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONFIG
// ═══════════════════════════════════════════════════════════════════════════════

const FAMILY: FamilyConfig[] = [
  { name: 'Nate',   initial: 'N', accent: '#5b9bf5', weight: 220, calendarKeys: ['nate'] },
  { name: 'Dalton', initial: 'D', accent: '#e85d5d', weight: 185, calendarKeys: ['dalton'] },
  { name: 'Mason',  initial: 'M', accent: '#e8953c', weight: 150, calendarKeys: ['mason'] },
]

// Venue lookup — opponent or practice token → address. Used when calendar event has no location.
// Keys are matched case-insensitively against the event title.
const HOME_VENUE = 'Mountain Ridge High School, 14333 S Mountain Ridge Dr, Herriman, UT 84096'

const VENUES: Record<string, string> = {
  'bingham':       'Bingham High School, 2160 W 10400 S, South Jordan, UT 84095',
  'cedar valley':  'Cedar Valley High School, 8855 N Aviator Ave, Eagle Mountain, UT 84005',
}

function resolveLocation(e: { title: string; location?: string }): string | undefined {
  // Baseball convention: "vs X" = home (Mountain Ridge HS), "@ X" = at opponent's school
  const home = /^vs /i.test(e.title)
  const away = /^@ /i.test(e.title)
  if (home) return HOME_VENUE
  if (away) {
    const m = e.title.match(/^@ (.+?)\*?$/i)
    if (m) {
      const opponent = m[1].trim().toLowerCase()
      for (const key of Object.keys(VENUES)) {
        if (opponent.includes(key)) return VENUES[key]
      }
    }
    return e.location || undefined
  }
  return e.location || undefined
}

// Colors
const BG = '#181a20'
const CARD = '#1e2028'
const CARD_BORDER = '#282a33'
const SUBTLE = '#2a2d38'
const TEXT = '#e8e9ed'
const TEXT2 = '#9ba1b0'
const TEXT3 = '#5c6173'
const TODAY_BG = '#1a3a2a'
const TODAY_BORDER = '#2d6b45'
const TODAY_TEXT = '#5ee89d'

// ═══════════════════════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════

export default function TVPage() {
  const [now, setNow] = useState(new Date())
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [aqi, setAqi] = useState<AqiData | null>(null)
  const [sports, setSports] = useState<SportItem[]>([])
  const [driveMinutes, setDriveMinutes] = useState<number | null>(null)
  const [radarTick, setRadarTick] = useState(0)
  const [alerts, setAlerts] = useState<Array<{ id: string; event: string; severity: string; headline: string; expires: string }>>([])
  const [schoolEvents, setSchoolEvents] = useState<Array<{ title: string; date: string; allDay: boolean }>>([])
  const [dodgers, setDodgers] = useState<{ team: string; teamName: string; recent: Array<{ opponent: string; homeAway: string; scoreUs: number; scoreThem: number; result: string; status: string; date: string; wp?: string; lp?: string; sv?: string | null }>; todayGame: { opponent: string; homeAway: string; scoreUs: number; scoreThem: number; status: string; detail: string; date: string } | null; nextGame: { opponent: string; homeAway: string; scoreUs: number; scoreThem: number; status: string; detail: string; date: string } | null } | null>(null)

  useEffect(() => { const t = setInterval(() => setRadarTick(x => x + 1), 5*60*1000); return () => clearInterval(t) }, [])

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t) }, [])

  const fetchWeather = useCallback(async () => {
    try { const r = await fetch('/api/weather'); if (r.ok) setWeather(await r.json()) } catch {}
  }, [])

  const fetchEvents = useCallback(async () => {
    try {
      const r = await fetch('/api/google-calendar')
      if (r.ok) {
        const d = await r.json()
        setEvents((Array.isArray(d) ? d : []).map((e: any) => ({
          id: e.id, title: e.title, start: e.start_time,
          end: e.end_time || e.start_time, location: e.location || undefined,
          calendar: e.calendar_name || 'Family', color: e.color || '#4bbe8a',
        })))
      }
    } catch {}
  }, [])

  const fetchAqi = useCallback(async () => {
    try { const r = await fetch('/api/aqi'); if (r.ok) setAqi(await r.json()) } catch {}
  }, [])

  const fetchSports = useCallback(async () => {
    try {
      const r = await fetch('/api/local-sports')
      if (r.ok) { const d = await r.json(); setSports(d.items || []) }
    } catch {}
  }, [])

  const fetchAlerts = useCallback(async () => {
    try {
      const r = await fetch('/api/nws-alerts')
      if (r.ok) { const d = await r.json(); setAlerts(d.alerts || []) }
    } catch {}
  }, [])

  const fetchSchool = useCallback(async () => {
    try {
      const r = await fetch('/api/school-calendar')
      if (r.ok) { const d = await r.json(); setSchoolEvents(d.events || []) }
    } catch {}
  }, [])

  const fetchDodgers = useCallback(async () => {
    try {
      const r = await fetch('/api/mlb?action=recap')
      if (r.ok) { setDodgers(await r.json()) }
    } catch {}
  }, [])

  useEffect(() => {
    fetchWeather(); fetchEvents(); fetchAqi(); fetchSports(); fetchAlerts(); fetchSchool(); fetchDodgers()
    const a = setInterval(fetchWeather, 30*60*1000)
    const b = setInterval(fetchEvents, 5*60*1000)
    const c = setInterval(fetchAqi, 30*60*1000)
    const d = setInterval(fetchSports, 5*60*1000)
    const e = setInterval(fetchAlerts, 10*60*1000)
    const f = setInterval(fetchSchool, 60*60*1000)
    const g = setInterval(fetchDodgers, 2*60*1000) // 2min for live scores
    return () => { [a,b,c,d,e,f,g].forEach(clearInterval) }
  }, [fetchWeather, fetchEvents, fetchAqi, fetchSports, fetchAlerts, fetchSchool, fetchDodgers])

  // ─── Derived ───
  const todayStr = toDateStr(now)
  const tmrw = new Date(now); tmrw.setDate(tmrw.getDate() + 1)
  const tmrwStr = toDateStr(tmrw)
  const days = ['SUN','MON','TUE','WED','THU','FRI','SAT']

  // Herriman trash: every Wednesday. Recycle: every other Wednesday.
  // RECYCLE_ANCHOR = a Wednesday on which recycle was picked up. Adjust if wrong.
  const trashInfo = (() => {
    const RECYCLE_ANCHOR = new Date('2026-04-29T00:00:00')
    for (const off of [0, 1]) {
      const d = new Date(now); d.setHours(0,0,0,0); d.setDate(d.getDate() + off)
      if (d.getDay() === 3) {
        const weeks = Math.round((d.getTime() - RECYCLE_ANCHOR.getTime()) / (7*24*3600*1000))
        return { when: off === 0 ? 'today' : 'tomorrow', recycle: weeks % 2 === 0 }
      }
    }
    return null
  })()

  const allEvents: CalendarEvent[] = [
    ...events,
    ...schoolEvents.map((s, i) => ({
      id: `school-${i}-${s.date}`,
      title: `🎒 ${s.title}`,
      start: s.date,
      end: s.date,
      calendar: 'School',
      color: '#a78bfa',
    })),
  ]

  const eventsOn = (ds: string, max: number) => allEvents
    .filter(e => onDate(e.start, ds))
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, max)

  const todayEvts = eventsOn(todayStr, 4)
  const tmrwEvts = eventsOn(tmrwStr, 4)

  const weekStart = new Date(now)
  weekStart.setDate(weekStart.getDate() - weekStart.getDay()) // back to Sunday
  weekStart.setHours(0,0,0,0)
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart); d.setDate(weekStart.getDate() + i)
    return { day: days[d.getDay()], num: d.getDate(), today: d.toDateString() === now.toDateString(), dateStr: toDateStr(d), events: eventsOn(toDateStr(d), 10) }
  })

  // Time grid config: 8AM to 9PM (13 hours)
  const GRID_START = 8, GRID_END = 21, GRID_HOURS = GRID_END - GRID_START
  const timeLabels = [8, 10, 12, 14, 16, 18, 20]

  const nextWeekStart = new Date(weekStart)
  nextWeekStart.setDate(nextWeekStart.getDate() + 7) // start from next Sunday
  const month = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(nextWeekStart); d.setDate(nextWeekStart.getDate() + i)
    const evts = eventsOn(toDateStr(d), 3)
    return { num: d.getDate(), today: d.toDateString() === now.toDateString(), events: evts }
  })

  const allNames = FAMILY.map(f => f.name.toLowerCase())
  const matchesPerson = (e: CalendarEvent, keys: string[]) => {
    const cal = e.calendar.toLowerCase(), title = e.title.toLowerCase()
    const calMatch = keys.some(k => cal.includes(k))
    const titleMatch = keys.some(k => title.includes(k))
    // If calendar matches, only include if title doesn't mention a DIFFERENT family member
    if (calMatch) {
      const otherNames = allNames.filter(n => !keys.includes(n))
      if (otherNames.some(n => title.includes(n))) return false
      return true
    }
    // If title mentions this person (event on another calendar), include it
    return titleMatch
  }

  const personEvts = (keys: string[]) => events
    .filter(e => matchesPerson(e, keys))
    .filter(e => (e.start.includes('T') ? e.start.split('T')[0] : e.start) >= todayStr)
    .sort((a,b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    .slice(0, 5)

  const nextGame = (keys: string[]) => events
    .filter(e => matchesPerson(e, keys))
    .filter(e => (e.start.includes('T') ? e.start.split('T')[0] : e.start) >= todayStr && isGame(e.title, e.calendar))
    .sort((a,b) => new Date(a.start).getTime() - new Date(b.start).getTime())[0] || null

  const liveEvt = todayEvts.find(e => e.start.includes('T') && new Date(e.start) <= now && new Date(e.end) > now)
  const nextEvt = todayEvts[0] || null

  // On-deck: next timed event across the whole calendar (not just today)
  const onDeck = events
    .filter(e => e.start.includes('T') && new Date(e.start) > now)
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())[0] || null

  // Fetch drive time when on-deck has a resolvable location
  const onDeckLoc = onDeck ? resolveLocation(onDeck) : undefined
  useEffect(() => {
    if (!onDeckLoc) { setDriveMinutes(null); return }
    let cancelled = false
    fetch(`/api/drive-time?to=${encodeURIComponent(onDeckLoc)}`)
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (!cancelled && d) setDriveMinutes(d.minutes) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [onDeck?.id, onDeckLoc])

  const onDeckCountdown = (() => {
    if (!onDeck) return ''
    const ms = new Date(onDeck.start).getTime() - now.getTime()
    const totalMin = Math.max(0, Math.round(ms / 60000))
    const days = Math.floor(totalMin / 1440)
    const hrs = Math.floor((totalMin % 1440) / 60)
    const mins = totalMin % 60
    if (days > 0) return `in ${days}d ${hrs}h`
    if (hrs > 0) return `in ${hrs}h ${mins}m`
    return `in ${mins}m`
  })()

  const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  // ─── Render helpers ───
  const EventRow = ({ e, showLive }: { e: CalendarEvent; showLive?: boolean }) => {
    const live = showLive && e.start.includes('T') && new Date(e.start) <= now && new Date(e.end) > now
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ width: '52px', textAlign: 'right', fontSize: '18px', fontWeight: 500, color: TEXT2, flexShrink: 0, whiteSpace: 'nowrap' }}>{fmtTime(e.start)}</span>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 10px', backgroundColor: SUBTLE, borderRadius: '6px', borderLeft: `3px solid ${calColor(e.calendar)}` }}>
          <span style={{ fontSize: '20px' }}>{evIcon(e.title, e.calendar)}</span>
          <span style={{ fontSize: '20px', fontWeight: 500, color: TEXT }}>{e.title}</span>
          {live && <span style={{ marginLeft: 'auto', fontSize: '14px', fontWeight: 700, color: '#f87171', backgroundColor: 'rgba(248,113,113,0.12)', padding: '2px 6px', borderRadius: '3px', letterSpacing: '1px' }}>LIVE</span>}
        </div>
      </div>
    )
  }

  return (
    <div style={{ height: '100vh', width: '100vw', backgroundColor: BG, color: TEXT, fontFamily: '"Fira Sans Condensed", sans-serif', overflow: 'hidden' }}>
      <div style={{
        height: `${100/1.73}vh`, width: `${100/1.73}vw`, padding: '14px 18px',
        display: 'flex', flexDirection: 'column', boxSizing: 'border-box',
        transform: 'scale(1.73)', transformOrigin: 'top left', overflow: 'hidden',
      }}>

        {/* ═══ NWS SEVERE WEATHER BANNER ═══ */}
        {alerts.length > 0 && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            background: alerts[0].severity === 'Extreme' || alerts[0].severity === 'Severe'
              ? 'linear-gradient(90deg, #7f1d1d, #b91c1c)'
              : 'linear-gradient(90deg, #78350f, #c2410c)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '8px', padding: '8px 14px', marginBottom: '8px', flexShrink: 0,
          }}>
            <span style={{ fontSize: '22px' }}>⚠️</span>
            <span style={{ fontSize: '14px', fontWeight: 800, color: '#fef2f2', letterSpacing: '1px', textTransform: 'uppercase' }}>
              {alerts[0].event}
            </span>
            <span style={{ fontSize: '16px', color: '#fee2e2', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {alerts[0].headline}
            </span>
            {alerts.length > 1 && (
              <span style={{ fontSize: '13px', color: '#fecaca', fontWeight: 700 }}>+{alerts.length - 1} more</span>
            )}
          </div>
        )}

        {/* ═══ HEADER ═══ */}
        <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, #4ade80, #22c55e)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#0a0a0a', fontWeight: 800, fontSize: '24px' }}>F</span>
            </div>
            <span style={{ fontSize: '26px', fontWeight: 600, color: TEXT }}>Fay Family</span>
            <span style={{ width: '1px', height: '16px', backgroundColor: CARD_BORDER, margin: '0 2px' }} />
            <span style={{ fontSize: '20px', color: TEXT3, fontWeight: 400 }}>{dateStr}</span>
            {trashInfo && (
              <span style={{
                marginLeft: '8px', padding: '4px 10px', borderRadius: '999px',
                backgroundColor: 'rgba(74, 222, 128, 0.1)', border: '1px solid rgba(74, 222, 128, 0.3)',
                fontSize: '14px', fontWeight: 600, color: '#86efac', letterSpacing: '0.3px',
              }}>
                🗑️ {trashInfo.recycle ? '+ ♻️' : ''} {trashInfo.when}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {weather && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '30px' }}>{weather.current.icon}</span>
                  <span style={{ fontSize: '36px', fontWeight: 600, color: TEXT }}>{weather.current.temp}°</span>
                  <span style={{ fontSize: '20px', color: TEXT3 }}>H {weather.current.high}° L {weather.current.low}°</span>
                </div>
                <span style={{ width: '1px', height: '20px', backgroundColor: CARD_BORDER }} />
              </>
            )}
            {aqi?.aqi != null && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                  title={`${aqi.label} · ${aqi.pollutant}`}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: aqi.color }} />
                  <span style={{ fontSize: '20px', fontWeight: 600, color: TEXT }}>AQI {aqi.aqi}</span>
                </div>
                <span style={{ width: '1px', height: '20px', backgroundColor: CARD_BORDER }} />
              </>
            )}
            {(liveEvt || nextEvt) && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '5px 12px', borderRadius: '8px', backgroundColor: liveEvt ? 'rgba(248,113,113,0.08)' : CARD, border: `1px solid ${liveEvt ? 'rgba(248,113,113,0.15)' : CARD_BORDER}` }}>
                  <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: liveEvt ? '#f87171' : '#fb923c', boxShadow: `0 0 6px ${liveEvt ? '#f87171' : '#fb923c'}`, animation: 'pulse 2s infinite' }} />
                  <span style={{ fontSize: '20px', fontWeight: 500, color: liveEvt ? '#fca5a5' : TEXT2 }}>
                    {liveEvt ? liveEvt.title : `${nextEvt!.title} · ${fmtTime(nextEvt!.start)}`}
                  </span>
                </div>
                <span style={{ width: '1px', height: '20px', backgroundColor: CARD_BORDER }} />
              </>
            )}
            <span style={{ fontSize: '51px', fontWeight: 300, color: TEXT, letterSpacing: '-1px' }}>{timeStr}</span>
          </div>
        </header>

        {/* ═══ INFO STRIP ═══ */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '8px', flexShrink: 0 }}>

          {/* On-Deck */}
          {onDeck && (
            <div style={{
              flex: 2, display: 'flex', alignItems: 'center', gap: '12px',
              backgroundColor: CARD, border: `1px solid ${CARD_BORDER}`,
              borderLeft: `4px solid ${calColor(onDeck.calendar)}`,
              borderRadius: '10px', padding: '8px 14px', minWidth: 0,
            }}>
              <span style={{ fontSize: '28px' }}>{evIcon(onDeck.title, onDeck.calendar)}</span>
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: TEXT3, letterSpacing: '1px' }}>UP NEXT</span>
                  <span style={{ fontSize: '18px', fontWeight: 700, color: calColor(onDeck.calendar) }}>{onDeckCountdown}</span>
                </div>
                <span style={{ fontSize: '20px', fontWeight: 600, color: TEXT, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {onDeck.title}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '15px', color: TEXT2 }}>
                  <span>{relDate(onDeck.start, todayStr)} · {fmtTime(onDeck.start)}</span>
                  {onDeckLoc && (
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      📍 {onDeckLoc.split(',')[0]}
                    </span>
                  )}
                  {driveMinutes != null && (
                    <span style={{ color: '#fbbf24', fontWeight: 600 }}>🚗 {driveMinutes}m</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Hourly weather — temperature curve */}
          {weather?.hourly && weather.hourly.length > 0 && (() => {
            const hours = weather.hourly.slice(0, 12)
            const temps = hours.map(h => h.temp)
            const min = Math.min(...temps), max = Math.max(...temps)
            const range = Math.max(max - min, 8)
            const W = 600, H = 110, padX = 16, padTop = 22, padBot = 28
            const innerW = W - padX * 2, innerH = H - padTop - padBot
            const xAt = (i: number) => padX + (i / (hours.length - 1)) * innerW
            const yAt = (t: number) => padTop + (1 - (t - min) / range) * innerH
            const tempColor = (t: number) => {
              if (t < 32) return '#60a5fa'
              if (t < 50) return '#7dd3fc'
              if (t < 65) return '#86efac'
              if (t < 78) return '#fde047'
              if (t < 90) return '#fb923c'
              return '#f87171'
            }
            const linePts = hours.map((h, i) => `${xAt(i)},${yAt(h.temp)}`).join(' ')
            const areaPts = `${padX},${H - padBot} ${linePts} ${W - padX},${H - padBot}`
            const fmtTm = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase().replace(' ', '')
            return (
              <div style={{
                flex: 3, position: 'relative',
                backgroundColor: CARD, border: `1px solid ${CARD_BORDER}`,
                borderRadius: '10px', padding: '4px 6px', overflow: 'hidden',
              }}>
                {/* Sunrise / sunset header */}
                {(weather.sunrise || weather.sunset) && (
                  <div style={{
                    position: 'absolute', top: 4, left: 10, right: 10,
                    display: 'flex', justifyContent: 'space-between',
                    fontSize: '12px', color: TEXT3, fontWeight: 600, letterSpacing: '0.5px', zIndex: 2,
                  }}>
                    {weather.sunrise && <span>🌅 {fmtTm(weather.sunrise)}</span>}
                    {weather.current.feelsLike != null && (
                      <span style={{ color: TEXT2 }}>FEELS {weather.current.feelsLike}°</span>
                    )}
                    {weather.current.windMph != null && weather.current.windMph > 0 && (
                      <span>💨 {weather.current.windMph} mph</span>
                    )}
                    {weather.sunset && <span>🌇 {fmtTm(weather.sunset)}</span>}
                  </div>
                )}
                <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: '100%', height: '100%', display: 'block' }}>
                  <defs>
                    <linearGradient id="tempArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={tempColor(max)} stopOpacity="0.45" />
                      <stop offset="100%" stopColor={tempColor(min)} stopOpacity="0.05" />
                    </linearGradient>
                    <linearGradient id="tempLine" x1="0" y1="0" x2="1" y2="0">
                      {hours.map((h, i) => (
                        <stop key={i} offset={`${(i / (hours.length - 1)) * 100}%`} stopColor={tempColor(h.temp)} />
                      ))}
                    </linearGradient>
                  </defs>
                  {/* Precipitation bars */}
                  {hours.map((h, i) => {
                    const p = h.precipPct || 0
                    if (p < 10) return null
                    const barH = (p / 100) * 14
                    const cx = xAt(i)
                    return (
                      <rect key={`p-${i}`} x={cx - 8} y={H - padBot - barH} width="16" height={barH}
                        fill="#60a5fa" opacity="0.35" rx="2" />
                    )
                  })}
                  {/* Area fill */}
                  <polygon points={areaPts} fill="url(#tempArea)" />
                  {/* Curve line */}
                  <polyline points={linePts} fill="none" stroke="url(#tempLine)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
                  {/* Temp dots + labels (every 2nd hour) */}
                  {hours.map((h, i) => {
                    if (i % 2 !== 0) return null
                    const x = xAt(i), y = yAt(h.temp)
                    return (
                      <g key={`t-${i}`}>
                        <circle cx={x} cy={y} r="3" fill={tempColor(h.temp)} stroke="#181a20" strokeWidth="1.5" />
                        <text x={x} y={y - 7} textAnchor="middle" fontSize="13" fontWeight="700" fill={TEXT} fontFamily='"Fira Sans Condensed", sans-serif'>{h.temp}°</text>
                      </g>
                    )
                  })}
                  {/* Hour labels */}
                  {hours.map((h, i) => {
                    if (i % 2 !== 0) return null
                    const x = xAt(i)
                    const lbl = h.time.replace(' ', '').replace(':00', '').toLowerCase()
                    return (
                      <text key={`l-${i}`} x={x} y={H - 10} textAnchor="middle" fontSize="11" fill={TEXT3} fontFamily='"Fira Sans Condensed", sans-serif' fontWeight="600" letterSpacing="0.5">{lbl}</text>
                    )
                  })}
                  {/* Precip percentages above bars */}
                  {hours.map((h, i) => {
                    const p = h.precipPct || 0
                    if (p < 30 || i % 2 !== 0) return null
                    const x = xAt(i)
                    return (
                      <text key={`pp-${i}`} x={x} y={H - padBot + 11} textAnchor="middle" fontSize="10" fontWeight="700" fill="#60a5fa" fontFamily='"Fira Sans Condensed", sans-serif'>{p}%</text>
                    )
                  })}
                </svg>
              </div>
            )
          })()}

          {/* ═══ DODGER STADIUM SCOREBOARD ═══ */}
          {dodgers && (
            <div style={{
              flex: '0 0 520px', display: 'flex', flexDirection: 'column', overflow: 'hidden',
              background: 'linear-gradient(180deg, #003478 0%, #002254 100%)',
              borderRadius: '10px', position: 'relative',
              boxShadow: '0 2px 12px rgba(0,52,120,0.4), inset 0 1px 0 rgba(255,255,255,0.08)',
              border: '1px solid #1a4a8a',
            }}>
              {/* Top accent bar — Dodger red trim like stadium scoreboard */}
              <div style={{ height: '3px', background: 'linear-gradient(90deg, #ef4444 0%, #dc2626 50%, #ef4444 100%)', flexShrink: 0 }} />

              {/* Scoreboard content */}
              <div style={{ display: 'flex', alignItems: 'stretch', flex: 1, padding: '0' }}>

                {/* Team badge — left side */}
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  padding: '6px 12px', flexShrink: 0, borderRight: '1px solid rgba(255,255,255,0.1)',
                  minWidth: '100px',
                }}>
                  <span style={{
                    fontSize: '26px', fontWeight: 800, color: '#fff',
                    fontFamily: '"Georgia", serif', fontStyle: 'italic',
                    textShadow: '0 2px 4px rgba(0,0,0,0.4)',
                    lineHeight: 1,
                  }}>Dodgers</span>
                  <span style={{
                    fontSize: '9px', fontWeight: 700, color: 'rgba(255,255,255,0.4)',
                    letterSpacing: '2.5px', marginTop: '2px',
                  }}>LOS ANGELES</span>
                </div>

                {/* Scoreboard grid — 3 recent games */}
                <div style={{ display: 'flex', alignItems: 'stretch', flex: 1 }}>
                  {dodgers.recent.map((g, i) => {
                    const isWin = g.result === 'W'
                    const dateObj = new Date(g.date)
                    const monthDay = dateObj.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' })
                    return (
                      <div key={i} style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        padding: '4px 2px', flex: 1,
                        borderRight: '1px solid rgba(255,255,255,0.08)',
                        background: isWin ? 'rgba(74,222,128,0.03)' : 'rgba(248,113,113,0.03)',
                      }}>
                        {/* Opponent label */}
                        <span style={{
                          fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.45)',
                          letterSpacing: '0.5px',
                        }}>
                          {g.homeAway === 'away' ? '@' : 'vs'} {g.opponent}
                        </span>
                        {/* Score — LED scoreboard style */}
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '2px', margin: '1px 0' }}>
                          <span style={{
                            fontSize: '24px', fontWeight: 800,
                            color: isWin ? '#4ade80' : '#f87171',
                            fontFamily: '"Fira Sans Condensed", sans-serif',
                            textShadow: isWin ? '0 0 10px rgba(74,222,128,0.5)' : '0 0 10px rgba(248,113,113,0.4)',
                          }}>
                            {g.scoreUs}
                          </span>
                          <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.2)', fontWeight: 300, margin: '0 1px' }}>–</span>
                          <span style={{
                            fontSize: '24px', fontWeight: 800,
                            color: 'rgba(255,255,255,0.6)',
                            fontFamily: '"Fira Sans Condensed", sans-serif',
                          }}>
                            {g.scoreThem}
                          </span>
                        </div>
                        {/* W/L pill + date */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <span style={{
                            fontSize: '10px', fontWeight: 800, lineHeight: 1,
                            color: isWin ? '#15803d' : '#991b1b',
                            backgroundColor: isWin ? '#4ade80' : '#f87171',
                            padding: '1px 5px', borderRadius: '2px',
                          }}>{g.result}</span>
                          <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.3)' }}>{monthDay}</span>
                        </div>
                        {/* Pitcher decisions */}
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '3px', gap: '1px' }}>
                          <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)' }}>
                            <span style={{ color: '#4ade80', fontWeight: 700 }}>W</span> {g.wp}
                          </span>
                          <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)' }}>
                            <span style={{ color: '#f87171', fontWeight: 700 }}>L</span> {g.lp}
                          </span>
                          {g.sv && (
                            <span style={{ fontSize: '9px', color: 'rgba(255,255,255,0.4)' }}>
                              <span style={{ color: '#60a5fa', fontWeight: 700 }}>S</span> {g.sv}
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Vertical divider glow */}
                <div style={{
                  width: '2px', alignSelf: 'stretch', margin: '8px 0',
                  background: 'linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.15) 30%, rgba(255,255,255,0.15) 70%, transparent 100%)',
                }} />

                {/* Today / Next game panel */}
                {(() => {
                  const g = dodgers.todayGame || dodgers.nextGame
                  if (!g) return null
                  const isLive = g.status === 'live'
                  const gameTime = new Date(g.date).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
                  const gameDay = new Date(g.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
                  return (
                    <div style={{
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      padding: '4px 14px', minWidth: '100px',
                      background: isLive ? 'rgba(248,113,113,0.08)' : 'transparent',
                    }}>
                      <span style={{
                        fontSize: '9px', fontWeight: 700, letterSpacing: '2px',
                        color: isLive ? '#f87171' : 'rgba(255,255,255,0.3)',
                        marginBottom: '1px',
                      }}>{isLive ? '● LIVE' : dodgers.todayGame ? 'TODAY' : 'NEXT GAME'}</span>

                      <span style={{
                        fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.55)', letterSpacing: '0.5px',
                      }}>
                        {g.homeAway === 'away' ? '@' : 'vs'} {g.opponent}
                      </span>

                      {isLive ? (
                        <>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', margin: '2px 0' }}>
                            <span style={{
                              fontSize: '30px', fontWeight: 800, color: '#fff',
                              fontFamily: '"Fira Sans Condensed", sans-serif',
                              textShadow: '0 0 14px rgba(255,255,255,0.35)',
                            }}>{g.scoreUs}</span>
                            <span style={{ fontSize: '16px', color: 'rgba(255,255,255,0.25)', fontWeight: 300 }}>–</span>
                            <span style={{
                              fontSize: '30px', fontWeight: 800, color: 'rgba(255,255,255,0.65)',
                              fontFamily: '"Fira Sans Condensed", sans-serif',
                            }}>{g.scoreThem}</span>
                          </div>
                          <span style={{
                            fontSize: '11px', fontWeight: 700, color: '#f87171',
                            animation: 'pulse 2s ease-in-out infinite',
                          }}>{g.detail}</span>
                        </>
                      ) : (
                        <>
                          <span style={{
                            fontSize: '20px', fontWeight: 700, color: '#fff',
                            fontFamily: '"Fira Sans Condensed", sans-serif',
                            margin: '2px 0 0',
                          }}>{gameTime}</span>
                          <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.3)' }}>{gameDay}</span>
                        </>
                      )}
                    </div>
                  )
                })()}
              </div>

              {/* Bottom accent — subtle */}
              <div style={{ height: '2px', background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)', flexShrink: 0 }} />
            </div>
          )}

          {/* Radar — NWS Salt Lake City KMTX, no key needed */}
          <div style={{
            flex: '0 0 440px', minHeight: '220px', display: 'flex', flexDirection: 'column',
            backgroundColor: CARD, border: `1px solid ${CARD_BORDER}`,
            borderRadius: '10px', padding: '4px', overflow: 'hidden', position: 'relative',
          }}>
            <RadarMap />
            <span style={{
              position: 'absolute', bottom: '8px', left: '10px',
              fontSize: '14px', fontWeight: 700, color: TEXT,
              backgroundColor: 'rgba(0,0,0,0.55)', padding: '2px 7px', borderRadius: '4px', letterSpacing: '1.5px',
            }}>RADAR</span>
          </div>
        </div>

        {/* ═══ BODY ═══ */}
        <div style={{ flex: 1, display: 'flex', gap: '10px', minHeight: 0 }}>

          {/* ─── CALENDAR 84% ─── */}
          <div style={{ width: '84%', display: 'flex', flexDirection: 'column', gap: '6px', minHeight: 0 }}>

            {/* THIS WEEK — time grid */}
            <div style={{ flex: 1, backgroundColor: CARD, border: `1px solid ${CARD_BORDER}`, borderRadius: '12px', padding: '8px 10px 8px 0', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              {/* Day headers */}
              <div style={{ display: 'flex', marginLeft: '36px', marginBottom: '4px', flexShrink: 0 }}>
                {week.map((d, i) => {
                  const wx = weather?.daily?.find(w => w.date === d.dateStr)
                  return (
                    <div key={i} style={{ flex: 1, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      <div>
                        <span style={{ fontSize: '20px', fontWeight: 600, color: TEXT3, letterSpacing: '0.5px' }}>{d.day} </span>
                        <span style={{ fontSize: '33px', fontWeight: d.today ? 700 : 400, color: d.today ? TODAY_TEXT : TEXT }}>{d.num}</span>
                      </div>
                      {wx && (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1, gap: '1px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                            <span style={{ fontSize: '18px' }}>{wx.icon}</span>
                            <span style={{ fontSize: '15px', fontWeight: 700, color: TEXT }}>{wx.high}°</span>
                            <span style={{ fontSize: '13px', color: TEXT3 }}>{wx.low}°</span>
                          </div>
                          {wx.precipPct >= 20 && (
                            <span style={{ fontSize: '11px', color: '#60a5fa', fontWeight: 700 }}>💧 {wx.precipPct}%</span>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
              {/* All-day events row */}
              {week.some(d => d.events.some(e => !e.start.includes('T'))) && (
                <div style={{ display: 'flex', marginLeft: '36px', marginBottom: '3px', flexShrink: 0, borderBottom: `1px solid ${CARD_BORDER}`, paddingBottom: '3px' }}>
                  {week.map((d, i) => {
                    const allDay = d.events.filter(e => !e.start.includes('T'))
                    return (
                      <div key={i} style={{ flex: 1, padding: '0 1px' }}>
                        {allDay.map((e, j) => (
                          <div key={j} style={{ fontSize: '20px', fontWeight: 600, color: '#fff', backgroundColor: calColor(e.calendar), borderRadius: '3px', padding: '2px 4px', marginBottom: '1px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {e.title}
                          </div>
                        ))}
                      </div>
                    )
                  })}
                </div>
              )}
              {/* Time grid body */}
              <div style={{ flex: 1, display: 'flex', minHeight: 0, overflow: 'hidden' }}>
                {/* Time labels */}
                <div style={{ width: '36px', flexShrink: 0, position: 'relative' }}>
                  {timeLabels.map(h => (
                    <div key={h} style={{
                      position: 'absolute',
                      top: `${((h - GRID_START) / GRID_HOURS) * 100}%`,
                      right: '4px', fontSize: '18px', color: TEXT3, transform: 'translateY(-50%)', whiteSpace: 'nowrap',
                    }}>
                      {h === 12 ? '12p' : h > 12 ? `${h - 12}p` : `${h}a`}
                    </div>
                  ))}
                </div>
                {/* Day columns */}
                <div style={{ flex: 1, display: 'flex', position: 'relative' }}>
                  {/* Hour gridlines */}
                  {timeLabels.map(h => (
                    <div key={h} style={{
                      position: 'absolute', left: 0, right: 0,
                      top: `${((h - GRID_START) / GRID_HOURS) * 100}%`,
                      borderTop: `1px solid ${CARD_BORDER}`,
                    }} />
                  ))}
                  {/* Now indicator */}
                  {(() => {
                    const nowH = now.getHours() + now.getMinutes() / 60
                    if (nowH >= GRID_START && nowH <= GRID_END) {
                      return <div style={{
                        position: 'absolute', left: 0, right: 0, zIndex: 5,
                        top: `${((nowH - GRID_START) / GRID_HOURS) * 100}%`,
                        borderTop: '2px solid #ef4444',
                      }}>
                        <div style={{ position: 'absolute', left: 0, top: '-4px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444' }} />
                      </div>
                    }
                    return null
                  })()}
                  {week.map((d, i) => {
                    const timed = d.events.filter(e => e.start.includes('T'))
                      .map(e => {
                        const sD = new Date(e.start), eD = new Date(e.end)
                        return { e, sH: sD.getHours() + sD.getMinutes()/60, eH: eD.getHours() + eD.getMinutes()/60 }
                      })
                      .sort((a, b) => a.sH - b.sH || a.eH - b.eH)

                    // Assign columns: each event gets the smallest col index where it doesn't overlap.
                    // Group transitively-overlapping events into clusters; cluster width = max columns used.
                    const cols: number[] = [] // col index -> end time of last event placed
                    const placements: Array<{ col: number; clusterId: number }> = []
                    let clusterId = -1
                    let clusterEnd = -1
                    timed.forEach((t) => {
                      if (t.sH >= clusterEnd) { clusterId++; clusterEnd = t.eH; cols.length = 0 }
                      else { clusterEnd = Math.max(clusterEnd, t.eH) }
                      let col = cols.findIndex(end => end <= t.sH)
                      if (col === -1) { col = cols.length; cols.push(t.eH) }
                      else cols[col] = t.eH
                      placements.push({ col, clusterId })
                    })
                    const clusterWidth: Record<number, number> = {}
                    placements.forEach((p, idx) => {
                      clusterWidth[p.clusterId] = Math.max(clusterWidth[p.clusterId] || 1, p.col + 1)
                    })

                    return (
                      <div key={i} style={{
                        flex: 1, position: 'relative',
                        borderLeft: i > 0 ? `1px solid ${CARD_BORDER}` : 'none',
                        backgroundColor: d.today ? 'rgba(94,232,157,0.04)' : 'transparent',
                      }}>
                        {timed.map((t, j) => {
                          const { e, sH, eH } = t
                          const { col, clusterId } = placements[j]
                          const total = clusterWidth[clusterId]
                          const top = Math.max(0, ((sH - GRID_START) / GRID_HOURS) * 100)
                          const height = Math.max(4, ((Math.min(eH, GRID_END) - Math.max(sH, GRID_START)) / GRID_HOURS) * 100)
                          const bg = calColor(e.calendar)
                          const widthPct = 100 / total
                          const leftPct = col * widthPct
                          return (
                            <div key={j} style={{
                              position: 'absolute',
                              left: `calc(${leftPct}% + 2px)`,
                              width: `calc(${widthPct}% - 4px)`,
                              top: `${top}%`, height: `${height}%`,
                              backgroundColor: bg, borderRadius: '3px',
                              padding: '2px 4px', overflow: 'hidden', zIndex: 2,
                              borderLeft: `3px solid ${bg}`,
                              opacity: 0.9,
                            }}>
                              <div style={{ fontSize: '16px', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.15 }}>
                                {e.title}
                                <span style={{ fontSize: '13px', fontWeight: 400, color: 'rgba(255,255,255,0.75)', marginLeft: '6px' }}>{fmtShort(e.start)}</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* MONTH */}
            <div style={{ flex: 1, backgroundColor: CARD, border: `1px solid ${CARD_BORDER}`, borderRadius: '12px', padding: '8px 10px', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '3px', marginBottom: '3px', flexShrink: 0 }}>
                {days.map((d, i) => (
                  <div key={i} style={{ textAlign: 'center', fontSize: '20px', fontWeight: 600, color: TEXT3, letterSpacing: '1px' }}>{d}</div>
                ))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gridTemplateRows: 'repeat(2, 1fr)', gap: '3px', flex: 1, minHeight: 0 }}>
                {month.map((d, i) => (
                  <div key={i} style={{
                    borderRadius: '5px', padding: '3px 5px', display: 'flex', flexDirection: 'column', overflow: 'hidden',
                    backgroundColor: d.today ? TODAY_BG : d.events.length ? SUBTLE : 'transparent',
                    border: d.today ? `1px solid ${TODAY_BORDER}` : d.events.length ? `1px solid ${CARD_BORDER}` : '1px solid transparent',
                  }}>
                    <span style={{ fontSize: '27px', fontWeight: d.today ? 700 : 400, color: d.today ? TODAY_TEXT : d.events.length ? TEXT : TEXT3, lineHeight: 1.2 }}>{d.num}</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden' }}>
                      {d.events.slice(0, 3).map((e, j) => (
                        <div key={j} style={{ display: 'flex', alignItems: 'baseline', gap: '4px', flexWrap: 'wrap' }}>
                          {fmtShort(e.start) && <span style={{ fontSize: '20px', color: TEXT3, whiteSpace: 'nowrap' }}>{fmtShort(e.start)}</span>}
                          <span style={{ fontSize: '21px', fontWeight: 500, color: calColor(e.calendar), wordBreak: 'break-word', lineHeight: 1.15 }}>
                            {e.title}
                          </span>
                        </div>
                      ))}
                      {d.events.length > 3 && <span style={{ fontSize: '20px', color: TEXT3 }}>+{d.events.length - 3}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ─── FAMILY 16% ─── */}
          <div style={{ width: '16%', display: 'flex', flexDirection: 'column', gap: '6px', minHeight: 0 }}>
            {FAMILY.map(p => {
              const upcoming = personEvts(p.calendarKeys)
              const game = nextGame(p.calendarKeys)

              return (
                <div key={p.name} style={{ flex: '1 1 0', backgroundColor: CARD, border: `1px solid ${CARD_BORDER}`, borderRadius: '10px', padding: '8px 10px', display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>

                  {/* Name + Weight */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px', flexShrink: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '24px', height: '24px', borderRadius: '6px', background: p.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '18px', color: 'white' }}>
                        {p.initial}
                      </div>
                      <span style={{ fontSize: '20px', fontWeight: 600 }}>{p.name}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '24px', fontWeight: 700, color: p.accent }}>{p.weight}</span>
                      <span style={{ fontSize: '12px', color: TEXT3, marginLeft: '2px' }}>lbs</span>
                    </div>
                  </div>

                  {/* Next Game */}
                  {game && (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 6px', borderRadius: '5px', backgroundColor: SUBTLE, border: `1px solid ${CARD_BORDER}`, marginBottom: '4px', flexShrink: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', minWidth: 0, flex: 1 }}>
                        <span style={{ fontSize: '16px', flexShrink: 0 }}>⚾</span>
                        <span style={{ fontSize: '15px', fontWeight: 600, color: p.accent, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{game.title}</span>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: '4px' }}>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: TEXT2 }}>{relDate(game.start, todayStr)}</div>
                        <div style={{ fontSize: '12px', color: TEXT3 }}>{fmtTime(game.start)}</div>
                      </div>
                    </div>
                  )}

                  {/* Schedule */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', overflow: 'hidden' }}>
                    {upcoming.length === 0 ? (
                      <span style={{ fontSize: '14px', color: TEXT3, textAlign: 'center', padding: '4px 0' }}>No upcoming events</span>
                    ) : upcoming.map((e, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '3px 0' }}>
                        <div style={{ width: '32px', textAlign: 'right', flexShrink: 0 }}>
                          <div style={{ fontSize: '14px', fontWeight: 500, color: TEXT2 }}>{relDate(e.start, todayStr)}</div>
                          <div style={{ fontSize: '12px', color: TEXT3 }}>{fmtTime(e.start)}</div>
                        </div>
                        <div style={{ width: '2px', height: '16px', borderRadius: '1px', backgroundColor: calColor(e.calendar), opacity: 0.5, flexShrink: 0 }} />
                        <span style={{ fontSize: '16px', fontWeight: 500, color: TEXT, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1 }}>{e.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <link href="https://fonts.googleapis.com/css2?family=Fira+Sans+Condensed:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
      <style>{`@keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.3 } }`}</style>
    </div>
  )
}
