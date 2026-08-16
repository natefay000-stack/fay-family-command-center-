"use client"

const STEPS = [
  {
    num: 1,
    title: "Open Shortcuts App",
    desc: "Tap the + button in the top right to create a new shortcut",
    detail: null,
  },
  {
    num: 2,
    title: 'Add "Ask for Input" Action',
    desc: 'Search for "Ask for Input" and add it',
    detail: 'Set the prompt to: "What\'s the event?"',
  },
  {
    num: 3,
    title: 'Add "Get Contents of URL" Action',
    desc: 'Search for "Get Contents of URL" and add it',
    detail: null,
  },
  {
    num: 4,
    title: "Configure the URL",
    desc: "Tap the URL field and paste:",
    detail: "https://2026-goal-calendar-4.vercel.app/api/events/quick",
  },
  {
    num: 5,
    title: "Set Method to POST",
    desc: 'Tap "Advanced" at the bottom, then set:',
    detail: 'Method → POST\nRequest Body → JSON\nTap "Add New Field" → Text\nKey: "text"\nValue: tap and select "Provided Input" (the variable from Step 2)',
  },
  {
    num: 6,
    title: 'Add "Get Dictionary Value" Action',
    desc: 'Search for "Get Dictionary Value" and add it',
    detail: 'Set Key to: "speak"',
  },
  {
    num: 7,
    title: 'Add "Speak Text" Action',
    desc: 'Search for "Speak Text" and add it',
    detail: "It will automatically use the dictionary value from Step 6",
  },
  {
    num: 8,
    title: "Name It & Add to Siri",
    desc: 'Tap the name at top, rename to "Add to Calendar"',
    detail: 'Now say "Hey Siri, Add to Calendar" — Siri will ask what the event is, then create it!',
  },
]

export default function ShortcutSetupPage() {
  const apiUrl = "https://2026-goal-calendar-4.vercel.app/api/events/quick"

  return (
    <div
      className="min-h-[100dvh] pb-20"
      style={{ background: "#0a0a0f", color: "#f0f0f5" }}
    >
      {/* Header */}
      <div
        className="px-5 pt-6 pb-5"
        style={{
          background: "linear-gradient(180deg, rgba(91,141,239,0.12) 0%, transparent 100%)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div className="max-w-lg mx-auto">
          <a
            href="/quick"
            className="text-xs mb-4 inline-block"
            style={{ color: "#5b8def" }}
          >
            ← Back to Quick Add
          </a>
          <div className="flex items-center gap-4">
            <div className="text-5xl">🗣️</div>
            <div>
              <h1 className="text-2xl font-bold">Siri Shortcut Setup</h1>
              <p className="text-sm mt-1" style={{ color: "#a0a0b0" }}>
                "Hey Siri, add to calendar" → done
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* One-Click Install */}
      <div className="max-w-lg mx-auto px-5 mt-6">
        <a
          href="/FayCalendarAdd.shortcut"
          className="block rounded-2xl p-5 mb-6 text-center transition-all active:scale-[0.98]"
          style={{
            background: "linear-gradient(135deg, rgba(91,141,239,0.2) 0%, rgba(64,214,142,0.2) 100%)",
            border: "1px solid rgba(91,141,239,0.3)",
            boxShadow: "0 0 30px rgba(91,141,239,0.1)",
          }}
        >
          <div className="text-3xl mb-2">⬇️</div>
          <div className="text-lg font-bold" style={{ color: "#f0f0f5" }}>
            Tap to Install Shortcut
          </div>
          <div className="text-sm mt-1" style={{ color: "#a0a0b0" }}>
            Opens in the Shortcuts app automatically
          </div>
        </a>

        <div className="text-center text-xs mb-8" style={{ color: "#60606f" }}>
          — or set it up manually below —
        </div>
      </div>

      {/* How It Works */}
      <div className="max-w-lg mx-auto px-5">
        <div
          className="rounded-2xl p-5 mb-8"
          style={{
            background: "rgba(64,214,142,0.06)",
            border: "1px solid rgba(64,214,142,0.15)",
          }}
        >
          <div className="text-sm font-semibold mb-2" style={{ color: "#40d68e" }}>
            How It Works
          </div>
          <div className="text-sm leading-relaxed" style={{ color: "#a0a0b0" }}>
            You'll create an Apple Shortcut that:
          </div>
          <div className="mt-3 space-y-2">
            {[
              "🎤  Asks you to describe the event",
              "📡  Sends it to your calendar API",
              "🗓️  Creates the Google Calendar event",
              "🔊  Siri reads back the confirmation",
            ].map((item, i) => (
              <div key={i} className="text-sm" style={{ color: "#d0d0d8" }}>
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* API URL Copy Box */}
        <div className="mb-8">
          <div
            className="text-[10px] font-semibold uppercase tracking-widest mb-2"
            style={{ color: "#60606f" }}
          >
            You'll need this URL
          </div>
          <div
            className="rounded-xl p-4 flex items-center gap-3"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <code
              className="text-xs flex-1 break-all"
              style={{ color: "#5b8def" }}
            >
              {apiUrl}
            </code>
            <button
              onClick={() => {
                navigator.clipboard.writeText(apiUrl)
              }}
              className="text-xs px-3 py-1.5 rounded-lg flex-shrink-0 active:scale-95 transition-all"
              style={{
                background: "rgba(91,141,239,0.15)",
                color: "#5b8def",
                border: "1px solid rgba(91,141,239,0.3)",
              }}
            >
              Copy
            </button>
          </div>
        </div>

        {/* Steps */}
        <div
          className="text-[10px] font-semibold uppercase tracking-widest mb-4"
          style={{ color: "#60606f" }}
        >
          Setup Steps
        </div>

        <div className="space-y-4">
          {STEPS.map(step => (
            <div
              key={step.num}
              className="rounded-2xl p-5"
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                  style={{
                    background: "rgba(91,141,239,0.15)",
                    color: "#5b8def",
                  }}
                >
                  {step.num}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-[16px]">{step.title}</div>
                  <div className="text-sm mt-1" style={{ color: "#a0a0b0" }}>
                    {step.desc}
                  </div>
                  {step.detail && (
                    <div
                      className="mt-3 rounded-lg p-3 text-sm whitespace-pre-wrap"
                      style={{
                        background: "rgba(255,255,255,0.04)",
                        border: "1px solid rgba(255,255,255,0.06)",
                        color: "#d0d0d8",
                      }}
                    >
                      {step.detail}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Voice Alternative */}
        <div
          className="rounded-2xl p-5 mt-8"
          style={{
            background: "rgba(91,141,239,0.06)",
            border: "1px solid rgba(91,141,239,0.15)",
          }}
        >
          <div className="text-sm font-semibold mb-2" style={{ color: "#5b8def" }}>
            💡 Want Voice Input Instead?
          </div>
          <div className="text-sm leading-relaxed" style={{ color: "#a0a0b0" }}>
            In Step 2, use <strong style={{ color: "#d0d0d8" }}>"Dictate Text"</strong> instead
            of "Ask for Input". This way Siri will listen to you speak the event
            instead of showing a text box. In Step 5, select the "Dictated Text"
            variable instead of "Provided Input".
          </div>
        </div>

        {/* Example Commands */}
        <div
          className="rounded-2xl p-5 mt-4"
          style={{
            background: "rgba(245,160,48,0.06)",
            border: "1px solid rgba(245,160,48,0.15)",
          }}
        >
          <div className="text-sm font-semibold mb-3" style={{ color: "#f5a030" }}>
            Example Things to Say
          </div>
          <div className="space-y-2">
            {[
              '"Mason baseball practice Saturday 8am"',
              '"Dalton game Friday 4pm at Mountain West"',
              '"Family dinner tomorrow 6:30pm"',
              '"Nate dentist Wednesday 2pm"',
              '"Mason tournament Feb 14 9am at St George"',
            ].map((ex, i) => (
              <div key={i} className="text-sm" style={{ color: "#a0a0b0" }}>
                🗣️ {ex}
              </div>
            ))}
          </div>
        </div>

        {/* Test */}
        <div className="text-center mt-8">
          <a
            href="/quick"
            className="inline-block px-8 py-3 rounded-xl font-semibold text-sm transition-all active:scale-95"
            style={{
              background: "linear-gradient(135deg, #5b8def 0%, #4070d0 100%)",
              color: "#fff",
            }}
          >
            Test It on the Web First →
          </a>
        </div>
      </div>
    </div>
  )
}
