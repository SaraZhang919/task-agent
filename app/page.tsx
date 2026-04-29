'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Message } from '@/lib/agent'

function renderMarkdown(text: string) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[hul])/gm, '')
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      if (line.startsWith('<h') || line.startsWith('<ul') || line.startsWith('<li')) return line
      return `<p>${line}</p>`
    })
    .join('')
}

const QUICK_PROMPTS = [
  "I need to write our Q3 investor update",
  "I'm hiring our first Head of Sales",
  "I have to respond to a key customer complaint",
  "I'm preparing our monthly team all-hands",
]

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [streaming, setStreaming] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => { scrollToBottom() }, [messages, streaming, scrollToBottom])

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || loading) return

    const userMsg: Message = { role: 'user', content: text.trim() }
    const newMessages = [...messages, userMsg]
    setMessages(newMessages)
    setInput('')
    setLoading(true)
    setStreaming('')

    if (textareaRef.current) {
      textareaRef.current.style.height = '44px'
    }

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      })

      if (!res.ok) throw new Error('API error')

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let full = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const lines = decoder.decode(value).split('\n')
        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const { text } = JSON.parse(line.slice(6))
              full += text
              setStreaming(full)
            } catch {}
          }
        }
      }

      setMessages(prev => [...prev, { role: 'assistant', content: full }])
      setStreaming('')
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Something went wrong. Check your API key and try again.'
      }])
    } finally {
      setLoading(false)
    }
  }, [messages, loading])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    e.target.style.height = '44px'
    e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px'
  }

  const resetChat = () => {
    setMessages([])
    setStreaming('')
    setInput('')
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-logo">
          <div className="header-icon">⬡</div>
          <span className="header-title">Growth Agent</span>
        </div>
        <span className="header-badge">GPT-4o mini · task diagnosis</span>
        <button className="new-chat-btn" onClick={resetChat}>new session</button>
      </header>

      {/* Messages */}
      <div className="messages">
        {messages.length === 0 && !streaming ? (
          <div className="empty-state">
            <div className="empty-icon">◈</div>
            <div className="empty-title">What are you about<br /><em>to work on?</em></div>
            <div className="empty-subtitle">
              Describe a task and I'll diagnose whether it's pure execution or genuine learning — then guide you through it properly.
            </div>
            <div className="quick-prompts">
              {QUICK_PROMPTS.map((p, i) => (
                <button key={i} className="quick-prompt" onClick={() => sendMessage(p)}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role}`}>
                <div className="message-avatar">
                  {msg.role === 'user' ? 'you' : '◈'}
                </div>
                <div
                  className="message-content"
                  dangerouslySetInnerHTML={{
                    __html: msg.role === 'assistant'
                      ? renderMarkdown(msg.content)
                      : msg.content
                  }}
                />
              </div>
            ))}

            {/* Streaming message */}
            {streaming && (
              <div className="message assistant">
                <div className="message-avatar">◈</div>
                <div
                  className="message-content"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(streaming) + '<span class="cursor"></span>' }}
                />
              </div>
            )}

            {/* Thinking indicator */}
            {loading && !streaming && (
              <div className="message assistant">
                <div className="message-avatar">◈</div>
                <div className="message-content">
                  <div className="thinking">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="input-area">
        <div className="input-row">
          <textarea
            ref={textareaRef}
            className="input-box"
            placeholder="Describe a task or answer the agent's question..."
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={loading}
          />
          <button
            className="send-btn"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
          >
            ↑
          </button>
        </div>
        <div className="input-hint">Enter to send · Shift+Enter for new line</div>
      </div>
    </div>
  )
}
