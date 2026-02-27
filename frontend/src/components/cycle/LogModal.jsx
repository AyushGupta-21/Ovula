import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { C, FLOW_LABELS, MOOD_LABELS, MOOD_COLORS, SYMPTOM_LIST } from '../../utils/constants';

export default function LogModal({ date, existingLog, onSave, onClose }) {
  const [flow, setFlow]         = useState(existingLog?.flow ?? 0);
  const [mood, setMood]         = useState(existingLog?.mood ?? 2);
  const [symptoms, setSymptoms] = useState(existingLog?.symptoms ?? []);
  const [note, setNote]         = useState(existingLog?.note ?? '');
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(false);

  const toggleSymptom = (s) =>
    setSymptoms((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ date, flow, mood, symptoms, note });
      setSaved(true);
      setTimeout(() => { setSaved(false); onClose(); }, 1200);
    } finally {
      setSaving(false);
    }
  };

  const dateLabel = new Date(date + 'T12:00:00').toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long',
  });

  return (
    <Modal onClose={onClose}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 17, fontWeight: 800, color: C.text }}>Log Day</div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{dateLabel}</div>
        </div>
        <button onClick={onClose} style={closeBtnStyle}>×</button>
      </div>

      {/* Flow */}
      <Section label="🩸 Flow">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {FLOW_LABELS.map((label, i) => (
            <Chip key={i} label={label} active={flow === i} onClick={() => setFlow(i)} />
          ))}
        </div>
      </Section>

      {/* Mood */}
      <Section label="💭 Mood">
        <div style={{ display: 'flex', gap: 8 }}>
          {MOOD_LABELS.map((label, i) => (
            <button
              key={i}
              onClick={() => setMood(i)}
              style={{
                flex: 1, padding: '10px 4px', border: `2px solid ${mood === i ? MOOD_COLORS[i] : '#FFD6E5'}`,
                borderRadius: 12, background: mood === i ? MOOD_COLORS[i] + '22' : '#fff',
                cursor: 'pointer', fontSize: 18, lineHeight: 1,
              }}
              title={label}
            >
              {label.split(' ')[0]}
            </button>
          ))}
        </div>
        {mood !== null && (
          <div style={{ textAlign: 'center', fontSize: 12, color: MOOD_COLORS[mood], fontWeight: 700, marginTop: 6 }}>
            {MOOD_LABELS[mood]}
          </div>
        )}
      </Section>

      {/* Symptoms */}
      <Section label="🌡️ Symptoms">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {SYMPTOM_LIST.map((s) => (
            <Chip key={s} label={s} active={symptoms.includes(s)} onClick={() => toggleSymptom(s)} />
          ))}
        </div>
      </Section>

      {/* Notes */}
      <Section label="📝 Notes">
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="How are you feeling today? Any observations…"
          rows={3}
          style={{
            width: '100%', padding: '12px 14px', borderRadius: 12,
            border: '1.5px solid #FFD6E5', fontSize: 14, fontFamily: "'DM Sans', sans-serif",
            outline: 'none', resize: 'none', color: C.text, background: '#fff', boxSizing: 'border-box',
          }}
        />
      </Section>

      {/* Save */}
      <button
        onClick={handleSave}
        disabled={saving}
        style={{
          width: '100%', padding: '15px', borderRadius: 14, border: 'none',
          background: saved ? '#4CAF50' : C.primary, color: '#fff',
          fontWeight: 700, fontSize: 15, fontFamily: "'DM Sans', sans-serif",
          cursor: 'pointer', marginTop: 8, transition: 'background 0.3s',
        }}
      >
        {saved ? '✓ Saved!' : saving ? 'Saving…' : 'Save Log'}
      </button>
    </Modal>
  );
}

function Section({ label, children }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: C.text, marginBottom: 10 }}>{label}</div>
      {children}
    </div>
  );
}

function Chip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? C.primary + '22' : '#F5F5F5',
        color: active ? C.primary : '#555',
        border: `1.5px solid ${active ? C.primary : 'transparent'}`,
        borderRadius: 20, padding: '7px 14px', fontSize: 13,
        fontWeight: active ? 600 : 400, cursor: 'pointer',
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {label}
    </button>
  );
}

const closeBtnStyle = {
  background: '#F5F5F5', border: 'none', borderRadius: '50%',
  width: 34, height: 34, fontSize: 20, cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.muted,
};
