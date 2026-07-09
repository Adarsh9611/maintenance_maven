import React from 'react';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Loader2, LogIn } from 'lucide-react';

const API_BASE = 'http://localhost:4000/api';

export function LoginPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data } = await axios.post(`${API_BASE}/auth/login`, { email, password, role });
      if (data.success && data.data) {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('role', data.data.role);
        localStorage.setItem('userName', data.data.name || '');
        if (typeof onAuthSuccess === 'function') {
          onAuthSuccess();
        }
        if (data.data.role === 'worker') {
          navigate('/records');
        } else {
          navigate('/home');
        }
      } else {
        setError('Invalid response from server.');
      }
    } catch (err) {
      const msg = axios.isAxiosError(err) && err.response?.data?.message
        ? err.response.data.message
        : 'Login failed. Check email and password.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="mm-card-title">Log in</h2>
        <p className="mm-card-subtitle">
          Sign in as user or worker. Your credentials are stored securely in MongoDB.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="mm-field">
          <span className="mm-label">Log in as</span>
          <div className="grid grid-cols-2 gap-2 mt-1.5">
            {[
              { id: 'user', label: 'User', desc: 'Report issues' },
              { id: 'worker', label: 'Worker', desc: 'Manage issues' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRole(opt.id)}
                className={`rounded-xl border px-3 py-2 text-left text-sm transition ${role === opt.id
                  ? 'border-indigo-500 bg-indigo-500/20 text-white'
                  : 'border-white/10 bg-slate-900/80 text-slate-200 hover:border-indigo-400/70'
                  }`}
              >
                <span className="font-medium">{opt.label}</span>
                <p className="mt-0.5 text-xs text-slate-400">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>
        <div className="mm-field">
          <label className="mm-label" htmlFor="login-email">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            className="mm-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>
        <div className="mm-field">
          <label className="mm-label" htmlFor="login-password">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            className="mm-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </div>

        {error && (
          <div className="mm-status-error">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="mm-button-primary w-full"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              Log in
            </>
          )}
        </button>
      </form>

      <p className="mm-card-subtitle text-center">
        Don&apos;t have an account?{' '}
        <Link to="/signup" className="text-indigo-400 hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}
