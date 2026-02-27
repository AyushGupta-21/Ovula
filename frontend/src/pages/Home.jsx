import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/common/BottomNav';
import LogModal from '../components/cycle/LogModal';
import AiChatModal from '../components/ai/AiChatModal';
import { AuthContext } from '../context/AuthContext';
import { useCycle } from '../hooks/useCycle';
import { C, PHASE_META, INSIGHTS } from '../utils/constants';
import Spinner from '../components/common/Spinner';

export default function Home() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const {
    todayCycleDay, todayPhaseIdx, daysUntilPeriod, fertilityToday,
    regularityScore, healthScore, latePct, prediction, ovPred,
    forecast, logs, upsertLog, futurePeriods, loading,
  } = useCycle();

  const today = new Date();
  const todayKey = today.toISOString().split('T')[0];

  const [logModal, setLogModal]   = useState(false);
  const [aiModal, setAiModal]     = useState(false);
  const [insightIdx, setInsightIdx] = useState(0);
  const phase = PHASE_META[todayPhaseIdx];

  if (loading) return <Spinner />;

  const firstName = user?.name?.split(' ')[0] || 'there';
  const greeting  = today.getHours() < 12 ? 'Good morning' : today.getHours() < 17 ? 'Good afternoon' : 'Good evening';

  const handleLogSave = async (logData) => {
    await upsertLog(logData.date, logData);
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: C.bg,
      minHeight: '100vh', maxWidth: 430, margin: '0 auto' }}>

      {/* Scrollable area */}
      <div style={{ paddingBottom: 88 }}>

        {/* ── HEADER ── */}
        <div style={{
          background: `linear-gradient(135deg, ${C.primaryDark}, ${C.primary} 60%, ${C.primaryLight})`,
          padding: '52px 24px 28px', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%',
            background: 'rgba(255,255,255,0.08)', top: -60, right: -40 }} />
          <div style={{ position: 'absolute', width: 100, height: 100, borderRadius: '50%',
            background: 'rgba(255,255,255,0.05)', bottom: -30, left: -20 }} />

          {/* Logo */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🌸</div>
              <div>
                <div style={{ color: '#fff', fontWeight: 900, fontSize: 18, lineHeight: 1 }}>Ovula</div>
                <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 10, marginTop: 1 }}>by Sheknowmics</div>
              </div>
            </div>
          </div>

          {/* Greeting */}
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>{greeting}, {firstName} 👋</div>
            <div style={{ color: '#fff', fontSize: 22, fontWeight: 900, marginTop: 4 }}>
              {phase.icon} {phase.name} Phase
            </div>
            <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 4 }}>
              Day {todayCycleDay} · {forecast.hormones}
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 8 }}>
            {[
              { label: latePct > 0 ? 'LATE' : 'NEXT IN', value: latePct > 0 ? `${latePct}%` : `${daysUntilPeriod}d`,
                color: latePct > 0 ? '#FFD60A' : '#fff' },
              { label: 'FERTILITY', value: `${fertilityToday}%`, color: '#fff' },
              { label: 'REGULARITY', value: `${regularityScore}%`, color: '#fff' },
              { label: 'HEALTH', value: `${healthScore}`, color: '#fff' },
            ].map((s) => (
              <div key={s.label} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 12,
                padding: '10px 6px', textAlign: 'center' }}>
                <div style={{ fontSize: 16, fontWeight: 900, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.7)', marginTop: 2, fontWeight: 600,
                  letterSpacing: 0.3 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── CONTENT ── */}
        <div style={{ padding: '16px 18px 0' }}>

          {/* Quick actions */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
            <button onClick={() => setLogModal(true)} style={quickBtn(C.primary)}>
              🩸 Log Today
            </button>
            <button onClick={() => setAiModal(true)} style={quickBtn('#9B5DE5')}>
              🌸 Ask Ovula AI
            </button>
          </div>

          {/* Today's insight rotating card */}
          <div style={{ background: INSIGHTS[insightIdx].color + '15',
            border: `1.5px solid ${INSIGHTS[insightIdx].color}30`,
            borderRadius: 16, padding: '16px', marginBottom: 14 }}>
            <div style={{ fontSize: 24, marginBottom: 6 }}>{INSIGHTS[insightIdx].icon}</div>
            <div style={{ background: INSIGHTS[insightIdx].color + '20', color: INSIGHTS[insightIdx].color,
              borderRadius: 8, padding: '2px 8px', fontSize: 10, fontWeight: 700,
              display: 'inline-block', marginBottom: 6 }}>{INSIGHTS[insightIdx].category}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.text, lineHeight: 1.4 }}>
              {INSIGHTS[insightIdx].title}
            </div>
            <div style={{ display: 'flex', gap: 4, marginTop: 10 }}>
              {INSIGHTS.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setInsightIdx(i)}
                  style={{ width: i === insightIdx ? 16 : 6, height: 6, borderRadius: 3, border: 'none',
                    background: i === insightIdx ? INSIGHTS[insightIdx].color : '#ddd', cursor: 'pointer',
                    transition: 'width 0.3s', padding: 0 }}
                />
              ))}
            </div>
          </div>

          {/* Phase tips */}
          <div style={card}>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 }}>
              {phase.icon} What to Focus on Today
            </div>
            {forecast.tips.map((tip, i) => (
              <div key={i} style={{ fontSize: 13, color: C.text, padding: '9px 12px',
                background: '#FFF5F8', borderRadius: 10, marginBottom: 8, lineHeight: 1.5 }}>
                💡 {tip}
              </div>
            ))}
          </div>

          {/* Next period */}
          {futurePeriods[0] && (
            <div style={card}>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 }}>
                📅 Next Period Prediction
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 20, fontWeight: 900, color: C.primary }}>
                    {futurePeriods[0].start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>
                    Range: {futurePeriods[0].earliest.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} –{' '}
                    {futurePeriods[0].latest.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </div>
                </div>
                <div style={{ background: C.primary + '15', color: C.primary, borderRadius: 12,
                  padding: '8px 16px', fontSize: 13, fontWeight: 700 }}>
                  in {daysUntilPeriod}d
                </div>
              </div>
            </div>
          )}

          {/* Ovulation window */}
          <div style={card}>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 }}>
              ✨ Fertile Window
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <MiniStat value={'Day ' + Math.max(1, ovPred.day - 6)} label="Opens"  color={C.gold}    />
              <MiniStat value={'Day ' + ovPred.day}                  label="Peak"   color="#F4A261"   />
              <MiniStat value={'Day ' + Math.min(35, ovPred.day + 1)} label="Closes" color={C.muted}  />
            </div>
          </div>

          {/* Today's log summary */}
          {logs[todayKey] && (
            <div style={{ ...card, border: '1.5px solid #FFD6E5' }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 8 }}>
                Today's Log
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {logs[todayKey].flow > 0 && (
                  <Pill text={`🩸 ${['None','Spotting','Light','Medium','Heavy'][logs[todayKey].flow]}`}
                    color={C.primary} />
                )}
                {logs[todayKey].mood !== undefined && (
                  <Pill text={['😔','😐','🙂','😊','🌟'][logs[todayKey].mood] + ' ' +
                    ['Low','Okay','Good','Great','Amazing'][logs[todayKey].mood]} color={C.purple} />
                )}
                {logs[todayKey].symptoms?.slice(0, 2).map((s) => (
                  <Pill key={s} text={s} color={C.teal} />
                ))}
              </div>
            </div>
          )}

          {/* Bottom shortcuts */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <NavCard icon="🧪" label="Order Test Kit" onClick={() => navigate('/shop')} color="#9B5DE5" />
            <NavCard icon="👩‍⚕️" label="Consult Doctor" onClick={() => navigate('/explore')} color="#2EC4B6" />
          </div>
        </div>
      </div>

      {/* Modals */}
      {logModal && (
        <LogModal
          date={todayKey}
          existingLog={logs[todayKey]}
          onSave={handleLogSave}
          onClose={() => setLogModal(false)}
        />
      )}
      {aiModal && (
        <AiChatModal
          onClose={() => setAiModal(false)}
          cycleContext={{
            cycleDay: todayCycleDay,
            phaseName: phase.name,
            symptoms: logs[todayKey]?.symptoms || [],
          }}
        />
      )}

      <BottomNav />
    </div>
  );
}

const card = {
  background: '#fff', borderRadius: 20, padding: '16px 18px', marginBottom: 14,
  boxShadow: '0 2px 16px rgba(232,36,94,0.07)',
};

const quickBtn = (bg) => ({
  padding: '14px 12px', borderRadius: 14, border: 'none', background: bg + '15',
  color: bg, fontWeight: 700, fontSize: 14, fontFamily: "'DM Sans', sans-serif",
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
});

function Pill({ text, color }) {
  return (
    <div style={{ background: color + '15', color, borderRadius: 20, padding: '4px 12px',
      fontSize: 12, fontWeight: 600 }}>{text}</div>
  );
}

function NavCard({ icon, label, onClick, color }) {
  return (
    <button onClick={onClick} style={{ ...card, cursor: 'pointer', border: 'none',
      display: 'flex', alignItems: 'center', gap: 10, marginBottom: 0, padding: '14px 16px' }}>
      <div style={{ width: 40, height: 40, borderRadius: 12, background: color + '15',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
        {icon}
      </div>
      <div style={{ fontSize: 13, fontWeight: 700, color: C.text, textAlign: 'left' }}>{label}</div>
    </button>
  );
}

function MiniStat({ value, label, color }) {
  return (
    <div style={{ flex: 1, textAlign: 'center', padding: '10px 6px',
      background: color + '12', borderRadius: 12 }}>
      <div style={{ fontSize: 14, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 10, color: '#8B5A6B', marginTop: 2 }}>{label}</div>
    </div>
  );
}
