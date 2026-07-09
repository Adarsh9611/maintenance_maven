import React from 'react';
import QRScanner from '../components/QRScanner';

export function ScanPage() {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="mm-card-title">Scan QR code</h2>
        <p className="mm-card-subtitle">
          Align the room QR inside the frame. We will detect the location automatically.
        </p>
      </div>
      <QRScanner />
    </div>
  );
}

