"use client"

import { useState } from 'react'

const FAMILY_MEMBERS = [
  { id: 'nate', name: 'Nate', emoji: '👨', color: '#3B82F6' },
  { id: 'dalton', name: 'Dalton', emoji: '🧑', color: '#22C55E' },
  { id: 'mason', name: 'Mason', emoji: '👦', color: '#F97316' },
]

const STEPS = [
  {
    num: 1,
    title: 'Open Shortcuts App',
    desc: 'Tap the + button to create a new shortcut',
    detail: null,
  },
  {
    num: 2,
    title: 'Add "Find Health Samples" Action',
    desc: 'Search for "Find Health Samples" and add it',
    detail: 'Type: Weight\nUnit: lb\nSort by: Start Date\nOrder: Latest First\nLimit: 1',
  },
  {
    num: 3,
    title: 'Add "Get Details of Health Sample"',
    desc: 'This extracts the number from the sample',
    detail: 'Get: Value\nFrom: Health Samples',
  },
  {
    num: 4,
    title: 'Add "Set Variable" Action',
    desc: 'Save the weight value',
    detail: 'Variable Name: weight\nValue: Details of Health Samples',
  },
  {
    num: 5,
    title: 'Repeat Steps 2-4 for Body Fat %',
    desc: 'Add another "Find Health Samples"',
    detail: 'Type: Body Fat Percentage\nSave to variable: bodyFat',
  },
  {
    num: 6,
    title: 'Repeat for Lean Body Mass',
    desc: 'Add another "Find Health Samples"',
    detail: 'Type: Lean Body Mass\nSave to variable: muscleMass',
  },
  {
    num: 7,
    title: 'Repeat for BMI',
    desc: 'Add another "Find Health Samples"',
    detail: 'Type: Body Mass Index\nSave to variable: bmi',
  },
  {
    num: 8,
    title: 'Add "Get Contents of URL" Action',
    desc: 'This sends the data to your dashboard',
    detail: null,
  },
  {
    num: 9,
    title: 'Configure the POST Request',
    desc: 'Set up the URL and JSON body',
    detail: null,  // Will be rendered dynamically with user_id
  },
  {
    num: 10,
    title: 'Name It & Automate',
    desc: 'Name: "Sync Health Data"',
    detail: 'Go to Automation tab → New Automation → Time of Day → 7:00 AM → Run Immediately → Select "Sync Health Data"',
  },
]

export default function HealthSetupPage() {
  const [selectedUser, setSelectedUser] = useState('nate')
  const [copied, setCopied] = useState(false)
  const apiUrl = 'https://2026-goal-calendar-4.vercel.app/api/health-sync'

  const testCurl = `curl -X POST ${apiUrl} \\
  -H "Content-Type: application/json" \\
  -d '{
    "user_id": "${selectedUser}",
    "weight": 185.2,
    "body_fat_pct": 20.5,
    "muscle_mass": 147.0,
    "bmi": 25.1,
    "bmr": 1850,
    "hydration_pct": 58.0,
    "visceral_fat": 8,
    "metabolic_age": 32,
    "health_score": 78,
    "steps": 8432,
    "move_calories": 550,
    "exercise_minutes": 35
  }'`

  return (
    <div
      className="min-h-[100dvh] pb-20"
      style={{ background: '#0a0a0f', color: '#f0f0f5' }}
    >
      {/* Header */}
      <div
        className="px-5 pt-6 pb-5"
        style={{
          background: 'linear-gradient(180deg, rgba(64,214,142,0.12) 0%, transparent 100%)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div className="max-w-lg mx-auto">
          <a
            href="/quick"
            className="text-xs mb-4 inline-block"
            style={{ color: '#40d68e' }}
          >
            ← Back to Quick Add
          </a>
          <div className="flex items-center gap-4">
            <div className="text-5xl">⚖️</div>
            <div>
              <h1 className="text-2xl font-bold">Health Sync Setup</h1>
              <p className="text-sm mt-1" style={{ color: '#a0a0b0' }}>
                Hume Body Pod → Apple Health → Dashboard
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-5 mt-6">
        {/* Person Selector */}
        <div className="mb-6">
          <div
            className="text-[10px] font-semibold uppercase tracking-widest mb-3"
            style={{ color: '#60606f' }}
          >
            Who is this phone for?
          </div>
          <div className="flex gap-3">
            {FAMILY_MEMBERS.map(member => (
              <button
                key={member.id}
                onClick={() => setSelectedUser(member.id)}
                className="flex-1 rounded-2xl p-4 text-center transition-all active:scale-95"
                style={{
                  background: selectedUser === member.id
                    ? `rgba(${member.color === '#3B82F6' ? '59,130,246' : member.color === '#22C55E' ? '34,197,94' : '249,115,22'},0.15)`
                    : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${selectedUser === member.id ? member.color + '40' : 'rgba(255,255,255,0.06)'}`,
                }}
              >
                <div className="text-3xl mb-1">{member.emoji}</div>
                <div
                  className="text-sm font-semibold"
                  style={{ color: selectedUser === member.id ? member.color : '#a0a0b0' }}
                >
                  {member.name}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* How It Works */}
        <div
          className="rounded-2xl p-5 mb-6"
          style={{
            background: 'rgba(64,214,142,0.06)',
            border: '1px solid rgba(64,214,142,0.15)',
          }}
        >
          <div className="text-sm font-semibold mb-2" style={{ color: '#40d68e' }}>
            How It Works
          </div>
          <div className="mt-2 space-y-2">
            {[
              '⚖️  Step on Hume Body Pod scale',
              '📱  Hume app syncs data to Apple Health',
              '⚙️  Apple Shortcut runs automatically at 7am',
              '📡  Reads health data & POSTs to your dashboard API',
              '📺  TV display updates with latest body comp data',
            ].map((item, i) => (
              <div key={i} className="text-sm" style={{ color: '#d0d0d8' }}>
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* Option 1: Easy Mode — Health Auto Export */}
        <div
          className="rounded-2xl p-5 mb-6"
          style={{
            background: 'rgba(91,141,239,0.06)',
            border: '1px solid rgba(91,141,239,0.15)',
          }}
        >
          <div className="text-sm font-semibold mb-2" style={{ color: '#5b8def' }}>
            ⭐ Option 1: Easy Mode — Health Auto Export App ($4.99)
          </div>
          <div className="text-sm leading-relaxed" style={{ color: '#a0a0b0' }}>
            The <strong style={{ color: '#d0d0d8' }}>Health Auto Export</strong> app can automatically
            POST Apple Health data to any URL on a schedule. No Shortcut needed.
          </div>
          <div className="mt-3 space-y-2 text-sm" style={{ color: '#d0d0d8' }}>
            <div>1. Install from the App Store</div>
            <div>2. Enable the health metrics you want</div>
            <div>3. Set webhook URL to:</div>
          </div>
          <div
            className="mt-2 rounded-lg p-3 flex items-center gap-2"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <code className="text-xs flex-1 break-all" style={{ color: '#5b8def' }}>
              {apiUrl}
            </code>
            <button
              onClick={() => {
                navigator.clipboard.writeText(apiUrl)
                setCopied(true)
                setTimeout(() => setCopied(false), 2000)
              }}
              className="text-xs px-3 py-1.5 rounded-lg flex-shrink-0 active:scale-95 transition-all"
              style={{
                background: copied ? 'rgba(64,214,142,0.15)' : 'rgba(91,141,239,0.15)',
                color: copied ? '#40d68e' : '#5b8def',
                border: `1px solid ${copied ? 'rgba(64,214,142,0.3)' : 'rgba(91,141,239,0.3)'}`,
              }}
            >
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
          <div className="mt-2 text-sm" style={{ color: '#d0d0d8' }}>
            4. Add <code className="px-1 rounded" style={{ background: 'rgba(255,255,255,0.06)' }}>user_id</code> field = <strong style={{ color: '#40d68e' }}>{selectedUser}</strong>
          </div>
          <div className="mt-1 text-sm" style={{ color: '#d0d0d8' }}>
            5. Set schedule: daily at 7:00 AM
          </div>
        </div>

        {/* Option 2: Free — Apple Shortcut */}
        <div
          className="rounded-2xl p-5 mb-8"
          style={{
            background: 'rgba(245,160,48,0.06)',
            border: '1px solid rgba(245,160,48,0.15)',
          }}
        >
          <div className="text-sm font-semibold mb-2" style={{ color: '#f5a030' }}>
            🆓 Option 2: Free — Apple Shortcut
          </div>
          <div className="text-sm leading-relaxed" style={{ color: '#a0a0b0' }}>
            Build an Apple Shortcut that reads Apple Health data and POSTs to your API.
            Free but more setup steps. Follow the guide below.
          </div>
        </div>

        {/* API URL + JSON Template */}
        <div className="mb-8">
          <div
            className="text-[10px] font-semibold uppercase tracking-widest mb-2"
            style={{ color: '#60606f' }}
          >
            API Endpoint
          </div>
          <div
            className="rounded-xl p-4"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <code className="text-xs break-all" style={{ color: '#5b8def' }}>
              POST {apiUrl}
            </code>
          </div>

          <div
            className="text-[10px] font-semibold uppercase tracking-widest mb-2 mt-4"
            style={{ color: '#60606f' }}
          >
            JSON Body Template (for {selectedUser})
          </div>
          <div
            className="rounded-xl p-4"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <pre className="text-xs whitespace-pre-wrap" style={{ color: '#d0d0d8' }}>
{`{
  "user_id": "${selectedUser}",
  "weight": [Weight variable],
  "body_fat_pct": [Body Fat variable],
  "muscle_mass": [Muscle Mass variable],
  "bmi": [BMI variable],
  "steps": [Steps variable],
  "move_calories": [Active Energy variable],
  "exercise_minutes": [Exercise Minutes variable]
}`}
            </pre>
          </div>
        </div>

        {/* Steps */}
        <div
          className="text-[10px] font-semibold uppercase tracking-widest mb-4"
          style={{ color: '#60606f' }}
        >
          Apple Shortcut Setup Steps
        </div>

        <div className="space-y-4">
          {STEPS.map(step => (
            <div
              key={step.num}
              className="rounded-2xl p-5"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{
                    background: 'rgba(64,214,142,0.15)',
                    color: '#40d68e',
                  }}
                >
                  {step.num}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-[16px]">{step.title}</div>
                  <div className="text-sm mt-1" style={{ color: '#a0a0b0' }}>
                    {step.desc}
                  </div>
                  {step.num === 9 ? (
                    <div
                      className="mt-3 rounded-lg p-3 text-sm whitespace-pre-wrap"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        color: '#d0d0d8',
                      }}
                    >
                      {`URL: ${apiUrl}\nMethod: POST\nRequest Body: JSON\n\nAdd these fields:\n• "user_id" → Text → "${selectedUser}"\n• "weight" → Variable → weight\n• "body_fat_pct" → Variable → bodyFat\n• "muscle_mass" → Variable → muscleMass\n• "bmi" → Variable → bmi`}
                    </div>
                  ) : step.detail ? (
                    <div
                      className="mt-3 rounded-lg p-3 text-sm whitespace-pre-wrap"
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.06)',
                        color: '#d0d0d8',
                      }}
                    >
                      {step.detail}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Test */}
        <div className="mt-8">
          <div
            className="text-[10px] font-semibold uppercase tracking-widest mb-3"
            style={{ color: '#60606f' }}
          >
            Quick Test (paste in Terminal)
          </div>
          <div
            className="rounded-xl p-4 relative"
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <pre className="text-xs whitespace-pre-wrap overflow-x-auto" style={{ color: '#d0d0d8' }}>
              {testCurl}
            </pre>
            <button
              onClick={() => {
                navigator.clipboard.writeText(testCurl)
              }}
              className="absolute top-3 right-3 text-xs px-3 py-1.5 rounded-lg active:scale-95 transition-all"
              style={{
                background: 'rgba(91,141,239,0.15)',
                color: '#5b8def',
                border: '1px solid rgba(91,141,239,0.3)',
              }}
            >
              Copy
            </button>
          </div>
        </div>

        {/* Data that Hume syncs */}
        <div
          className="rounded-2xl p-5 mt-8"
          style={{
            background: 'rgba(139,92,246,0.06)',
            border: '1px solid rgba(139,92,246,0.15)',
          }}
        >
          <div className="text-sm font-semibold mb-3" style={{ color: '#8B5CF6' }}>
            📊 Hume Body Pod → Apple Health Mapping
          </div>
          <div className="space-y-2 text-sm">
            {[
              { hume: 'Weight', health: 'Body Mass (Weight)', field: 'weight' },
              { hume: 'Body Fat %', health: 'Body Fat Percentage', field: 'body_fat_pct' },
              { hume: 'Muscle Mass', health: 'Lean Body Mass', field: 'muscle_mass' },
              { hume: 'BMI', health: 'Body Mass Index', field: 'bmi' },
              { hume: 'BMR', health: 'Basal Energy Burned', field: 'bmr' },
              { hume: 'Hydration %', health: '(not in HealthKit)', field: 'hydration_pct' },
              { hume: 'Visceral Fat', health: '(not in HealthKit)', field: 'visceral_fat' },
              { hume: 'Metabolic Age', health: '(not in HealthKit)', field: 'metabolic_age' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2" style={{ color: '#a0a0b0' }}>
                <span className="w-28 flex-shrink-0" style={{ color: '#d0d0d8' }}>{item.hume}</span>
                <span style={{ color: '#60606f' }}>→</span>
                <span className="flex-1">{item.health}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 text-xs" style={{ color: '#60606f' }}>
            Note: Hydration, Visceral Fat, and Metabolic Age aren't in Apple Health.
            These would need to be entered manually or read from the Hume app directly.
          </div>
        </div>

        {/* Nav */}
        <div className="text-center mt-8 space-y-3">
          <a
            href="/quick/setup"
            className="block px-8 py-3 rounded-xl font-semibold text-sm transition-all active:scale-95"
            style={{
              background: 'rgba(91,141,239,0.1)',
              color: '#5b8def',
              border: '1px solid rgba(91,141,239,0.2)',
            }}
          >
            📅 Calendar Shortcut Setup →
          </a>
          <a
            href="/quick"
            className="block px-8 py-3 rounded-xl font-semibold text-sm transition-all active:scale-95"
            style={{
              background: 'rgba(255,255,255,0.05)',
              color: '#a0a0b0',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            ← Back to Quick Add
          </a>
        </div>
      </div>
    </div>
  )
}
