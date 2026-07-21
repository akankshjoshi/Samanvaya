import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Upload, Loader2, Cpu, ScanEye, Zap, WifiOff,
  ShieldCheck, ArrowRight, Camera,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { LiveDetection } from '../components/LiveDetection';
import { RadarScope } from '../components/RadarScope';
import { speciesEmoji, isThreat } from '../lib/species';
import { API_BASE } from '../lib/api';

const API = API_BASE;

interface Result {
  found: boolean;
  prediction?: string;
  species?: string; // raw open-vocab match, e.g. "tiger" behind "Big Cat"
  confidence?: number;
  village?: string;
  snapshot?: string;
  message?: string;
}

/**
 * Prediction — the showcase page for the AI model itself.
 * Upload / drop a forest-camera frame and watch the REAL YOLOv8 model draw its
 * detection boxes and confidence live. Recent live-camera detections stream in
 * below. This is the "prove the model is real" screen for demos.
 */
export const Prediction: React.FC = () => {
  const { locale, villages } = useApp();
  const navigate = useNavigate();
  const [online, setOnline] = useState<boolean | null>(null);
  const [analysing, setAnalysing] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [village, setVillage] = useState('Kalkere');
  const [feed, setFeed] = useState<any[]>([]);
  const [mode, setMode] = useState<'upload' | 'live'>('upload');
  const fileRef = useRef<HTMLInputElement>(null);

  // Health + live feed polling.
  useEffect(() => {
    let alive = true;
    let busy = false; // never stack overlapping polls if the server is slow
    const poll = async () => {
      if (busy) return;
      busy = true;
      try {
        const res = await fetch(`${API}/detections`, { signal: AbortSignal.timeout(4000) });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (alive) { setOnline(true); setFeed(Array.isArray(data) ? data : []); }
      } catch { if (alive) setOnline(false); }
      finally { busy = false; }
    };
    poll();
    const id = setInterval(poll, 3000);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const runModel = async (file: File) => {
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setAnalysing(true);
    try {
      const res = await fetch(`${API}/detect?village=${encodeURIComponent(village)}`, {
        method: 'POST',
        body: file,
        signal: AbortSignal.timeout(20000), // never leave the UI stuck on "Analysing…"
      });
      const data = await res.json();
      if (data.status === 'error') {
        setResult({ found: false, message: data.error });
      } else {
        setResult(data);
      }
    } catch {
      setResult({ found: false, message: locale === 'en' ? 'AI server offline.' : 'ಸರ್ವರ್ ಆಫ್‌ಲೈನ್.' });
    } finally {
      setAnalysing(false);
    }
  };

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) runModel(f);
  };

  const villageOptions = villages.length
    ? villages.map((v) => v.name)
    : ['Kalkere', 'Ragihalli', 'Bannerghatta'];

  return (
    <div className="flex flex-col gap-5 select-none">
      {/* Hero */}
      <div className="rounded-[28px] p-5 bg-gradient-to-tr from-forest-900 to-forest-700 text-white shadow-premium relative overflow-hidden">
        <div className="absolute -right-6 -top-6 opacity-10"><Brain className="w-40 h-40" /></div>
        <div className="flex items-center gap-2.5 relative">
          <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center">
            <ScanEye className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold leading-tight">
              {locale === 'en' ? 'AI Prediction Engine' : 'ಎಐ ಭವಿಷ್ಯ ಎಂಜಿನ್'}
            </h1>
            <p className="text-[11px] font-semibold text-emerald-100/80">
              {locale === 'en'
                ? 'YOLO-World · open-vocabulary wildlife: elephants, big cats, wild boar & people'
                : 'YOLO-World · ಆನೆ, ಚಿರತೆ, ಕಾಡುಹಂದಿ ಮತ್ತು ಮನುಷ್ಯರ ಪತ್ತೆ'}
            </p>
          </div>
          <div className="ml-auto"><StatusPill online={online} locale={locale} /></div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 relative">
          {[
            { icon: <Cpu className="w-3.5 h-3.5" />, k: locale === 'en' ? 'Model' : 'ಮಾದರಿ', v: 'YOLO-World' },
            { icon: <Zap className="w-3.5 h-3.5" />, k: locale === 'en' ? 'Classes' : 'ವರ್ಗಗಳು', v: '🐘 🐆 🐗 🧍' },
            { icon: <Camera className="w-3.5 h-3.5" />, k: locale === 'en' ? 'Runs on' : 'ಚಾಲನೆ', v: locale === 'en' ? 'Edge/CCTV' : 'ಸಿಸಿಟಿವಿ' },
          ].map((s, i) => (
            <div key={i} className="bg-white/10 rounded-2xl px-3 py-2">
              <div className="flex items-center gap-1 text-[9px] font-bold text-emerald-100/70 uppercase tracking-wider">{s.icon}{s.k}</div>
              <div className="text-sm font-black mt-0.5">{s.v}</div>
            </div>
          ))}
        </div>
      </div>

      {online === false && (
        <div className="rounded-2xl px-4 py-3 bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-start gap-2">
          <WifiOff className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{locale === 'en'
            ? 'AI server offline. Run:  python camera_monitor.py'
            : 'ಎಐ ಸರ್ವರ್ ಆಫ್‌ಲೈನ್. ಚಾಲನೆ: python camera_monitor.py'}</span>
        </div>
      )}

      {/* Live demo — upload & detect */}
      <div className="bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-200/40 dark:border-slate-800/40 shadow-premium">
        <h3 className="font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm uppercase tracking-wider mb-1">
          <ScanEye className="w-4 h-4 text-forest-600 dark:text-emerald-400" />
          {locale === 'en' ? 'Try the model live' : 'ಮಾದರಿಯನ್ನು ಪ್ರಯತ್ನಿಸಿ'}
        </h3>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4">
          {locale === 'en'
            ? 'Upload a photo, or turn on your live camera to detect in real time.'
            : 'ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, ಅಥವಾ ಲೈವ್ ಕ್ಯಾಮೆರಾ ಆನ್ ಮಾಡಿ.'}
        </p>

        {/* Mode toggle */}
        <div className="inline-flex p-1 mb-4 bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
          {(['upload', 'live'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                mode === m ? 'bg-forest-700 text-white shadow-sm' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {m === 'upload' ? <Upload className="w-3.5 h-3.5" /> : <ScanEye className="w-3.5 h-3.5" />}
              {m === 'upload' ? (locale === 'en' ? 'Upload' : 'ಅಪ್‌ಲೋಡ್') : (locale === 'en' ? 'Live Camera' : 'ಲೈವ್ ಕ್ಯಾಮೆರಾ')}
            </button>
          ))}
        </div>

        {/* LIVE camera mode */}
        {mode === 'live' && (
          <div className="max-w-3xl">
            <select
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              className="w-full mb-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              {villageOptions.map((v) => <option key={v} value={v}>{v}</option>)}
            </select>
            <LiveDetection village={village} locale={locale} />
          </div>
        )}

        {/* UPLOAD mode */}
        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${mode === 'upload' ? '' : 'hidden'}`}>
          {/* Input side */}
          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <select
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none"
              >
                {villageOptions.map((v) => <option key={v} value={v}>{v}</option>)}
              </select>
              <button
                onClick={() => fileRef.current?.click()}
                disabled={analysing || online === false}
                className="flex-1 bg-forest-700 hover:bg-forest-600 text-white rounded-xl px-4 py-2 font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
              >
                {analysing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                {analysing ? (locale === 'en' ? 'Analysing…' : 'ವಿಶ್ಲೇಷಣೆ…') : (locale === 'en' ? 'Upload frame' : 'ಚಿತ್ರ ಅಪ್‌ಲೋಡ್')}
              </button>
              <input ref={fileRef} type="file" accept="image/*" onChange={onPick} className="hidden" />
            </div>

            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-950 border border-slate-800/60 flex items-center justify-center">
              {result?.snapshot ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={result.snapshot} alt="AI result" className="w-full h-full object-contain" />
              ) : preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="input" className="w-full h-full object-contain opacity-60" />
              ) : (
                <div className="text-center text-slate-500">
                  <ScanEye className="w-10 h-10 mx-auto mb-2 opacity-40" />
                  <p className="text-[11px] font-bold">{locale === 'en' ? 'Detection preview' : 'ಪತ್ತೆ ಪೂರ್ವವೀಕ್ಷಣೆ'}</p>
                </div>
              )}
              {analysing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                  <div className="flex flex-col items-center gap-2 text-white">
                    <Loader2 className="w-7 h-7 animate-spin" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">{locale === 'en' ? 'Running YOLOv8…' : 'YOLOv8 ಚಾಲನೆ…'}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Verdict side */}
          <div className="flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key={result.found ? result.prediction : 'none'}
                  initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                  className={`rounded-2xl p-5 border ${
                    result.found && isThreat(result.prediction)
                      ? 'bg-red-500/5 border-red-500/30'
                      : result.found
                      ? 'bg-amber-500/5 border-amber-500/25'
                      : 'bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {result.found ? (
                    <>
                      <div className="text-4xl mb-2">{speciesEmoji(result.prediction)}</div>
                      <div className="text-2xl font-black text-slate-800 dark:text-white">
                        {result.prediction}
                        {result.species && result.species.toLowerCase() !== result.prediction?.toLowerCase() && (
                          <span className="ml-2 text-sm font-bold text-slate-400 capitalize align-middle">
                            ({result.species})
                          </span>
                        )}
                        {isThreat(result.prediction) && (
                          <span className="ml-2 text-[10px] font-black uppercase text-red-500 align-middle bg-red-500/10 px-2 py-0.5 rounded-full">
                            {locale === 'en' ? 'THREAT' : 'ಅಪಾಯ'}
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                          <motion.div
                            className={`h-full rounded-full ${isThreat(result.prediction) ? 'bg-red-500' : 'bg-amber-500'}`}
                            initial={{ width: 0 }} animate={{ width: `${result.confidence}%` }} transition={{ duration: 0.7 }}
                          />
                        </div>
                        <span className="text-sm font-black text-slate-700 dark:text-slate-200">{result.confidence}%</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-3">
                        {locale === 'en'
                          ? `Detected near ${result.village}. This has been sent to the Forest Guard queue for approval.`
                          : `${result.village} ಹತ್ತಿರ ಪತ್ತೆ. ಕಾವಲುಗಾರ ಸರತಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ.`}
                      </p>
                      <button
                        onClick={() => navigate('/app/guard')}
                        className="mt-3 w-full bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-xl py-2.5 font-bold text-xs flex items-center justify-center gap-1.5 hover:opacity-90 transition"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        {locale === 'en' ? 'Review in Guard Console' : 'ಕಾವಲುಗಾರ ಕನ್ಸೋಲ್'}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className="text-center py-4">
                      <div className="text-3xl mb-2">🌳</div>
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        {result.message || (locale === 'en' ? 'No threat detected in this frame.' : 'ಯಾವುದೂ ಪತ್ತೆಯಾಗಿಲ್ಲ.')}
                      </p>
                    </div>
                  )}
                </motion.div>
              ) : (
                <div className="rounded-2xl p-5 border border-dashed border-slate-200 dark:border-slate-800 text-center text-slate-400">
                  <p className="text-xs font-bold">{locale === 'en' ? 'Upload a frame to see the prediction' : 'ಫಲಿತಾಂಶಕ್ಕಾಗಿ ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ'}</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Sonar-style radar + audible alert on every new contact */}
      <RadarScope detections={feed} locale={locale} />

      {/* Live camera detections feed */}
      <div className="bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-200/40 dark:border-slate-800/40 shadow-premium">
        <h3 className="font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm uppercase tracking-wider mb-3">
          <Camera className="w-4 h-4 text-forest-600 dark:text-emerald-400" />
          {locale === 'en' ? 'Live Camera Detections' : 'ಲೈವ್ ಕ್ಯಾಮೆರಾ ಪತ್ತೆಗಳು'}
        </h3>
        {feed.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">
            {locale === 'en' ? 'Waiting for the AI camera to spot something…' : 'ಎಐ ಕ್ಯಾಮೆರಾ ಕಾಯುತ್ತಿದೆ…'}
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {feed.map((d) => (
              <div key={d.id} className="rounded-xl overflow-hidden border border-slate-200/50 dark:border-slate-800/50 bg-slate-50 dark:bg-slate-950">
                {d.snapshot && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={d.snapshot} alt="det" className="w-full h-20 object-cover" />
                )}
                <div className="p-2">
                  <div className="text-[10px] font-black text-slate-700 dark:text-slate-200">
                    {speciesEmoji(d.prediction)} {d.prediction}
                    {d.species && d.species.toLowerCase() !== String(d.prediction).toLowerCase() ? ` (${d.species})` : ''} · {d.confidence}%
                    {d.sightings > 1 && (
                      <span className="ml-1 px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-[9px] text-slate-600 dark:text-slate-300">
                        ×{d.sightings}
                      </span>
                    )}
                  </div>
                  <div className="text-[9px] text-slate-400 truncate">📍 {d.village}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const StatusPill: React.FC<{ online: boolean | null; locale: string }> = ({ online, locale }) => {
  const label = online === null ? (locale === 'en' ? 'Connecting' : 'ಸಂಪರ್ಕ')
    : online ? (locale === 'en' ? 'Model Live' : 'ಮಾದರಿ ಲೈವ್') : (locale === 'en' ? 'Offline' : 'ಆಫ್‌ಲೈನ್');
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wide ${
      online ? 'bg-white/15 text-white' : 'bg-white/10 text-emerald-100/60'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${online ? 'bg-emerald-300 animate-pulse' : 'bg-white/40'}`} />
      {label}
    </span>
  );
};
