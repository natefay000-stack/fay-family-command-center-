import React from 'react'
import { glass, glassInner, Countdown } from './widget-styles'

interface CountdownsWidgetProps {
  countdowns: Countdown[]
}

export default function CountdownsWidget({ countdowns }: CountdownsWidgetProps) {
  const headerStyle: React.CSSProperties = {
    fontSize: '14px',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    opacity: 0.5,
    color: 'white',
    padding: '16px 16px 8px',
  }

  const listStyle: React.CSSProperties = {
    padding: '0 12px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flex: 1,
    overflow: 'auto',
  }

  const itemStyle: React.CSSProperties = {
    ...glassInner,
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  }

  const leftStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  }

  const iconStyle: React.CSSProperties = {
    fontSize: '32px',
  }

  const titleStyle: React.CSSProperties = {
    fontSize: '18px',
    color: 'white',
  }

  return (
    <div style={{ ...glass, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={headerStyle}>Countdowns</div>
      <div style={listStyle}>
        {countdowns.map((cd, i) => (
          <div key={i} style={itemStyle}>
            <div style={leftStyle}>
              <span style={iconStyle}>{cd.icon}</span>
              <span style={titleStyle}>{cd.title}</span>
            </div>
            <span style={{ fontSize: '40px', fontWeight: 'bold', color: cd.color, lineHeight: 1 }}>
              {cd.days}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
