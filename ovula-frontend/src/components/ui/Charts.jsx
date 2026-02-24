const PHASE_COLORS = {
  menstrual:  "#E8A0A0",
  follicular: "#B8C4E8",
  ovulation:  "#A0C4B0",
  luteal:     "#C4B0E8",
};

// ─── PHASE RING ───────────────────────────────────────────────────────────────
export function PhaseRing({ day, totalDays = 28, phase }) {
  const pct = Math.min(1, day / totalDays);
  const r = 56, cx = 70, cy = 70;
  const circ = 2 * Math.PI * r;
  const color = PHASE_COLORS[phase] || "#C47FA0";

  return (
    <svg width="140" height="140" style={{ filter: `drop-shadow(0 0 20px ${color}28)`, flexShrink: 0 }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8"/>
      <circle
        cx={cx} cy={cy} r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - pct)}
        style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%", transition: "stroke-dashoffset 1s ease" }}
      />
      <text x={cx} y={cy - 8} textAnchor="middle" fill={color} fontSize="30" fontWeight="500" fontFamily="Playfair Display, serif">
        {day ?? "—"}
      </text>
      <text x={cx} y={cy + 13} textAnchor="middle" fill="rgba(242,232,224,0.45)" fontSize="10" fontFamily="DM Sans, sans-serif">
        of {totalDays} days
      </text>
    </svg>
  );
}

// ─── CYCLE STRIP ─────────────────────────────────────────────────────────────
export function CycleStrip({ currentDay, totalDays = 28, periodLength = 5 }) {
  const getPhase = (day) => {
    if (day <= periodLength) return "menstrual";
    if (day <= totalDays - 15) return "follicular";
    if (day <= totalDays - 12) return "ovulation";
    return "luteal";
  };

  return (
    <div style={{ display: "flex", gap: 3 }}>
      {Array.from({ length: totalDays }, (_, i) => i + 1).map(day => {
        const color = PHASE_COLORS[getPhase(day)];
        const isCurrent = day === currentDay;
        return (
          <div key={day} style={{
            flex: 1, height: 28, borderRadius: 6,
            background: color,
            opacity: isCurrent ? 1 : 0.28,
            position: "relative",
            border: isCurrent ? "2px solid rgba(255,255,255,0.8)" : "none",
            transition: "opacity 0.3s",
          }}>
            {isCurrent && (
              <span style={{
                position: "absolute", top: -18, left: "50%", transform: "translateX(-50%)",
                fontSize: 9, color: "var(--cream)", whiteSpace: "nowrap", fontWeight: 500,
              }}>
                Day {day}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── PHASE LEGEND ─────────────────────────────────────────────────────────────
export function PhaseLegend() {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
      {Object.entries(PHASE_COLORS).map(([phase, color]) => (
        <span key={phase} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "var(--muted)" }}>
          <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: color }} />
          {phase.charAt(0).toUpperCase() + phase.slice(1, 3)}
        </span>
      ))}
    </div>
  );
}

// ─── BAR CHART ────────────────────────────────────────────────────────────────
export function BarChart({ data, height = 80 }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-end", height }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
          <div style={{
            width: "100%",
            height: Math.max(4, (d.value / max) * (height - 20)),
            borderRadius: 6,
            background: `linear-gradient(to top, ${d.color}90, ${d.color}28)`,
            border: `1px solid ${d.color}35`,
            transition: "height 0.6s ease",
          }} />
          <span style={{ fontSize: 10, color: "var(--muted)", whiteSpace: "nowrap" }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

// ─── CYCLE LENGTH CHART ────────────────────────────────────────────────────────
export function CycleLengthChart({ lengths }) {
  if (!lengths?.length) return null;
  const max = Math.max(...lengths);
  const min = Math.min(...lengths);

  return (
    <div style={{ display: "flex", gap: 5, alignItems: "flex-end", height: 60 }}>
      {lengths.map((len, i) => {
        const isLast = i === lengths.length - 1;
        const heightPct = (len - min + 2) / (max - min + 4);
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div style={{
              width: "100%",
              height: Math.max(8, heightPct * 56),
              borderRadius: 5,
              background: isLast
                ? "linear-gradient(to top, var(--rose), rgba(232,160,160,0.3))"
                : "linear-gradient(to top, rgba(232,160,160,0.4), rgba(232,160,160,0.08))",
              border: isLast ? "1px solid rgba(232,160,160,0.5)" : "none",
            }} />
            <span style={{ fontSize: 9, color: "var(--muted)" }}>{len}d</span>
          </div>
        );
      })}
    </div>
  );
}

// ─── CONFIDENCE BADGE ─────────────────────────────────────────────────────────
export function ConfidenceBadge({ level }) {
  const map = {
    HIGH:     { label: "High confidence",     color: "#A0C4B0" },
    MODERATE: { label: "Moderate confidence", color: "#E8C4A0" },
    LOW:      { label: "Low confidence",      color: "#B8C4E8" },
  };
  const { label, color } = map[level] || map.MODERATE;
  return (
    <span style={{ fontSize: 11, padding: "3px 9px", borderRadius: 6, background: `${color}18`, border: `1px solid ${color}30`, color, whiteSpace: "nowrap" }}>
      {label}
    </span>
  );
}

export { PHASE_COLORS };
