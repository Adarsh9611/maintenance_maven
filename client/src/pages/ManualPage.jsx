import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

const demoPlaces = [
  { id: 'A1', label: 'Block A · Room 101' },
  { id: 'A2', label: 'Block A · Room 102' },
  { id: 'B1', label: 'Block B · Lab 1' },
  { id: 'B2', label: 'Block B · Lab 2' },
];

export function ManualPage() {
  const navigate = useNavigate();
  const [customPlace, setCustomPlace] = useState('');
  const [showCustom, setShowCustom] = useState(false);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="mm-card-title">Select location manually</h2>
        <p className="mm-card-subtitle">
          Use this when the QR code is missing or damaged. You can still log the exact area.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {demoPlaces.map((place) => (
          <button
            key={place.id}
            type="button"
            onClick={() => navigate(`/report/${encodeURIComponent(place.id)}?manual=true`)}
            className="flex flex-col items-start rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-left text-xs text-slate-100 shadow-sm shadow-black/40 transition hover:border-indigo-500/70 hover:bg-indigo-500/10"
          >
            <span className="font-medium">{place.label}</span>
            <span className="mt-0.5 text-[11px] text-slate-400">ID: {place.id}</span>
          </button>
        ))}

        <button
          type="button"
          onClick={() => setShowCustom((v) => !v)}
          className="flex flex-col items-start rounded-xl border border-dashed border-indigo-400/60 bg-slate-900/60 px-4 py-3 text-left text-xs text-indigo-100 shadow-sm shadow-black/40 transition hover:border-indigo-400 hover:bg-indigo-500/10"
        >
          <span className="font-medium">Other place</span>
          <span className="mt-0.5 text-[11px] text-slate-300">
            Type a custom room / area name.
          </span>
        </button>
      </div>

      {showCustom && (
        <form
          className="mm-field"
          onSubmit={(e) => {
            e.preventDefault();
            if (!customPlace.trim()) return;
            navigate(`/report/${encodeURIComponent(customPlace.trim())}?manual=true`);
          }}
        >
          <label className="mm-label" htmlFor="customPlace">
            Custom location name
          </label>
          <p className="mm-hint">
            Example: &quot;Block C · Seminar Hall&quot; or &quot;Library · 2nd floor washroom&quot;.
          </p>
          <input
            id="customPlace"
            className="mm-input"
            value={customPlace}
            onChange={(e) => setCustomPlace(e.target.value)}
            placeholder="Type the place name you want to report…"
          />
          <button type="submit" className="mm-button-primary mt-2 max-w-xs">
            Continue to new request
          </button>
        </form>
      )}
    </div>
  );
}

