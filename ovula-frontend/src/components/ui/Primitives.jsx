import styles from "./Primitives.module.css";

// ─── CARD ─────────────────────────────────────────────────────────────────────
export function Card({ children, className = "", style = {}, onClick, accent }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: "var(--bg-card)",
        border: `1px solid ${accent ? `${accent}20` : "var(--border)"}`,
        borderLeft: accent ? `3px solid ${accent}` : undefined,
        borderRadius: "var(--radius-lg)",
        padding: "18px 20px",
        transition: "border-color 0.2s, transform 0.2s",
        cursor: onClick ? "pointer" : undefined,
        ...style,
      }}
      className={className}
    >
      {children}
    </div>
  );
}

// ─── BUTTON ───────────────────────────────────────────────────────────────────
export function Button({ children, variant = "primary", onClick, disabled, loading, fullWidth, style = {}, type = "button" }) {
  const base = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: "var(--radius-md)",
    border: "none",
    cursor: disabled || loading ? "not-allowed" : "pointer",
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 500,
    fontSize: 14,
    transition: "opacity 0.2s, transform 0.15s",
    opacity: disabled || loading ? 0.55 : 1,
    width: fullWidth ? "100%" : undefined,
    letterSpacing: "0.01em",
    padding: "12px 22px",
    ...style,
  };

  const variants = {
    primary: {
      background: "linear-gradient(135deg, var(--mauve), var(--mauve-dark))",
      color: "var(--cream)",
    },
    ghost: {
      background: "rgba(196, 127, 160, 0.10)",
      color: "var(--rose)",
      border: "1px solid rgba(196, 127, 160, 0.22)",
      padding: "9px 18px",
      fontSize: 13,
    },
    danger: {
      background: "rgba(232, 100, 100, 0.12)",
      color: "#E87070",
      border: "1px solid rgba(232, 100, 100, 0.25)",
    },
    text: {
      background: "transparent",
      color: "var(--mauve)",
      padding: "6px 4px",
      fontSize: 13,
    },
  };

  return (
    <button type={type} onClick={onClick} disabled={disabled || loading} style={{ ...base, ...variants[variant] }}>
      {loading ? (
        <span style={{ width: 16, height: 16, border: "2px solid currentColor", borderTopColor: "transparent", borderRadius: "50%", display: "inline-block" }} className="animate-spin"/>
      ) : children}
    </button>
  );
}

// ─── CHIP ─────────────────────────────────────────────────────────────────────
export function Chip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      type="button"
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "6px 14px",
        borderRadius: 100,
        border: `1px solid ${active ? "rgba(196,127,160,0.5)" : "rgba(232,160,160,0.18)"}`,
        background: active ? "rgba(196,127,160,0.18)" : "transparent",
        color: active ? "var(--rose)" : "var(--muted-light)",
        fontSize: 13,
        cursor: "pointer",
        transition: "all 0.2s",
        whiteSpace: "nowrap",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      {label}
    </button>
  );
}

// ─── TAG ──────────────────────────────────────────────────────────────────────
export function Tag({ children, color = "var(--mauve)", icon }) {
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      background: `${color}15`,
      border: `1px solid ${color}25`,
      borderRadius: 8,
      padding: "4px 10px",
      fontSize: 12,
      color,
      fontWeight: 400,
    }}>
      {icon && <span style={{ display: "flex", alignItems: "center" }}>{icon}</span>}
      {children}
    </span>
  );
}

// ─── SECTION ──────────────────────────────────────────────────────────────────
export function Section({ label, trailing, children, style = {} }) {
  return (
    <div style={{ marginBottom: 20, ...style }}>
      {label && (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <span className="section-label">{label}</span>
          {trailing}
        </div>
      )}
      {children}
    </div>
  );
}

// ─── DIVIDER ──────────────────────────────────────────────────────────────────
export function Divider({ style = {} }) {
  return <div style={{ height: 1, background: "rgba(255,255,255,0.05)", margin: "4px 0", ...style }} />;
}

// ─── AVATAR ───────────────────────────────────────────────────────────────────
export function Avatar({ name, size = 44, emoji = "🌸" }) {
  return (
    <div style={{
      width: size, height: size,
      borderRadius: "50%",
      background: "linear-gradient(135deg, var(--mauve), var(--mauve-dark))",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.5,
      flexShrink: 0,
    }}>
      {emoji}
    </div>
  );
}

// ─── PHASE DOT ────────────────────────────────────────────────────────────────
export function PhaseDot({ phase, size = 8 }) {
  const colors = {
    menstrual:  "var(--phase-menstrual)",
    follicular: "var(--phase-follicular)",
    ovulation:  "var(--phase-ovulation)",
    luteal:     "var(--phase-luteal)",
  };
  return (
    <span style={{
      display: "inline-block",
      width: size, height: size,
      borderRadius: "50%",
      background: colors[phase] || "var(--muted)",
    }} />
  );
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
export function StatCard({ label, value, color = "var(--rose)", icon }) {
  return (
    <Card style={{ padding: "14px 16px", textAlign: "center" }}>
      {icon && <span style={{ display: "flex", justifyContent: "center", marginBottom: 6 }}>{icon}</span>}
      <div style={{ fontFamily: "Playfair Display, serif", fontSize: 24, color, marginBottom: 2 }}>{value}</div>
      <div style={{ fontSize: 11, color: "var(--muted)" }}>{label}</div>
    </Card>
  );
}
