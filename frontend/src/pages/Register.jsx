import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const C = { primary: '#E8245E', bg: '#FFF5F8', text: '#1A0A10', muted: '#8B5A6B' };

export default function Register() {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) return setError('Passwords do not match');
    if (form.password.length < 8) return setError('Password must be at least 8 characters');
    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: C.bg, minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🌸</div>
          <h1 style={{ color: C.primary, fontSize: 26, fontWeight: 900, margin: 0 }}>Join Ovula</h1>
          <p style={{ color: C.muted, fontSize: 13, marginTop: 6 }}>
            Your personal women's health OS
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          {[
            { key: 'name',     type: 'text',     placeholder: 'Your name',        top: 0  },
            { key: 'email',    type: 'email',    placeholder: 'Email address',     top: 12 },
            { key: 'password', type: 'password', placeholder: 'Password (8+ chars)', top: 12 },
            { key: 'confirm',  type: 'password', placeholder: 'Confirm password', top: 12 },
          ].map(({ key, type, placeholder, top }) => (
            <input
              key={key}
              type={type}
              placeholder={placeholder}
              required
              value={form[key]}
              onChange={set(key)}
              style={{ ...inputStyle, marginTop: top }}
            />
          ))}

          {error && (
            <p style={{ color: C.primary, fontSize: 13, marginTop: 10, lineHeight: 1.4 }}>
              ⚠️ {error}
            </p>
          )}

          <button type="submit" disabled={loading} style={btnStyle}>
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: C.muted }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: C.primary, fontWeight: 700, textDecoration: 'none' }}>
            Sign in
          </Link>
        </p>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 11, color: C.muted, lineHeight: 1.5 }}>
          By continuing you agree to our Terms of Use and Privacy Policy.
          <br />Your data is encrypted and DISHA-compliant.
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
