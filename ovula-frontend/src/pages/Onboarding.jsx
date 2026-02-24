import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { userApi } from "@/api/user.js";
import { cyclesApi } from "@/api/cycles.js";
import { useToast } from "@/context/ToastContext.jsx";
import { Button, Chip } from "@/components/ui/Primitives.jsx";
import Icon from "@/components/ui/Icon.jsx";

const STEPS = [
  { id: "welcome",   title: "Welcome to Ovula™",        subtitle: "Your personal cycle intelligence system." },
  { id: "lastPeriod",title: "When did your last period start?", subtitle: "This helps us calibrate your first prediction." },
  { id: "cycleLen",  title: "How long is your cycle?",  subtitle: "Don't know? 28 days is a good starting point." },
  { id: "goals",     title: "What are you here for?",   subtitle: "We'll personalise your experience." },
  { id: "privacy",   title: "Your data is yours.",       subtitle: "A few things you should know." },
];

const GOALS = [
  { id: "TRACKING_ONLY",       label: "Track my cycle", emoji: "📅" },
  { id: "TRYING_TO_CONCEIVE",  label: "Fertility planning", emoji: "🌸" },
  { id: "UNDERSTAND_SYMPTOMS", label: "Understand my symptoms", emoji: "🔍" },
  { id: "AVOIDING_PREGNANCY",  label: "Natural family planning", emoji: "🌿" },
];

function ProgressDots({ total, current }) {
  return (
    <div style={{ display: "flex", gap: 6, justifyContent: "center" }}>
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} style={{ width: i === current ? 20 : 7, height: 7, borderRadius: 4, background: i === current ? "var(--mauve)" : "rgba(196,127,160,0.25)", transition: "all 0.3s" }} />
      ))}
    </div>
  );
}

export default function Onboarding() {
  const navigate = useNavigate();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [lastPeriodDate, setLastPeriodDate] = useState("");
  const [cycleLength, setCycleLength] = useState(28);
  const [goal, setGoal] = useState("TRACKING_ONLY");
  const [loading, setLoading] = useState(false);

  const totalSteps = STEPS.length;
  const current = STEPS[step];

  const next = () => setStep(s => Math.min(s + 1, totalSteps - 1));
  const back = () => setStep(s => Math.max(s - 1, 0));

  const finish = async () => {
    setLoading(true);
    try {
      await userApi.updateCycleProfile({
        avgCycleLength: cycleLength,
        fertilityIntent: goal === "TRYING_TO_CONCEIVE" ? "TRYING_TO_CONCEIVE" : goal === "AVOIDING_PREGNANCY" ? "AVOIDING_PREGNANCY" : "TRACKING_ONLY",
      });
      if (lastPeriodDate) {
        await cyclesApi.startPeriod({ date: new Date(lastPeriodDate).toISOString() });
      }
      navigate("/");
    } catch (err) {
      toast.error(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      padding: "48px 28px 40px", maxWidth: 480, margin: "0 auto",
    }}>
      {/* Ambient */}
      <div style={{ position: "fixed", top: -40, right: -40, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle, rgba(196,127,160,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div style={{ fontFamily: "Playfair Display, serif", fontSize: 18, color: "var(--rose)", letterSpacing: "0.04em", marginBottom: 48 }}>
        ovula<span style={{ color: "var(--muted)" }}>™</span>
      </div>

      {/* Step content */}
      <div style={{ flex: 1 }} className="animate-fade-up">
        <h1 style={{ marginBottom: 10, fontSize: 26 }}>{current.title}</h1>
        <p style={{ marginBottom: 36, fontSize: 14 }}>{current.subtitle}</p>

        {current.id === "welcome" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              { icon: "activity", title: "Cycle intelligence",   desc: "Predictions that learn from your real data" },
              { icon: "sparkle",  title: "Pattern detection",    desc: "Understand your symptoms over time" },
              { icon: "flask",    title: "Diagnostics ready",    desc: "Connect Sheknowmics test results" },
            ].map(f => (
              <div key={f.title} style={{ display: "flex", gap: 14, alignItems: "center" }}>
                <div style={{ width: 44, height: 44, borderRadius: 14, background: "rgba(196,127,160,0.12)", border: "1px solid rgba(196,127,160,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon name={f.icon} size={20} color="var(--mauve)" />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: "var(--cream)" }}>{f.title}</div>
                  <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 2 }}>{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {current.id === "lastPeriod" && (
          <div>
            <label className="section-label">Last period start date</label>
            <input
              type="date"
              value={lastPeriodDate}
              onChange={e => setLastPeriodDate(e.target.value)}
              max={new Date().toISOString().slice(0, 10)}
              style={{ fontSize: 16 }}
            />
            <p style={{ marginTop: 12, fontSize: 13 }}>
              Skip if you're not sure — you can add this later from the calendar.
            </p>
          </div>
        )}

        {current.id === "cycleLen" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <span style={{ fontSize: 13, color: "var(--muted-light)" }}>Cycle length</span>
              <span style={{ fontFamily: "Playfair Display, serif", fontSize: 32, color: "var(--rose)" }}>
                {cycleLength}<span style={{ fontSize: 16, color: "var(--muted)", marginLeft: 4 }}>days</span>
              </span>
            </div>
            <input
              type="range" min={21} max={45}
              value={cycleLength}
              onChange={e => setCycleLength(+e.target.value)}
            />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 11, color: "var(--muted)" }}>
              <span>21d</span><span>28d (avg)</span><span>45d</span>
            </div>
            <p style={{ marginTop: 20, fontSize: 13 }}>
              Normal cycles range from 21–35 days. Anything in between is healthy.
            </p>
          </div>
        )}

        {current.id === "goals" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {GOALS.map(g => (
              <div
                key={g.id}
                onClick={() => setGoal(g.id)}
                style={{
                  padding: "14px 18px",
                  borderRadius: 14,
                  border: `1px solid ${goal === g.id ? "rgba(196,127,160,0.5)" : "var(--border)"}`,
                  background: goal === g.id ? "rgba(196,127,160,0.1)" : "transparent",
                  cursor: "pointer",
                  display: "flex", gap: 14, alignItems: "center",
                  transition: "all 0.2s",
                }}
              >
                <span style={{ fontSize: 26 }}>{g.emoji}</span>
                <span style={{ fontSize: 14, color: "var(--cream)", fontWeight: goal === g.id ? 500 : 400 }}>{g.label}</span>
                {goal === g.id && <Icon name="check" size={16} color="var(--mauve)" style={{ marginLeft: "auto" }} />}
              </div>
            ))}
          </div>
        )}

        {current.id === "privacy" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { icon: "lock",    title: "End-to-end encryption",  desc: "Your health data is encrypted in transit and at rest" },
              { icon: "shield",  title: "No ads, ever",            desc: "Ovula products are ad-free. Your data is never sold." },
              { icon: "share",   title: "Fully portable",          desc: "Export or delete all your data anytime, instantly" },
            ].map(f => (
              <div key={f.title} style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(160,196,176,0.12)", border: "1px solid rgba(160,196,176,0.2)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon name={f.icon} size={18} color="var(--sage)" />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: "var(--cream)" }}>{f.title}</div>
                  <p style={{ fontSize: 13, marginTop: 3 }}>{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Navigation */}
      <div style={{ marginTop: 40 }}>
        <ProgressDots total={totalSteps} current={step} />
        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>
          {step > 0 && (
            <Button variant="ghost" onClick={back} style={{ flex: 1 }}>
              <Icon name="arrowLeft" size={16} /> Back
            </Button>
          )}
          {step < totalSteps - 1 ? (
            <Button variant="primary" onClick={next} fullWidth style={{ flex: 2, padding: 14 }}>
              Continue
            </Button>
          ) : (
            <Button variant="primary" onClick={finish} loading={loading} fullWidth style={{ flex: 2, padding: 14 }}>
              Start tracking ✨
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
