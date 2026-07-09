import React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { useNavigate } from 'react-router-dom';
import { Camera, Upload } from 'lucide-react';

function parseQrResult(decodedText) {
  if (!decodedText || typeof decodedText !== 'string') {
    return null;
  }

  const trimmed = decodedText.trim();

  try {
    const url = new URL(trimmed);
    const pathname = url.pathname.replace(/\/+$/, '');
    if (pathname.startsWith('/report/')) {
      return pathname.split('/').pop();
    }

    const roomParam = url.searchParams.get('room') || url.searchParams.get('qrId');
    if (roomParam) {
      return roomParam;
    }

    const lastSegment = pathname.split('/').filter(Boolean).pop();
    if (lastSegment) {
      return lastSegment;
    }
  } catch (err) {
    // not a valid URL, fall back to raw QR text
  }

  return trimmed;
}

export default function QRScanner() {
  const navigate = useNavigate();
  const scannerRef = useRef(null);
  const [scanning, setScanning] = useState(false);

  const resolveRedirectUrl = async (decodedText) => {
    try {
      const url = new URL(decodedText);
      const response = await fetch(url.toString(), { method: 'GET', redirect: 'manual' });
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get('location');
        if (location) {
          return location;
        }
      }
      if (response.url && response.url !== decodedText) {
        return response.url;
      }
      const html = await response.text();
      const metaMatch = html.match(/<meta[^>]+http-equiv=["']refresh["'][^>]+content=["']\s*0;\s*url=([^"']+)["']/i);
      if (metaMatch) {
        return metaMatch[1].trim();
      }
      const anchorMatch = html.match(/href=["']([^"']*report[^"']+)["']/i);
      if (anchorMatch) {
        return anchorMatch[1].trim();
      }
      const roomMatch = html.match(/report\/(A[0-9A-Za-z_-]+)/i);
      if (roomMatch) {
        return roomMatch[1].trim();
      }
    } catch (err) {
      // ignore network or parsing errors
    }
    return decodedText;
  };

  const handleQrSuccess = async (decodedText) => {
    console.log('QR decoded value:', decodedText);
    let roomId = parseQrResult(decodedText);

    if (!roomId && decodedText.startsWith('http')) {
      const resolvedText = await resolveRedirectUrl(decodedText);
      roomId = parseQrResult(resolvedText);
    }

    if (!roomId) {
      alert('Could not parse QR code. Please try again with a valid room QR.');
      return;
    }

    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
      } catch (stopErr) {
        // ignore stop errors
      }
      try {
        const clearResult = scannerRef.current.clear();
        if (clearResult?.catch) {
          await clearResult;
        }
      } catch (clearErr) {
        // ignore clear errors
      }
    }

    navigate(`/report/${encodeURIComponent(roomId)}`);
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        try {
          const clearResult = scannerRef.current.clear();
          if (clearResult?.catch) {
            clearResult.catch(() => undefined);
          }
        } catch {
          // ignore clear errors
        }
      }
    };
  }, []);

  const startScanner = async () => {
    if (scanning) return;
    const scanner = scannerRef.current ?? new Html5Qrcode('qr-reader');
    scannerRef.current = scanner;
    try {
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: 250 },
        (decodedText) => {
          handleQrSuccess(decodedText);
        },
        () => undefined,
      );
      setScanning(true);
    } catch (err) {
      console.error('QR start error', err);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const html5QrCode = scannerRef.current ?? new Html5Qrcode('qr-reader');
    scannerRef.current = html5QrCode;

    try {
      const decodedText = await html5QrCode.scanFile(file, true);
      handleQrSuccess(decodedText);
      await html5QrCode.clear();
    } catch (err) {
      console.error('Image scan error', err);
      alert('No QR code detected in the selected image.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {!scanning && (
        <button
          type="button"
          onClick={startScanner}
          className="mm-button-primary max-w-xs flex items-center justify-center gap-2"
        >
          <Camera className="h-4 w-4" />
          <span>Open camera</span>
        </button>
      )}

      <div className="flex justify-center w-full">
        <div
          id="qr-reader"
          className="w-full max-w-sm overflow-hidden rounded-2xl border border-white/10"
        />
      </div>

      <div className="flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px w-10 bg-white/10" />
        <span>OR</span>
        <span className="h-px w-10 bg-white/10" />
      </div>

      <label className="mm-button-primary max-w-xs flex cursor-pointer items-center justify-center gap-2">
        <Upload className="h-4 w-4" />
        <span>Upload QR image</span>
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />
      </label>
    </div>
  );
}

