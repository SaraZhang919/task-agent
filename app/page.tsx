'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Message } from '@/lib/agent'

function renderContent(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>[\s\S]*?<\/li>(\n|$))+/g, (match) => `<ul>${match}</ul>`)
    .split('\n\n')
    .map(block => {
      block = block.trim()
      if (!block) return ''
      if (block.startsWith('<h') || block.startsWith('<ul')) return block
      return `<p>${block}</p>`
    })
    .join('')
}

const QUICK_PROMPTS = [
  "I'm about to write our monthly investor update",
  "I need to have a tough performance conversation with a senior hire",
  "We're deciding whether to kill a product feature",
  "I have to prepare for a key enterprise sales pitch",
  "I'm onboarding our first non-founding employee",
]

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [streaming, setStreaming] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streaming])

  const send = useCallback(async (text: string) => {
    if (!text.trim() || loading) return
    const userMsg: Message = { role: 'user', content: text.trim() }
    const next = [...messages, userMsg]
    setMessages(next)
    setInput('')
    setLoading(true)
    setStreaming('')
    if (textareaRef.current) textareaRef.current.style.height = '22px'

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next }),
      })
      if (!res.ok) throw new Error('API error')

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let full = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        for (const line of decoder.decode(value).split('\n')) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              full += JSON.parse(line.slice(6)).text
              setStreaming(full)
            } catch {}
          }
        }
      }

      setMessages(prev => [...prev, { role: 'assistant', content: full }])
      setStreaming('')
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Something went wrong. Please check your API key.'
      }])
    } finally {
      setLoading(false)
    }
  }, [messages, loading])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(input)
    }
  }

  const onInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    e.target.style.height = '22px'
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px'
  }

  const isEmpty = messages.length === 0 && !streaming

  return (
    <div className="app">

      {/* Header */}
      <header className="header">
        <div className="header-left">
          <div className="header-icon">
            <svg viewBox="0 0 12 12"><path d="M6 1L7.5 4.5H11L8 7L9.5 11L6 8.5L2.5 11L4 7L1 4.5H4.5L6 1Z"/></svg>
          </div>
          <span className="header-title">Growth Agent</span>
        </div>
        <div className="header-right">
          <span className="header-model">gpt-4o-mini</span>
          {!isEmpty && (
            <button className="btn-ghost" onClick={() => { setMessages([]); setStreaming('') }}>
              New session
            </button>
          )}
        </div>
      </header>

      {/* Content */}
      <div className="messages">
        {isEmpty ? (
          <div className="empty">
            <span className="empty-eyebrow">Task diagnosis</span>
            <h1 className="empty-heading">
              What are you about<br />
              <em>to work on?</em>
            </h1>
            <p className="empty-body">
              Describe a task and I'll help you figure out whether it's pure execution, 
              where the learning is hiding, and how to approach it so you're actually 
              building judgment — not just getting things done.
            </p>
            <div className="empty-prompts">
              <div className="empty-prompt-label">Try one of these</div>
              {QUICK_PROMPTS.map((p, i) => (
                <button key={i} className="prompt-chip" onClick={() => send(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <div className="message-meta">
                  {msg.role === 'user' ? 'You' : 'Agent'}
                </div>
                <div
                  className="message-body"
                  dangerouslySetInnerHTML={{
                    __html: msg.role === 'assistant'
                      ? renderContent(msg.content)
                      : msg.content
                  }}
                />
              </div>
            ))}

            {streaming && (
              <div className="message assistant">
                <div className="message-meta">Agent</div>
                <div
                  className="message-body"
                  dangerouslySetInnerHTML={{
                    __html: renderContent(streaming) + '<span class="cursor"></span>'
                  }}
                />
              </div>
            )}

            {loading && !streaming && (
              <div className="message assistant">
                <div className="message-meta">Agent</div>
                <div className="message-body">
                  <div className="thinking">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="input-area">
        <div className="input-wrap">
          <textarea
            ref={textareaRef}
            className="input-box"
            placeholder={isEmpty ? "Describe what you're about to work on..." : "Reply..."}
            value={input}
            onChange={onInput}
            onKeyDown={onKeyDown}
            rows={1}
            disabled={loading}
          />
          <button
            className="send-btn"
            onClick={() => send(input)}
            disabled={!input.trim() || loading}
          >
            ↑
          </button>
        </div>
        <div className="input-hint">Enter to send · Shift + Enter for new line</div>
      </div>

    </div>
  )
}
