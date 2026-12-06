import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useTranslation } from 'react-i18next';
import { sendChatMessage } from '../../Services/AiPlanner';
import './AiPlanner.css';

const SUGGESTIONS = [
  'Beach holiday, 5 days, €500 budget',
  'Adventure trip, 7 days, €800',
  'Romantic city break, 3 days',
  'Family holiday, 10 days, €2000',
];

function TypingIndicator() {
  return (
    <div className="ai-msg">
      <div className="ai-msg__avatar">AI</div>
      <div className="ai-typing">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

export default function AiPlanner() {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState([{ role: 'assistant', content: t('aiPlanner.welcome') }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    setMessages(current => {
      if (current.length !== 1 || current[0].role !== 'assistant') return current;
      return [{ role: 'assistant', content: t('aiPlanner.welcome') }];
    });
  }, [i18n.language, t]);

  const handleSend = async (text) => {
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
      setError(t('aiPlanner.error'));
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="ai-planner">
      <div className="ai-planner__inner">
        <div className="ai-planner__header">
          <h1>{t('aiPlanner.title')}</h1>
          <p>{t('aiPlanner.subtitle')}</p>
        </div>

        {messages.length === 1 && (
          <div className="ai-planner__suggestions">
            {SUGGESTIONS.map(s => (
              <button key={s} className="ai-planner__chip" onClick={() => handleSend(s)}>
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="ai-planner__messages">
          {messages.map((m, i) => (
            <div key={i} className={`ai-msg ${m.role === 'user' ? 'ai-msg--user' : ''}`}>
              <div className="ai-msg__avatar">{m.role === 'assistant' ? 'AI' : 'U'}</div>
              <div className="ai-msg__bubble">
                {m.role === 'assistant' ? <ReactMarkdown>{m.content}</ReactMarkdown> : m.content}
              </div>
            </div>
          ))}
          {loading && <TypingIndicator />}
          {error && <p className="ai-planner__error">{error}</p>}
          <div ref={bottomRef} />
        </div>

        <div className="ai-planner__input-row">
          <textarea
            className="ai-planner__textarea"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder={t('aiPlanner.placeholder')}
            rows={1}
            disabled={loading}
          />
          <button
            className="ai-planner__send"
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            aria-label="Send"
          >
            {t('aiPlanner.send')}
          </button>
        </div>
      </div>
    </div>
  );
}
