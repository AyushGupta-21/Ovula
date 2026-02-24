import { useState } from "react";
import { useAuth } from "@/context/AuthContext.jsx";
import { useCycle } from "@/hooks/useCycle.js";
import { useLogs } from "@/hooks/useLogs.js";
import { useInsights } from "@/hooks/useInsights.js";
import { useDiagnostics } from "@/hooks/useInsights.js";

import { PhaseRing, CycleStrip, PhaseLegend } from "@/components/ui/Charts.jsx";
import { Card, Button, Tag, StatCard, Section } from "@/components/ui/Primitives.jsx";
import Icon from "@/components/ui/Icon.jsx";
import LogModal from "@/components/LogModal.jsx";
import { SkeletonCard } from "@/components/ui/LoadingScreen.jsx";
import { PHASE_COLORS, PHASE_DESCRIPTIONS, fmtDateShort } from "@/utils/format.js";

const PHASE_ICONS = {
  menstrual:  "drop",
  follicular: "sun",
  ovulation:  "sparkle",
  luteal:     "moon",
};

export default function Home() {
  const { user } = useAuth();
  const { data: cycleData, loading: cycleLoading, startPeriod } = useCycle();
  const { todayLog, saveLog } = useLogs();
  const { insights, phaseCard } = useInsights();
  const { tests } = useDiagnostics();
  const [showLog, setShowLog] = useState(false);

  const cycle = cycleData;
  const phase = cycle?.currentCycle?.phase;
  const phaseColor = PHASE_COLORS[phase] || "var(--mauve)";
  const readyTests = tests.filter(t => t.status === "RESULTS_READY");

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header animate-fade-up-1" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>{greeting()}</div>
          <h1>{user?.name?.split(" ")[0] ?? "Welcome"}</h1>
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: "50%",
          background: "linear-gradient(135deg, var(--mauve), var(--mauve-dark))",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
        }}>🌸</div>
      </div>

      {/* Phase hero */}
      <div className="animate-fade-up-2" style={{ marginBottom: 16 }}>
        {cycleLoading ? (
          <SkeletonCard height={200} />
        ) : (
          <Card style={{ background: "linear-gradient(135deg, #2D1E2D 0%, #211828 100%)", border: `1px solid ${phaseColor}18` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <PhaseRing
                day={cycle?.currentCycle?.dayOfCycle}
                totalDays={cycle?.currentCycle?.cycleLength ?? 28}
                phase={phase}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <Tag color={phaseColor} icon={<Icon name={PHASE_ICONS[phase] ?? "sparkle"} size={12} color={phaseColor} />}>
                  {phase ? phase.charAt(0).toUpperCase() + phase.slice(1) + " Phase" : "Tracking"}
                </Tag>
                <p style={{ marginTop: 10, fontSize: 13, color: "rgba(242,232,224,0.7)", lineHeight: 1.65 }}>
                  {PHASE_DESCRIPTIONS[phase] ?? "Log your first period to unlock personalized insights."}
                </p>
                <div style={{ marginTop: 18 }}>
                  <CycleStrip
                    currentDay={cycle?.currentCycle?.dayOfCycle}
                    totalDays={cycle?.currentCycle?.cycleLength ?? 28}
                    periodLength={5}
                  />
                  <PhaseLegend />
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Log CTA */}
      <div className="animate-fade-up-3" style={{ marginBottom: 20 }}>
        {todayLog ? (
          <Card style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Icon name="check" size={18} color="var(--sage)" />
              <span style={{ fontSize: 14, color: "var(--cream)" }}>Logged today</span>
            </div>
            <Button variant="ghost" onClick={() => setShowLog(true)}>Edit</Button>
          </Card>
        ) : (
          <Button variant="primary" fullWidth onClick={() => setShowLog(true)} style={{ padding: 14, fontSize: 15 }}>
            <Icon name="plus" size={18} />
            Log today's check-in
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="animate-fade-up-3" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 20 }}>
        <StatCard label="Cycle avg" value={cycle ? `${cycle.stats?.avgCycleLength ?? "—"}d` : "—"} color="var(--rose)" icon={<Icon name="activity" size={18} color="var(--rose)" />} />
        <StatCard label="Regularity" value={cycle?.stats?.regularity === "regular" ? "✓" : cycle?.stats?.regularity ? "~" : "—"} color="var(--lavender)" icon={<Icon name="trending" size={18} color="var(--lavender)" />} />
        <StatCard label="Results" value={readyTests.length || "—"} color="var(--sage)" icon={<Icon name="flask" size={18} color="var(--sage)" />} />
      </div>

      {/* Next period */}
      {cycle?.prediction?.nextPeriod?.estimated && (
        <div className="animate-fade-up-4" style={{ marginBottom: 16 }}>
          <Card style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(232,160,160,0.12)", border: "1px solid rgba(232,160,160,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon name="drop" size={18} color="var(--rose)" />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, color: "var(--cream)" }}>Next period</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>
                  ~{fmtDateShort(cycle.prediction.nextPeriod.estimated)}
                  <span style={{ color: "var(--muted)", fontSize: 11, marginLeft: 6 }}>
                    (±{cycle.prediction.nextPeriod.rangeDays}d)
                  </span>
                </div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              {Math.round((cycle.prediction.nextPeriod.confidence ?? 0) * 100)}%
            </div>
          </Card>
        </div>
      )}

      {/* Insights */}
      {insights.length > 0 && (
        <Section
          label="Ovula Insights"
          trailing={<Icon name="sparkle" size={14} color="var(--mauve)" />}
          style={{ marginBottom: 16 }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {insights.slice(0, 3).map((ins, i) => (
              <Card key={ins.id} style={{ display: "flex", gap: 14, padding: "16px 18px" }}>
                <div style={{ width: 38, height: 38, borderRadius: 12, background: "rgba(184,164,200,0.12)", border: "1px solid rgba(184,164,200,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon name="sparkle" size={16} color="var(--lavender)" />
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "var(--cream)", marginBottom: 4 }}>{ins.title}</div>
                  <p style={{ fontSize: 12 }}>{ins.description.slice(0, 140)}…</p>
                </div>
              </Card>
            ))}
          </div>
        </Section>
      )}

      {/* Phase education card */}
      {phaseCard && (
        <div className="animate-fade-up-5">
          <Card style={{ background: "rgba(196,127,160,0.05)", border: "1px solid rgba(196,127,160,0.14)", marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: "var(--mauve)", fontWeight: 500, marginBottom: 8 }}>📚 Phase insight</div>
            <div style={{ fontFamily: "Playfair Display, serif", fontSize: 15, color: "var(--cream)", marginBottom: 8 }}>{phaseCard.title}</div>
            <p style={{ fontSize: 13 }}>{phaseCard.description}</p>
          </Card>
        </div>
      )}

      {/* Diagnostics CTA if ready results */}
      {readyTests.length > 0 && (
        <Card style={{ background: "linear-gradient(135deg, #1E2830, #1C2428)", border: "1px solid rgba(160,196,176,0.18)", marginBottom: 16 }}>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <div style={{ width: 44, height: 44, borderRadius: 14, background: "rgba(160,196,176,0.12)", border: "1px solid rgba(160,196,176,0.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name="flask" size={20} color="var(--sage)" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: "var(--cream)" }}>
                {readyTests.length === 1 ? "Your results are ready" : `${readyTests.length} results ready`}
              </div>
              <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{readyTests[0].testType?.replace(/_/g, " ")}</div>
            </div>
            <Icon name="chevron" size={16} color="var(--muted)" />
          </div>
        </Card>
      )}

      <div className="disclaimer">
        Ovula predictions are based on your personal logged data and are not medically precise.
        Not a substitute for professional advice.
      </div>

      {/* Log Modal */}
      <LogModal
        isOpen={showLog}
        onClose={() => setShowLog(false)}
        onSave={saveLog}
        existingLog={todayLog}
      />
    </div>
  );
}
