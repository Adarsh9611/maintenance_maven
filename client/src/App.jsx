import React from 'react';
import { Routes, Route, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { ReportIssuePage } from './pages/ReportIssuePage';
import { RecordsPage } from './pages/RecordsPage';
import { HomePage } from './pages/HomePage';
import { ScanPage } from './pages/ScanPage';
import { ManualPage } from './pages/ManualPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { BadgeCheck, ClipboardList, Home, LogIn, UserPlus } from 'lucide-react';

function NavLink({
  to,
  label,
  icon,
}) {
  const location = useLocation();
  const active = location.pathname.startsWith(to);
  return (
    <Link
      to={to}
      className={`mm-nav-link ${active ? 'bg-indigo-500 text-white hover:bg-indigo-500' : ''}`}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );
}

const API_BASE = 'http://localhost:4000/api';

export default function App() {
  const [authenticated, setAuthenticated] = useState(
    typeof window !== 'undefined' && !!localStorage.getItem('token'),
  );
  const [summary, setSummary] = useState({
    total: 0,
    open: 0,
    resolved: 0,
    avgResolutionMinutes: null,
  });
  const navigate = useNavigate();

  const handleAuthSuccess = () => {
    setAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userName');
    setAuthenticated(false);
    navigate('/login');
  };

  useEffect(() => {
    if (!authenticated) {
      setSummary({ total: 0, open: 0, resolved: 0, avgResolutionMinutes: null });
      return;
    }

    const loadSummary = async () => {
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await axios.get(`${API_BASE}/issues`, { headers });
        const issues = res.data.data || [];

        const total = issues.length;
        const resolvedIssues = issues.filter((i) => i.status === 'resolved');
        const open = issues.filter((i) => i.status !== 'resolved').length;

        let avgResolutionMinutes = null;
        if (resolvedIssues.length > 0) {
          const diffs = resolvedIssues
            .map((i) => {
              if (!i.reportedAt || !i.resolvedAt) return null;
              const start = new Date(i.reportedAt).getTime();
              const end = new Date(i.resolvedAt).getTime();
              if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
              return (end - start) / (1000 * 60); // minutes
            })
            .filter((v) => v !== null);

          if (diffs.length > 0) {
            avgResolutionMinutes = diffs.reduce((a, b) => a + b, 0) / diffs.length;
          }
        }

        setSummary({
          total,
          open,
          resolved: resolvedIssues.length,
          avgResolutionMinutes,
        });
      } catch (err) {
        console.error('Failed to load live status summary', err);
      }
    };

    loadSummary();
  }, [authenticated]);

  return (
    <div className="mm-shell">
      <header className="mm-header">
        <div>
          <div className="mm-header-title">Maintenance Maven</div>
          <p className="mm-header-subtitle">QR-first maintenance reporting for campuses</p>
        </div>
        <nav className="mm-nav">
          <NavLink
            to="/home"
            label="Home"
            icon={<Home className="h-3.5 w-3.5" />}
          />
          <NavLink
            to="/records"
            label="Records"
            icon={<ClipboardList className="h-3.5 w-3.5" />}
          />
          {!authenticated ? (
            <>
              <NavLink
                to="/login"
                label="Log in"
                icon={<LogIn className="h-3.5 w-3.5" />}
              />
              <NavLink
                to="/signup"
                label="Sign up"
                icon={<UserPlus className="h-3.5 w-3.5" />}
              />
            </>
          ) : (
            <button
              type="button"
              onClick={handleLogout}
              className="mm-nav-link text-left"
            >
              <span className="h-3.5 w-3.5 inline-block" />
              <span>Log out</span>
            </button>
          )}
        </nav>
      </header>
      <main className="mm-main">
        <section className="mm-card md:col-span-1 mm-animate-in">
          <Routes>
            <Route
              path="/"
              element={authenticated ? <Navigate to="/home" replace /> : <LoginPage onAuthSuccess={handleAuthSuccess} />}
            />
            <Route path="/home" element={<HomePage />} />
            <Route path="/scan" element={<ScanPage />} />
            <Route path="/manual" element={<ManualPage />} />
            <Route path="/report/:roomId" element={<ReportIssuePage />} />
            <Route
              path="/records"
              element={<RecordsPage authenticated={authenticated} />}
            />
            <Route
              path="/login"
              element={authenticated ? <Navigate to="/home" replace /> : <LoginPage onAuthSuccess={handleAuthSuccess} />}
            />
            <Route
              path="/signup"
              element={authenticated ? <Navigate to="/home" replace /> : <SignupPage onAuthSuccess={handleAuthSuccess} />}
            />
          </Routes>
        </section>
        <aside className="mm-card flex flex-col gap-4 mm-animate-in">
          <div className="mm-card-header">
            <div>
              <h2 className="mm-card-title">Live status</h2>
              <p className="mm-card-subtitle">
                Snapshot of all issues stored in MongoDB right now.
              </p>
            </div>
            <span className="mm-badge">
              <BadgeCheck className="h-3 w-3" />
              Realtime
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="mm-kpi-label">Open issues</p>
              <p className="mm-kpi-value">
                {summary.open}/{summary.total}
              </p>
              <span className="mm-kpi-pill">
                {authenticated
                  ? summary.total > 0
                    ? `${Math.round((summary.open / summary.total) * 100)}% of total`
                    : 'No issues yet'
                  : 'Login or sign up to load stats'}
              </span>
            </div>
            <div>
              <p className="mm-kpi-label">Issues resolved</p>
              <p className="mm-kpi-value">
                {authenticated
                  ? summary.total > 0
                    ? `${Math.round((summary.resolved / Math.max(summary.total, 1)) * 100)}%`
                    : '0%'
                  : '0%'}
              </p>
              <span className="mm-kpi-pill">
                {authenticated
                  ? summary.avgResolutionMinutes != null
                    ? `Avg ${Math.round(summary.avgResolutionMinutes)} min to resolve`
                    : 'Waiting for first resolution'
                  : 'Sign in to see actual values'}
              </span>
            </div>
          </div>
          <div>
            <p className="mm-kpi-label mb-1.5">How it works</p>
            <div className="flex flex-wrap gap-1">
              <span className="mm-tag">Scan QR</span>
              <span className="mm-tag">Auto-location</span>
              <span className="mm-tag">WhatsApp alert</span>
              <span className="mm-tag">Analytics</span>
            </div>
          </div>
        </aside>

      </main>
    </div>
  );
}

