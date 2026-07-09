import React from 'react';
import { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:4000/api';

export function RecordsPage({ authenticated }) {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const role = typeof window !== 'undefined' ? localStorage.getItem('role') : null;

  const refreshIssues = async () => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await axios.get(`${API_BASE}/issues`, { headers });
      setIssues(res.data.data ?? []);
    } catch (err) {
      console.error(err);
      setError('Failed to load issues.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authenticated) {
      setIssues([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    refreshIssues();
  }, [authenticated]);

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`http://localhost:4000/api/issues/${id}/status`, { status });
      const next = issues.map((issue) =>
        issue._id === id ? { ...issue, status } : issue,
      );
      setIssues(next);
    } catch (err) {
      console.error(err);
      alert('Failed to update status. Please try again.');
    }
  };

  const toggleDetails = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  if (loading) {
    return <p className="mm-card-subtitle">Loading records…</p>;
  }

  if (error) {
    return <p className="mm-card-subtitle text-rose-300">{error}</p>;
  }

  return (
    <div className="space-y-3">
      <div>
        <h2 className="mm-card-title">Reported issues</h2>
        <p className="mm-card-subtitle">
          Every submitted maintenance request appears as its own card below.
        </p>
      </div>

      {issues.length === 0 && <p className="mm-card-subtitle">No issues reported yet.</p>}

      <ul className="space-y-2 text-sm">
        {issues.map((issue) => (
          <li
            key={issue._id}
            className="rounded-xl border border-white/10 bg-slate-950/60 px-4 py-3 shadow-sm shadow-black/40"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-50">{issue.issueType}</span>
              <span className="mm-kpi-pill">{issue.status}</span>
            </div>
            <div className="mt-1 text-xs text-slate-300">
              Location: {issue.locationId?.name ?? 'Unknown location'}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500">
              Reported:{' '}
              {issue.reportedAt ? new Date(issue.reportedAt).toLocaleString() : '-'}
            </div>
            {role === 'worker' && (
              <button
                type="button"
                className="mt-1 text-[11px] text-indigo-300 hover:text-indigo-200 underline-offset-2 hover:underline"
                onClick={() => toggleDetails(issue._id)}
              >
                {expandedId === issue._id ? 'Hide details' : 'View details'}
              </button>
            )}
            {expandedId === issue._id && (
              <div className="mt-2 rounded-lg bg-slate-900/70 px-3 py-2 text-[11px] text-slate-200 border border-white/5">
                <div>
                  <span className="font-semibold">Description: </span>
                  <span>{issue.description || 'No additional description provided.'}</span>
                </div>
                <div className="mt-1">
                  <span className="font-semibold">Reported by: </span>
                  <span>{issue.reportedBy || 'Anonymous'}</span>
                </div>
                <div className="mt-1">
                  <span className="font-semibold">Contact: </span>
                  <span>{issue.contact || '-'}</span>
                </div>
              </div>
            )}
            {role === 'worker' && (
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                {issue.status === 'pending' && (
                  <button
                    type="button"
                    className="mm-button-primary w-auto! px-3 py-1.5 text-xs"
                    onClick={() => updateStatus(issue._id, 'in_progress')}
                  >
                    Mark in progress
                  </button>
                )}
                {issue.status === 'in_progress' && (
                  <button
                    type="button"
                    className="mm-button-primary w-auto! px-3 py-1.5 text-xs"
                    onClick={() => updateStatus(issue._id, 'resolved')}
                  >
                    Mark completed
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

