import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList, MapPin, ScanLine } from 'lucide-react';

function FeatureCard({ icon, title, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col items-start rounded-2xl border border-white/10 bg-slate-900/70 p-5 text-left shadow-lg shadow-black/40 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/60 hover:shadow-indigo-500/30"
    >
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 group-hover:bg-indigo-500/25">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-white">{title}</h3>
      <p className="mt-1 text-sm text-slate-400">{description}</p>
    </button>
  );
}

export function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="mm-card-title">Maintenance actions</h2>
        <p className="mm-card-subtitle">Choose how you want to log a new issue.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <FeatureCard
          icon={<ScanLine className="h-4 w-4" />}
          title="Scan QR"
          description="Point your camera at a room QR to auto-fill location."
          onClick={() => navigate('/scan')}
        />
        <FeatureCard
          icon={<MapPin className="h-4 w-4" />}
          title="Manual select"
          description="Pick a block or room manually when QR is not available."
          onClick={() => navigate('/manual')}
        />
        <FeatureCard
          icon={<ClipboardList className="h-4 w-4" />}
          title="View records"
          description="Browse all reported issues and their current status."
          onClick={() => navigate('/records')}
        />
      </div>
    </div>
  );
}

