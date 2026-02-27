import { useState } from 'react';
import { C } from '../../utils/constants';
import api from '../../services/api';

export default function CycleHistory({ cycles, onAdd, onDelete }) {
  const [addMode, setAddMode]   = useState(false);
  const [newDate, setNewDate]   = useState('');
  const [newDays, setNewDays]   = useState(5);
  const [saving, setSaving]     = useState(false);
  const [deleting, setDeleting] = useState(null);

  const handleAdd = async () => {
    if (!newDate) return;
    setSaving(true);
    try {
      await onAdd(newDate, newDays);
      setNewDate('');
      setNewDays(5);
      setAddMode(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    try {
      await api.delete(`/cycles/${id}`);
      onDelete(id);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div style={{ padding: '16px 18px 0' }}>

      {/* Add period button */}
      {!addMode ? (
        <button
          onClick={() => setAddMode(true)}
          style={{ width: '100%', padding: '14px', borderRadius: 14, border: `2px dashed ${C.primary}44`,
            background: C.primary + '08', color: C.primary, fontWeight: 700, fontSize: 14,
            fontFamily: "'DM Sans', sans-serif", cursor: 'pointer', marginBottom: 16 }}>
          + Add Period Start Date
        </button>
      ) : (
        <div style={{ background: '#fff', borderRadius: 20, padding: '18px 18px',
          marginBottom: 16, boxShadow: '0 2px 16px rgba(232,36,94,0.07)' }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 14 }}>
            Add Period Start
          </div>
          <label style={labelStyle}>Period Start Date</label>
          <input
            type="date"
            value={newDate}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => setNewDate(e.target.value)}
            style={inputStyle}
          />
          <label style={{ ...labelStyle, marginTop: 12 }}>Period Duration (days)</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
            {[2, 3, 4, 5, 6, 7, 8].map((d) => (
              <button
                key={d}
                onClick={() => setNewDays(d)}
                style={{
                  padding: '8px 14px', borderRadius: 10, border: 'none', cursor: 'pointer',
                  background: newDays === d ? C.primary : '#F5F5F5',
                  color: newDays === d ? '#fff' : C.text,
                  fontWeight: 700, fontSize: 14, fontFamily: "'DM Sans', sans-serif",
                }}>
                {d}d
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button onClick={() => setAddMode(false)} style={{ ...cancelBtn }}>Cancel</button>
            <button onClick={handleAdd} disabled={!newDate || saving}
              style={{ ...saveBtn, opacity: !newDate ? 0.5 : 1 }}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      )}

      {/* History list */}
      {cycles.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: C.muted }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📅</div>
          <div style={{ fontSize: 14 }}>No cycle history yet.</div>
          <div style={{ fontSize: 12, marginTop: 6 }}>Add your first period start date above.</div>
        </div>
      ) : (
        cycles.map((cycle, i) => (
          <div key={cycle.id} style={{ background: '#fff', borderRadius: 16, padding: '14px 16px',
            marginBottom: 10, boxShadow: '0 2px 10px rgba(232,36,94,0.06)',
            display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: C.primary + '18',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
              flexShrink: 0 }}>
              🩸
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>
                {new Date(cycle.startDate).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'long', year: 'numeric',
                })}
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
                {cycle.periodDays}d period
                {cycle.cycleLength ? ` · Cycle: ${cycle.cycleLength}d` : ' · (ongoing)'}
              </div>
            </div>
            {i === 0 && (
              <div style={{ background: C.primary + '18', color: C.primary, borderRadius: 10,
                padding: '3px 10px', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                Current
              </div>
            )}
            {i > 0 && (
              <button
                onClick={() => handleDelete(cycle.id)}
                disabled={deleting === cycle.id}
                style={{ background: 'none', border: 'none', cursor: 'pointer',
                  color: C.muted, fontSize: 20, padding: '4px', lineHeight: 1 }}>
                {deleting === cycle.id ? '…' : '×'}
              </button>
            )}
          </div>
        ))
      )}
      <div style={{ height: 10 }} />
    </div>
  );
}

const labelStyle  = { fontSize: 12, fontWeight: 700, color: '#8B5A6B', display: 'block' };
const inputStyle  = {
  width: '100%', padding: '11px 14px', borderRadius: 12, border: '1.5px solid #FFD6E5',
  fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: 'none', marginTop: 6, boxSizing: 'border-box',
};
const cancelBtn = {
  flex: 1, padding: '13px', borderRadius: 12, border: '1.5px solid #FFD6E5',
  background: '#fff', color: '#8B5A6B', fontWeight: 600, fontSize: 14,
  fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
};
const saveBtn = {
  flex: 2, padding: '13px', borderRadius: 12, border: 'none',
  background: '#E8245E', color: '#fff', fontWeight: 700, fontSize: 14,
  fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
};
