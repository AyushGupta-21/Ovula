import { C, PHASE_META } from '../../utils/constants';
import CycleEngine from '../../utils/cycleEngine';

export default function CycleOverview({
  todayCycleDay, todayPhaseIdx, phaseBounds, prediction, ovPred, fertile,
  daysUntilPeriod, fertilityToday, regularityScore, healthScore, latePct,
  irregFlags, futurePeriods, forecast, onLogToday,
}) {
  const phase = PHASE_META[todayPhaseIdx];
  const hormoneData = buildHormonePoints(todayCycleDay, prediction.predicted, ovPred.day);

  return (
    <div style={{ padding: '20px 18px 0' }}>

      {/* Phase Hero Card */}
      <div style={{
        background: `linear-gradient(135deg, ${phase.color}22, ${phase.color}08)`,
        border: `1.5px solid ${phase.color}44`, borderRadius: 20, padding: '20px',
        marginBottom: 14,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: 28, marginBottom: 6 }}>{phase.icon}</div>
            <div style={{ fontSize: 20, fontWeight: 900, color: phase.color }}>{phase.name}</div>
            <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>
              Day {todayCycleDay} of ~{Math.round(prediction.predicted)}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            {latePct > 0 ? (
              <div style={{ background: '#FFF3CD', borderRadius: 12, padding: '8px 14px' }}>
                <div style={{ fontSize: 11, color: '#856404', fontWeight: 700 }}>LATE</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#856404' }}>{latePct}%</div>
              </div>
            ) : (
              <div style={{ background: 'rgba(255,255,255,0.6)', borderRadius: 12, padding: '8px 14px' }}>
                <div style={{ fontSize: 11, color: C.muted, fontWeight: 700 }}>NEXT IN</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: phase.color }}>{daysUntilPeriod}d</div>
              </div>
            )}
          </div>
        </div>

        {/* Cycle progress bar */}
        <div style={{ marginTop: 16 }}>
          <div style={{ background: 'rgba(255,255,255,0.5)', borderRadius: 8, height: 8, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 8, background: phase.color,
              width: `${Math.min(100, (todayCycleDay / Math.round(prediction.predicted)) * 100)}%`,
              transition: 'width 0.5s',
            }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
            <span style={{ fontSize: 10, color: C.muted }}>Day 1</span>
            <span style={{ fontSize: 10, color: C.muted }}>Day {Math.round(prediction.predicted)}</span>
          </div>
        </div>

        {/* Phase bars for all 4 phases */}
        <div style={{ display: 'flex', gap: 3, marginTop: 10 }}>
          {PHASE_META.map((p, i) => {
            const bounds = [
              phaseBounds.menstruation, phaseBounds.follicular,
              phaseBounds.ovulation, phaseBounds.luteal,
            ][i];
            const width = (((bounds.end - bounds.start + 1) / Math.round(prediction.predicted)) * 100).toFixed(1);
            return (
              <div key={i} style={{ flex: `0 0 ${width}%`, height: 4, borderRadius: 4,
                background: i === todayPhaseIdx ? p.color : p.color + '44' }} />
            );
          })}
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 14 }}>
        <StatCard label="Regularity" value={`${regularityScore}%`} icon="📊" color={C.primary} />
        <StatCard label="Health Score" value={`${healthScore}/100`} icon="💚" color="#4CAF50" />
        <StatCard label="Fertility" value={`${fertilityToday}%`} icon="✨" color={C.gold} />
      </div>

      {/* Hormone curve SVG */}
      <div style={{ background: '#fff', borderRadius: 20, padding: '16px 20px', marginBottom: 14,
        boxShadow: '0 2px 16px rgba(232,36,94,0.07)' }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 }}>
          Hormone Levels Today
        </div>
        <HormoneBars data={hormoneData} />
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
          {[
            { key: 'e2', label: 'Estrogen', color: '#E8245E' },
            { key: 'p4', label: 'Progesterone', color: '#9B5DE5' },
            { key: 'lh', label: 'LH', color: '#F4A261' },
            { key: 'fsh', label: 'FSH', color: '#2EC4B6' },
          ].map(h => (
            <div key={h.key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: h.color }} />
              <span style={{ fontSize: 11, color: C.muted }}>{h.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Fertile window */}
      <div style={{ background: '#fff', borderRadius: 20, padding: '16px 20px', marginBottom: 14,
        boxShadow: '0 2px 16px rgba(232,36,94,0.07)' }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 }}>
          ✨ Fertile Window
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
          {[
            { label: 'Window Opens', value: `Day ${fertile.start}`, color: C.gold },
            { label: 'Peak (Ovulation)', value: `Day ${fertile.peak}`, color: '#F4A261' },
            { label: 'Window Closes', value: `Day ${fertile.end}`, color: C.muted },
          ].map(item => (
            <div key={item.label} style={{ textAlign: 'center', padding: '10px 8px',
              background: item.color + '12', borderRadius: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: item.color }}>{item.value}</div>
              <div style={{ fontSize: 10, color: C.muted, marginTop: 2, lineHeight: 1.3 }}>{item.label}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 10, fontSize: 12, color: C.muted, lineHeight: 1.5 }}>
          Ovulation predicted Day {ovPred.day} (range: Day {ovPred.earliest}–{ovPred.latest})
        </div>
      </div>

      {/* Today's forecast */}
      <div style={{ background: '#fff', borderRadius: 20, padding: '16px 20px', marginBottom: 14,
        boxShadow: '0 2px 16px rgba(232,36,94,0.07)' }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 4 }}>
          What to Expect Today
        </div>
        <div style={{ fontSize: 12, color: phase.color, fontWeight: 600, marginBottom: 12 }}>
          {forecast.hormones}
        </div>
        <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
          {[
            { label: 'Energy', val: forecast.energy },
            { label: 'Mood', val: forecast.mood },
            { label: 'Focus', val: forecast.focus },
            { label: 'Libido', val: forecast.libido },
          ].map(item => (
            <div key={item.label} style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: 11, color: C.muted, marginBottom: 4 }}>{item.label}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center' }}>
                {[5,4,3,2,1].map(n => (
                  <div key={n} style={{ width: 16, height: 4, borderRadius: 2,
                    background: n <= item.val ? phase.color : '#F5F5F5' }} />
                ))}
              </div>
            </div>
          ))}
        </div>
        {forecast.tips.slice(0, 2).map((tip, i) => (
          <div key={i} style={{ fontSize: 12, color: C.text, padding: '8px 10px',
            background: '#FFF5F8', borderRadius: 8, marginBottom: 6, lineHeight: 1.5 }}>
            💡 {tip}
          </div>
        ))}
      </div>

      {/* Future periods */}
      <div style={{ background: '#fff', borderRadius: 20, padding: '16px 20px', marginBottom: 14,
        boxShadow: '0 2px 16px rgba(232,36,94,0.07)' }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 }}>
          📅 Upcoming Periods
        </div>
        {futurePeriods.map((fp, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '10px 0', borderBottom: i < 2 ? '1px solid #FFF0F5' : 'none' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>
                {fp.start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
                Range: {fp.earliest.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} –{' '}
                {fp.latest.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </div>
            </div>
            <div style={{ background: C.primary + '18', color: C.primary, borderRadius: 10,
              padding: '4px 12px', fontSize: 12, fontWeight: 700 }}>
              Cycle {i + 1}
            </div>
          </div>
        ))}
      </div>

      {/* Irregularity flags */}
      {irregFlags.length > 0 && (
        <div style={{ background: '#FFF9EC', border: '1.5px solid #F4A261', borderRadius: 16,
          padding: '14px 16px', marginBottom: 14 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: C.gold, marginBottom: 8 }}>
            ⚠️ Cycle Flags
          </div>
          {irregFlags.slice(0, 3).map((f, i) => (
            <div key={i} style={{ fontSize: 12, color: C.text, marginBottom: 6,
              padding: '7px 10px', background: 'rgba(255,255,255,0.7)', borderRadius: 8 }}>
              {f.msg}
            </div>
          ))}
          <div style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>
            Consider discussing with your gynaecologist if irregularities persist.
          </div>
        </div>
      )}

      {/* Log today button */}
      <button onClick={onLogToday} style={{
        width: '100%', padding: '15px', borderRadius: 14, border: 'none',
        background: C.primary, color: '#fff', fontWeight: 700, fontSize: 15,
        fontFamily: "'DM Sans', sans-serif", cursor: 'pointer', marginBottom: 10,
      }}>
        + Log Today
      </button>
      <div style={{ height: 10 }} />
    </div>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div style={{ background: '#fff', borderRadius: 14, padding: '12px 10px', textAlign: 'center',
      boxShadow: '0 2px 10px rgba(232,36,94,0.06)' }}>
      <div style={{ fontSize: 18, marginBottom: 4 }}>{icon}</div>
      <div style={{ fontSize: 16, fontWeight: 900, color }}>{value}</div>
      <div style={{ fontSize: 10, color: '#8B5A6B', marginTop: 2 }}>{label}</div>
    </div>
  );
}

function HormoneBars({ data }) {
  const bars = [
    { key: 'e2', label: 'E₂', color: '#E8245E' },
    { key: 'p4', label: 'P₄', color: '#9B5DE5' },
    { key: 'lh', label: 'LH', color: '#F4A261' },
    { key: 'fsh', label: 'FSH', color: '#2EC4B6' },
  ];
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', height: 80 }}>
      {bars.map(b => (
        <div key={b.key} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <div style={{ width: '100%', background: '#F5F5F5', borderRadius: 6, height: 64, display: 'flex', alignItems: 'flex-end' }}>
            <div style={{
              width: '100%', borderRadius: 6, background: b.color,
              height: `${Math.max(4, (data[b.key] || 0) * 64)}px`,
              transition: 'height 0.6s ease',
            }} />
          </div>
          <span style={{ fontSize: 10, color: '#8B5A6B', fontWeight: 600 }}>{b.label}</span>
        </div>
      ))}
    </div>
  );
}

function buildHormonePoints(cd, cycleLen, ovDay) {
  return CycleEngine.hormoneCurve(cd, cycleLen || 28, ovDay || 14);
}
