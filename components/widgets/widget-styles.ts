import type { CSSProperties } from "react"

// ═══════════════════════════════════════════════════════════════════════════════
// SHARED TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface WeatherData {
  location: string
  current: { temp: number; condition: string; icon: string; high: number; low: number }
  hourly: Array<{ time: string; temp: number; icon: string }>
}

export interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  location?: string
  calendar: string
  color: string
}

export interface Goal {
  id: string
  title: string
  current_value: number
  target_value: number
  unit?: string
  is_completed: boolean
  is_starred: boolean
}

export interface GroceryItem {
  id: string
  name: string
  is_checked: boolean
}

export interface FamilyMember {
  name: string
  initial: string
  color: string
  health: { weight: number; bf: number; muscle: number; score: number; change: number }
  goals: Array<{ title: string; pct: number; star?: boolean }>
  streak?: number
  game?: { vs: string; days: number }
}

export interface WeekDay {
  d: string
  n: number
  today?: boolean
  hl?: boolean
  events: Array<{ time: string; t: string; c: string; icon: string }>
}

export interface MonthDay {
  num: number
  isToday?: boolean
  isTourney?: boolean
  events?: Array<{ time: string; t: string; c: string; icon: string }>
}

export interface Countdown {
  icon: string
  title: string
  days: number
  color: string
}

export interface EventDisplay {
  time: string
  title: string
  icon: string
  color: string
  initial: string
  live?: boolean
}

// ═══════════════════════════════════════════════════════════════════════════════
// GLASSMORPHISM STYLES
// ═══════════════════════════════════════════════════════════════════════════════

export const glass: CSSProperties = {
  backgroundColor: 'rgba(255, 255, 255, 0.05)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  borderRadius: '24px',
}

export const glassInner: CSSProperties = {
  backgroundColor: 'rgba(255, 255, 255, 0.03)',
  border: '1px solid rgba(255, 255, 255, 0.05)',
  borderRadius: '16px',
}

// ═══════════════════════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

export function toLocalDateStr(date: Date): string {
  const y = date.getFullYear()
  const m = (date.getMonth() + 1).toString().padStart(2, '0')
  const d = date.getDate().toString().padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function eventIsOnDate(eventStart: string, dateStr: string): boolean {
  if (eventStart.includes('T')) return eventStart.split('T')[0] === dateStr
  return eventStart.startsWith(dateStr)
}

export function getCalendarColor(calendar: string): string {
  const cal = calendar.toLowerCase()
  if (cal.includes('nate')) return '#3b82f6'
  if (cal.includes('dalton')) return '#ef4444'
  if (cal.includes('mason')) return '#f97316'
  return '#22c55e'
}

export function getUserFromCalendar(calendar: string): string {
  const cal = calendar.toLowerCase()
  if (cal.includes('nate')) return 'N'
  if (cal.includes('dalton')) return 'D'
  if (cal.includes('mason')) return 'M'
  return 'F'
}

export function formatEventTime(dateStr: string): string {
  const date = new Date(dateStr)
  const h = date.getHours()
  const m = date.getMinutes()
  const ampm = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  if (m === 0) return `${hour}${ampm}`
  return `${hour}:${m.toString().padStart(2, '0')}`
}

export function formatShortTime(dateStr: string): string {
  const date = new Date(dateStr)
  const h = date.getHours()
  const m = date.getMinutes()
  const ampm = h >= 12 ? 'p' : 'a'
  const hour = h % 12 || 12
  if (m === 0) return `${hour}${ampm}`
  return `${hour}:${m.toString().padStart(2, '0')}${ampm}`
}

export function getEventIcon(title: string): string {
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

export function getDaysUntil(dateStr: string): number {
  const target = new Date(dateStr)
  const now = new Date()
  target.setHours(0, 0, 0, 0)
  now.setHours(0, 0, 0, 0)
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}
