import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', address: '', role: ''
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.role) {
      return toast.error('Please fill required fields and select a role');
    }
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');

    setLoading(true);
    try {
      await register(form);
      toast.success('Account created!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-box" style={{ maxWidth: 460 }}>
        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🌱</div>
          <h1 className="auth-title">Join FoodBridge</h1>
          <p className="auth-subtitle">Create an account to start reducing food waste</p>
        </div>

        <form onSubmit={handleSubmit}>
          <p className="form-label" style={{ marginBottom: 10 }}>I am a...</p>
          <div className="role-selector" style={{ marginBottom: 20 }}>
            {[
              { val: 'restaurant', emoji: '🍽️', label: 'Restaurant / Hotel' },
              { val: 'ngo', emoji: '🤝', label: 'NGO / Individual' }
            ].map(r => (
              <button
                key={r.val}
                type="button"
                className={`role-btn${form.role === r.val ? ' selected' : ''}`}
                onClick={() => setForm(p => ({ ...p, role: r.val }))}
              >
                <span className="role-emoji">{r.emoji}</span>
                {r.label}
              </button>
            ))}
          </div>

          <div className="form-group">
            <label className="form-label">Full name *</label>
            <input className="form-input" name="name" placeholder="Your name or organization"
              value={form.name} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label className="form-label">Email address *</label>
            <input className="form-input" type="email" name="email" placeholder="you@example.com"
              value={form.email} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label className="form-label">Password *</label>
            <input className="form-input" type="password" name="password" placeholder="Min 6 characters"
              value={form.password} onChange={handleChange} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" name="phone" placeholder="+91 98765..."
                value={form.phone} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">City / Area</label>
              <input className="form-input" name="address" placeholder="Your location"
                value={form.address} onChange={handleChange} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account →'}
          </button>
        </form>

        <p className="auth-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
