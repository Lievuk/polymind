import { useState, useRef, useEffect } from 'react'
import ReactMarkdown from 'react-markdown'

const PROVIDERS = [
  { id: 'openai', name: 'OpenAI', icon: '🤖', models: ['gpt-3.5-turbo', 'gpt-4', 'gpt-4-turbo'], color: '#00A67E' },
  { id: 'anthropic', name: 'Anthropic', icon: '🧠', models: ['claude-3-haiku', 'claude-3-sonnet', 'claude-3-opus'], color: '#D97757' },
  { id: 'gemini', name: 'Google Gemini', icon: '✨', models: ['gemini-pro', 'gemini-1.5-pro', 'gemini-1.5-flash'], color: '#4285F4' },
  { id: 'mimo', name: 'MiMo Analytics', icon: '📊', models: ['mimo-analyzer'], color: '#FF6B35', desc: 'No API key needed — prompt analysis + multi-model simulation' },
]

export default function Home() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: '👋 Welcome to **PolyMind**! I\'m a multi-model AI playground.\n\nSelect a provider from the top bar and start chatting. Try **MiMo Analytics** for prompt analysis without an API key!' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [provider, setProvider] = useState('mimo')
  const [model, setModel] = useState('mimo-analyzer')
  const [temperature, setTemperature] = useState(0.7)
  const [showSettings, setShowSettings] = useState(false)
  const chatEnd = useRef(null)

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleProviderChange = (id) => {
    setProvider(id)
    const p = PROVIDERS.find(x => x.id === id)
    setModel(p.models[0])
  }

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMsg = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setLoading(true)

    try {
      const conv = messages.filter(m => m.role !== 'system').map(m => ({
        role: m.role,
        content: m.content
      }))

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg,
          conversation: conv.slice(-10), // last 10 for context
          model,
          provider,
          temperature
        })
      })

      const data = await res.json()
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: data.content || 'No response received',
        provider: provider,
        model: model
      }])
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ **Error**: ${err.message || 'Failed to connect'}`
      }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    setMessages([
      { role: 'assistant', content: '🧹 Chat cleared! Start a new conversation.' }
    ])
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-top">
          <h1 className="logo">
            <span className="logo-icon">🧬</span> PolyMind
          </h1>
          <span className="badge">v1.0</span>
          <button
            className={`btn-icon ${showSettings ? 'active' : ''}`}
            onClick={() => setShowSettings(!showSettings)}
            title="Settings"
          >
            ⚙️
          </button>
        </div>
        <p className="subtitle">Multi-Model AI Playground — GPT • Claude • Gemini • MiMo</p>
      </header>

      {/* Provider Tabs */}
      <div className="provider-tabs">
        {PROVIDERS.map(p => (
          <button
            key={p.id}
            className={`provider-tab ${provider === p.id ? 'active' : ''}`}
            style={provider === p.id ? { borderColor: p.color, background: p.color + '15' } : {}}
            onClick={() => handleProviderChange(p.id)}
          >
            <span className="provider-icon">{p.icon}</span>
            <span className="provider-name">{p.name}</span>
          </button>
        ))}
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="settings-panel">
          <div className="setting-row">
            <label>Model</label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="select-input"
            >
              {PROVIDERS.find(p => p.id === provider)?.models.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          <div className="setting-row">
            <label>Temperature: {temperature}</label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={temperature}
              onChange={(e) => setTemperature(parseFloat(e.target.value))}
              className="range-input"
            />
          </div>
          <div className="setting-row">
            <button onClick={clearChat} className="btn-clear">🗑️ Clear Chat</button>
          </div>
        </div>
      )}

      {/* MiMo Info Banner */}
      {provider === 'mimo' && (
        <div className="info-banner">
          📊 <strong>MiMo Analytics</strong> — Prompt analysis, token estimation, optimization tips & multi-model simulation.
          No API key required! Built for <strong>MiMo 100T</strong>.
        </div>
      )}

      {/* Chat Messages */}
      <div className="chat-container">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            <div className="message-avatar">
              {msg.role === 'user' ? '👤' : msg.provider === 'mimo' ? '📊' : '🤖'}
            </div>
            <div className="message-content">
              {msg.provider && msg.role === 'assistant' && (
                <div className="message-label">
                  {PROVIDERS.find(p => p.id === msg.provider)?.name || msg.provider}
                  {msg.model ? ` · ${msg.model}` : ''}
                </div>
              )}
              <div className="markdown-body">
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="message assistant">
            <div className="message-avatar">🤖</div>
            <div className="message-content">
              <div className="typing-indicator">
                <span></span><span></span><span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEnd} />
      </div>

      {/* Input Area */}
      <div className="input-area">
        <textarea
          className="input-field"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Message ${PROVIDERS.find(p => p.id === provider)?.name || 'PolyMind'}...`}
          rows={2}
          disabled={loading}
        />
        <button
          className="btn-send"
          onClick={sendMessage}
          disabled={loading || !input.trim()}
        >
          {loading ? '⏳' : '➤'}
        </button>
      </div>

      {/* Footer */}
      <footer className="footer">
        <span>Powered by <strong>PolyMind</strong> × <strong>MiMo 100T</strong></span>
      </footer>

      <style jsx>{`
        .app-container {
          max-width: 800px;
          margin: 0 auto;
          padding: 16px 16px 0;
          height: 100vh;
          display: flex;
          flex-direction: column;
          background: var(--bg);
          color: var(--text);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .header {
          text-align: center;
          padding: 16px 0 8px;
          flex-shrink: 0;
        }

        .header-top {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .logo {
          font-size: 1.5rem;
          font-weight: 700;
          margin: 0;
          background: linear-gradient(135deg, #FF6B35, #4285F4, #00A67E);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .logo-icon { -webkit-text-fill-color: initial; }

        .badge {
          font-size: 0.7rem;
          padding: 2px 8px;
          border-radius: 10px;
          background: var(--border);
          color: var(--text-secondary);
          font-weight: 600;
        }

        .btn-icon {
          background: none;
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 4px 8px;
          cursor: pointer;
          font-size: 1rem;
          margin-left: auto;
        }

        .btn-icon.active { background: var(--hover); }

        .subtitle {
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin: 4px 0 0;
        }

        .provider-tabs {
          display: flex;
          gap: 6px;
          padding: 8px 0;
          flex-shrink: 0;
          overflow-x: auto;
        }

        .provider-tab {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 12px;
          border: 2px solid var(--border);
          border-radius: 10px;
          background: var(--card-bg);
          cursor: pointer;
          font-size: 0.85rem;
          font-weight: 600;
          transition: all 0.2s;
          white-space: nowrap;
          color: var(--text);
        }

        .provider-tab:hover { background: var(--hover); }
        .provider-tab.active { border-width: 2px; }

        .provider-icon { font-size: 1.1rem; }
        .provider-name { font-size: 0.8rem; }

        .settings-panel {
          padding: 12px 16px;
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 10px;
          margin: 4px 0;
          flex-shrink: 0;
        }

        .setting-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 8px;
        }

        .setting-row:last-child { margin-bottom: 0; }

        .setting-row label { font-size: 0.85rem; font-weight: 600; }

        .select-input {
          padding: 4px 8px;
          border: 1px solid var(--border);
          border-radius: 6px;
          background: var(--bg);
          color: var(--text);
          font-size: 0.8rem;
        }

        .range-input {
          width: 150px;
          accent-color: var(--accent);
        }

        .btn-clear {
          padding: 6px 16px;
          border: 1px solid #e74c3c;
          border-radius: 6px;
          background: transparent;
          color: #e74c3c;
          cursor: pointer;
          font-size: 0.85rem;
          font-weight: 600;
          width: 100%;
        }

        .btn-clear:hover { background: #e74c3c15; }

        .info-banner {
          padding: 10px 16px;
          background: #FF6B3515;
          border: 1px solid #FF6B3540;
          border-radius: 10px;
          margin: 4px 0;
          font-size: 0.82rem;
          flex-shrink: 0;
          line-height: 1.4;
        }

        .chat-container {
          flex: 1;
          overflow-y: auto;
          padding: 12px 0;
          display: flex;
          flex-direction: column;
          gap: 12px;
          scrollbar-width: thin;
        }

        .message {
          display: flex;
          gap: 10px;
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .message-avatar {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          flex-shrink: 0;
          background: var(--card-bg);
          border: 1px solid var(--border);
        }

        .message-content {
          flex: 1;
          min-width: 0;
        }

        .message-label {
          font-size: 0.72rem;
          color: var(--text-secondary);
          margin-bottom: 4px;
          font-weight: 600;
        }

        .markdown-body {
          font-size: 0.9rem;
          line-height: 1.6;
          word-wrap: break-word;
        }

        .markdown-body :global(p) { margin: 4px 0; }
        .markdown-body :global(code) {
          background: var(--code-bg);
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.85em;
        }
        .markdown-body :global(pre) {
          background: var(--code-bg);
          padding: 12px;
          border-radius: 8px;
          overflow-x: auto;
          font-size: 0.8rem;
          border: 1px solid var(--border);
        }
        .markdown-body :global(table) {
          border-collapse: collapse;
          width: 100%;
          margin: 8px 0;
          font-size: 0.82rem;
        }
        .markdown-body :global(th), .markdown-body :global(td) {
          border: 1px solid var(--border);
          padding: 6px 10px;
          text-align: left;
        }
        .markdown-body :global(th) {
          background: var(--hover);
          font-weight: 600;
        }
        .markdown-body :global(blockquote) {
          border-left: 3px solid var(--accent);
          padding-left: 12px;
          margin: 8px 0;
          color: var(--text-secondary);
        }
        .markdown-body :global(hr) {
          border: none;
          border-top: 1px solid var(--border);
          margin: 12px 0;
        }
        .markdown-body :global(strong) { font-weight: 700; }
        .markdown-body :global(h2) { font-size: 1.1rem; margin: 12px 0 6px; }
        .markdown-body :global(h3) { font-size: 0.95rem; margin: 10px 0 4px; }
        .markdown-body :global(ul), .markdown-body :global(ol) { padding-left: 20px; margin: 4px 0; }
        .markdown-body :global(li) { margin: 2px 0; }

        .typing-indicator {
          display: flex;
          gap: 4px;
          padding: 8px 0;
        }

        .typing-indicator span {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--text-secondary);
          animation: bounce 1.4s infinite ease-in-out;
        }

        .typing-indicator span:nth-child(1) { animation-delay: 0s; }
        .typing-indicator span:nth-child(2) { animation-delay: 0.2s; }
        .typing-indicator span:nth-child(3) { animation-delay: 0.4s; }

        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0.6); }
          40% { transform: scale(1); }
        }

        .input-area {
          display: flex;
          gap: 8px;
          padding: 12px 0;
          flex-shrink: 0;
          border-top: 1px solid var(--border);
          background: var(--bg);
        }

        .input-field {
          flex: 1;
          padding: 10px 14px;
          border: 2px solid var(--border);
          border-radius: 12px;
          background: var(--card-bg);
          color: var(--text);
          font-size: 0.9rem;
          font-family: inherit;
          resize: none;
          outline: none;
          transition: border-color 0.2s;
        }

        .input-field:focus {
          border-color: var(--accent);
        }

        .input-field::placeholder {
          color: var(--text-secondary);
          opacity: 0.6;
        }

        .btn-send {
          width: 44px;
          height: 44px;
          border: none;
          border-radius: 12px;
          background: linear-gradient(135deg, #FF6B35, #e85d2c);
          color: white;
          font-size: 1.2rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: opacity 0.2s;
          flex-shrink: 0;
        }

        .btn-send:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .btn-send:not(:disabled):hover {
          opacity: 0.9;
        }

        .footer {
          text-align: center;
          padding: 8px 0 16px;
          font-size: 0.75rem;
          color: var(--text-secondary);
          flex-shrink: 0;
        }

        @media (max-width: 600px) {
          .provider-tab { font-size: 0.75rem; padding: 6px 8px; }
          .provider-name { display: none; }
          .provider-tab { justify-content: center; }
          .markdown-body :global(table) { font-size: 0.75rem; }
          .markdown-body :global(th), .markdown-body :global(td) { padding: 4px 6px; }
        }
      `}</style>

      <style jsx global>{`
        :root {
          --bg: #0f0f1a;
          --card-bg: #1a1a2e;
          --text: #e8e8f0;
          --text-secondary: #8888a0;
          --border: #2a2a40;
          --hover: #252540;
          --accent: #FF6B35;
          --code-bg: #16162a;
        }

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          background: var(--bg);
          color: var(--text);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          -webkit-font-smoothing: antialiased;
        }

        ::-webkit-scrollbar {
          width: 6px;
        }

        ::-webkit-scrollbar-track {
          background: transparent;
        }

        ::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 3px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: var(--text-secondary);
        }
      `}</style>
    </div>
  )
}