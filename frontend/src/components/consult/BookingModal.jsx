import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { C } from '../../utils/constants';
import api from '../../services/api';

export default function BookingModal({ doctor, onClose, onBooked }) {
  const [mode, setMode]       = useState(doctor.modes?.[0] || 'VIDEO');
  const [date, setDate]       = useState('');
  const [slots, setSlots]     = useState([]);
  const [slot, setSlot]       = useState('');
  const [notes, setNotes]     = useState('');
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError]     = useState('');

  // Min date = tomorrow
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split('T')[0];

  // Max date = 30 days out
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 30);
  const maxDateStr = maxDate.toISOString().split('T')[0];

  useEffect(() => {
    if (!date) return;
    setSlot('');
    setSlots([]);
    setLoading(true);
    api.get(`/consult/doctors/${doctor.id}/slots?date=${date}`)
      .then((r) => setSlots(r.data.data.slots || []))
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, [date, doctor.id]);

  const handleBook = async () => {
    if (!date || !slot) return;
    setError('');
    setBooking(true);
    try {
      const { data } = await api.post('/consult/appointments', {
        doctorId: doctor.id, date, slot, mode, notes,
      });
      setConfirmed(true);
      onBooked && onBooked(data.data.appointment);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please try another slot.');
    } finally {
      setBooking(false);
    }
  };

  if (confirmed) {
    return (
      <Modal onClose={onClose}>
        <div style={{ textAlign: 'center', padding: '10px 0 20px' }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>✅</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#4CAF50', marginBottom: 8 }}>
            Appointment Confirmed!
          </div>
          <div style={{ fontSize: 14, color: C.muted, lineHeight: 1.6, marginBottom: 16 }}>
            <strong>{doctor.name}</strong>
            <br />
            {new Date(date + 'T12:00').toLocaleDateString('en-IN', {
              weekday: 'long', day: 'numeric', month: 'long',
            })} at <strong>{slot}</strong>
            <br />
            Mode: {mode === 'VIDEO' ? '📹 Video Call' : '🏥 In-Clinic'}
          </div>
          <div style={{ background: '#F0FFF4', borderRadius: 14, padding: '14px',
            fontSize: 13, color: '#2E7D32', lineHeight: 1.5, marginBottom: 20 }}>
            You'll receive a confirmation on your registered number.
            Join link will be sent 15 minutes before the appointment.
          </div>
          <button onClick={onClose} style={primaryBtn}>Done</button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal onClose={onClose}>
      {/* Doctor card */}
      <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 20,
        padding: '14px 16px', background: '#FFF5F8', borderRadius: 16 }}>
        <div style={{ width: 52, height: 52, borderRadius: '50%', background: C.primary + '20',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>
          {doctor.avatar || '👩‍⚕️'}
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 15, color: C.text }}>{doctor.name}</div>
          <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{doctor.specialty}</div>
          <div style={{ fontSize: 12, color: C.primary, fontWeight: 700, marginTop: 2 }}>
            ₹{((doctor.fee || 0) / 100).toFixed(0)} · {doctor.exp} exp
          </div>
        </div>
      </div>

      {/* Mode selector */}
      <div style={{ marginBottom: 16 }}>
        <Label>Consultation Mode</Label>
        <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
          {(doctor.modes || ['VIDEO']).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                flex: 1, padding: '12px', borderRadius: 12, cursor: 'pointer',
                border: `2px solid ${mode === m ? C.primary : '#FFD6E5'}`,
                background: mode === m ? C.primary + '10' : '#fff',
                fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: mode === m ? 700 : 400,
                color: mode === m ? C.primary : C.muted,
              }}>
              {m === 'VIDEO' ? '📹 Video Call' : '🏥 In-Clinic'}
            </button>
          ))}
        </div>
      </div>

      {/* Date picker */}
      <div style={{ marginBottom: 16 }}>
        <Label>Select Date</Label>
        <input
          type="date"
          min={minDateStr}
          max={maxDateStr}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          style={{ ...inputStyle, marginTop: 8 }}
        />
      </div>

      {/* Slot picker */}
      {date && (
        <div style={{ marginBottom: 16 }}>
          <Label>Available Slots</Label>
          {loading ? (
            <div style={{ fontSize: 13, color: C.muted, marginTop: 8 }}>Loading slots…</div>
          ) : slots.length === 0 ? (
            <div style={{ fontSize: 13, color: C.muted, marginTop: 8 }}>
              No slots available for this date. Please try another day.
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              {slots.map((s) => (
                <button
                  key={s}
                  onClick={() => setSlot(s)}
                  style={{
                    padding: '9px 14px', borderRadius: 10, cursor: 'pointer', fontSize: 13,
                    border: `1.5px solid ${slot === s ? C.primary : '#FFD6E5'}`,
                    background: slot === s ? C.primary + '15' : '#fff',
                    color: slot === s ? C.primary : C.text,
                    fontWeight: slot === s ? 700 : 400,
                    fontFamily: "'DM Sans', sans-serif",
                  }}>
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Notes */}
      <div style={{ marginBottom: 16 }}>
        <Label>Reason for Visit (optional)</Label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g. Irregular cycles, PCOS follow-up, fertility query…"
          rows={2}
          style={{ ...inputStyle, marginTop: 8, resize: 'none', width: '100%', boxSizing: 'border-box' }}
        />
      </div>

      {error && <p style={{ color: C.primary, fontSize: 13, marginBottom: 10 }}>⚠️ {error}</p>}

      <button
        onClick={handleBook}
        disabled={!date || !slot || booking}
        style={{ ...primaryBtn, opacity: (!date || !slot) ? 0.4 : 1 }}>
        {booking ? 'Confirming…' : `Confirm Appointment · ₹${((doctor.fee || 0) / 100).toFixed(0)}`}
      </button>
    </Modal>
  );
}

function Label({ children }) {
  return (
    <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{children}</div>
  );
}

const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: 12, border: '1.5px solid #FFD6E5',
  fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: 'none',
};
const primaryBtn = {
  width: '100%', padding: '15px', borderRadius: 14, border: 'none',
  background: '#E8245E', color: '#fff', fontWeight: 700, fontSize: 15,
  fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
};
