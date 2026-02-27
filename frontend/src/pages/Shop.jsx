import { useState, useEffect } from 'react';
import BottomNav from '../components/common/BottomNav';
import CheckoutFlow from '../components/shop/CheckoutFlow';
import { C } from '../utils/constants';
import api from '../services/api';
import Spinner from '../components/common/Spinner';

export default function Shop() {
  const [kits, setKits]         = useState([]);
  const [orders, setOrders]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);   // kit detail
  const [checkout, setCheckout] = useState(null);   // kit being purchased
  const [tab, setTab]           = useState('kits'); // kits | orders

  useEffect(() => {
    Promise.all([
      api.get('/shop/kits'),
      api.get('/shop/orders'),
    ]).then(([kRes, oRes]) => {
      setKits(kRes.data.data.kits || []);
      setOrders(oRes.data.data.orders || []);
    }).finally(() => setLoading(false));
  }, []);

  const handleComplete = (order) => {
    setOrders((prev) => [order, ...prev]);
    setCheckout(null);
  };

  if (loading) return <Spinner />;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", background: C.bg,
      minHeight: '100vh', maxWidth: 430, margin: '0 auto' }}>
      <div style={{ paddingBottom: 88 }}>

        {/* Header */}
        <div style={{
          background: `linear-gradient(135deg, ${C.primaryDark}, ${C.primary} 60%, ${C.primaryLight})`,
          padding: '52px 24px 0', overflow: 'hidden', position: 'relative',
        }}>
          <div style={{ position: 'absolute', width: 180, height: 180, borderRadius: '50%',
            background: 'rgba(255,255,255,0.07)', top: -60, right: -40 }} />
          <div style={{ color: '#fff', fontSize: 22, fontWeight: 900, marginBottom: 4 }}>
            Sheknowmics Test Kits
          </div>
          <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginBottom: 16 }}>
            CDSCO/CE/FDA/IVD approved · Home-based · Private
          </div>
          {/* Tabs */}
          <div style={{ display: 'flex' }}>
            {[{ id: 'kits', label: '🧪 Test Kits' }, { id: 'orders', label: '📦 My Orders' }].map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                flex: 1, padding: '11px 0', border: 'none', cursor: 'pointer',
                background: tab === t.id ? 'rgba(255,255,255,0.2)' : 'transparent',
                color: tab === t.id ? '#fff' : 'rgba(255,255,255,0.6)',
                fontWeight: tab === t.id ? 800 : 400, fontSize: 13,
                fontFamily: "'DM Sans', sans-serif",
                borderBottom: tab === t.id ? '2px solid #fff' : '2px solid transparent',
              }}>{t.label}</button>
            ))}
          </div>
        </div>

        <div style={{ padding: '20px 18px 0' }}>

          {tab === 'kits' && kits.map((kit) => (
            <div key={kit.id} onClick={() => setSelected(kit)} style={{
              background: '#fff', borderRadius: 20, padding: '16px 18px', marginBottom: 14,
              boxShadow: '0 2px 16px rgba(232,36,94,0.07)', cursor: 'pointer',
              border: `1.5px solid ${kit.color}20`,
            }}>
              <div style={{ display: 'flex', gap: 12 }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: kit.color + '18',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 26, flexShrink: 0 }}>
                  {kit.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: C.text }}>{kit.name}</div>
                    <div style={{ background: kit.color + '22', color: kit.color, borderRadius: 10,
                      padding: '2px 9px', fontSize: 10, fontWeight: 700 }}>{kit.tag}</div>
                  </div>
                  <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{kit.subtitle}</div>
                  <div style={{ fontSize: 13, color: C.text, marginTop: 6, lineHeight: 1.5 }}>
                    {kit.description}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 }}>
                <div style={{ fontSize: 20, fontWeight: 900, color: kit.color }}>
                  ₹{((kit.price || 0) / 100).toFixed(0)}
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); setCheckout(kit); }}
                  style={{
                    background: kit.color, color: '#fff', border: 'none', borderRadius: 12,
                    padding: '10px 22px', fontWeight: 700, fontSize: 13,
                    fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
                  }}>
                  Order Now
                </button>
              </div>
            </div>
          ))}

          {tab === 'orders' && (
            orders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: C.muted }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🧫</div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>No orders yet</div>
                <div style={{ fontSize: 13, marginTop: 6 }}>Order your first test kit above</div>
                <button onClick={() => setTab('kits')} style={{ marginTop: 16, padding: '12px 24px',
                  borderRadius: 12, border: 'none', background: C.primary, color: '#fff',
                  fontWeight: 700, fontFamily: "'DM Sans', sans-serif", cursor: 'pointer' }}>
                  Browse Kits →
                </button>
              </div>
            ) : (
              orders.map((order) => (
                <OrderCard key={order.id} order={order} kits={kits} />
              ))
            )
          )}
        </div>
      </div>

      {/* Kit detail modal */}
      {selected && (
        <KitDetailModal
          kit={selected}
          onClose={() => setSelected(null)}
          onOrder={() => { setCheckout(selected); setSelected(null); }}
        />
      )}

      {/* Checkout flow */}
      {checkout && (
        <CheckoutFlow
          kit={checkout}
          onClose={() => setCheckout(null)}
          onComplete={handleComplete}
        />
      )}

      <BottomNav />
    </div>
  );
}

function OrderCard({ order, kits }) {
  const kit = kits.find((k) => k.id === order.kitId);
  const statusColor = {
    ORDERED: C.gold, DISPATCHED: '#2196F3', DELIVERED: '#4CAF50',
    COMPLETED: C.teal, CANCELLED: '#ccc',
  }[order.status] || C.gold;

  return (
    <div style={{ background: '#fff', borderRadius: 16, padding: '14px 16px', marginBottom: 12,
      boxShadow: '0 2px 10px rgba(232,36,94,0.06)' }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: (kit?.color || '#ccc') + '18',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
          {kit?.icon || '🧪'}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{order.kitName}</div>
          <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>
            {new Date(order.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'short', year: 'numeric',
            })} · ₹{((order.kitPrice || 0) / 100).toFixed(0)}
          </div>
        </div>
        <div style={{ background: statusColor + '18', color: statusColor, borderRadius: 10,
          padding: '4px 12px', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
          {order.status}
        </div>
      </div>
      {order.resultData && (
        <div style={{ marginTop: 10, padding: '10px 12px', background: '#F0FFF4', borderRadius: 10,
          fontSize: 12, color: '#2E7D32' }}>
          ✅ Results available — view in Profile
        </div>
      )}
    </div>
  );
}

function KitDetailModal({ kit, onClose, onOrder }) {
  const bullets = kit.description?.split('. ') || [];
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(26,10,16,0.6)',
      zIndex: 200, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff',
        borderRadius: '28px 28px 0 0', width: '100%', maxWidth: 430,
        padding: '28px 24px 40px', maxHeight: '88vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: kit.color + '18',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>
              {kit.icon}
            </div>
            <div>
              <div style={{ fontSize: 17, fontWeight: 900, color: C.text }}>{kit.name}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{kit.subtitle}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: '#F5F5F5', border: 'none', borderRadius: '50%',
            width: 34, height: 34, fontSize: 18, cursor: 'pointer', color: C.muted }}>×</button>
        </div>
        <div style={{ fontSize: 22, fontWeight: 900, color: kit.color, marginBottom: 12 }}>
          ₹{((kit.price || 0) / 100).toFixed(0)}
        </div>
        {bullets.map((b, i) => (
          <div key={i} style={{ fontSize: 13, color: C.text, padding: '8px 12px',
            background: '#FFF5F8', borderRadius: 10, marginBottom: 8, lineHeight: 1.5 }}>
            ✓ {b}
          </div>
        ))}
        {[
          { icon: '🏠', text: 'Home collection — no clinic visit needed' },
          { icon: '⏱️', text: 'Digital results in 48–72 hours' },
          { icon: '🔒', text: 'CDSCO/CE/IVD approved, DISHA-compliant' },
        ].map((item, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 8 }}>
            <span style={{ fontSize: 15 }}>{item.icon}</span>
            <span style={{ fontSize: 12, color: C.muted, lineHeight: 1.5 }}>{item.text}</span>
          </div>
        ))}
        <button onClick={onOrder} style={{ width: '100%', padding: '15px', borderRadius: 14,
          border: 'none', background: kit.color, color: '#fff', fontWeight: 700, fontSize: 15,
          fontFamily: "'DM Sans', sans-serif", cursor: 'pointer', marginTop: 8 }}>
          Order Now — ₹{((kit.price || 0) / 100).toFixed(0)}
        </button>
      </div>
    </div>
  );
}
