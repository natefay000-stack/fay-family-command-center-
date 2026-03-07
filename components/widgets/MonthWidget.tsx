import type { MonthDay } from "./widget-styles"
import { glass, glassInner } from "./widget-styles"

interface MonthWidgetProps {
  monthDays: MonthDay[]
}

export default function MonthWidget({ monthDays }: MonthWidgetProps) {
  return (
    <div style={{ ...glass, padding: '16px 20px', height: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '10px', marginBottom: '8px', flexShrink: 0 }}>
        {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d, i) => (
          <div key={i} style={{ textAlign: 'center', fontSize: '18px', color: 'rgba(255,255,255,0.4)', fontWeight: 600, paddingBottom: '4px' }}>{d}</div>
        ))}
      </div>
      {/* Calendar grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gridTemplateRows: 'repeat(4, 1fr)', gap: '10px', flex: 1 }}>
        {monthDays.map((day, i) => (
          <div key={i} style={{
            ...glassInner,
            borderRadius: '12px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'flex-start',
            padding: '6px 8px',
            backgroundColor: day.isToday ? '#22c55e' : day.isTourney ? 'rgba(168,85,247,0.3)' : day.events && day.events.length > 0 ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.02)',
            color: day.isToday ? 'black' : 'white',
            fontWeight: day.isToday ? 700 : 600,
            fontSize: '28px',
            border: day.isToday ? 'none' : day.isTourney ? '2px solid rgba(168,85,247,0.5)' : '1px solid rgba(255,255,255,0.05)',
            overflow: 'hidden',
          }}>
            <div style={{ marginBottom: '4px' }}>{day.num}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', width: '100%', overflow: 'hidden' }}>
              {day.events && day.events.slice(0, 2).map((ev, j) => (
                <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                  {ev.time && <span style={{ fontSize: '14px', color: day.isToday ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.5)', fontWeight: 600, minWidth: '34px' }}>{ev.time}</span>}
                  <div style={{
                    fontSize: '15px', padding: '2px 4px', borderRadius: '4px',
                    backgroundColor: day.isToday ? 'rgba(0,0,0,0.2)' : `${ev.c}25`,
                    color: day.isToday ? 'black' : ev.c, fontWeight: 600,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', flex: 1,
                  }}>
                    {ev.icon} {ev.t}
                  </div>
                </div>
              ))}
              {day.events && day.events.length > 2 && (
                <div style={{ fontSize: '14px', color: day.isToday ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.4)' }}>+{day.events.length - 2} more</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
