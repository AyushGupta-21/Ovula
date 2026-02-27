/**
 * CycleEngine — Modular menstrual cycle prediction engine
 * Based on: Wilcox 1988 NEJM, Fehring 2006, Harlow & Zeger 1991, Guyton & Hall
 */
const CycleEngine = {
  LUTEAL_MEAN: 14,
  LUTEAL_SD:   2.0,
  WILCOX_PROBS: { '-6':5,'-5':10,'-4':16,'-3':14,'-2':27,'-1':31,'0':33,'1':8,'2':3 },

  kernelMean(arr) {
    if (!arr.length) return 28;
    const n = arr.length;
    const weights = arr.map((_, i) => Math.exp(-0.3 * (n - 1 - i)));
    const sum = weights.reduce((a, b) => a + b, 0);
    return arr.reduce((acc, v, i) => acc + v * weights[i], 0) / sum;
  },

  shrinkageSD(arr) {
    if (arr.length < 2) return 3.0;
    const mu = this.kernelMean(arr);
    const rawSD = Math.sqrt(arr.reduce((a, v) => a + (v - mu) ** 2, 0) / arr.length);
    const shrinkFactor = Math.min(1, arr.length / 6);
    return rawSD * shrinkFactor + 3.0 * (1 - shrinkFactor);
  },

  cycleHealthScore(history) {
    if (!history.length) return 72;
    const reg = this.regularityScore(history);
    const lengths = history.map(c => c.length || 28);
    const mu = this.kernelMean(lengths);
    const rangeBonus = (mu >= 25 && mu <= 31) ? 10 : 0;
    const avgPd = history.reduce((a, c) => a + (c.periodDays || 5), 0) / history.length;
    const pdBonus = (avgPd >= 3 && avgPd <= 7) ? 8 : -5;
    return Math.max(0, Math.min(100, Math.round(reg * 0.7 + rangeBonus + pdBonus + 15)));
  },

  daysUntilPeriod(cycleDay, predictedLength) {
    const d = predictedLength - cycleDay;
    return d < 0 ? 0 : d;
  },

  predictCycleLength(history) {
    const lengths = history.filter(c => c.length && c.length >= 15 && c.length <= 60).map(c => c.length);
    if (!lengths.length) return { predicted: 28, low: 25, high: 31, sd: 3.0, n: 0 };
    const mean = this.kernelMean(lengths);
    const sd   = this.shrinkageSD(lengths);
    return {
      predicted: +mean.toFixed(1),
      low:  +Math.max(21, mean - 1.645 * sd).toFixed(1),
      high: +Math.min(35, mean + 1.645 * sd).toFixed(1),
      sd:   +sd.toFixed(1),
      n:    lengths.length,
    };
  },

  predictOvulation(history) {
    const { predicted, sd: cSd } = this.predictCycleLength(history);
    const ovDay = predicted - this.LUTEAL_MEAN;
    const ovSD  = Math.sqrt(cSd ** 2 + this.LUTEAL_SD ** 2);
    return {
      day:      Math.round(ovDay),
      earliest: Math.max(10, Math.round(ovDay - ovSD)),
      latest:   Math.min(22, Math.round(ovDay + ovSD)),
      sd:       +ovSD.toFixed(1),
    };
  },

  fertileWindow(history) {
    const { day } = this.predictOvulation(history);
    return { start: Math.max(1, day - 6), peak: day, end: Math.min(35, day + 1) };
  },

  conceptionProb(cd, ovDay) {
    return this.WILCOX_PROBS[String(cd - ovDay)] || 0;
  },

  phaseBounds(history) {
    const { predicted } = this.predictCycleLength(history);
    const ov = this.predictOvulation(history);
    const pd = history.length
      ? Math.round(history.reduce((s, c) => s + (c.periodDays || 5), 0) / history.length)
      : 5;
    return {
      menstruation: { start: 1,        end: pd           },
      follicular:   { start: pd + 1,   end: ov.day - 2   },
      ovulation:    { start: ov.day-1, end: ov.day + 1   },
      luteal:       { start: ov.day+2, end: Math.round(predicted) },
    };
  },

  cycleDay(date, lastStart) {
    return Math.max(1, Math.floor((new Date(date) - new Date(lastStart)) / 86400000) + 1);
  },

  getPhase(cd, bounds) {
    if (cd <= bounds.menstruation.end) return 0;
    if (cd <= bounds.follicular.end)   return 1;
    if (cd <= bounds.ovulation.end)    return 2;
    return 3;
  },

  futurePeriods(lastStart, history, count = 3) {
    const { predicted, low, high } = this.predictCycleLength(history);
    const out = [];
    let cur = new Date(lastStart);
    for (let i = 0; i < count; i++) {
      cur = new Date(cur.getTime() + predicted * 86400000);
      out.push({
        start:    new Date(cur),
        earliest: new Date(cur.getTime() - (predicted - low) * 86400000),
        latest:   new Date(cur.getTime() + (high - predicted) * 86400000),
        number:   i + 1,
      });
    }
    return out;
  },

  regularityScore(history) {
    const lengths = history.filter(c => c.length).map(c => c.length);
    if (lengths.length < 2) return 78;
    const cv = (this.shrinkageSD(lengths) / this.kernelMean(lengths)) * 100;
    return Math.max(0, Math.min(100, Math.round(100 - cv * 7)));
  },

  irregularFlags(history) {
    const { predicted } = this.predictCycleLength(history);
    return history.reduce((flags, c, i) => {
      const len = c.length;
      if (!len) return flags;
      if (len > 35) flags.push({ i, msg: `Long cycle (${len}d) — possible anovulation or PCOS` });
      else if (len < 21) flags.push({ i, msg: `Short cycle (${len}d) — possible luteal phase defect` });
      else if (Math.abs(len - predicted) > 8) flags.push({ i, msg: `Outlier: ${len}d (expected ~${predicted}d)` });
      return flags;
    }, []);
  },

  lateProbability(currentCd, predictedLength, sd) {
    const z = (currentCd - predictedLength) / (sd || 3);
    if (z <= 0) return 0;
    const t = 1 / (1 + 0.2316419 * z);
    const poly = t*(0.31938153 + t*(-0.356563782 + t*(1.781477937 + t*(-1.821255978 + t*1.330274429))));
    const cdf = 1 - (1/Math.sqrt(2*Math.PI)) * Math.exp(-z*z/2) * poly;
    return Math.min(99, Math.round(cdf * 100));
  },

  hormoneCurve(cd, cycleLen, ovDay) {
    const f   = cd / cycleLen;
    const fOv = ovDay / cycleLen;
    const e2  = Math.min(1, Math.max(0,
      0.2 + 0.7*Math.exp(-((f-fOv)**2)/0.006)
          + 0.25*Math.exp(-((f-(fOv+0.2))**2)/0.015)
          - 0.1*(f<fOv?0:1)));
    const p4  = cd < ovDay ? 0.05
      : Math.min(1, Math.max(0, 0.9*Math.exp(-((f-(fOv+0.15))**2)/0.01)));
    const lh  = Math.min(1, Math.max(0, Math.exp(-((f-fOv+0.02)**2)/0.0008)));
    const fsh = Math.min(1, Math.max(0,
      0.4*Math.exp(-((f-0.15)**2)/0.008) + 0.15*Math.exp(-((f-fOv-0.05)**2)/0.002)));
    return { e2, p4, lh, fsh };
  },

  symptomForecast(phaseIdx) {
    const data = [
      { phase:'Menstruation', hormones:'E₂ ↓  P₄ ↓  Prostaglandins ↑', energy:2,mood:2,libido:2,focus:2,
        tips:['NSAIDs (ibuprofen 400mg) are first-line for dysmenorrhoea',
              'Iron-rich foods: ragi, rajma, palak + vitamin C for absorption',
              'Heat patches: 39°C applied continuously ≈ ibuprofen efficacy',
              'Light yoga (Supta Baddha Konasana) shown to reduce pain'] },
      { phase:'Follicular', hormones:'FSH ↑  E₂ rising  P₄ low', energy:4,mood:4,libido:3,focus:5,
        tips:['Best phase for high-intensity training — estrogen aids muscle recovery',
              'Creative and analytical work benefits from peak verbal fluency',
              'Introduce new habits: estrogen enhances neuroplasticity',
              'Fermented foods support estrogen metabolism via gut microbiome'] },
      { phase:'Ovulation', hormones:'LH surge ↑↑  E₂ peak  P₄ starting', energy:5,mood:5,libido:5,focus:4,
        tips:['Peak fertility: use OPK (ovulation predictor kit) to detect LH surge',
              'If TTC: intercourse on the 2–3 days before predicted ovulation',
              'EWCM: clear, slippery, stretches ≥2cm — confirms fertile window'] },
      { phase:'Luteal', hormones:'P₄ ↑↑  E₂ secondary rise  LH/FSH ↓', energy:3,mood:3,libido:2,focus:3,
        tips:['Magnesium glycinate (300mg/d) reduces PMS symptoms (evidence grade B)',
              'Reduce caffeine — amplifies anxiety via adenosine receptor competition',
              'Prioritise sleep: progesterone is sedating but reduces sleep quality',
              'Complex carbs help stabilise serotonin in late luteal phase'] },
    ];
    return data[phaseIdx] || data[3];
  },
};

export default CycleEngine;
