import { glass } from "./widget-styles"

interface ClockWidgetProps {
  currentTime: Date
  liveEvent?: { title: string } | null
  nextEvent?: { title: string; time: string } | null
}

export default function ClockWidget({ currentTime, liveEvent, nextEvent }: ClockWidgetProps) {
  const formatTime = (date: Date) => date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  const dateDisplay = currentTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })

  return (
    <div style={{ ...glass, padding: '16px 24px', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box' }}>
      {/* Left: Logo + Name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '18px', background: 'linear-gradient(135deg, #4ade80, #16a34a)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 32px rgba(74, 222, 128, 0.3)', flexShrink: 0 }}>
          <span style={{ color: 'black', fontWeight: 900, fontSize: '28px' }}>F</span>
        </div>
        <div style={{ fontSize: '28px', fontWeight: 700 }}>Fay Family</div>
      </div>

      {/* Right: Event badge + Clock */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {(liveEvent || nextEvent) && (
          <div style={{ ...glass, padding: '10px 20px', borderRadius: '999px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: liveEvent ? '#ef4444' : '#f97316', boxShadow: `0 0 12px ${liveEvent ? '#ef4444' : '#f97316'}`, animation: 'pulse 2s infinite' }}></div>
            <span style={{ color: liveEvent ? '#ef4444' : '#fb923c', fontSize: '18px', fontWeight: 600 }}>
              {liveEvent ? `🔴 ${liveEvent.title}` : `${nextEvent!.title} ${nextEvent!.time}`}
            </span>
          </div>
        )}
        <div style={{ ...glass, padding: '12px 24px' }}>
          <span style={{ fontSize: '40px', fontWeight: 300 }}>{formatTime(currentTime)}</span>
          <span style={{ color: 'rgba(255,255,255,0.4)', marginLeft: '14px', fontSize: '18px' }}>{dateDisplay}</span>
        </div>
      </div>
    </div>
  )
}
