import { NextResponse } from 'next/server'
import { google } from 'googleapis'
import { getGoogleCalendars, type GoogleCalendarEvent } from '@/lib/google-calendar'

// Cache for calendar events (5 minute TTL)
let cachedEvents: GoogleCalendarEvent[] | null = null
let cacheTimestamp: number = 0
const CACHE_TTL = 5 * 60 * 1000 // 5 minutes

// Initialize Google Calendar API client
function getCalendarClient() {
  const serviceAccountJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON

  if (!serviceAccountJson) {
    return null
  }

  try {
    const credentials = JSON.parse(serviceAccountJson)
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
    })

    return google.calendar({ version: 'v3', auth })
  } catch (error) {
    console.error('Failed to initialize Google Calendar client:', error)
    return null
  }
}

// Fetch events from a single calendar
async function fetchCalendarEvents(
  calendar: ReturnType<typeof google.calendar>,
  calendarId: string,
  calendarName: string,
  color: string,
  owner?: string
): Promise<GoogleCalendarEvent[]> {
  const now = new Date()
  const twoWeeksFromNow = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000)
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  try {
    const response = await calendar.events.list({
      calendarId,
      timeMin: oneWeekAgo.toISOString(),
      timeMax: twoWeeksFromNow.toISOString(),
      singleEvents: true, // Expand recurring events
      orderBy: 'startTime',
      maxResults: 100,
    })

    const events = response.data.items || []

    return events.map((event): GoogleCalendarEvent => {
      const isAllDay = !event.start?.dateTime
      const startTime = event.start?.dateTime || event.start?.date || ''
      const endTime = event.end?.dateTime || event.end?.date || null

      return {
        id: event.id || `gcal-${Date.now()}-${Math.random()}`,
        title: event.summary || 'Untitled Event',
        description: event.description || null,
        start_time: startTime,
        end_time: endTime,
        is_all_day: isAllDay,
        location: event.location || null,
        color,
        calendar_name: calendarName,
        calendar_owner: owner,
      }
    })
  } catch (error) {
    console.error(`Failed to fetch events from ${calendarName}:`, error)
    return []
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const debug = searchParams.get('debug') === 'true'

  // Check cache first (skip cache in debug mode)
  const now = Date.now()
  if (!debug && cachedEvents && (now - cacheTimestamp) < CACHE_TTL) {
    return NextResponse.json(cachedEvents)
  }

  const calendarClient = getCalendarClient()

  if (!calendarClient) {
    return NextResponse.json(
      { error: 'Google Calendar not configured. Add GOOGLE_SERVICE_ACCOUNT_JSON to .env.local' },
      { status: 503 }
    )
  }

  const allCalendars = getGoogleCalendars()

  // Filter out calendars without IDs configured
  const configuredCalendars = allCalendars.filter(cal => cal.id)

  if (debug) {
    const debugInfo = {
      totalCalendars: allCalendars.length,
      configuredCalendars: configuredCalendars.map(c => ({
        name: c.name,
        hasId: !!c.id,
        idPrefix: c.id ? c.id.substring(0, 10) + '...' : 'MISSING',
      })),
      unconfiguredCalendars: allCalendars.filter(c => !c.id).map(c => c.name),
    }
    console.log('Calendar debug info:', JSON.stringify(debugInfo))
  }

  if (configuredCalendars.length === 0) {
    return NextResponse.json(
      { error: 'No calendar IDs configured. Add GCAL_* variables to .env.local' },
      { status: 503 }
    )
  }

  // Fetch events from all calendars in parallel, capturing errors
  const results = await Promise.all(
    configuredCalendars.map(async (cal) => {
      try {
        const events = await fetchCalendarEvents(
          calendarClient,
          cal.id!,
          cal.name,
          cal.color,
          cal.owner
        )
        return { calendar: cal.name, success: true, eventCount: events.length, events }
      } catch (error: any) {
        return { calendar: cal.name, success: false, error: error?.message || String(error), events: [] as GoogleCalendarEvent[] }
      }
    })
  )

  // Flatten and sort all events by start time
  const allEvents = results
    .flatMap(r => r.events)
    .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())

  // Update cache
  cachedEvents = allEvents
  cacheTimestamp = now

  if (debug) {
    return NextResponse.json({
      calendars: results.map(({ events, ...rest }) => rest),
      totalEvents: allEvents.length,
      events: allEvents,
    })
  }

  return NextResponse.json(allEvents)
}
