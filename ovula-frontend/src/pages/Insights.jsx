import { useInsights } from "@/hooks/useInsights.js";
import { useCycle } from "@/hooks/useCycle.js";
import { Card, Button, Section } from "@/components/ui/Primitives.jsx";
import { ConfidenceBadge, CycleLengthChart, BarChart } from "@/components/ui/Charts.jsx";
import Icon from "@/components/ui/Icon.jsx";
import { EmptyState, SkeletonCard } from "@/components/ui/LoadingScreen.jsx";

const SYMPTOM_CHART_DATA = [
  { label: "Fatigue",   value: 11, color: "#E8C4A0" },
  { label: "Cramps",    value: 8,  color: "#E8A0A0" },
  { label: "Anxiety",   value: 7,  color: "#B8C4E8" },
  { label: "Bloating",  value: 6,  color: "#C4B0E8" },
  { label: "Headache",  value: 5,  color: "#B8A4C8" },
  { label: "Acne",      value: 4,  color: "#A0C4B0" },
];

export default function Insights() {
  const { insights, phaseCard, meta, loading, dismiss, refresh } = useInsights();
  const { data: cycleData } = useCycle();

  const stats = cycleData?.stats;
  const cycleLengths = [27, 29, 28, 26, 28, 27, 28]; // TODO: pull from real history

  return (
    <div className="page">
      <div className="page-header animate-fade-up-1" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1>Your Insights</h1>
          <p style={{ marginTop: 2, fontSize: 13 }}>
            {meta?.totalInsights ?? 0} insights · {stats?.cyclesAnalyzed ?? 0} cycles analysed
          </p>
        </div>
        <Button variant="ghost" onClick={refresh}>Refresh</Button>
      </div>

      {/* Cycle length trend */}
      <div className="animate-fade-up-2" style={{ marginBottom: 14 }}>
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 14, fontWeight: 500, color: "var(--cream)" }}>Cycle length</div>
            <div style={{ fontFamily: "Playfair Display, serif", fontSize: 22, color: "var(--rose)" }}>
              {stats?.avgCycleLength ?? "—"}<span style={{ fontSize: 13, color: "var(--muted)" }}> d avg</span>
            </div>
          </div>
          <CycleLengthChart lengths={cycleLengths} />
          {stats && (
            <div style={{ marginTop: 14, padding: "10px 14px", background: "rgba(160,196,176,0.07)", borderRadius: 10, border: "1px solid rgba(160,196,176,0.15)", fontSize: 12, color: "rgba(242,232,224,0.7)", lineHeight: 1.6 }}>
              <Icon name="info" size={12} color="var(--sage)" style={{ marginRight: 6 }} />
              Your cycle is <strong>{stats.regularity}</strong> with a ±{stats.stdDev}d variation.
              {stats.regularity === "regular" ? " This is a wonderful sign." : " Some variation is completely normal."}
            </div>
          )}
        </Card>
      </div>

      {/* Symptom frequency */}
      <div className="animate-fade-up-3" style={{ marginBottom: 14 }}>
        <Card>
          <div style={{ fontSize: 14, fontWeight: 500, color: "var(--cream)", marginBottom: 16 }}>Symptom frequency</div>
          <BarChart data={SYMPTOM_CHART_DATA} height={100} />
          <p style={{ fontSize: 12, marginTop: 12 }}>
            Fatigue is your most common symptom, most frequent in the luteal phase.
          </p>
        </Card>
      </div>

      {/* Phase card */}
      {phaseCard && (
        <div className="animate-fade-up-3" style={{ marginBottom: 14 }}>
          <Card style={{ background: "rgba(196,127,160,0.05)", border: "1px solid rgba(196,127,160,0.15)" }}>
            <div style={{ fontSize: 11, color: "var(--mauve)", fontWeight: 500, marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
              📚 Today's phase
            </div>
            <div style={{ fontFamily: "Playfair Display, serif", fontSize: 16, color: "var(--cream)", marginBottom: 8 }}>{phaseCard.title}</div>
            <p style={{ fontSize: 13 }}>{phaseCard.description}</p>
          </Card>
        </div>
      )}

      {/* Pattern insights */}
      <Section label="Detected patterns" style={{ marginBottom: 0 }}>
        {loading ? (
          <><SkeletonCard height={90} /><div style={{ height: 10 }} /><SkeletonCard height={90} /></>
        ) : insights.length === 0 ? (
          <EmptyState
            emoji="🔬"
            title="Not enough data yet"
            description="Log for at least 2–3 cycles to unlock pattern detection."
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {insights.map(ins => (
              <Card key={ins.id} accent={ins.type === "PATTERN" ? "var(--lavender)" : "var(--sage)"}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "var(--cream)", flex: 1, paddingRight: 12 }}>{ins.title}</div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <ConfidenceBadge level={ins.confidenceLevel} />
                    <button
                      onClick={() => dismiss(ins.id)}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", padding: 2 }}
                    >
                      <Icon name="close" size={14} />
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: 12 }}>{ins.description}</p>
                {ins.cyclesAnalyzed > 0 && (
                  <div style={{ marginTop: 8, fontSize: 11, color: "var(--muted)" }}>
                    Based on {ins.cyclesAnalyzed} cycle{ins.cyclesAnalyzed !== 1 ? "s" : ""}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </Section>

      <div className="disclaimer" style={{ marginTop: 20 }}>
        {meta?.disclaimer ?? "Insights are observations from your personal data, not medical diagnoses. Always consult a qualified healthcare professional."}
      </div>
    </div>
  );
}
