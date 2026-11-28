import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{textAlign:'center', marginBottom:'2rem'}}>
          <Link to="/" style={{display:'inline-flex', alignItems:'center', gap:'0.5rem', marginBottom:'0.75rem'}}>
            <span style={{width:'48px', height:'48px', background:'linear-gradient(135deg,#6366f1,#ec4899)', borderRadius:'14px', display:'inline-flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem', color:'white', boxShadow:'0 8px 24px rgba(236,72,153,0.35)'}}>⚡</span>
          </Link>
          <h2>Welcome back</h2>
          <p className="subtitle">Sign in to continue your CareerLink journey</p>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}

        <form onSubmit={submit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              placeholder="your-username"
              value={form.username}
              autoComplete="username"
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              autoComplete="current-password"
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading} style={{marginTop:'0.5rem'}}>
            {loading ? 'Signing in…' : '🚀 Sign in'}
          </button>
        </form>

        <div className="auth-footer">
          New to CareerLink? <Link to="/register">Create an account →</Link>
        </div>
      </div>
    </div>
  );
}
