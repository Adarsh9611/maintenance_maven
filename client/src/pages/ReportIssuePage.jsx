import React from 'react';
import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { MapPin, AlertTriangle, Loader2, CheckCircle2, Info } from 'lucide-react';

export function ReportIssuePage() {
  const { roomId } = useParams();
  const [searchParams] = useSearchParams();
  const isManual = searchParams.get('manual') === 'true';

  const [location, setLocation] = useState(null);
  const [issueType, setIssueType] = useState('');
  const [customIssue, setCustomIssue] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!roomId || isManual) return;
    axios
      .get(`http://localhost:4000/api/locations/${roomId}`)
      .then((res) => setLocation(res.data.data))
      .catch(() => setLocation(null));
  }, [roomId, isManual]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!roomId || !issueType) return;
    if (issueType === 'Other' && !customIssue.trim()) return;
    try {
      setStatus('loading');
      setError(null);
      const effectiveIssue =
        issueType === 'Other' && customIssue.trim() ? customIssue.trim() : issueType;
      const reportedBy = typeof window !== 'undefined' ? localStorage.getItem('userName') || '' : '';
      
      const payload = {
        issueType: effectiveIssue,
        description,
        reportedBy,
      };

      if (isManual) {
        payload.locationName = roomId;
      } else {
        payload.qrId = roomId;
      }

      await axios.post('http://localhost:4000/api/issues', payload);
      setStatus('success');
      setIssueType('');
      setCustomIssue('');
      setDescription('');
    } catch (err) {
      console.error(err);
      setStatus('error');
      setError('Failed to submit issue. Please try again.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="mm-card-header">
        <div>
          <h2 className="mm-card-title">{isManual ? 'New manual request' : 'New maintenance request'}</h2>
          <p className="mm-card-subtitle">
            {isManual 
              ? 'Manual report for the specified area, routed to the right team.' 
              : 'Scan-based report for the exact location, routed to the right team.'}
          </p>
        </div>
        <span className="mm-tag">
          <MapPin className="h-3 w-3" />
          {location?.name ?? (isManual ? roomId : 'QR: ' + (roomId || 'Unknown'))}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="mm-field">
          <label className="mm-label" htmlFor="room-id">
            {isManual ? 'Location / area name' : 'Room / location code'}
          </label>
          <input
            id="room-id"
            className="mm-input"
            value={roomId}
            readOnly
          />
          <p className="mm-hint">
            {isManual 
              ? 'This location was entered manually and cannot be changed here.' 
              : 'This room ID is populated from the QR code and cannot be changed.'}
          </p>
        </div>

        <div className="mm-field">
          <span className="mm-label">Issue type</span>
          <p className="mm-hint">Tap to choose the closest match to what you see.</p>
          <div className="grid grid-cols-2 gap-2 mt-1.5">
            {[
              { id: 'Leaking Tap', label: 'Leaking tap', desc: 'Water leakage / plumbing' },
              { id: 'Light Not Working', label: 'Light not working', desc: 'Bulb / tube / fixture' },
              { id: 'Broken Door', label: 'Broken door', desc: 'Door, handle or lock issue' },
              { id: 'Cleaning Required', label: 'Cleaning required', desc: 'Spill, litter, bad odour' },
              { id: 'Electrical', label: 'Electrical', desc: 'Sockets, wiring, switches' },
              { id: 'Other', label: 'Something else', desc: 'Any other maintenance issue' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setIssueType(opt.id)}
                className={`rounded-xl border px-3 py-2 text-left text-xs transition ${issueType === opt.id
                  ? 'border-indigo-500 bg-indigo-500/20 text-white'
                  : 'border-white/10 bg-slate-900/80 text-slate-200 hover:border-indigo-400/70 hover:bg-slate-900'
                  }`}
              >
                <div className="font-medium">{opt.label}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {issueType === 'Other' && (
          <div className="mm-field">
            <label className="mm-label" htmlFor="customIssue">
              Describe your issue
            </label>
            <p className="mm-hint">Brief title for the problem you are facing.</p>
            <input
              id="customIssue"
              className="mm-input"
              value={customIssue}
              onChange={(e) => setCustomIssue(e.target.value)}
              placeholder="Example: Fan making loud noise"
            />
          </div>
        )}

        <div className="mm-field">
          <label className="mm-label" htmlFor="description">
            Extra details (optional)
          </label>
          <p className="mm-hint">Add any context that will help the maintenance team.</p>
          <textarea
            id="description"
            className="mm-textarea"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Example: Tap has been leaking since yesterday, water on the floor near the sink."
          />
        </div>

        <button
          type="submit"
          className="mm-button-primary w-full"
          disabled={status === 'loading'}
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending report…
            </>
          ) : (
            <>
              <AlertTriangle className="h-4 w-4" />
              Submit maintenance request
            </>
          )}
        </button>

        {status === 'success' && (
          <div className="mm-status-success">
            <CheckCircle2 className="h-4 w-4" />
            <div>
              <p className="font-medium">Issue submitted</p>
              <p className="mm-hint">
                Your report has been logged and routed to the maintenance team.
              </p>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="mm-status-error">
            <Info className="h-4 w-4" />
            <div>
              <p className="font-medium">Something went wrong</p>
              <p className="mm-hint">{error}</p>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

