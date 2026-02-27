import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const C = { primary: '#E8245E', bg: '#FFF5F8', text: '#1A0A10', muted: '#8B5A6B' };

export default function Login() {
  const { login } = useContext(AuthContext);
  const navigate  = useNavigate();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email.trim(), form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: C.bg, minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: 400 }}>

        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>🌸</div>
          <h1 style={{ color: C.primary, fontSize: 30, fontWeight: 900, margin: 0 }}>Ovula</h1>
          <p style={{ color: C.muted, fontSize: 13, marginTop: 4 }}>
            Your personal women's health OS · by Sheknowmics
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <input
            type="email" placeholder="Email address" required autoComplete="email"
            value={form.email} onChange={set('email')} style={inputStyle}
          />
          <input
            type="password" placeholder="Password" required autoComplete="current-password"
            value={form.password} onChange={set('password')}
            style={{ ...inputStyle, marginTop: 12 }}
          />
          {error && (
            <p style={{ color: C.primary, fontSize: 13, marginTop: 10, lineHeight: 1.4 }}>
              ⚠️ {error}
            </p>
          )}
          <button type="submit" disabled={loading} style={btnStyle}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 22, fontSize: 14, color: C.muted }}>
          New to Ovula?{' '}
          <Link to="/register" style={{ color: C.primary, fontWeight: 700, textDecoration: 'none' }}>
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}

const inputStyle = {
  width: '100%', padding: '14px 16px', borderRadius: 14,
  border: '1.5px solid #FFD6E5', fontSize: 15,
  fontFamily: "'DM Sans', sans-serif", outline: 'none',
  background: '#fff', boxSizing: 'border-box', display: 'block',
};
const btnStyle = {
  width: '100%', marginTop: 16, padding: '15px', borderRadius: 14,
  border: 'none', background: '#E8245E', color: '#fff',
  fontWeight: 700, fontSize: 16, fontFamily: "'DM Sans', sans-serif",
  cursor: 'pointer',
};
