import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Video, VideoOff, Radio, Loader2, Gauge } from 'lucide-react';
import { speciesEmoji, isThreat } from '../lib/species';
import { API_BASE } from '../lib/api';

const API = API_BASE;

interface Box {
  x1: number; y1: number; x2: number; y2: number;
  label: string;
  species?: string;
  confidence: number;
  threat: boolean;
}

interface LiveResult {
  found: boolean;
  prediction?: string;
  species?: string; // raw open-vocab match, e.g. "tiger" behind "Big Cat"
  confidence?: number;
  boxes?: Box[];
  w?: number; // frame dimensions the boxes were measured against
  h?: number;
}

/**
 * LiveDetection — real-time detection from the BROWSER webcam.
 *
 * The browser can access the camera reliably (Python can't, on macOS). We grab
 * a frame ~once/second, POST it to the real YOLOv8 model (/detect?queue=0), and
 * paint the model's boxed frame back — genuine live detection. When an elephant
 * is confidently seen, ONE debounced alert is raised to the guard queue so the
 * guard console isn't flooded.
 */
export const LiveDetection: React.FC<{ village: string; locale: string }> = ({ village, locale }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<any>(null);
  const busyRef = useRef(false);
  const lastAlertRef = useRef(0);
  const lastPredRef = useRef<string | null>(null);

  const [active, setActive] = useState(false);
  const [starting, setStarting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [result, setResult] = useState<LiveResult | null>(null);
  const [latency, setLatency] = useState<number | null>(null);
  const [alerted, setAlerted] = useState<string | null>(null);

  const tick = useCallback(async () => {
    const v = videoRef.current, c = canvasRef.current;
    if (!v || !c || busyRef.current || v.videoWidth === 0) return;
    busyRef.current = true;
    try {
      c.width = v.videoWidth; c.height = v.videoHeight;
      c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height);
      const blob: Blob | null = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.7));
      if (!blob) return;
      const t0 = performance.now();
      const res = await fetch(`${API}/detect?queue=0`, {
        method: 'POST',
        body: blob,
        signal: AbortSignal.timeout(8000), // a slow frame must never wedge the loop
      });
      const data: LiveResult = await res.json();
      setLatency(Math.round(performance.now() - t0));
      setResult(data);
      // Debounced guard alert on a confident detection. A CHANGE of species
      // bypasses the debounce — when the presenter swaps the animal in front
      // of the lens, the feed must follow at once, not up to 15s later.
      if (data.found && data.prediction && (data.confidence ?? 0) >= 45) {
        const now = Date.now();
        const changed = data.prediction !== lastPredRef.current;
        if (changed || now - lastAlertRef.current > 15000) {
          lastAlertRef.current = now;
          lastPredRef.current = data.prediction;
          fetch(`${API}/detect?queue=1&village=${encodeURIComponent(village)}`, { method: 'POST', body: blob }).catch(() => {});
          setAlerted(locale === 'en' ? `${data.prediction} → sent to Guard` : `${data.prediction} → ಕಾವಲುಗಾರರಿಗೆ`);
          setTimeout(() => setAlerted(null), 4000);
        }
      }
    } catch {
      setErr(locale === 'en' ? 'Lost connection to AI server.' : 'ಎಐ ಸರ್ವರ್ ಸಂಪರ್ಕ ಕಳೆದುಹೋಗಿದೆ.');
    } finally {
      busyRef.current = false;
    }
  }, [village, locale]);

  const start = async () => {
    setErr(null); setStarting(true);
    try {
      // Ask for 720p so the stage looks sharp; the browser falls back to
      // whatever the camera actually supports.
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setActive(true);
      timerRef.current = setInterval(tick, 1000);
    } catch {
      setErr(locale === 'en'
        ? 'Camera blocked. Click the camera icon in the browser address bar and Allow.'
        : 'ಕ್ಯಾಮೆರಾ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. ಬ್ರೌಸರ್‌ನಲ್ಲಿ Allow ಕ್ಲಿಕ್ ಮಾಡಿ.');
    } finally {
      setStarting(false);
    }
  };

  const stop = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    lastPredRef.current = null;
    setActive(false);
    setResult(null);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const threatSeen = !!(result?.found && isThreat(result.prediction));

  return (
    <div className="flex flex-col gap-3">
      {/* Camera stage — full width, 16:9, so the animal is actually visible */}
      <div className={`relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border-2 transition-colors ${
        threatSeen ? 'border-red-500 animate-pulse' : result?.found ? 'border-amber-400' : 'border-slate-800/60'
      }`}>
        {/* The REAL video stays on screen at full frame rate. Detection boxes are
            drawn over it, instead of replacing it with a 1 fps rendered frame. */}
        <video
          ref={videoRef}
          className={active ? 'absolute inset-0 w-full h-full object-contain' : 'hidden'}
          muted
          playsInline
        />
        <canvas ref={canvasRef} className="hidden" />

        {/* Box overlay */}
        {active && (
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox={`0 0 ${result?.w ?? 640} ${result?.h ?? 480}`}
            preserveAspectRatio="xMidYMid meet"
          >
            {(result?.boxes ?? []).map((b, i) => (
              <g key={i}>
                <rect
                  x={b.x1} y={b.y1} width={b.x2 - b.x1} height={b.y2 - b.y1}
                  fill="none" strokeWidth="4"
                  stroke={b.threat ? '#ef4444' : '#facc15'}
                />
                <rect
                  x={b.x1} y={Math.max(0, b.y1 - 26)}
                  width={Math.max(120, (b.label.length + 6) * 11)} height="26"
                  fill={b.threat ? '#ef4444' : '#facc15'}
                />
                <text
                  x={b.x1 + 6} y={Math.max(0, b.y1 - 26) + 18}
                  fontSize="16" fontWeight="700"
                  fill={b.threat ? '#ffffff' : '#1e293b'}
                >
                  {b.label} {b.confidence}%
                </text>
              </g>
            ))}
          </svg>
        )}

        {!active && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-2">
            <Video className="w-10 h-10 opacity-40" />
            <p className="text-[11px] font-bold">{locale === 'en' ? 'Live camera is off' : 'ಲೈವ್ ಕ್ಯಾಮೆರಾ ಆಫ್'}</p>
          </div>
        )}

        {/* LIVE badge */}
        {active && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-red-600 text-white text-[10px] font-black uppercase px-2.5 py-1 rounded-full tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> LIVE
          </div>
        )}

        {/* Verdict chip */}
        {active && result && (
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <span className={`text-xs font-black px-3 py-1.5 rounded-xl backdrop-blur-sm ${
              threatSeen ? 'bg-red-600/90 text-white' : result.found ? 'bg-amber-500/90 text-white' : 'bg-black/50 text-white/90'
            }`}>
              {result.found
                ? `${speciesEmoji(result.prediction)} ${result.prediction}${
                    result.species && result.species.toLowerCase() !== result.prediction?.toLowerCase() ? ` (${result.species})` : ''
                  } · ${result.confidence}%`
                : (locale === 'en' ? '🔍 Scanning…' : '🔍 ಪರಿಶೀಲನೆ…')}
            </span>
            {latency != null && (
              <span className="text-[10px] font-bold text-white/80 bg-black/50 px-2 py-1 rounded-lg flex items-center gap-1">
                <Gauge className="w-3 h-3" /> {latency}ms
              </span>
            )}
          </div>
        )}

        {/* Alert-raised flash */}
        {alerted && (
          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full flex items-center gap-1"
          >
            <Radio className="w-3 h-3" /> {alerted}
          </motion.div>
        )}
      </div>

      {err && <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400">{err}</p>}

      {/* Controls */}
      {!active ? (
        <button
          onClick={start}
          disabled={starting}
          className="w-full bg-forest-700 hover:bg-forest-600 text-white rounded-xl py-2.5 font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
        >
          {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Video className="w-4 h-4" />}
          {locale === 'en' ? 'Start Live Detection' : 'ಲೈವ್ ಪತ್ತೆ ಆರಂಭಿಸಿ'}
        </button>
      ) : (
        <button
          onClick={stop}
          className="w-full bg-slate-800 hover:bg-slate-700 text-white rounded-xl py-2.5 font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-95"
        >
          <VideoOff className="w-4 h-4" />
          {locale === 'en' ? 'Stop Camera' : 'ಕ್ಯಾಮೆರಾ ನಿಲ್ಲಿಸಿ'}
        </button>
      )}
      <p className="text-[10px] text-slate-400 text-center">
        {locale === 'en'
          ? 'Runs the real model ~1×/sec on your live camera. A confirmed detection auto-raises one alert to the Guard console.'
          : 'ನಿಜವಾದ ಮಾದರಿ ಪ್ರತಿ ಸೆಕೆಂಡಿಗೆ ಚಲಿಸುತ್ತದೆ. ದೃಢಪಟ್ಟ ಪತ್ತೆ ಕಾವಲುಗಾರರಿಗೆ ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸುತ್ತದೆ.'}
      </p>
    </div>
  );
};
