import { useState } from "react";
import { useDiagnostics } from "@/hooks/useInsights.js";
import { Card, Button, Tag, Section } from "@/components/ui/Primitives.jsx";
import Icon from "@/components/ui/Icon.jsx";
import Modal from "@/components/ui/Modal.jsx";
import { EmptyState, SkeletonCard } from "@/components/ui/LoadingScreen.jsx";
import { fmtDate } from "@/utils/format.js";

const STATUS_INFO = {
  ORDERED:          { label: "Ordered",          color: "#B8C4E8", icon: "flask"    },
  SAMPLE_COLLECTED: { label: "Sample collected", color: "#E8C4A0", icon: "activity" },
  PROCESSING:       { label: "Processing",       color: "#E8C4A0", icon: "activity" },
  RESULTS_READY:    { label: "Results ready",    color: "#A0C4B0", icon: "check"    },
  CANCELLED:        { label: "Cancelled",        color: "#8A7080", icon: "close"    },
};

const TEST_OPTIONS = [
  { type: "HORMONE_PANEL",  label: "Hormone Panel",  desc: "FSH, LH, AMH, Estradiol",    emoji: "🧪" },
  { type: "HPV_SCREENING",  label: "HPV Screening",  desc: "High-risk strains 16/18+",    emoji: "🔬" },
  { type: "PCOS_MARKERS",   label: "PCOS Markers",   desc: "Testosterone, SHBG, Insulin", emoji: "💊" },
  { type: "THYROID_PANEL",  label: "Thyroid Panel",  desc: "TSH, T3, T4",                 emoji: "⚗️"  },
  { type: "VITAMIN_PANEL",  label: "Vitamin Panel",  desc: "Vit D, B12, Iron, Ferritin",  emoji: "🌿" },
];

export default function Diagnostics() {
  const { tests, loading, orderTest } = useDiagnostics();
  const [showOrder, setShowOrder] = useState(false);
  const [selectedType, setSelectedType] = useState(null);
  const [ordering, setOrdering] = useState(false);

  const handleOrder = async () => {
    if (!selectedType) return;
    setOrdering(true);
    try {
      await orderTest({ testType: selectedType });
      setShowOrder(false);
      setSelectedType(null);
    } finally { setOrdering(false); }
  };

  return (
    <div className="page">
      <div className="page-header animate-fade-up-1" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1>Diagnostics</h1>
          <p style={{ marginTop: 2, fontSize: 13 }}>Sheknowmics at-home tests</p>
        </div>
        <Button variant="primary" onClick={() => setShowOrder(true)}>
          <Icon name="plus" size={14} /> Order test
        </Button>
      </div>

      {loading ? (
        <><SkeletonCard height={120} /><div style={{ height: 12 }}/><SkeletonCard height={120} /></>
      ) : tests.length === 0 ? (
        <EmptyState
          emoji="🧪"
          title="No tests yet"
          description="Order your first at-home diagnostic test from Sheknowmics."
          action={<Button variant="primary" onClick={() => setShowOrder(true)}>Order a test</Button>}
        />
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {tests.map((test, i) => {
            const st = STATUS_INFO[test.status] || STATUS_INFO.ORDERED;
            return (
              <div key={test.id} className={`animate-fade-up-${Math.min(i + 2, 5)}`}>
                <Card accent={st.color}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                    <div>
                      <div style={{ fontFamily: "Playfair Display, serif", fontSize: 16, color: "var(--cream)" }}>
                        {test.testType?.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 3 }}>
                        {test.labName ?? "Sheknowmics Lab"} · Ordered {fmtDate(test.orderedAt)}
                      </div>
                    </div>
                    <Tag color={st.color} icon={<Icon name={st.icon} size={11} color={st.color} />}>
                      {st.label}
                    </Tag>
                  </div>

                  {/* Markers */}
                  {test.rawMarkers && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                      {Object.keys(test.rawMarkers).map(m => (
                        <span key={m} style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, background: `${st.color}10`, border: `1px solid ${st.color}22`, color: `${st.color}CC` }}>{m}</span>
                      ))}
                    </div>
                  )}

                  {/* Processing bar */}
                  {test.status === "PROCESSING" && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                      <div style={{ flex: 1, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)" }}>
                        <div style={{ width: "60%", height: "100%", borderRadius: 2, background: `linear-gradient(to right, ${st.color}70, ${st.color})` }} className="animate-shimmer" />
                      </div>
                      <span style={{ fontSize: 11, color: "var(--muted)", whiteSpace: "nowrap" }}>~2 days</span>
                    </div>
                  )}

                  {/* Results */}
                  {test.status === "RESULTS_READY" && test.resultSummary && (
                    <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 14 }}>
                      <p style={{ fontSize: 12, marginBottom: 12 }}>{test.resultSummary}</p>
                      <div style={{ display: "flex", gap: 8 }}>
                        <Button variant="ghost">View report</Button>
                        {test.reportUrl && (
                          <a href={test.reportUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                            <Button variant="ghost" style={{ color: "var(--sage)", borderColor: "rgba(160,196,176,0.3)", background: "rgba(160,196,176,0.08)" }}>
                              <Icon name="download" size={13} /> PDF
                            </Button>
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </Card>
              </div>
            );
          })}
        </div>
      )}

      <div className="disclaimer" style={{ marginTop: 24 }}>
        Ovula connects your diagnostic results with your cycle data. Results are for informational purposes only and do not constitute a medical diagnosis. Always consult a qualified doctor.
      </div>

      {/* Order modal */}
      <Modal isOpen={showOrder} onClose={() => setShowOrder(false)} title="Order a test" subtitle="At-home collection · Results in 3–5 days">
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
          {TEST_OPTIONS.map(opt => (
            <div
              key={opt.type}
              onClick={() => setSelectedType(opt.type)}
              style={{
                padding: "14px 16px",
                borderRadius: 14,
                border: `1px solid ${selectedType === opt.type ? "rgba(196,127,160,0.5)" : "var(--border)"}`,
                background: selectedType === opt.type ? "rgba(196,127,160,0.08)" : "transparent",
                cursor: "pointer",
                display: "flex", gap: 12, alignItems: "center",
                transition: "all 0.2s",
              }}
            >
              <span style={{ fontSize: 26 }}>{opt.emoji}</span>
              <div>
                <div style={{ fontSize: 14, fontWeight: 500, color: "var(--cream)" }}>{opt.label}</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{opt.desc}</div>
              </div>
              {selectedType === opt.type && <Icon name="check" size={16} color="var(--mauve)" style={{ marginLeft: "auto" }} />}
            </div>
          ))}
        </div>
        <Button variant="primary" fullWidth onClick={handleOrder} loading={ordering} disabled={!selectedType} style={{ padding: 14, fontSize: 15 }}>
          Place order
        </Button>
      </Modal>
    </div>
  );
}
