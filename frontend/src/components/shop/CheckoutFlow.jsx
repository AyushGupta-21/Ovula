import { useState, useContext } from 'react';
import { C } from '../../utils/constants';
import api from '../../services/api';
import Modal from '../common/Modal';

const STEPS = ['Cart', 'Address', 'Payment', 'Confirmed'];

export default function CheckoutFlow({ kit, onClose, onComplete }) {
  const [step, setStep]         = useState(1);
  const [address, setAddress]   = useState({
    name: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '',
  });
  const [payMode, setPayMode]   = useState('upi');
  const [upiId, setUpiId]       = useState('');
  const [placing, setPlacing]   = useState(false);
  const [orderId, setOrderId]   = useState(null);
  const [error, setError]       = useState('');

  const set = (k) => (e) => setAddress((p) => ({ ...p, [k]: e.target.value }));

  const canProceedAddress = () =>
    address.name && address.phone.length >= 10 && address.line1 &&
    address.city && address.state && address.pincode.length === 6;

  const placeOrder = async () => {
    setError('');
    setPlacing(true);
    try {
      const { data } = await api.post('/shop/orders', {
        kitId:      kit.id,
        paymentRef: payMode === 'upi' ? upiId : `CARD_SIM_${Date.now()}`,
      });
      setOrderId(data.data.order.id);
      setStep(4);
      onComplete && onComplete(data.data.order);
    } catch (err) {
      setError(err.response?.data?.message || 'Order failed. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <Modal onClose={step < 4 ? onClose : undefined} maxHeight="92vh">
      {/* Step indicator */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 0, marginBottom: 24 }}>
        {STEPS.map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800,
              background: i + 1 <= step ? C.primary : '#F5F5F5',
              color: i + 1 <= step ? '#fff' : '#ccc',
            }}>
              {i + 1 < step ? '✓' : i + 1}
            </div>
            <div style={{ fontSize: 10, color: i + 1 === step ? C.primary : '#ccc',
              fontWeight: i + 1 === step ? 700 : 400, margin: '0 4px', whiteSpace: 'nowrap' }}>
              {s}
            </div>
            {i < 3 && <div style={{ width: 16, height: 1, background: i + 1 < step ? C.primary : '#eee' }} />}
          </div>
        ))}
      </div>

      {/* STEP 1 — Cart */}
      {step === 1 && (
        <div>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '16px',
            background: kit.color + '10', borderRadius: 16, marginBottom: 20 }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: kit.color + '20',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, flexShrink: 0 }}>
              {kit.icon}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: 15, color: C.text }}>{kit.name}</div>
              <div style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{kit.subtitle}</div>
              <div style={{ fontSize: 18, fontWeight: 900, color: kit.color, marginTop: 4 }}>
                ₹{((kit.price || 0) / 100).toFixed(0)}
              </div>
            </div>
          </div>

          <div style={{ background: '#F9F9F9', borderRadius: 14, padding: '14px 16px', marginBottom: 20 }}>
            <Row label="Kit price" value={`₹${((kit.price || 0) / 100).toFixed(0)}`} />
            <Row label="Home collection" value="Free" valueColor="#4CAF50" />
            <Row label="GST (18%)" value={`₹${(((kit.price || 0) / 100) * 0.18).toFixed(0)}`} />
            <div style={{ borderTop: '1px solid #eee', marginTop: 10, paddingTop: 10 }}>
              <Row
                label="Total"
                value={`₹${(((kit.price || 0) / 100) * 1.18).toFixed(0)}`}
                bold
              />
            </div>
          </div>

          <InfoRow icon="🏠" text="Sample collected at your home by a certified phlebotomist" />
          <InfoRow icon="⏱️" text="Results delivered digitally in 48–72 hours" />
          <InfoRow icon="🔒" text="CDSCO/CE/IVD approved · DISHA-compliant data handling" />

          <button onClick={() => setStep(2)} style={primaryBtn}>Continue to Address →</button>
        </div>
      )}

      {/* STEP 2 — Address */}
      {step === 2 && (
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: C.text, marginBottom: 16 }}>
            Delivery Address
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <input placeholder="Full name *" value={address.name} onChange={set('name')} style={inputStyle} />
            <input placeholder="Phone *" type="tel" value={address.phone} onChange={set('phone')} style={inputStyle} />
          </div>
          <input placeholder="Address line 1 *" value={address.line1} onChange={set('line1')}
            style={{ ...inputStyle, width: '100%', marginBottom: 10, boxSizing: 'border-box' }} />
          <input placeholder="Apartment / area (optional)" value={address.line2} onChange={set('line2')}
            style={{ ...inputStyle, width: '100%', marginBottom: 10, boxSizing: 'border-box' }} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <input placeholder="City *" value={address.city} onChange={set('city')} style={inputStyle} />
            <input placeholder="State *" value={address.state} onChange={set('state')} style={inputStyle} />
            <input placeholder="Pincode *" value={address.pincode} onChange={set('pincode')} style={inputStyle} />
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button onClick={() => setStep(1)} style={secondaryBtn}>← Back</button>
            <button
              onClick={() => setStep(3)}
              disabled={!canProceedAddress()}
              style={{ ...primaryBtn, flex: 2, marginTop: 0, opacity: canProceedAddress() ? 1 : 0.4 }}>
              Continue to Payment →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 — Payment */}
      {step === 3 && (
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: C.text, marginBottom: 16 }}>Payment</div>

          {/* Payment mode selector */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            {[
              { id: 'upi', label: '📲 UPI', desc: 'Google Pay, PhonePe, BHIM' },
              { id: 'card', label: '💳 Card', desc: 'Debit / Credit card' },
              { id: 'cod', label: '💵 COD', desc: 'Cash on delivery' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setPayMode(m.id)}
                style={{
                  flex: 1, padding: '12px 8px', borderRadius: 12, cursor: 'pointer',
                  border: `2px solid ${payMode === m.id ? C.primary : '#FFD6E5'}`,
                  background: payMode === m.id ? C.primary + '10' : '#fff',
                  fontFamily: "'DM Sans', sans-serif", textAlign: 'center',
                }}>
                <div style={{ fontSize: 16, marginBottom: 2 }}>{m.label.split(' ')[0]}</div>
                <div style={{ fontSize: 11, fontWeight: payMode === m.id ? 700 : 400,
                  color: payMode === m.id ? C.primary : C.muted }}>{m.label.split(' ')[1]}</div>
              </button>
            ))}
          </div>

          {payMode === 'upi' && (
            <div style={{ marginBottom: 16 }}>
              <input
                placeholder="Enter UPI ID (e.g. name@paytm)"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                style={{ ...inputStyle, width: '100%', boxSizing: 'border-box' }}
              />
              <div style={{ fontSize: 11, color: C.muted, marginTop: 6 }}>
                This is a payment simulation. No real transaction will occur.
              </div>
            </div>
          )}

          {payMode === 'card' && (
            <div style={{ padding: '14px', background: '#FFF5F8', borderRadius: 12, marginBottom: 16,
              fontSize: 13, color: C.muted }}>
              💳 Razorpay integration ready. Add <code>VITE_RAZORPAY_KEY</code> to enable live payments.
            </div>
          )}

          {payMode === 'cod' && (
            <div style={{ padding: '14px', background: '#F0FFF4', borderRadius: 12, marginBottom: 16,
              fontSize: 13, color: '#2E7D32' }}>
              💵 Pay ₹{(((kit.price || 0) / 100) * 1.18).toFixed(0)} in cash when the phlebotomist arrives.
            </div>
          )}

          {/* Order summary */}
          <div style={{ background: '#F9F9F9', borderRadius: 12, padding: '12px 14px', marginBottom: 16 }}>
            <Row label={kit.name} value={`₹${((kit.price || 0) / 100).toFixed(0)}`} />
            <Row label="GST (18%)" value={`₹${(((kit.price || 0) / 100) * 0.18).toFixed(0)}`} />
            <div style={{ borderTop: '1px solid #eee', marginTop: 8, paddingTop: 8 }}>
              <Row label="Total" value={`₹${(((kit.price || 0) / 100) * 1.18).toFixed(0)}`} bold />
            </div>
          </div>

          {error && <p style={{ color: C.primary, fontSize: 13, marginBottom: 10 }}>⚠️ {error}</p>}

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setStep(2)} style={secondaryBtn}>← Back</button>
            <button
              onClick={placeOrder}
              disabled={placing || (payMode === 'upi' && !upiId)}
              style={{ ...primaryBtn, flex: 2, marginTop: 0,
                opacity: (placing || (payMode === 'upi' && !upiId)) ? 0.5 : 1 }}>
              {placing ? 'Placing order…' : `Pay ₹${(((kit.price || 0) / 100) * 1.18).toFixed(0)}`}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4 — Confirmed */}
      {step === 4 && (
        <div style={{ textAlign: 'center', padding: '10px 0 20px' }}>
          <div style={{ fontSize: 60, marginBottom: 16 }}>🎉</div>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#4CAF50', marginBottom: 8 }}>
            Order Confirmed!
          </div>
          <div style={{ fontSize: 14, color: C.muted, lineHeight: 1.6, marginBottom: 16 }}>
            Your <strong>{kit.name}</strong> kit is on its way.
            A certified phlebotomist will contact you within 24 hours.
          </div>
          <div style={{ background: '#F0FFF4', borderRadius: 14, padding: '14px 16px',
            marginBottom: 20, textAlign: 'left' }}>
            <div style={{ fontSize: 12, color: '#2E7D32', marginBottom: 4, fontWeight: 700 }}>
              Order reference
            </div>
            <div style={{ fontSize: 13, color: C.text, fontFamily: 'monospace' }}>
              {orderId?.slice(-12).toUpperCase()}
            </div>
          </div>
          <InfoRow icon="📲" text="Results will appear in your Profile → Test History" />
          <InfoRow icon="⏱️" text="Estimated results: 5–7 working days" />
          <button onClick={onClose} style={primaryBtn}>Done</button>
        </div>
      )}
    </Modal>
  );
}

function Row({ label, value, bold, valueColor }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
      <span style={{ fontSize: 13, color: '#8B5A6B', fontWeight: bold ? 700 : 400 }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: bold ? 800 : 600, color: valueColor || '#1A0A10' }}>
        {value}
      </span>
    </div>
  );
}

function InfoRow({ icon, text }) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10 }}>
      <span style={{ fontSize: 16, flexShrink: 0 }}>{icon}</span>
      <span style={{ fontSize: 12, color: '#8B5A6B', lineHeight: 1.5 }}>{text}</span>
    </div>
  );
}

const inputStyle = {
  padding: '11px 14px', borderRadius: 12, border: '1.5px solid #FFD6E5',
  fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: 'none',
  width: '100%', boxSizing: 'border-box',
};
const primaryBtn = {
  width: '100%', padding: '15px', borderRadius: 14, border: 'none',
  background: '#E8245E', color: '#fff', fontWeight: 700, fontSize: 15,
  fontFamily: "'DM Sans', sans-serif", cursor: 'pointer', marginTop: 8,
};
const secondaryBtn = {
  flex: 1, padding: '13px', borderRadius: 12, border: '1.5px solid #FFD6E5',
  background: '#fff', color: '#8B5A6B', fontWeight: 600, fontSize: 14,
  fontFamily: "'DM Sans', sans-serif", cursor: 'pointer',
};
