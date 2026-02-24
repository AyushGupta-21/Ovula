import { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info", duration = 3500) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = {
    success: (msg) => addToast(msg, "success"),
    error:   (msg) => addToast(msg, "error"),
    info:    (msg) => addToast(msg, "info"),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastStack toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
};

const colors = {
  success: { bg: "rgba(160,196,176,0.15)", border: "rgba(160,196,176,0.35)", dot: "#A0C4B0" },
  error:   { bg: "rgba(232,160,160,0.15)", border: "rgba(232,160,160,0.35)", dot: "#E8A0A0" },
  info:    { bg: "rgba(184,164,200,0.15)", border: "rgba(184,164,200,0.30)", dot: "#B8A4C8" },
};

function ToastStack({ toasts, onRemove }) {
  if (!toasts.length) return null;
  return (
    <div style={{
      position: "fixed", bottom: "calc(var(--nav-height) + 16px)", left: "50%",
      transform: "translateX(-50%)",
      display: "flex", flexDirection: "column", gap: 8,
      zIndex: 200, width: "calc(100% - 40px)", maxWidth: 480, pointerEvents: "none",
    }}>
      {toasts.map(t => {
        const c = colors[t.type] || colors.info;
        return (
          <div key={t.id} className="animate-fade-up" style={{
            background: c.bg, border: `1px solid ${c.border}`,
            borderRadius: 14, padding: "12px 16px",
            display: "flex", alignItems: "center", gap: 10,
            backdropFilter: "blur(12px)",
            pointerEvents: "auto",
            cursor: "pointer",
          }} onClick={() => onRemove(t.id)}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: c.dot, flexShrink: 0 }} />
            <span style={{ fontSize: 13, color: "var(--cream)", flex: 1 }}>{t.message}</span>
          </div>
        );
      })}
    </div>
  );
}
