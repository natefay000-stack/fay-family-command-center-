import { NextResponse } from 'next/server'

// AirNow current observations by zip. Free key required from airnowapi.org.
// Set AIRNOW_API_KEY in env. Without it, returns { aqi: null }.

function category(aqi: number): { label: string; color: string } {
  if (aqi <= 50) return { label: 'Good', color: '#22c55e' }
  if (aqi <= 100) return { label: 'Moderate', color: '#eab308' }
  if (aqi <= 150) return { label: 'Sensitive', color: '#f97316' }
  if (aqi <= 200) return { label: 'Unhealthy', color: '#ef4444' }
  if (aqi <= 300) return { label: 'Very Unhealthy', color: '#a855f7' }
  return { label: 'Hazardous', color: '#7f1d1d' }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const zip = searchParams.get('zip') || '84096' // Herriman
  const key = process.env.AIRNOW_API_KEY

  if (!key) {
    return NextResponse.json({ aqi: null, configured: false })
  }

  try {
    const url = `https://www.airnowapi.org/aq/observation/zipCode/current/?format=application/json&zipCode=${zip}&distance=25&API_KEY=${key}`
    const r = await fetch(url, { next: { revalidate: 1800 } })
    if (!r.ok) return NextResponse.json({ aqi: null, configured: true })
    const data = await r.json()
    if (!Array.isArray(data) || data.length === 0) {
      return NextResponse.json({ aqi: null, configured: true })
    }
    const top = data.reduce((a: any, b: any) => (b.AQI > (a?.AQI || 0) ? b : a), null as any)
    const cat = category(top.AQI)
    return NextResponse.json({
      aqi: top.AQI,
      pollutant: top.ParameterName,
      label: cat.label,
      color: cat.color,
      configured: true,
    })
  } catch {
    return NextResponse.json({ aqi: null, configured: true })
  }
}
