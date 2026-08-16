"use client"

import { useState, useRef, useEffect } from "react"

interface EventResult {
  id: string
  title: string
  date: string
  time: string
  location: string | null
  user: string
  link: string
}

interface Message {
  id: string
  type: "user" | "system"
  text: string
  event?: EventResult
  error?: boolean
  timestamp: Date
}

const EXAMPLES = [
  "Mason baseball practice Saturday 8am",
  "Dalton game Friday 4pm @ Mountain West",
  "Family dinner tomorrow 6:30pm at Grandma's",
  "Nate dentist appointment Wed 2pm",
  "Mason tournament Feb 14 9am @ St George",
]

const USER_COLORS: Record<string, string> = {
  nate: "#5b8def",
  dalton: "#f06060",
  mason: "#f5a030",
  family: "#40d68e",
  "dalton-baseball": "#f06060",
  "mason-baseball": "#f5a030",
}

export default function QuickAddPage() {
  const [input, setInput] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [sending, setSending] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const sendEvent = async () => {
    const text = input.trim()
    if (!text || sending) return

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      type: "user",
      text,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, userMsg])
    setInput("")
    setSending(true)

    try {
      const res = await fetch("/api/events/quick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      })

      const data = await res.json()

      const sysMsg: Message = {
        id: `s-${Date.now()}`,
        type: "system",
        text: data.success ? data.speak : `❌ ${data.error || "Something went wrong"}`,
        event: data.success ? data.event : undefined,
        error: !data.success,
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, sysMsg])
    } catch (e) {
      const sysMsg: Message = {
        id: `s-${Date.now()}`,
        type: "system",
        text: "❌ Network error — couldn't reach the server",
        error: true,
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, sysMsg])
    }

    setSending(false)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendEvent()
    }
  }

  const useExample = (example: string) => {
    setInput(example)
    inputRef.current?.focus()
  }

  return (
    <div
      className="h-[100dvh] flex flex-col"
      style={{ background: "#0a0a0f", color: "#f0f0f5" }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4"
        style={{
          background: "rgba(255,255,255,0.03)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div>
          <div className="text-lg font-bold tracking-tight">
            <span style={{ color: "#f0f0f5" }}>FAY</span>{" "}
            <span style={{ color: "#60606f" }}>QUICK ADD</span>
          </div>
          <div className="text-xs" style={{ color: "#60606f" }}>
            Type naturally → Calendar event
          </div>
        </div>
        <a
          href="/demo/tv"
          className="text-xs px-3 py-1.5 rounded-full"
          style={{
            background: "rgba(255,255,255,0.06)",
            color: "#a0a0b0",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          ← TV
        </a>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-6">
            <div className="text-center">
              <div className="text-5xl mb-4">📅</div>
              <h2 className="text-xl font-semibold mb-2">Add Calendar Events</h2>
              <p className="text-sm" style={{ color: "#a0a0b0" }}>
                Just type like you're texting. Include who, what, when.
              </p>
            </div>

            <div className="w-full max-w-sm space-y-2">
              <div className="text-[10px] font-semibold uppercase tracking-widest text-center mb-3" style={{ color: "#60606f" }}>
                Try these
              </div>
              {EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  onClick={() => useExample(ex)}
                  className="w-full text-left px-4 py-3 rounded-xl text-sm transition-all active:scale-[0.98]"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    color: "#a0a0b0",
                  }}
                >
                  "{ex}"
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3 max-w-lg mx-auto">
            {messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className="max-w-[85%] rounded-2xl px-4 py-3"
                  style={
                    msg.type === "user"
                      ? {
                          background: "linear-gradient(135deg, #5b8def 0%, #4070d0 100%)",
                          borderBottomRightRadius: 6,
                        }
                      : msg.error
                      ? {
                          background: "rgba(240,96,96,0.1)",
                          border: "1px solid rgba(240,96,96,0.2)",
                          borderBottomLeftRadius: 6,
                        }
                      : {
                          background: "rgba(64,214,142,0.1)",
                          border: "1px solid rgba(64,214,142,0.2)",
                          borderBottomLeftRadius: 6,
                        }
                  }
                >
                  <div className="text-[15px] leading-relaxed">{msg.text}</div>

                  {msg.event && (
                    <div
                      className="mt-2 pt-2 text-xs space-y-1"
                      style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ background: USER_COLORS[msg.event.user] || "#40d68e" }}
                        />
                        <span style={{ color: "#a0a0b0" }}>
                          {msg.event.user} · {msg.event.date} · {msg.event.time}
                        </span>
                      </div>
                      {msg.event.location && (
                        <div style={{ color: "#60606f" }}>📍 {msg.event.location}</div>
                      )}
                    </div>
                  )}

                  <div className="text-[10px] mt-1" style={{ color: "rgba(255,255,255,0.3)" }}>
                    {msg.timestamp.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                  </div>
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div
                  className="rounded-2xl px-4 py-3"
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.06)",
                    borderBottomLeftRadius: 6,
                  }}
                >
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: "#60606f", animationDelay: "0ms" }} />
                    <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: "#60606f", animationDelay: "150ms" }} />
                    <div className="w-2 h-2 rounded-full animate-bounce" style={{ background: "#60606f", animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div
        className="px-4 py-3 pb-[env(safe-area-inset-bottom,12px)]"
        style={{
          background: "rgba(255,255,255,0.03)",
          borderTop: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div className="max-w-lg mx-auto flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Mason baseball practice Saturday 8am..."
            disabled={sending}
            className="flex-1 px-4 py-3.5 rounded-xl text-[16px] outline-none placeholder:text-gray-600"
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#f0f0f5",
              // 16px font prevents iOS zoom on focus
            }}
          />
          <button
            onClick={sendEvent}
            disabled={!input.trim() || sending}
            className="px-5 rounded-xl font-semibold text-sm transition-all active:scale-95"
            style={{
              background: input.trim() && !sending
                ? "linear-gradient(135deg, #5b8def 0%, #4070d0 100%)"
                : "rgba(255,255,255,0.06)",
              color: input.trim() && !sending ? "#fff" : "#60606f",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            {sending ? "..." : "Add"}
          </button>
        </div>
      </div>
    </div>
  )
}
