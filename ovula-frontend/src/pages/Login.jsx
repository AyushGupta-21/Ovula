import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useToast } from "@/context/ToastContext.jsx";
import { Button } from "@/components/ui/Primitives.jsx";
import Icon from "@/components/ui/Icon.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      toast.error(err.message || "Invalid credentials");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", padding: "24px 28px", maxWidth: 480, margin: "0 auto" }}>
      {/* Ambient */}
      <div style={{ position: "fixed", top: -60, right: -60, width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle, rgba(196,127,160,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />

      {/* Logo */}
      <div style={{ marginBottom: 48, textAlign: "center" }}>
        <div style={{ fontFamily: "Playfair Display, serif", fontSize: 36, color: "var(--rose)", letterSpacing: "0.04em" }}>
          ovula<span style={{ color: "var(--muted)" }}>™</span>
        </div>
        <p style={{ fontSize: 14, marginTop: 6 }}>Your cycle intelligence companion</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 16 }}>
          <label className="section-label">Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div style={{ marginBottom: 28 }}>
          <label className="section-label">Password</label>
          <div style={{ position: "relative" }}>
            <input
              type={showPw ? "text" : "password"}
              placeholder="Your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete="current-password"
              required
              style={{ paddingRight: 44 }}
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--muted)" }}
            >
              <Icon name={showPw ? "eyeOff" : "eye"} size={18} />
            </button>
          </div>
        </div>

        <Button type="submit" variant="primary" fullWidth loading={loading} style={{ padding: 14, fontSize: 15 }}>
          Sign in
        </Button>
      </form>

      <div style={{ textAlign: "center", marginTop: 28 }}>
        <span style={{ fontSize: 14, color: "var(--muted)" }}>New to Ovula? </span>
        <Link to="/signup" style={{ fontSize: 14, color: "var(--mauve)", fontWeight: 500 }}>Create account</Link>
      </div>

      <p style={{ textAlign: "center", fontSize: 12, color: "var(--muted)", marginTop: 40, lineHeight: 1.6 }}>
        Your data is encrypted and never shared.
        <br />By logging in you agree to our privacy policy.
      </p>
    </div>
  );
}
