import { NextResponse } from 'next/server'
import {
  getTeamSchedule,
  getTeamNextGame,
  getLiveScores,
  formatGameDisplay,
  MLB_TEAMS,
  type MLBGame,
} from '@/lib/mlb-api'

// Configure favorite teams here
const FAVORITE_TEAMS = [
  MLB_TEAMS.DODGERS,  // LA Dodgers
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action') || 'scores'

  try {
    if (action === 'scores') {
      // Get today's scores for favorite teams
      const games = await getLiveScores(FAVORITE_TEAMS)
      return NextResponse.json({
        games: games.map(g => ({
          ...g,
          display: formatGameDisplay(g),
        })),
      })
    }

    if (action === 'next') {
      // Get next game for primary team
      const nextGame = await getTeamNextGame(FAVORITE_TEAMS[0])
      if (!nextGame) {
        return NextResponse.json({ game: null, message: 'No upcoming games' })
      }
      return NextResponse.json({
        game: nextGame,
        display: formatGameDisplay(nextGame),
      })
    }

    if (action === 'schedule') {
      // Get 2-week schedule
      const today = new Date()
      const startDate = today.toISOString().split('T')[0]
      const endDate = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0]

      const games = await getTeamSchedule(FAVORITE_TEAMS[0], startDate, endDate)
      return NextResponse.json({
        games: games.map(g => ({
          ...g,
          display: formatGameDisplay(g),
        })),
      })
    }

    if (action === 'recap') {
      // Last 3 finished games + today's live/upcoming game + next game
      const teamId = FAVORITE_TEAMS[0]
      const today = new Date()
      const todayStr = today.toISOString().split('T')[0]
      // Fetch last 10 days to ensure we get 3 finished games
      const pastStart = new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      const futureEnd = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

      const allGames = await getTeamSchedule(teamId, pastStart, futureEnd)

      const finished: MLBGame[] = []
      let todayGame: MLBGame | null = null
      let nextGame: MLBGame | null = null

      for (const g of allGames) {
        const gameDate = g.gameDate.split('T')[0]
        const state = g.status.abstractGameState

        if (state === 'Final') {
          finished.push(g)
        } else if (state === 'Live') {
          todayGame = g
        } else if (state === 'Preview' && !nextGame) {
          // Check if it's today's game or next upcoming
          if (gameDate === todayStr && !todayGame) {
            todayGame = g
          } else if (!nextGame) {
            nextGame = g
          }
        }
      }

      // If todayGame wasn't set from live/preview, nextGame might be today
      if (!todayGame && nextGame) {
        const nextDate = nextGame.gameDate.split('T')[0]
        if (nextDate === todayStr) {
          todayGame = nextGame
          nextGame = null
        }
      }

      const recent = finished.slice(-3).map(g => {
        const away = g.teams.away
        const home = g.teams.home
        const isHome = home.team.id === teamId
        const us = isHome ? home : away
        const them = isHome ? away : home
        const result = (us.score ?? 0) > (them.score ?? 0) ? 'W' : 'L'
        // Get last name only for pitchers
        const lastName = (name?: string) => name?.split(' ').pop() || ''
        return {
          gamePk: g.gamePk,
          date: g.gameDate,
          opponent: them.team.abbreviation,
          homeAway: isHome ? 'home' as const : 'away' as const,
          scoreUs: us.score ?? 0,
          scoreThem: them.score ?? 0,
          result,
          status: 'final' as const,
          detail: g.status.detailedState,
          wp: lastName(g.decisions?.winner?.fullName),
          lp: lastName(g.decisions?.loser?.fullName),
          sv: lastName(g.decisions?.save?.fullName) || null,
        }
      })

      const formatLiveOrUpcoming = (g: MLBGame) => {
        const isHome = g.teams.home.team.id === teamId
        const us = isHome ? g.teams.home : g.teams.away
        const them = isHome ? g.teams.away : g.teams.home
        return {
          gamePk: g.gamePk,
          date: g.gameDate,
          opponent: them.team.abbreviation,
          homeAway: isHome ? 'home' as const : 'away' as const,
          scoreUs: us.score ?? 0,
          scoreThem: them.score ?? 0,
          status: g.status.abstractGameState === 'Live' ? 'live' as const : 'upcoming' as const,
          detail: g.status.detailedState,
        }
      }

      return NextResponse.json({
        team: 'LAD',
        teamName: 'Dodgers',
        recent,
        todayGame: todayGame ? formatLiveOrUpcoming(todayGame) : null,
        nextGame: nextGame ? formatLiveOrUpcoming(nextGame) : null,
      })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('MLB API route error:', error)
    return NextResponse.json({ error: 'Failed to fetch MLB data' }, { status: 500 })
  }
}
