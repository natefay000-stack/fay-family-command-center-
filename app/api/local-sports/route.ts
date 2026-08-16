import { NextResponse } from 'next/server'

// Local Utah teams via ESPN's undocumented public API
const TEAMS = [
  { id: 'jazz',    label: 'Jazz',  sport: 'basketball',     league: 'nba',              teamId: '26' },
  { id: 'mammoth', label: 'UTH',   sport: 'hockey',         league: 'nhl',              teamId: '129' },
  { id: 'rsl',     label: 'RSL',   sport: 'soccer',         league: 'usa.1',            teamId: '4771' },
  { id: 'utes',    label: 'Utes',  sport: 'football',       league: 'college-football', teamId: '254' },
  { id: 'byu',     label: 'BYU',   sport: 'football',       league: 'college-football', teamId: '252' },
]

interface SportItem {
  id: string
  team: string
  status: 'live' | 'upcoming' | 'final' | 'idle'
  opponent?: string
  homeAway?: 'home' | 'away'
  startISO?: string
  scoreUs?: number
  scoreThem?: number
  result?: 'W' | 'L' | 'T'
  detail?: string
}

async function fetchTeam(t: typeof TEAMS[number]): Promise<SportItem> {
  const url = `https://site.api.espn.com/apis/site/v2/sports/${t.sport}/${t.league}/teams/${t.teamId}`
  try {
    const r = await fetch(url, { next: { revalidate: 300 } })
    if (!r.ok) return { id: t.id, team: t.label, status: 'idle' }
    const data = await r.json()
    const team = data.team
    const event = team?.nextEvent?.[0]
    if (!event) return { id: t.id, team: t.label, status: 'idle' }

    const comp = event.competitions?.[0]
    const competitors = comp?.competitors || []
    const us = competitors.find((c: any) => c.team?.id === t.teamId)
    const them = competitors.find((c: any) => c.team?.id !== t.teamId)
    const state = comp?.status?.type?.state // 'pre' | 'in' | 'post'

    const status: SportItem['status'] =
      state === 'in' ? 'live' :
      state === 'post' ? 'final' :
      'upcoming'

    let result: SportItem['result'] | undefined
    if (status === 'final' && us?.score != null && them?.score != null) {
      const a = Number(us.score), b = Number(them.score)
      if (!Number.isNaN(a) && !Number.isNaN(b)) {
        result = a > b ? 'W' : a < b ? 'L' : 'T'
      }
    }

    return {
      id: t.id,
      team: t.label,
      status,
      opponent: them?.team?.abbreviation || them?.team?.shortDisplayName,
      homeAway: us?.homeAway,
      startISO: event.date,
      scoreUs: us?.score != null ? Number(us.score) : undefined,
      scoreThem: them?.score != null ? Number(them.score) : undefined,
      result,
      detail: comp?.status?.type?.shortDetail,
    }
  } catch {
    return { id: t.id, team: t.label, status: 'idle' }
  }
}

export async function GET() {
  const items = await Promise.all(TEAMS.map(fetchTeam))
  return NextResponse.json({ items })
}
