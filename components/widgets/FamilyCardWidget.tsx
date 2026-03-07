import type { FamilyMember } from "./widget-styles"
import { glass, glassInner } from "./widget-styles"

interface FamilyCardWidgetProps {
  member: FamilyMember
}

export default function FamilyCardWidget({ member }: FamilyCardWidgetProps) {
  const p = member
  return (
    <div style={{ ...glass, padding: '20px', height: '100%', display: 'flex', flexDirection: 'column', borderTop: `4px solid ${p.color}`, boxSizing: 'border-box' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '26px', background: `linear-gradient(135deg, ${p.color}, ${p.color}88)`, boxShadow: `0 6px 20px ${p.color}40` }}>{p.initial}</div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontWeight: 700, fontSize: '22px' }}>{p.name}</span>
              {p.streak && <span style={{ color: '#fb923c', fontSize: '16px' }}>🔥{p.streak}d</span>}
            </div>
            {p.game?.days === 0 && <span style={{ fontSize: '12px', backgroundColor: 'white', color: 'black', padding: '4px 10px', borderRadius: '999px', fontWeight: 700 }}>GAME TODAY</span>}
          </div>
        </div>
        <span style={{ fontSize: '44px', fontWeight: 900, color: p.color }}>{p.health.score}</span>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '12px', flexShrink: 0 }}>
        {[
          { l: 'LBS', v: String(p.health.weight), c: false },
          { l: 'CHG', v: String(p.health.change), c: true },
          { l: 'BF', v: p.health.bf + '%', c: false },
          { l: 'MUS', v: p.health.muscle + '%', c: false }
        ].map((s, i) => (
          <div key={i} style={{ ...glassInner, padding: '10px', textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: 700, color: s.c ? (parseFloat(s.v) < 0 ? '#4ade80' : '#fb923c') : 'white' }}>
              {s.c && parseFloat(s.v) > 0 ? '+' : ''}{s.v}
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* Goals */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {p.goals.map((g, j) => (
          <div key={j}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', marginBottom: '6px' }}>
              <span style={{ color: 'rgba(255,255,255,0.6)' }}>{g.star && '★ '}{g.title}</span>
              <span style={{ fontWeight: 700, color: g.pct >= 90 ? '#22c55e' : p.color }}>{g.pct}%</span>
            </div>
            <div style={{ height: '24px', borderRadius: '12px', backgroundColor: 'rgba(0,0,0,0.3)', overflow: 'hidden' }}>
              <div style={{ height: '100%', borderRadius: '12px', width: `${g.pct}%`, background: g.pct >= 90 ? 'linear-gradient(90deg, #16a34a, #4ade80)' : `linear-gradient(90deg, ${p.color}aa, ${p.color})` }}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Game */}
      {p.game && p.game.days > 0 && (
        <div style={{ ...glassInner, padding: '12px', marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <span style={{ fontSize: '18px' }}>⚾ vs {p.game.vs}</span>
          <span style={{ fontSize: '28px', fontWeight: 900, color: p.color }}>{p.game.days}d</span>
        </div>
      )}
    </div>
  )
}
