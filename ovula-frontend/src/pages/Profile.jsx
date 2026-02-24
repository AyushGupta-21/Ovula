import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext.jsx";
import { useToast } from "@/context/ToastContext.jsx";
import { userApi } from "@/api/user.js";
import { Card, Button, Avatar, Section, Divider } from "@/components/ui/Primitives.jsx";
import Icon from "@/components/ui/Icon.jsx";
import Modal from "@/components/ui/Modal.jsx";

function SettingRow({ label, value, onClick, danger }) {
  return (
    <div
      onClick={onClick}
      style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "15px 18px",
        cursor: onClick ? "pointer" : "default",
        transition: "background 0.15s",
        borderRadius: 4,
      }}
    >
      <span style={{ fontSize: 14, color: danger ? "#E87070" : "var(--cream)" }}>{label}</span>
      {value !== undefined && <span style={{ fontSize: 13, color: "var(--muted)" }}>{value}</span>}
      {onClick && !value && <Icon name="chevron" size={14} color="var(--muted)" />}
    </div>
  );
}

function SettingGroup({ children }) {
  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      {children}
    </Card>
  );
}

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    userApi.getMe()
      .then(res => setProfile(res.data))
      .catch(() => {});
  }, []);

  const handleExport = async () => {
    try {
      await userApi.requestExport();
      toast.info("Export requested — you'll receive an email when it's ready");
    } catch (err) { toast.error(err.message); }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await userApi.deleteAccount();
      await logout();
      navigate("/login");
    } catch (err) {
      toast.error(err.message);
    } finally { setDeleting(false); }
  };

  const cp = profile?.cycleProfile;

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header animate-fade-up-1" style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Avatar size={64} />
        <div>
          <h2 style={{ fontSize: 22 }}>{profile?.name ?? user?.name ?? "—"}</h2>
          <p style={{ fontSize: 13, marginTop: 2 }}>{profile?.email ?? user?.email}</p>
        </div>
      </div>

      {/* Cycle settings */}
      <Section label="Cycle settings" style={{ marginBottom: 18 }}>
        <div className="animate-fade-up-2">
          <SettingGroup>
            <SettingRow label="Avg cycle length" value={cp ? `${cp.avgCycleLength} days` : "—"} />
            <Divider />
            <SettingRow label="Avg period length" value={cp ? `${cp.avgPeriodLength} days` : "—"} />
            <Divider />
            <SettingRow label="Fertility intent" value={
              cp?.fertilityIntent === "TRACKING_ONLY" ? "Just tracking" :
              cp?.fertilityIntent === "TRYING_TO_CONCEIVE" ? "Trying to conceive" : "—"
            } />
          </SettingGroup>
        </div>
      </Section>

      {/* Notifications */}
      <Section label="Notifications" style={{ marginBottom: 18 }}>
        <div className="animate-fade-up-3">
          <SettingGroup>
            <SettingRow label="Period reminders" value="3 days before" />
            <Divider />
            <SettingRow label="Daily check-in nudge" value="9:00 AM" />
            <Divider />
            <SettingRow label="Insight digest" value="Weekly" />
          </SettingGroup>
        </div>
      </Section>

      {/* Privacy */}
      <Section label="Privacy & data" style={{ marginBottom: 18 }}>
        <div className="animate-fade-up-4">
          <SettingGroup>
            <SettingRow label="Data encryption" value="End-to-end" />
            <Divider />
            <SettingRow label="Export my data" onClick={handleExport} />
            <Divider />
            <SettingRow label="Privacy policy" onClick={() => {}} />
          </SettingGroup>
        </div>
      </Section>

      {/* Account */}
      <Section label="Account" style={{ marginBottom: 18 }}>
        <div className="animate-fade-up-5">
          <SettingGroup>
            <SettingRow label="Log out" onClick={handleLogout} />
            <Divider />
            <SettingRow label="Delete account" onClick={() => setShowDelete(true)} danger />
          </SettingGroup>
        </div>
      </Section>

      {/* Wordmark */}
      <div style={{ textAlign: "center", padding: "16px 0 8px" }}>
        <div style={{ fontFamily: "Playfair Display, serif", fontSize: 18, color: "var(--rose)", letterSpacing: "0.06em" }}>
          ovula<span style={{ color: "var(--muted)" }}>™</span>
        </div>
        <p style={{ fontSize: 11, marginTop: 4 }}>Part of the Sheknowmics ecosystem · Your data is yours</p>
      </div>

      {/* Delete confirmation modal */}
      <Modal isOpen={showDelete} onClose={() => setShowDelete(false)} title="Delete account?" subtitle="This action cannot be undone.">
        <div style={{ marginBottom: 24 }}>
          <p style={{ lineHeight: 1.7 }}>
            All your cycle data, logs, insights, and diagnostic results will be permanently deleted.
            This cannot be reversed.
          </p>
          <div style={{ marginTop: 16, padding: "12px 16px", borderRadius: 12, background: "rgba(232,100,100,0.08)", border: "1px solid rgba(232,100,100,0.2)", fontSize: 13, color: "#E87070" }}>
            Your health data will be wiped immediately. This cannot be recovered.
          </div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Button variant="ghost" onClick={() => setShowDelete(false)} fullWidth>Cancel</Button>
          <Button variant="danger" onClick={handleDelete} loading={deleting} fullWidth>Yes, delete everything</Button>
        </div>
      </Modal>
    </div>
  );
}
