import { Outlet } from "react-router-dom";
import BottomNav from "./BottomNav.jsx";

export default function Layout() {
  return (
    <div style={{ maxWidth: 520, margin: "0 auto", minHeight: "100vh", position: "relative", background: "var(--bg)" }}>
      {/* Ambient orbs */}
      <div style={{
        position: "fixed", top: -100, right: -100,
        width: 360, height: 360, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(196,127,160,0.07) 0%, transparent 70%)",
        pointerEvents: "none", zIndex: 0,
      }} />
      <div style={{
        position: "fixed", bottom: 80, left: -80,
        width: 260, height: 260, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(184,196,232,0.04) 0%, transparent 70%)",
        pointerEvents: "none", zIndex: 0,
      }} />

      {/* Content */}
      <div style={{ position: "relative", zIndex: 1, minHeight: "100vh" }}>
        <Outlet />
      </div>

      <BottomNav />
    </div>
  );
}
