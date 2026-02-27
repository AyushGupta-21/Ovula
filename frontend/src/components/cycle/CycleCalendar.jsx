import { useState } from 'react';
import { C, PHASE_META, FLOW_LABELS } from '../../utils/constants';
import CycleEngine from '../../utils/cycleEngine';

export default function CycleCalendar({ phaseBounds, lastStart, logs, prediction, ovPred, fertile }) {
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(today.getDate());

  const year  = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay    = new Date(year, month, 1).getDay(); // 0=Sun

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  const calCycleDay = (d) =>
    CycleEngine.cycleDay(new Date(year, month, d), lastStart);
  const calPhaseIdx = (d) =>
    CycleEngine.getPhase(calCycleDay(d), phaseBounds);
  const isToday = (d) =>
    d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  const isFertile = (d) => {
    const cd = calCycleDay(d);
    return cd >= fertile.start && cd <= fertile.end;
  };
  const isOvulation = (d) => calCycleDay(d) === ovPred.day;

  const dateKey = (d) =>
    new Date(year, month, d).toISOString().split('T')[0];
  const logForDay = (d) => logs[dateKey(d)];

  const selectedCycleDay = calCycleDay(selectedDay);
  const selectedPhaseIdx = calPhaseIdx(selectedDay);
  const selectedPhase    = PHASE_META[selectedPhaseIdx];
  const selectedLog      = logForDay(selectedDay);

  return (
    <div style={{ padding: '16px 18px 0' }}>

      {/* Month navigator */}
      <div style={{ background: '#fff', borderRadius: 20, padding: '16px 18px',
        marginBottom: 14, boxShadow: '0 2px 16px rgba(232,36,94,0.07)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <button onClick={prevMonth} style={navBtn}>‹</button>
          <div style={{ fontWeight: 800, fontSize: 15, color: C.text }}>
            {viewDate.toLocaleString('en-IN', { month: 'long', year: 'numeric' })}
          </div>
          <button onClick={nextMonth} style={navBtn}>›</button>
        </div>

        {/* Phase legend */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
          {PHASE_META.map((p) => (
            <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: p.color }} />
              <span style={{ fontSize: 10, color: C.muted, fontWeight: 600 }}>{p.short}</span>
            </div>
          ))}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: C.gold }} />
            <span style={{ fontSize: 10, color: C.muted, fontWeight: 600 }}>Fertile</span>
          </div>
        </div>

        {/* Day headers */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 8 }}>
          {['S','M','T','W','T','F','S'].map((d, i) => (
            <div key={i} style={{ textAlign: 'center', fontSize: 11, fontWeight: 700,
              color: C.muted, padding: '4px 0' }}>{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
          {/* Empty cells for first week offset */}
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`e-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const phaseIdx  = calPhaseIdx(day);
            const phase     = PHASE_META[phaseIdx];
            const fertile_  = isFertile(day);
            const ovulation = isOvulation(day);
            const log       = logForDay(day);
            const selected  = day === selectedDay;
            const today_    = isToday(day);

            return (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                style={{
                  width: '100%', aspectRatio: '1', borderRadius: '50%', border: 'none',
                  background: selected ? phase.color
                    : ovulation ? C.gold + '44'
                    : fertile_ ? C.gold + '22'
                    : phase.color + '22',
                  color: selected ? '#fff' : today_ ? phase.color : C.text,
                  fontWeight: selected || today_ ? 800 : 400,
                  fontSize: 13, cursor: 'pointer', position: 'relative',
                  outline: today_ && !selected ? `2px solid ${phase.color}` : 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                {day}
                {log && (
                  <div style={{
                    position: 'absolute', bottom: 1, width: 4, height: 4,
                    borderRadius: '50%', background: selected ? '#fff' : C.primary,
                  }} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected day detail */}
      <div style={{ background: '#fff', borderRadius: 20, padding: '16px 18px',
        marginBottom: 14, boxShadow: '0 2px 16px rgba(232,36,94,0.07)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, color: C.text }}>
              {new Date(year, month, selectedDay).toLocaleDateString('en-IN', {
                weekday: 'long', day: 'numeric', month: 'long',
              })}
            </div>
            <div style={{ fontSize: 12, color: selectedPhase.color, fontWeight: 700, marginTop: 2 }}>
              {selectedPhase.icon} {selectedPhase.name} · Day {selectedCycleDay}
            </div>
          </div>
          {isFertile(selectedDay) && (
            <div style={{ background: C.gold + '22', color: C.gold, borderRadius: 10,
              padding: '4px 10px', fontSize: 11, fontWeight: 700 }}>
              {isOvulation(selectedDay) ? '✨ Peak' : '🌟 Fertile'}
            </div>
          )}
        </div>

        {selectedLog ? (
          <div>
            {selectedLog.flow > 0 && (
              <LogRow icon="🩸" label="Flow" value={FLOW_LABELS[selectedLog.flow]} />
            )}
            {selectedLog.mood !== undefined && (
              <LogRow icon="💭" label="Mood" value={['Low','Okay','Good','Great','Amazing'][selectedLog.mood]} />
            )}
            {selectedLog.symptoms?.length > 0 && (
              <LogRow icon="🌡️" label="Symptoms" value={selectedLog.symptoms.join(', ')} />
            )}
            {selectedLog.note && (
              <LogRow icon="📝" label="Note" value={selectedLog.note} />
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '16px 0', color: C.muted, fontSize: 13 }}>
            No log for this day yet.
          </div>
        )}
      </div>
      <div style={{ height: 10 }} />
    </div>
  );
}

function LogRow({ icon, label, value }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 8 }}>
      <span style={{ fontSize: 15 }}>{icon}</span>
      <div>
        <span style={{ fontSize: 11, color: '#8B5A6B', fontWeight: 700 }}>{label}: </span>
        <span style={{ fontSize: 13, color: '#1A0A10' }}>{value}</span>
      </div>
    </div>
  );
}

const navBtn = {
  background: '#F5F5F5', border: 'none', borderRadius: 10, width: 34, height: 34,
  fontSize: 18, cursor: 'pointer', color: '#1A0A10', fontWeight: 700,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
