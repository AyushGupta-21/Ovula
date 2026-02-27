import { useState, useRef, useEffect } from 'react';
import api from '../../services/api';

const C = { primary: '#E8245E', bg: '#FFF5F8', muted: '#8B5A6B', text: '#1A0A10' };

export default function AiChatModal({ onClose, cycleContext = {} }) {
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: "Hi! I'm Ovula AI 🌸\n\nI can help with questions about your cycle, hormones, PCOS, fertility, and more. Everything is confidential.\n\nWhat's on your mind?",
  }]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const send = async () => {
    const msg = input.trim();
    if (!msg || loading) return;
    const userMsg  = { role: 'user', content: msg };
    const newMsgs  = [...messages, userMsg];
    setMessages(newMsgs);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/ai/chat', { messages: newMsgs, cycleContext });
      setMessages((prev) => [...prev, { role: 'assistant', content: data.data.reply }]);
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Connection error. Please try again.';
      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: `⚠️ ${errMsg}`,
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const QUICK = ['My cycle is late', 'PCOS symptoms?', 'Fertile window help', 'PMS relief tips'];

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,10,16,0.6)',
      zIndex: 300, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div style={{ background: '#fff', borderRadius: '28px 28px 0 0', width: '100%',
        maxWidth: 430, height: '88vh', display: 'flex', flexDirection: 'column' }}>

        {/* Header */}
        <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid #FFD6E5',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#9B5DE5',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🌸</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15, color: C.text }}>Ovula AI</div>
              <div style={{ fontSize: 11, color: C.muted }}>Women's health companion · Confidential</div>
            </div>
          </div>
          <button onClick={onClose} style={{ border: 'none', background: '#F5F5F5', borderRadius: '50%',
            width: 34, height: 34, fontSize: 20, cursor: 'pointer', color: C.muted,
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 18px' }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display: 'flex',
              justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: 12 }}>
              {m.role === 'assistant' && (
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#9B5DE5',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14, marginRight: 8, flexShrink: 0, alignSelf: 'flex-end' }}>🌸</div>
              )}
              <div style={{
                maxWidth: '78%', padding: '12px 16px', borderRadius: m.role === 'user'
                  ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
                background: m.role === 'user' ? C.primary : '#F9F0F4',
                color: m.role === 'user' ? '#fff' : C.text,
                fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap',
                fontFamily: "'DM Sans', sans-serif",
              }}>
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#9B5DE5',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🌸</div>
              <div style={{ background: '#F9F0F4', padding: '12px 16px', borderRadius: '4px 18px 18px 18px',
                display: 'flex', gap: 5 }}>
                {[0, 1, 2].map((i) => (
                  <div key={i} style={{ width: 8, height: 8, borderRadius: '50%',
                    background: C.primary, animation: `bounce${i} 1.4s ease-in-out infinite` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts (only show if no user messages yet) */}
        {messages.length === 1 && (
          <div style={{ padding: '0 18px 8px', display: 'flex', gap: 6, flexWrap: 'wrap', flexShrink: 0 }}>
            {QUICK.map((q) => (
              <button key={q} onClick={() => { setInput(q); }}
                style={{ padding: '6px 12px', borderRadius: 20, border: `1.5px solid ${C.primary}44`,
                  background: C.primary + '10', color: C.primary, fontSize: 12, fontWeight: 600,
                  cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{ padding: '10px 16px 24px', borderTop: '1px solid #FFD6E5',
          display: 'flex', gap: 8, flexShrink: 0 }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask me anything about your health…"
            rows={1}
            style={{ flex: 1, padding: '12px 16px', borderRadius: 24, border: '1.5px solid #FFD6E5',
              fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: 'none',
              resize: 'none', overflowY: 'hidden' }}
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            style={{ padding: '12px 18px', borderRadius: 24, border: 'none',
              background: C.primary, color: '#fff', fontWeight: 700, cursor: 'pointer',
              opacity: (!input.trim() || loading) ? 0.4 : 1, flexShrink: 0,
              fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
            ↑
          </button>
        </div>
      </div>
    </div>
  );
}
