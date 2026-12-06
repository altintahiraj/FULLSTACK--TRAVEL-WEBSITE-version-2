import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { sendChatMessage } from '../../Services/AiPlanner';
import './ChatWidget.css';

const WELCOME = "Hi! How can I make your holiday special? Ask me anything about destinations, budgets or itineraries.";

function TypingDots() {
  return (
    <div className="cw-msg cw-msg--ai">
      <div className="cw-avatar">AI</div>
      <div className="cw-typing">
        <span /><span /><span />
      </div>
    </div>
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: 'assistant', content: WELCOME }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;

    const updated = [...messages, { role: 'user', content: msg }];
    setMessages(updated);
    setInput('');
    setLoading(true);
    setError('');

    const history = updated
      .slice(1, -1)
      .map(m => ({ role: m.role, content: m.content }));

    try {
      const reply = await sendChatMessage(msg, history);
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  return (
    <>
      <button
        className={`cw-trigger ${open ? 'cw-trigger--open' : ''}`}
        onClick={() => setOpen(prev => !prev)}
        aria-label="Open AI chat"
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
          </svg>
        )}
        {!open && <span className="cw-trigger__label">AI Planner</span>}
      </button>

      {open && (
        <div className="cw-panel">
          <div className="cw-panel__header">
            <div className="cw-panel__header-info">
              <div className="cw-panel__avatar">AI</div>
              <div>
                <div className="cw-panel__name">Travel AI</div>
                <div className="cw-panel__status">Online · Always ready</div>
              </div>
            </div>
            <button className="cw-panel__close" onClick={() => setOpen(false)} aria-label="Close chat">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="cw-panel__messages">
            {messages.map((m, i) => (
              <div key={i} className={`cw-msg ${m.role === 'user' ? 'cw-msg--user' : 'cw-msg--ai'}`}>
                <div className="cw-avatar">{m.role === 'assistant' ? 'AI' : 'U'}</div>
                <div className="cw-bubble">
                  {m.role === 'assistant'
                    ? <ReactMarkdown>{m.content}</ReactMarkdown>
                    : m.content}
                </div>
              </div>
            ))}
            {loading && <TypingDots />}
            {error && <p className="cw-error">{error}</p>}
            <div ref={bottomRef} />
          </div>

          <div className="cw-panel__input-row">
            <textarea
              className="cw-textarea"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Type your question..."
              rows={1}
              disabled={loading}
            />
            <button
              className="cw-send"
              onClick={() => send()}
              disabled={loading || !input.trim()}
              aria-label="Send"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
