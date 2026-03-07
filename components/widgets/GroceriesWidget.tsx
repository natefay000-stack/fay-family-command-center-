import React from 'react'
import { glass, glassInner } from './widget-styles'

interface GroceriesWidgetProps {
  items: string[]
  count: number
}

export default function GroceriesWidget({ items, count }: GroceriesWidgetProps) {
  const headerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 16px 8px',
  }

  const headerTextStyle: React.CSSProperties = {
    fontSize: '14px',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    opacity: 0.5,
    color: 'white',
  }

  const badgeStyle: React.CSSProperties = {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: 'rgba(239, 68, 68, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: 'bold',
    color: 'white',
  }

  const gridStyle: React.CSSProperties = {
    padding: '8px 12px 12px',
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '8px',
    flex: 1,
    overflow: 'auto',
    alignContent: 'start',
  }

  const itemStyle: React.CSSProperties = {
    ...glassInner,
    padding: '10px 12px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  }

  const checkboxStyle: React.CSSProperties = {
    width: '18px',
    height: '18px',
    borderRadius: '4px',
    border: '2px solid rgba(255, 255, 255, 0.3)',
    flexShrink: 0,
  }

  const nameStyle: React.CSSProperties = {
    fontSize: '14px',
    color: 'white',
    opacity: 0.8,
  }

  return (
    <div style={{ ...glass, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={headerStyle}>
        <span style={headerTextStyle}>🛒 Groceries</span>
        <div style={badgeStyle}>{count}</div>
      </div>
      <div style={gridStyle}>
        {items.map((item, i) => (
          <div key={i} style={itemStyle}>
            <div style={checkboxStyle} />
            <span style={nameStyle}>{item}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
