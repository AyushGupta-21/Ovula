import { useState, useEffect } from 'react';
import api from '../services/api';
import CycleEngine from '../utils/cycleEngine';

export function useCycle() {
  const [cycles, setCycles]   = useState([]);
  const [logs, setLogs]       = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/cycles'),
      api.get('/logs'),
    ]).then(([cRes, lRes]) => {
      setCycles(cRes.data.data.cycles || []);
      const map = {};
      (lRes.data.data.logs || []).forEach((l) => {
        map[l.date.split('T')[0]] = l;
      });
      setLogs(map);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  // Build history for CycleEngine (oldest → newest, cycleLength = .length)
  const history = [...cycles]
    .filter((c) => c.cycleLength)
    .reverse()
    .map((c) => ({
      start:      new Date(c.startDate),
      length:     c.cycleLength,
      periodDays: c.periodDays || 5,
    }));

  const lastStart = cycles[0] ? new Date(cycles[0].startDate) : new Date();
  const today     = new Date();

  const prediction      = CycleEngine.predictCycleLength(history);
  const ovPred          = CycleEngine.predictOvulation(history);
  const fertile         = CycleEngine.fertileWindow(history);
  const phaseBounds     = CycleEngine.phaseBounds(history);
  const futurePeriods   = CycleEngine.futurePeriods(lastStart, history, 3);
  const regularityScore = CycleEngine.regularityScore(history);
  const healthScore     = CycleEngine.cycleHealthScore(history);
  const todayCycleDay   = CycleEngine.cycleDay(today, lastStart);
  const todayPhaseIdx   = CycleEngine.getPhase(todayCycleDay, phaseBounds);
  const forecast        = CycleEngine.symptomForecast(todayPhaseIdx);
  const daysUntilPeriod = CycleEngine.daysUntilPeriod(todayCycleDay, prediction.predicted);
  const fertilityToday  = CycleEngine.conceptionProb(todayCycleDay, ovPred.day);
  const irregFlags      = CycleEngine.irregularFlags(history);
  const latePct         = todayCycleDay > prediction.predicted
    ? CycleEngine.lateProbability(todayCycleDay, prediction.predicted, prediction.sd)
    : 0;

  const addCycle = async (startDate, periodDays = 5) => {
    const { data } = await api.post('/cycles', { startDate, periodDays });
    setCycles((prev) => [data.data.entry, ...prev]);
  };

  const upsertLog = async (date, logData) => {
    const { data } = await api.post('/logs', { date, ...logData });
    setLogs((prev) => ({ ...prev, [date]: data.data.log }));
  };

  const deleteCycle = (id) => setCycles((prev) => prev.filter((c) => c.id !== id));

  return {
    cycles, logs, loading, history,
    prediction, ovPred, fertile, phaseBounds, futurePeriods,
    regularityScore, healthScore, todayCycleDay, todayPhaseIdx,
    forecast, daysUntilPeriod, fertilityToday, irregFlags, latePct,
    lastStart, addCycle, upsertLog, deleteCycle,
  };
}
