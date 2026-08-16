import { NextResponse } from 'next/server'

// Drive time from Herriman to a destination via Google Distance Matrix.
// Set GOOGLE_MAPS_API_KEY in env. Without it, returns { minutes: null }.

const ORIGIN = '40.5141,-112.0364' // Herriman, UT

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const dest = searchParams.get('to')
  const key = process.env.GOOGLE_MAPS_API_KEY

  if (!dest || !key) {
    return NextResponse.json({ minutes: null, configured: !!key })
  }

  try {
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${ORIGIN}&destinations=${encodeURIComponent(dest)}&departure_time=now&key=${key}`
    const r = await fetch(url, { next: { revalidate: 300 } })
    if (!r.ok) return NextResponse.json({ minutes: null, configured: true })
    const data = await r.json()
    const el = data?.rows?.[0]?.elements?.[0]
    if (!el || el.status !== 'OK') return NextResponse.json({ minutes: null, configured: true })
    const seconds = el.duration_in_traffic?.value || el.duration?.value
    if (!seconds) return NextResponse.json({ minutes: null, configured: true })
    return NextResponse.json({ minutes: Math.round(seconds / 60), configured: true })
  } catch {
    return NextResponse.json({ minutes: null, configured: true })
  }
}
