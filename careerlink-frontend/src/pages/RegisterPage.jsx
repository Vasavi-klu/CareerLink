import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

const USERNAME_PATTERN = /^[a-zA-Z0-9_]+$/;
const PWD_HAS_UPPER = /[A-Z]/;
const PWD_HAS_LOWER = /[a-z]/;
const PWD_HAS_DIGIT = /\d/;
const PWD_HAS_SPECIAL = /[@$!%*?&.#^()_+\-=\[\]{};':"\\|,.<>/?~`]/;

export default function RegisterPage() {
  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    role: 'JOB_SEEKER',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const { register } = useAuth();
  const navigate = useNavigate();

  const validateClient = () => {
    const errs = {};
    const u = form.username.trim();
    const p = form.password;

    if (!u) errs.username = 'Username is required';
    else if (u.length < 3 || u.length > 50) errs.username = 'Username must be between 3 and 50 characters';
    else if (!USERNAME_PATTERN.test(u)) errs.username = 'Only letters, digits, and underscores allowed (no spaces)';

    if (!form.email.trim()) errs.email = 'Email is required';

    if (!p) errs.password = 'Password is required';
    else if (p.length < 8 || p.length > 100) errs.password = 'Password must be between 8 and 100 characters';
    else {
      if (!PWD_HAS_UPPER.test(p)) errs.password = 'Need at least one uppercase letter (A-Z)';
      else if (!PWD_HAS_LOWER.test(p)) errs.password = 'Need at least one lowercase letter (a-z)';
      else if (!PWD_HAS_DIGIT.test(p)) errs.password = 'Need at least one digit (0-9)';
      else if (!PWD_HAS_SPECIAL.test(p)) errs.password = 'Need at least one special character (e.g. @$!%*?&.)';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (!validateClient()) return;

    setLoading(true);
    try {
      await register(form);
      navigate('/', { replace: true });
    } catch (err) {
      const resp = err.response?.data;
      if (resp) {
        if (resp.data && typeof resp.data === 'object') {
          setFieldErrors(resp.data);
          setError(resp.message || 'Please fix the errors below and try again.');
        } else {
          setError(resp.message || err.message || 'Registration failed. Username or email may already exist.');
        }
      } else {
        setError(err.message || 'Registration failed. Username or email may already exist.');
      }
    } finally {
      setLoading(false);
    }
  };

  const update = (k, v) => {
    setForm({ ...form, [k]: v });
    if (fieldErrors[k]) setFieldErrors({ ...fieldErrors, [k]: '' });
  };

  const pwd = form.password;
  const checklist = [
    { label: 'At least 8 characters long', ok: pwd.length >= 8 && pwd.length <= 100 },
    { label: 'One uppercase letter (A-Z)', ok: PWD_HAS_UPPER.test(pwd) },
    { label: 'One lowercase letter (a-z)', ok: PWD_HAS_LOWER.test(pwd) },
    { label: 'One digit (0-9)', ok: PWD_HAS_DIGIT.test(pwd) },
    { label: 'One special character (@$!%*?&.)', ok: PWD_HAS_SPECIAL.test(pwd) },
  ];

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: '560px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <span style={{ width: '48px', height: '48px', background: 'linear-gradient(135deg,#10b981,#06b6d4)', borderRadius: '14px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', color: 'white', boxShadow: '0 8px 24px rgba(16,185,129,0.35)' }}>⚡</span>
          </Link>
          <h2>Start your journey</h2>
          <p className="subtitle">Join CareerLink — where talent meets opportunity</p>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label>Username <span style={{ color: '#ef4444' }}>*</span></label>
            <input
              type="text"
              placeholder="Letters, digits, underscores only (no spaces)"
              value={form.username}
              autoComplete="username"
              onChange={(e) => update('username', e.target.value)}
              required
              style={fieldErrors.username ? { borderColor: '#ef4444' } : {}}
            />
            {fieldErrors.username && <small style={{ color: '#ef4444' }}>{fieldErrors.username}</small>}
          </div>

          <div className="form-group">
            <label>Email <span style={{ color: '#ef4444' }}>*</span></label>
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              autoComplete="email"
              onChange={(e) => update('email', e.target.value)}
              required
              style={fieldErrors.email ? { borderColor: '#ef4444' } : {}}
            />
            {fieldErrors.email && <small style={{ color: '#ef4444' }}>{fieldErrors.email}</small>}
          </div>

          <div className="form-group">
            <label>Password <span style={{ color: '#ef4444' }}>*</span></label>
            <input
              type="password"
              placeholder="Create a strong password"
              value={form.password}
              autoComplete="new-password"
              onChange={(e) => update('password', e.target.value)}
              required
              minLength={8}
              style={fieldErrors.password ? { borderColor: '#ef4444' } : {}}
            />
            {fieldErrors.password && <small style={{ color: '#ef4444' }}>{fieldErrors.password}</small>}

            <div style={{ marginTop: '0.75rem', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.5)', borderRadius: '10px', border: '1px solid rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151', marginBottom: '0.4rem' }}>Password requirements:</div>
              {checklist.map((c, i) => (
                <div key={i} style={{ fontSize: '0.8rem', color: c.ok ? '#10b981' : '#6b7280', lineHeight: 1.6 }}>
                  {c.ok ? '✅' : '⬜'} {c.label}
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>I am a…</label>
            <select value={form.role} onChange={(e) => update('role', e.target.value)}>
              <option value="JOB_SEEKER">🎓 Job Seeker — looking for opportunities</option>
              <option value="RECRUITER">🏢 Recruiter — looking for talent</option>
            </select>
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ marginTop: '0.5rem' }}>
            {loading ? 'Creating account…' : '✨ Create free account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in →</Link>
        </div>
      </div>
    </div>
  );
}
