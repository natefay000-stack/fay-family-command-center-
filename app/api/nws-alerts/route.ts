import { NextResponse } from 'next/server'

// Active NWS alerts for Herriman, UT. Free, no key.
// https://api.weather.gov/alerts/active?point=40.5141,-112.0364

export async function GET() {
  try {
    const r = await fetch(
      'https://api.weather.gov/alerts/active?point=40.5141,-112.0364',
      {
        headers: {
          'User-Agent': 'fay-family-dashboard (contact@example.com)',
          Accept: 'application/geo+json',
        },
        next: { revalidate: 300 },
      }
    )
    if (!r.ok) return NextResponse.json({ alerts: [] })
    const data = await r.json()
    const alerts = (data.features || []).map((f: any) => ({
      id: f.id,
      event: f.properties?.event,
      severity: f.properties?.severity,
      urgency: f.properties?.urgency,
      headline: f.properties?.headline,
      expires: f.properties?.expires,
    }))
    return NextResponse.json({ alerts })
  } catch {
    return NextResponse.json({ alerts: [] })
  }
}
