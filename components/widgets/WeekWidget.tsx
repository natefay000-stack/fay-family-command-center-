import type { WeekDay } from "./widget-styles"
import { glass, glassInner } from "./widget-styles"

interface WeekWidgetProps {
  week: WeekDay[]
}

export default function WeekWidget({ week }: WeekWidgetProps) {
  return (
    <div style={{ ...glass, padding: '20px', height: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', flexShrink: 0 }}>
        <div style={{ width: '6px', height: '32px', borderRadius: '4px', background: 'linear-gradient(to bottom, #60a5fa, #3b82f6)' }}></div>
        <span style={{ fontWeight: 700, fontSize: '24px' }}>This Week</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '12px', flex: 1 }}>
        {week.map((day, i) => (
          <div key={i} style={{
            ...glassInner,
            padding: '12px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            backgroundColor: day.today ? 'rgba(74, 222, 128, 0.2)' : day.hl ? 'rgba(168, 85, 247, 0.2)' : 'rgba(255,255,255,0.03)',
            border: day.today ? '2px solid rgba(74, 222, 128, 0.5)' : day.hl ? '2px solid rgba(168, 85, 247, 0.5)' : '1px solid rgba(255,255,255,0.05)',
          }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '8px' }}>
              <span style={{ fontSize: '18px', color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>{day.d}</span>
              <span style={{ fontSize: '42px', fontWeight: 700, color: day.today ? '#4ade80' : day.hl ? '#a855f7' : 'white' }}>{day.n}</span>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', width: '100%' }}>
              {day.events && day.events.map((ev, j) => (
                <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {ev.time && <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', fontWeight: 600, minWidth: '34px' }}>{ev.time}</span>}
                  <div style={{
                    fontSize: '14px', padding: '4px 6px', borderRadius: '6px',
                    backgroundColor: `${ev.c}25`, color: ev.c, fontWeight: 600,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1,
                  }}>
                    {ev.icon} {ev.t}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
