import React from 'react';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Loader2, UserPlus } from 'lucide-react';

const API_BASE = 'http://localhost:4000/api';

export function SignupPage({ onAuthSuccess }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (role === 'worker') {
        const normalizedPhone = phone.trim().replace(/\s+/g, '');
        if (!/^\+\d{10,15}$/.test(normalizedPhone)) {
          setError('Phone must be in international format like +91XXXXXXXXXX.');
          setLoading(false);
          return;
        }
      }

      const payload = {
        name,
        email,
        password,
        role,
      };
      if (role === 'worker') {
        payload.phone = phone.trim().replace(/\s+/g, '');
      }

      const { data } = await axios.post(`${API_BASE}/auth/signup`, payload);
      if (data.success) {
        // Auto-login after signup so redirect goes to the correct interface
        const loginRes = await axios.post(`${API_BASE}/auth/login`, {
          email,
          password,
          role,
        });

        if (loginRes.data?.success && loginRes.data?.data) {
          localStorage.setItem('token', loginRes.data.data.token);
          localStorage.setItem('role', loginRes.data.data.role);
          localStorage.setItem('userName', loginRes.data.data.name || name);
          if (typeof onAuthSuccess === 'function') {
            onAuthSuccess();
          }
        }

        if (role === 'worker') {
          navigate('/records');
        } else {
          navigate('/home');
        }
      } else {
        setError('Signup failed. Try again.');
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 400) {
        // Email already exists case from backend
        setError('An account with this email already exists. Please log in instead.');
      } else {
        const msg =
          axios.isAxiosError(err) && err.response?.data?.message
            ? err.response.data.message
            : 'Sign up failed. Please try again.';
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="mm-card-title">Create account</h2>
        <p className="mm-card-subtitle">
          Register as a user (report issues) or worker (view and resolve issues). Stored in MongoDB Atlas.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="mm-field">
          <span className="mm-label">I am a</span>
          <div className="grid grid-cols-2 gap-2 mt-1.5">
            {[
              { id: 'user', label: 'User', desc: 'Report issues' },
              { id: 'worker', label: 'Worker', desc: 'Resolve issues' },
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
          <label className="mm-label" htmlFor="signup-name">
            Full name
          </label>
          <input
            id="signup-name"
            type="text"
            className="mm-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            required
          />
        </div>
        <div className="mm-field">
          <label className="mm-label" htmlFor="signup-email">
            Email
          </label>
          <input
            id="signup-email"
            type="email"
            className="mm-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>
        <div className="mm-field">
          <label className="mm-label" htmlFor="signup-password">
            Password
          </label>
          <input
            id="signup-password"
            type="password"
            className="mm-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            minLength={6}
          />
          <p className="mm-hint">At least 6 characters.</p>
        </div>

        {role === 'worker' && (
          <div className="mm-field">
            <label className="mm-label" htmlFor="signup-phone">
              Worker phone number
            </label>
            <input
              id="signup-phone"
              type="tel"
              className="mm-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91XXXXXXXXXX"
              required
            />
            <p className="mm-hint">
              Use full international format (e.g. +91XXXXXXXXXX). This number will receive SMS
              alerts.
            </p>
          </div>
        )}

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
              Creating account…
            </>
          ) : (
            <>
              <UserPlus className="h-4 w-4" />
              Sign up
            </>
          )}
        </button>
      </form>

      <p className="mm-card-subtitle text-center">
        Already have an account?{' '}
        <Link to="/login" className="text-indigo-400 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
