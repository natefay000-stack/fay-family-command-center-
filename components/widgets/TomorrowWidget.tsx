import type { EventDisplay } from "./widget-styles"
import { glass, glassInner } from "./widget-styles"

interface TomorrowWidgetProps {
  events: EventDisplay[]
}

export default function TomorrowWidget({ events }: TomorrowWidgetProps) {
  return (
    <div style={{ ...glass, padding: '20px', height: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '6px', height: '32px', borderRadius: '4px', background: 'linear-gradient(to bottom, #60a5fa, #3b82f6)' }}></div>
          <span style={{ fontWeight: 700, fontSize: '24px' }}>Tomorrow</span>
        </div>
        <span style={{ color: '#60a5fa', fontSize: '20px', fontWeight: 600 }}>{events.length}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
        {events.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.3)' }}>
            <span style={{ fontSize: '18px' }}>No events</span>
          </div>
        ) : events.map((e, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
            <div style={{ width: '60px', textAlign: 'right', fontSize: '18px', fontWeight: 700, color: e.color, flexShrink: 0 }}>{e.time}</div>
            <div style={{ ...glassInner, padding: '12px', display: 'flex', alignItems: 'center', gap: '12px', borderLeft: `5px solid ${e.color}`, flex: 1 }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 700, backgroundColor: `${e.color}25`, color: e.color }}>{e.icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '18px', fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>{e.title}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
