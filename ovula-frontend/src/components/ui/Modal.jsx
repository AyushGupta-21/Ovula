import { useEffect } from "react";
import Icon from "./Icon.jsx";

export default function Modal({ isOpen, onClose, title, subtitle, children }) {
  // Prevent body scroll when open
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: "fixed", inset: 0,
        background: "rgba(15, 10, 14, 0.82)",
        backdropFilter: "blur(12px)",
        zIndex: 100,
        display: "flex", alignItems: "flex-end", justifyContent: "center",
      }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div
        className="animate-slide-up"
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "24px 24px 0 0",
          padding: "28px 24px 40px",
          width: "100%", maxWidth: 540,
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        {/* Handle */}
        <div style={{
          width: 40, height: 4, borderRadius: 2,
          background: "rgba(255,255,255,0.12)",
          margin: "0 auto 24px",
        }} />

        {/* Header */}
        {(title || subtitle) && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
            <div>
              {title && <div style={{ fontFamily: "Playfair Display, serif", fontSize: 20, color: "var(--cream)" }}>{title}</div>}
              {subtitle && <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 3 }}>{subtitle}</div>}
            </div>
            <button
              onClick={onClose}
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "none", borderRadius: "50%",
                width: 34, height: 34,
                cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "var(--muted)",
              }}
            >
              <Icon name="close" size={15}/>
            </button>
          </div>
        )}

        {children}
      </div>
    </div>
  );
}
