import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useToast } from "@/context/ToastContext.jsx";
import { Button } from "@/components/ui/Primitives.jsx";
import Icon from "@/components/ui/Icon.jsx";

export default function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm(prev => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return;
    setLoading(true);
    try {
      await signup({
        name: form.name,
        email: form.email,
        password: form.password,
        avgCycleLength: 28,
        avgPeriodLength: 5,
      });
      navigate("/onboarding");
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    } finally { setLoading(false); }
  };

  const pwStrength = (pw) => {
    if (!pw) return null;
    const hasUpper = /[A-Z]/.test(pw);
    const hasLower = /[a-z]/.test(pw);
    const hasNum   = /\d/.test(pw);
    const isLong   = pw.length >= 8;
    const score = [hasUpper, hasLower, hasNum, isLong].filter(Boolean).length;
    if (score <= 2) return { label: "Weak",   color: "#E87070" };
    if (score === 3) return { label: "Fair",   color: "#E8C4A0" };
    return             { label: "Strong", color: "#A0C4B0" };
  };

  const strength = pwStrength(form.password);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", padding: "24px 28px", maxWidth: 480, margin: "0 auto" }}>
      <div style={{ position: "fixed", top: -60, right: -60, width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle, rgba(196,127,160,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />

      <div style={{ marginBottom: 40, textAlign: "center" }}>
        <div style={{ fontFamily: "Playfair Display, serif", fontSize: 36, color: "var(--rose)", letterSpacing: "0.04em" }}>
          ovula<span style={{ color: "var(--muted)" }}>™</span>
        </div>
        <p style={{ fontSize: 14, marginTop: 6 }}>Begin understanding your cycle</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 14 }}>
          <label className="section-label">Name</label>
          <input type="text" placeholder="Your first name" value={form.name} onChange={set("name")} autoComplete="given-name" required />
        </div>

        <div style={{ marginBottom: 14 }}>
          <label className="section-label">Email</label>
          <input type="email" placeholder="you@example.com" value={form.email} onChange={set("email")} autoComplete="email" required />
        </div>

        <div style={{ marginBottom: 6 }}>
          <label className="section-label">Password</label>
          <div style={{ position: "relative" }}>
            <input
              type={showPw ? "text" : "password"}
              placeholder="At least 8 characters"
              value={form.password}
              onChange={set("password")}
              autoComplete="new-password"
              required
              minLength={8}
              style={{ paddingRight: 44 }}
            />
            <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--muted)" }}>
              <Icon name={showPw ? "eyeOff" : "eye"} size={18} />
            </button>
          </div>
        </div>

        {strength && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
            <div style={{ flex: 1, height: 3, borderRadius: 2, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
              <div style={{ height: "100%", width: strength.label === "Weak" ? "33%" : strength.label === "Fair" ? "66%" : "100%", background: strength.color, transition: "width 0.3s, background 0.3s", borderRadius: 2 }} />
            </div>
            <span style={{ fontSize: 11, color: strength.color, fontWeight: 500 }}>{strength.label}</span>
          </div>
        )}

        <Button type="submit" variant="primary" fullWidth loading={loading} style={{ padding: 14, fontSize: 15, marginTop: strength ? 0 : 20 }}>
          Create account
        </Button>
      </form>

      <div style={{ textAlign: "center", marginTop: 24 }}>
        <span style={{ fontSize: 14, color: "var(--muted)" }}>Already have an account? </span>
        <Link to="/login" style={{ fontSize: 14, color: "var(--mauve)", fontWeight: 500 }}>Sign in</Link>
      </div>

      <p style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", marginTop: 36, lineHeight: 1.7 }}>
        Your health data is encrypted and never shared with third parties.
        <br />No ads. No dark patterns. Ever.
      </p>
    </div>
  );
}
