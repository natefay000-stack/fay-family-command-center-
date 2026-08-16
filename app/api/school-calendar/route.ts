import { NextResponse } from 'next/server'

// Reads one or more public ICS feeds (school district calendars).
// Set SCHOOL_ICS_URLS in .env.local as comma-separated URLs.
// e.g. SCHOOL_ICS_URLS=https://jordandistrict.org/calendar.ics,https://...

function parseICS(text: string) {
  const events: Array<{ title: string; date: string; allDay: boolean }> = []
  const blocks = text.split('BEGIN:VEVENT').slice(1)
  for (const block of blocks) {
    const event = block.split('END:VEVENT')[0]
    const summary = event.match(/SUMMARY:(.+)/)?.[1]?.trim().replace(/\\,/g, ',').replace(/\\n/g, ' ')
    const dtMatch = event.match(/DTSTART(?:;[^:]*)?:([0-9TZ]+)/)
    const dt = dtMatch?.[1]?.trim()
    if (!summary || !dt) continue
    const date = `${dt.slice(0, 4)}-${dt.slice(4, 6)}-${dt.slice(6, 8)}`
    events.push({ title: summary, date, allDay: dt.length === 8 })
  }
  return events
}

export async function GET() {
  const urls = (process.env.SCHOOL_ICS_URLS || '').split(',').map(s => s.trim()).filter(Boolean)
  if (urls.length === 0) return NextResponse.json({ events: [], configured: false })

  try {
    const all = await Promise.all(
      urls.map(async (url) => {
        try {
          const r = await fetch(url, { next: { revalidate: 3600 } })
          if (!r.ok) return []
          return parseICS(await r.text())
        } catch {
          return []
        }
      })
    )
    const events = all.flat()
    const today = new Date().toISOString().slice(0, 10)
    const cutoff = new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().slice(0, 10)
    const filtered = events
      .filter(e => e.date >= today && e.date <= cutoff)
      .sort((a, b) => a.date.localeCompare(b.date))
    return NextResponse.json({ events: filtered, configured: true })
  } catch {
    return NextResponse.json({ events: [], configured: true })
  }
}
