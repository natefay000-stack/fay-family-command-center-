import React from 'react'
import { glass, WeatherData } from './widget-styles'

interface WeatherWidgetProps {
  weather: WeatherData | null
}

const defaultHourly = [
  { time: '12PM', temp: 32, icon: '☀️' },
  { time: '1PM', temp: 33, icon: '☀️' },
  { time: '2PM', temp: 31, icon: '⛅' },
  { time: '3PM', temp: 29, icon: '⛅' },
]

export default function WeatherWidget({ weather }: WeatherWidgetProps) {
  const location = weather?.location ?? 'Herriman, UT'
  const temp = weather?.current?.temp ?? 30
  const hourly = weather?.hourly?.slice(0, 4) ?? defaultHourly

  const headerStyle: React.CSSProperties = {
    height: '120px',
    position: 'relative',
    background: 'linear-gradient(135deg, rgba(14,165,233,0.3), rgba(59,130,246,0.2))',
    flexShrink: 0,
    overflow: 'hidden',
  }

  const sunOrbStyle: React.CSSProperties = {
    position: 'absolute',
    top: '12px',
    right: '16px',
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(250,204,21,0.8), rgba(251,146,60,0.4))',
    boxShadow: '0 0 30px rgba(250,204,21,0.4), 0 0 60px rgba(250,204,21,0.2)',
  }

  const overlayStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: '0',
    left: '0',
    right: '0',
    padding: '12px 16px',
    background: 'linear-gradient(transparent, rgba(0,0,0,0.2))',
  }

  const locationStyle: React.CSSProperties = {
    fontSize: '14px',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    opacity: 0.7,
    color: 'white',
  }

  const tempStyle: React.CSSProperties = {
    fontSize: '48px',
    fontWeight: 300,
    color: 'white',
    lineHeight: 1,
    marginTop: '2px',
  }

  const forecastGridStyle: React.CSSProperties = {
    padding: '12px',
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    textAlign: 'center',
    flex: 1,
    alignContent: 'center',
  }

  const timeStyle: React.CSSProperties = {
    fontSize: '14px',
    opacity: 0.5,
    color: 'white',
  }

  const iconStyle: React.CSSProperties = {
    fontSize: '24px',
    margin: '4px 0',
  }

  const hourTempStyle: React.CSSProperties = {
    fontSize: '18px',
    fontWeight: 'bold',
    color: 'white',
  }

  return (
    <div style={{ ...glass, overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={headerStyle}>
        <div style={sunOrbStyle} />
        <div style={overlayStyle}>
          <div style={locationStyle}>{location}</div>
          <div style={tempStyle}>{temp}°</div>
        </div>
      </div>
      <div style={forecastGridStyle}>
        {hourly.map((h, i) => (
          <div key={i} style={{ padding: '4px 0' }}>
            <div style={timeStyle}>{h.time}</div>
            <div style={iconStyle}>{h.icon}</div>
            <div style={hourTempStyle}>{h.temp}°</div>
          </div>
        ))}
      </div>
    </div>
  )
}
