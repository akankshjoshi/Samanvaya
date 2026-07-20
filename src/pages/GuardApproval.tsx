import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, XCircle, Radio, CheckCircle2, Cctv,
  AlertTriangle, MapPin, Loader2, WifiOff, Megaphone,
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { InteractiveMap } from '../components/InteractiveMap';
import { speciesEmoji, isThreat } from '../lib/species';
import { API_BASE } from '../lib/api';

const API = API_BASE;

interface Detection {
  id: string;
  camera: string;
  prediction: string;
  confidence: number;
  time: string;
  village: string;
  snapshot?: string | null;
}

/**
 * GuardApproval — the Forest Guard's validation console.
 * Real YOLOv8 detections stream in from camera_monitor.py (:8082). The guard
 * approves each one (sends the village SMS) or dismisses it (false alarm), and
 * can broadcast a single SMS to ALL villages at once.
 */
export const GuardApproval: React.FC = () => {
  const { locale, reportElephant } = useApp();
  const [detections, setDetections] = useState<Detection[]>([]);
  const [online, setOnline] = useState<boolean | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [broadcasting, setBroadcasting] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'warn'; msg: string } | null>(null);
  const seen = useRef<Set<string>>(new Set());

  const flash = (type: 'ok' | 'warn', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 4000);
  };

  // Poll the real detection server.
  useEffect(() => {
    let alive = true;
    const poll = async () => {
      try {
        const res = await fetch(`${API}/detections`, { signal: AbortSignal.timeout(4000) });
        if (!res.ok) throw new Error('offline');
        const data = await res.json();
        if (!alive) return;
        setOnline(true);
        if (Array.isArray(data)) {
          setDetections(data);
          data.forEach((d: Detection) => seen.current.add(d.id));
        }
      } catch {
        if (alive) setOnline(false);
      }
    };
    poll();
    const id = setInterval(poll, 2500);
    return () => { alive = false; clearInterval(id); };
  }, []);

  const approve = async (det: Detection) => {
    setBusyId(det.id);
    setDetections((prev) => prev.filter((d) => d.id !== det.id));
    try {
      await fetch(`${API}/approve?id=${det.id}`);

      // Publish the confirmed sighting into the live alert feed so the MAP
      // updates instantly and safe/risk/easy routes are generated for locals.
      if (det.prediction === 'Elephant') {
        reportElephant({
          count: 1,
          activity: 'Near village',
          direction: 'North',
          villageName: det.village,
          description: `AI camera ${det.camera} detected an elephant at ${det.confidence}% confidence — confirmed by forest guard.`,
          hasAudio: false,
        }).catch(() => { /* alert feed is best-effort */ });
      }

      flash('ok', locale === 'en'
        ? `✅ Approved — SMS sent to ${det.village}. Safe routes now live on the map.`
        : `✅ ಅನುಮೋದಿಸಲಾಗಿದೆ — ${det.village} ಗೆ SMS. ನಕ್ಷೆಯಲ್ಲಿ ಸುರಕ್ಷಿತ ಮಾರ್ಗಗಳು ಲೈವ್.`);
    } catch {
      flash('warn', locale === 'en' ? 'Could not reach the alert server.' : 'ಸರ್ವರ್ ಸಂಪರ್ಕ ವಿಫಲ.');
    } finally { setBusyId(null); }
  };

  const dismiss = async (det: Detection) => {
    setBusyId(det.id);
    setDetections((prev) => prev.filter((d) => d.id !== det.id));
    try { await fetch(`${API}/dismiss?id=${det.id}`); } catch { /* noop */ }
    flash('warn', locale === 'en' ? 'Dismissed as false alarm — no SMS sent.' : 'ಸುಳ್ಳು ಎಚ್ಚರಿಕೆ — SMS ಇಲ್ಲ.');
    setBusyId(null);
  };

  const broadcastAll = async () => {
    setBroadcasting(true);
    try {
      const res = await fetch(`${API}/broadcast`);
      const data = await res.json();
      const n = (data.villages || []).length;
      flash('ok', locale === 'en'
        ? `📢 Emergency SMS broadcast to ALL ${n} villages (${data.sent || 0} residents).`
        : `📢 ಎಲ್ಲಾ ${n} ಗ್ರಾಮಗಳಿಗೆ ತುರ್ತು SMS ಕಳುಹಿಸಲಾಗಿದೆ.`);
    } catch {
      flash('warn', locale === 'en' ? 'Broadcast failed — is the camera server running?' : 'ಪ್ರಸಾರ ವಿಫಲ.');
    } finally { setBroadcasting(false); }
  };

  return (
    <div className="flex flex-col gap-5 select-none">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-forest-700 to-leafGreen flex items-center justify-center shadow-md">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
              {locale === 'en' ? 'Forest Guard Console' : 'ಅರಣ್ಯ ಕಾವಲುಗಾರ ಕನ್ಸೋಲ್'}
            </h1>
            <p className="text-[11px] font-bold text-slate-400">
              {locale === 'en' ? 'Approve AI detections before villagers are alerted' : 'ಗ್ರಾಮಸ್ಥರಿಗೆ ಎಚ್ಚರಿಕೆ ಮೊದಲು ಎಐ ಪತ್ತೆ ದೃಢೀಕರಿಸಿ'}
            </p>
          </div>
        </div>
        <StatusPill online={online} locale={locale} />
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
            className={`rounded-2xl px-4 py-3 text-xs font-bold flex items-center gap-2 border ${
              toast.type === 'ok'
                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/25 text-amber-700 dark:text-amber-300'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" /> {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offline hint */}
      {online === false && (
        <div className="rounded-2xl px-4 py-3 bg-amber-500/10 border border-amber-500/25 text-amber-700 dark:text-amber-300 text-xs font-bold flex items-start gap-2">
          <WifiOff className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            {locale === 'en'
              ? 'AI camera server offline. Start it with:  python camera_monitor.py'
              : 'ಎಐ ಕ್ಯಾಮೆರಾ ಸರ್ವರ್ ಆಫ್‌ಲೈನ್. ಆರಂಭಿಸಿ: python camera_monitor.py'}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT: pending detections */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-200/40 dark:border-slate-800/40 shadow-premium">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm uppercase tracking-wider">
                <Cctv className="w-4 h-4 text-forest-600 dark:text-emerald-400" />
                {locale === 'en' ? 'Pending AI Detections' : 'ಬಾಕಿ ಎಐ ಪತ್ತೆಗಳು'}
              </h3>
              <span className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 px-2.5 py-0.5 rounded-full text-[10px] font-black animate-pulse">
                {detections.length} {locale === 'en' ? 'REVIEW' : 'ಪರಿಶೀಲನೆ'}
              </span>
            </div>

            {detections.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                <span className="text-3xl">🛡️</span>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-2">
                  {locale === 'en' ? 'No detections awaiting approval.' : 'ಅನುಮೋದನೆಗೆ ಯಾವುದೇ ಪತ್ತೆ ಇಲ್ಲ.'}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {locale === 'en' ? 'The AI camera is scanning the forest border…' : 'ಎಐ ಕ್ಯಾಮೆರಾ ಅರಣ್ಯ ಗಡಿ ಸ್ಕ್ಯಾನ್ ಮಾಡುತ್ತಿದೆ…'}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <AnimatePresence>
                  {detections.map((det) => {
                    const threat = isThreat(det.prediction);
                    return (
                      <motion.div
                        key={det.id}
                        layout
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
                        className={`rounded-2xl border overflow-hidden ${
                          threat
                            ? 'border-red-500/30 bg-red-500/[0.03]'
                            : 'border-amber-500/25 bg-amber-500/[0.03]'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row gap-3 p-3">
                          {/* Snapshot */}
                          {det.snapshot ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={det.snapshot}
                              alt="AI detection"
                              className="w-full sm:w-40 h-28 object-cover rounded-xl bg-slate-950 border border-slate-800/40"
                            />
                          ) : (
                            <div className="w-full sm:w-40 h-28 rounded-xl bg-slate-900 flex items-center justify-center text-3xl">
                              {speciesEmoji(det.prediction)}
                            </div>
                          )}

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                                threat ? 'bg-red-500/15 text-red-500' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                              }`}>
                                🤖 {det.prediction}
                              </span>
                              <span className="ml-auto text-[9px] font-bold text-slate-400">{det.time}</span>
                            </div>
                            <div className="mt-1.5 flex items-center gap-2.5">
                              <ConfidenceRing value={det.confidence} danger={threat} />
                              <div className="min-w-0">
                                <div className="text-sm font-black text-slate-800 dark:text-slate-100 flex items-center gap-1 truncate">
                                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {det.village}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{det.camera}</div>
                              </div>
                            </div>

                            <div className="flex gap-2 mt-3">
                              <button
                                onClick={() => approve(det)}
                                disabled={busyId === det.id}
                                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-2 font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
                              >
                                {busyId === det.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                                {locale === 'en' ? 'Approve & Send SMS' : 'ಅನುಮೋದಿಸಿ & SMS'}
                              </button>
                              <button
                                onClick={() => dismiss(det)}
                                disabled={busyId === det.id}
                                className="px-3 py-2 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-xl font-bold text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-all disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                {locale === 'en' ? 'Dismiss' : 'ತಿರಸ್ಕರಿಸಿ'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Broadcast-to-everyone */}
          <div className="bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-red-500/20 shadow-premium">
            <div className="flex items-center gap-2 mb-1.5">
              <Megaphone className="w-4 h-4 text-red-500" />
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                {locale === 'en' ? 'Emergency Village Broadcast' : 'ತುರ್ತು ಗ್ರಾಮ ಪ್ರಸಾರ'}
              </h3>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">
              {locale === 'en'
                ? 'Send an SMS warning to residents of every village at once. Use only for confirmed danger.'
                : 'ಎಲ್ಲಾ ಗ್ರಾಮಗಳ ನಿವಾಸಿಗಳಿಗೆ ಏಕಕಾಲದಲ್ಲಿ SMS ಎಚ್ಚರಿಕೆ ಕಳುಹಿಸಿ.'}
            </p>
            <button
              onClick={broadcastAll}
              disabled={broadcasting}
              className="w-full bg-gradient-to-tr from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white rounded-2xl py-3.5 font-black text-sm flex items-center justify-center gap-2 shadow-md shadow-red-500/25 transition-all active:scale-[0.98] disabled:opacity-60 border border-red-700"
            >
              {broadcasting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Radio className="w-4 h-4 animate-pulse" />}
              {locale === 'en' ? 'Send SMS to Everyone' : 'ಎಲ್ಲರಿಗೂ SMS ಕಳುಹಿಸಿ'}
            </button>
          </div>
        </div>

        {/* RIGHT: live map */}
        <div className="lg:col-span-5">
          <div className="bg-white dark:bg-slate-900 rounded-[28px] p-3 border border-slate-200/40 dark:border-slate-800/40 shadow-premium h-full flex flex-col">
            <div className="flex items-center gap-2 px-2 pt-1 pb-3">
              <span className="relative flex w-2.5 h-2.5 shrink-0">
                <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-emerald-500" />
              </span>
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                {locale === 'en' ? 'Live Conflict Map' : 'ಲೈವ್ ಸಂಘರ್ಷ ನಕ್ಷೆ'}
              </h3>
            </div>
            <div className="flex-1 min-h-[300px]">
              <InteractiveMap
                showHeatmap={false}
                showTrails
                showSafeZones
                showSafeRoutes
                showVolunteers={false}
                heightClass="h-full w-full min-h-[300px]"
                zoomable
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Small circular confidence gauge (animated fill). */
const ConfidenceRing: React.FC<{ value: number; danger?: boolean }> = ({ value, danger }) => {
  const r = 16;
  const c = 2 * Math.PI * r;
  const color = danger ? '#ef4444' : '#f59e0b';
  return (
    <div className="relative w-11 h-11 shrink-0">
      <svg width="44" height="44" viewBox="0 0 44 44" className="-rotate-90">
        <circle cx="22" cy="22" r={r} fill="none" stroke="currentColor" strokeWidth="4" className="text-slate-200 dark:text-slate-800" />
        <motion.circle
          cx="22" cy="22" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - (value / 100) * c }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-slate-700 dark:text-slate-200">
        {value}%
      </span>
    </div>
  );
};

const StatusPill: React.FC<{ online: boolean | null; locale: string }> = ({ online, locale }) => {
  const label = online === null
    ? (locale === 'en' ? 'Connecting' : 'ಸಂಪರ್ಕ')
    : online
    ? (locale === 'en' ? 'AI Live' : 'ಎಐ ಲೈವ್')
    : (locale === 'en' ? 'Offline' : 'ಆಫ್‌ಲೈನ್');
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wide ${
      online ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
    }`}>
      <span className={`w-1.5 h-1.5 rounded-full ${online ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
      {label}
    </span>
  );
};
