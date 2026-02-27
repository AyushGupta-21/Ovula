import { useState } from 'react';
import BottomNav from '../components/common/BottomNav';
import LogModal from '../components/cycle/LogModal';
import CycleOverview from '../components/cycle/CycleOverview';
import CycleCalendar from '../components/cycle/CycleCalendar';
import CycleHistory from '../components/cycle/CycleHistory';
import Spinner from '../components/common/Spinner';
import { useCycle } from '../hooks/useCycle';
import { C, PHASE_META } from '../utils/constants';

const TABS = [
  { id: 'overview',  label: 'Overview' },
  { id: 'calendar',  label: 'Calendar' },
  { id: 'history',   label: 'History'  },
];

export default function Cycle() {
  const [tab, setTab]               = useState('overview');
  const [logModal, setLogModal]     = useState(false);
  const [logDate, setLogDate]       = useState(new Date().toISOString().split('T')[0]);

  const {
    cycles, logs, loading, history,
    prediction, ovPred, fertile, phaseBounds, futurePeriods,
    regularityScore, healthScore, todayCycleDay, todayPhaseIdx,
    forecast, daysUntilPeriod, fertilityToday, irregFlags, latePct,
    lastStart, addCycle, upsertLog, deleteCycle,
  } = useCycle();

  const phase = PHASE_META[todayPhaseIdx];

  if (loading) return <Spinner />;

  const handleLogSave = async (logData) => {
    await upsertLog(logData.date, logData);
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: C.bg,
      minHeight: '100vh', maxWidth: 430, margin: '0 auto' }}>
      <div style={{ paddingBottom: 88 }}>

        {/* Header */}
        <div style={{
          background: `linear-gradient(135deg, ${C.primaryDark}, ${C.primary} 60%, ${C.primaryLight})`,
          padding: '52px 24px 0', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%',
            background: 'rgba(255,255,255,0.07)', top: -60, right: -40 }} />
          <div style={{ marginBottom: 8 }}>
            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>
              {phase.icon} {phase.name} Phase
            </div>
            <div style={{ color: '#fff', fontSize: 22, fontWeight: 900, marginTop: 2 }}>
              Cycle Tracker
            </div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 2 }}>
              Day {todayCycleDay} of ~{Math.round(prediction.predicted)} · {forecast.hormones}
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 0, marginTop: 16 }}>
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{
                  flex: 1, padding: '11px 0', border: 'none', cursor: 'pointer',
                  background: tab === t.id ? 'rgba(255,255,255,0.2)' : 'transparent',
                  color: tab === t.id ? '#fff' : 'rgba(255,255,255,0.6)',
                  fontWeight: tab === t.id ? 800 : 400, fontSize: 13,
                  fontFamily: "'DM Sans', sans-serif",
                  borderBottom: tab === t.id ? '2px solid #fff' : '2px solid transparent',
                }}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab content */}
        {tab === 'overview' && (
          <CycleOverview
            todayCycleDay={todayCycleDay}
            todayPhaseIdx={todayPhaseIdx}
            phaseBounds={phaseBounds}
            prediction={prediction}
            ovPred={ovPred}
            fertile={fertile}
            daysUntilPeriod={daysUntilPeriod}
            fertilityToday={fertilityToday}
            regularityScore={regularityScore}
            healthScore={healthScore}
            latePct={latePct}
            irregFlags={irregFlags}
            futurePeriods={futurePeriods}
            forecast={forecast}
            onLogToday={() => { setLogDate(new Date().toISOString().split('T')[0]); setLogModal(true); }}
          />
        )}

        {tab === 'calendar' && (
          <CycleCalendar
            phaseBounds={phaseBounds}
            lastStart={lastStart}
            logs={logs}
            prediction={prediction}
            ovPred={ovPred}
            fertile={fertile}
          />
        )}

        {tab === 'history' && (
          <CycleHistory
            cycles={cycles}
            onAdd={addCycle}
            onDelete={deleteCycle}
          />
        )}
      </div>

      {/* Log modal */}
      {logModal && (
        <LogModal
          date={logDate}
          existingLog={logs[logDate]}
          onSave={handleLogSave}
          onClose={() => setLogModal(false)}
        />
      )}

      <BottomNav />
    </div>
  );
}
