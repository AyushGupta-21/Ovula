// ─── LOADING SCREEN ────────────────────────────────────────────────────────────
export default function LoadingScreen() {
  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      background: "var(--bg)", gap: 20,
    }}>
      <div style={{ fontFamily: "Playfair Display, serif", fontSize: 28, color: "var(--rose)", letterSpacing: "0.06em" }}>
        ovula<span style={{ color: "var(--muted)" }}>™</span>
      </div>
      <div style={{
        width: 32, height: 32,
        border: "2px solid rgba(196,127,160,0.2)",
        borderTopColor: "var(--mauve)",
        borderRadius: "50%",
      }} className="animate-spin" />
    </div>
  );
}

// ─── INLINE LOADING ───────────────────────────────────────────────────────────
export function LoadingSpinner({ size = 20, color = "var(--mauve)" }) {
  return (
    <div style={{
      width: size, height: size,
      border: `2px solid rgba(196,127,160,0.2)`,
      borderTopColor: color,
      borderRadius: "50%",
      display: "inline-block",
    }} className="animate-spin" />
  );
}

// ─── SKELETON CARD ────────────────────────────────────────────────────────────
export function SkeletonCard({ height = 100 }) {
  return (
    <div style={{
      height,
      borderRadius: "var(--radius-lg)",
      background: "var(--bg-card)",
      border: "1px solid var(--border)",
    }} className="animate-shimmer" />
  );
}

// ─── EMPTY STATE ──────────────────────────────────────────────────────────────
export function EmptyState({ emoji = "🌸", title, description, action }) {
  return (
    <div style={{
      textAlign: "center", padding: "48px 24px",
      display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
    }}>
      <div style={{ fontSize: 44 }}>{emoji}</div>
      <div style={{ fontFamily: "Playfair Display, serif", fontSize: 18, color: "var(--cream)" }}>{title}</div>
      {description && (
        <p style={{ maxWidth: 280, margin: "0 auto" }}>{description}</p>
      )}
      {action}
    </div>
  );
}
