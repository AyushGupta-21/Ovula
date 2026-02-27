import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/common/BottomNav';
import Modal from '../components/common/Modal';
import { AuthContext } from '../context/AuthContext';
import { C, PHASE_META, LANGS } from '../utils/constants';
import api from '../services/api';
import { useCycle } from '../hooks/useCycle';

export default function Profile() {
  const { user, logout, updateTokens } = useContext(AuthContext);
  const navigate = useNavigate();
  const { todayCycleDay, todayPhaseIdx, regularityScore } = useCycle();

  const [orders, setOrders]           = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [langModal, setLangModal]     = useState(false);
  const [notifModal, setNotifModal]   = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);
  const [notif, setNotif]             = useState({
    period: user?.notifPeriod ?? true,
    fertile: user?.notifFertile ?? true,
    ovul: user?.notifOvul ?? false,
    health: user?.notifHealth ?? true,
  });
  const [langCode, setLangCode]       = useState(user?.langCode || 'en');
  const [saving, setSaving]           = useState(false);

  const phase = PHASE_META[todayPhaseIdx];

  useEffect(() => {
    api.get('/shop/orders').then((r) => setOrders(r.data.data.orders || [])).catch(() => {});
    api.get('/consult/appointments').then((r) => setAppointments(r.data.data.appointments || [])).catch(() => {});
  }, []);

  const lang = LANGS.find((l) => l.code === langCode) || LANGS[0];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const saveLang = async (code) => {
    setLangCode(code);
    setLangModal(false);
    try { await api.patch('/profile/settings', { langCode: code }); } catch {}
  };

  const saveNotif = async () => {
    setSaving(true);
    try {
      await api.patch('/profile/settings', {
        notifPeriod: notif.period, notifFertile: notif.fertile,
        notifOvul: notif.ovul, notifHealth: notif.health,
      });
      setNotifModal(false);
    } finally { setSaving(false); }
  };

  const activeNotifCount = Object.values(notif).filter(Boolean).length;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: C.bg,
      minHeight: '100vh', maxWidth: 430, margin: '0 auto' }}>
      <div style={{ paddingBottom: 88 }}>

        {/* Header */}
        <div style={{
          background: `linear-gradient(135deg, ${C.primaryDark}, ${C.primary} 60%, ${C.primaryLight})`,
          padding: '52px 24px 28px', overflow: 'hidden', position: 'relative',
        }}>
          <div style={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%',
            background: 'rgba(255,255,255,0.07)', top: -60, right: -40 }} />
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(255,255,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>
              {user?.name?.[0]?.toUpperCase() || '🌸'}
            </div>
            <div>
              <div style={{ color: '#fff', fontSize: 20, fontWeight: 900 }}>{user?.name}</div>
              <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13 }}>{user?.email}</div>
              <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12, marginTop: 2 }}>
                {phase.icon} {phase.name} · Day {todayCycleDay}
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: '16px 18px 0' }}>

          {/* Cycle summary card */}
          <div style={card}>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 }}>
              📊 Cycle Summary
            </div>
            {[
              ['Avg Cycle Length', `${user?.cycleLength || 28}d`],
              ['Period Duration',  `${user?.periodLength || 5}d avg`],
              ['Current Phase',    `${phase.icon} ${phase.name} (Day ${todayCycleDay})`],
              ['Regularity',       `${regularityScore}% — ${regularityScore >= 80 ? 'Regular' : regularityScore >= 60 ? 'Moderate' : 'Irregular'}`],
              ['Language',         `${lang.native} (${lang.name})`],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between',
                paddingBottom: 10, borderBottom: '1px solid #FFF0F5', marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: C.muted }}>{k}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Test history */}
          <div style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.text }}>🧪 Test History</div>
              <div style={{ fontSize: 11, color: C.primary, fontWeight: 700 }}>{orders.length} tests</div>
            </div>

            {orders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '16px 0', color: C.muted }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>🧫</div>
                <div style={{ fontSize: 13 }}>No tests ordered yet.</div>
                <button onClick={() => navigate('/shop')} style={{ marginTop: 10, color: C.primary,
                  fontWeight: 700, cursor: 'pointer', fontSize: 12, background: 'none', border: 'none' }}>
                  Browse Test Kits →
                </button>
              </div>
            ) : (
              orders.slice(0, 4).map((order) => (
                <div
                  key={order.id}
                  onClick={() => setSelectedResult(selectedResult?.id === order.id ? null : order)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10,
                    cursor: 'pointer', padding: '10px 12px', borderRadius: 14,
                    background: selectedResult?.id === order.id ? '#FFF5F8' : 'transparent',
                    border: selectedResult?.id === order.id ? '1.5px solid #FFD6E5' : '1.5px solid transparent',
                  }}>
                  <div style={{ width: 44, height: 44, background: C.primary + '18', borderRadius: 12,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🧪</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{order.kitName}</div>
                    <div style={{ fontSize: 11, color: C.muted, marginTop: 1 }}>
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                      })}
                    </div>
                  </div>
                  <div style={{ background: statusColor(order.status) + '18', color: statusColor(order.status),
                    borderRadius: 10, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>
                    {order.status}
                  </div>
                </div>
              ))
            )}
            {selectedResult && (
              <div style={{ background: '#F9FFF9', borderRadius: 12, padding: '14px 16px',
                marginTop: 4, border: '1.5px solid ' + C.teal + '44' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: C.text }}>
                    {selectedResult.kitName} — Result
                  </div>
                  <button onClick={() => setSelectedResult(null)} style={{ background: 'none', border: 'none',
                    color: C.muted, fontSize: 18, cursor: 'pointer' }}>×</button>
                </div>
                <div style={{ fontSize: 12, fontWeight: 700,
                  color: selectedResult.status === 'COMPLETED' ? C.teal : C.gold, marginBottom: 6 }}>
                  {selectedResult.status === 'COMPLETED' ? '✅ Completed' : '⏳ In progress'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: C.muted }}>
                  <span>Ordered: {new Date(selectedResult.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                  <span>₹{((selectedResult.kitPrice || 0) / 100).toFixed(0)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Appointments */}
          {appointments.length > 0 && (
            <div style={card}>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 12 }}>
                👩‍⚕️ Appointments
              </div>
              {appointments.slice(0, 3).map((appt) => (
                <div key={appt.id} style={{ display: 'flex', gap: 12, alignItems: 'center',
                  marginBottom: 10, padding: '10px 12px', background: '#FFF5F8', borderRadius: 12 }}>
                  <div style={{ fontSize: 24 }}>👩‍⚕️</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{appt.doctorName}</div>
                    <div style={{ fontSize: 11, color: C.muted }}>
                      {new Date(appt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} at {appt.slot}
                      {' · '}{appt.mode === 'VIDEO' ? '📹 Video' : '🏥 In-Clinic'}
                    </div>
                  </div>
                  <div style={{ background: apptStatusColor(appt.status) + '18',
                    color: apptStatusColor(appt.status), borderRadius: 10, padding: '3px 10px',
                    fontSize: 11, fontWeight: 700 }}>{appt.status}</div>
                </div>
              ))}
            </div>
          )}

          {/* Settings */}
          <div style={card}>
            <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginBottom: 4 }}>Settings</div>

            <SettingsRow icon="🌐" label="Language" value={`${lang.native} · ${lang.name}`}
              action="Change" onClick={() => setLangModal(true)} />
            <SettingsRow icon="🔔" label="Notifications" value={`${activeNotifCount} active reminders`}
              action="Manage ›" onClick={() => setNotifModal(true)} />
            <SettingsRow icon="🔒" label="Privacy & Data Policy" value="DISHA-compliant · Encrypted"
              action="Read ›" onClick={() => {}} />
            <SettingsRow icon="📞" label="Health Helpline" value="Free · Confidential · 9 AM–9 PM IST"
              action="Call ›" onClick={() => window.open('tel:1800111565')} last />
          </div>

          {/* Logout */}
          <button onClick={handleLogout} style={{
            width: '100%', padding: '15px', borderRadius: 14, border: '1.5px solid #FFD6E5',
            background: '#fff', color: C.primary, fontWeight: 700, fontSize: 15,
            fontFamily: "'DM Sans', sans-serif", cursor: 'pointer', marginBottom: 10,
          }}>
            Sign Out
          </button>

          <div style={{ textAlign: 'center', padding: '10px 0 20px' }}>
            <div style={{ fontSize: 12, color: C.muted }}>Sheknowmics Health Pvt Ltd · Gurugram, IN</div>
            <div style={{ fontSize: 11, color: C.primary, marginTop: 4, fontWeight: 600 }}>
              Privacy Policy · Terms of Use
            </div>
          </div>
        </div>
      </div>

      {/* Language modal */}
      {langModal && (
        <Modal onClose={() => setLangModal(false)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: C.text }}>🌐 Select Language</div>
            <button onClick={() => setLangModal(false)} style={closeBtn}>×</button>
          </div>
          {LANGS.map((l) => (
            <button key={l.code} onClick={() => saveLang(l.code)} style={{
              width: '100%', padding: '14px 16px', borderRadius: 12, marginBottom: 8,
              border: `1.5px solid ${l.code === langCode ? C.primary : '#FFD6E5'}`,
              background: l.code === langCode ? C.primary + '10' : '#fff',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
            }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: l.code === langCode ? 700 : 400, color: C.text,
                  textAlign: 'left' }}>{l.native}</div>
                <div style={{ fontSize: 11, color: C.muted, textAlign: 'left' }}>{l.name}</div>
              </div>
              {l.code === langCode && <div style={{ color: C.primary, fontSize: 18 }}>✓</div>}
            </button>
          ))}
        </Modal>
      )}

      {/* Notification modal */}
      {notifModal && (
        <Modal onClose={() => setNotifModal(false)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: C.text }}>🔔 Notifications</div>
            <button onClick={() => setNotifModal(false)} style={closeBtn}>×</button>
          </div>
          {[
            { key: 'period',  icon: '🩸', label: 'Period Reminders',   desc: '2 days before predicted start' },
            { key: 'fertile', icon: '✨', label: 'Fertile Window',      desc: 'When your fertile window opens' },
            { key: 'ovul',    icon: '🌟', label: 'Ovulation Alert',     desc: 'On predicted ovulation day' },
            { key: 'health',  icon: '💊', label: 'Health Tips',         desc: 'Daily phase-based tips' },
          ].map(({ key, icon, label, desc }) => (
            <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 14,
              padding: '14px 0', borderBottom: '1px solid #FFF0F5' }}>
              <div style={{ fontSize: 22 }}>{icon}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{label}</div>
                <div style={{ fontSize: 11, color: C.muted }}>{desc}</div>
              </div>
              <Toggle
                on={notif[key]}
                onChange={(v) => setNotif((p) => ({ ...p, [key]: v }))}
              />
            </div>
          ))}
          <button onClick={saveNotif} disabled={saving} style={{
            width: '100%', marginTop: 20, padding: '15px', borderRadius: 14, border: 'none',
            background: C.primary, color: '#fff', fontWeight: 700, fontSize: 15,
            fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
          }}>
            {saving ? 'Saving…' : 'Save Preferences'}
          </button>
        </Modal>
      )}

      <BottomNav />
    </div>
  );
}

function SettingsRow({ icon, label, value, action, onClick, last }) {
  return (
    <div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 14,
      padding: '13px 0', borderBottom: last ? 'none' : '1px solid #FFF0F5', cursor: 'pointer' }}>
      <div style={{ fontSize: 20 }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{label}</div>
        <div style={{ fontSize: 11, color: C.muted, marginTop: 1 }}>{value}</div>
      </div>
      <div style={{ color: C.primary, fontSize: 13, fontWeight: 700 }}>{action}</div>
    </div>
  );
}

function Toggle({ on, onChange }) {
  return (
    <div onClick={() => onChange(!on)} style={{
      width: 46, height: 26, borderRadius: 13, background: on ? C.primary : '#ddd',
      position: 'relative', cursor: 'pointer', transition: 'background 0.3s', flexShrink: 0,
    }}>
      <div style={{
        width: 20, height: 20, borderRadius: '50%', background: '#fff',
        position: 'absolute', top: 3, left: on ? 23 : 3, transition: 'left 0.3s',
        boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
      }} />
    </div>
  );
}

const statusColor = (s) => ({
  ORDERED: C.gold, DISPATCHED: '#2196F3', DELIVERED: '#4CAF50', COMPLETED: C.teal, CANCELLED: '#ccc',
}[s] || C.gold);

const apptStatusColor = (s) => ({
  CONFIRMED: '#2196F3', COMPLETED: C.teal, CANCELLED: '#ccc',
}[s] || '#2196F3');

const card = {
  background: '#fff', borderRadius: 20, padding: '16px 18px', marginBottom: 14,
  boxShadow: '0 2px 16px rgba(232,36,94,0.07)',
};
const closeBtn = {
  background: '#F5F5F5', border: 'none', borderRadius: '50%',
  width: 34, height: 34, fontSize: 20, cursor: 'pointer', color: C.muted,
};
