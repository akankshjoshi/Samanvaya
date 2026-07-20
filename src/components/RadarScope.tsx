import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radar, Volume2, VolumeX } from 'lucide-react';
import { speciesEmoji, speciesKn, isThreat } from '../lib/species';

/**
 * RadarScope — the sonar-style situational display for the range control room.
 *
 * Every new detection drops a blip on the scope and sounds an audible ping:
 * an urgent double-tone for a wild-animal threat, a soft single tone for a
 * person. The blip's distance from centre is driven by confidence, so the
 * most certain sightings sit closest to the middle of the scope.
 *
 * Sound is generated with the Web Audio API — no audio files, so it works
 * offline and adds nothing to the bundle. Browsers block audio until the user
 * interacts with the page, so the speaker button both unlocks and toggles it.
 */

interface Detection {
  id: string;
  prediction?: string;
  species?: string;
  confidence?: number;
  village?: string;
}

/** Stable pseudo-random angle per detection id, so a blip never jumps around. */
const angleFor = (id: string): number => {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  return Math.abs(h) % 360;
};

interface Blip extends Detection {
  angle: number;
  radius: number; // 0..1 — fraction of the scope radius
  born: number;
}

export const RadarScope: React.FC<{ detections: Detection[]; locale: string }> = ({
  detections,
  locale,
}) => {
  const [blips, setBlips] = useState<Blip[]>([]);
  const [soundOn, setSoundOn] = useState(false);
  const [latest, setLatest] = useState<Blip | null>(null);
  const seenRef = useRef<Set<string>>(new Set());
  const ctxRef = useRef<AudioContext | null>(null);
  const primedRef = useRef(false);

  /** One ping. Threats get an urgent two-tone; everything else a soft blip. */
  const ping = useCallback((threat: boolean) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const tone = (freq: number, at: number, dur: number, peak: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + at);
      // Ramped envelope — a raw start/stop would click audibly.
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + at);
      gain.gain.exponentialRampToValueAtTime(peak, ctx.currentTime + at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + at);
      osc.stop(ctx.currentTime + at + dur + 0.02);
    };
    if (threat) {
      tone(880, 0, 0.16, 0.22);
      tone(1180, 0.18, 0.22, 0.22);
    } else {
      tone(520, 0, 0.18, 0.1);
    }
  }, []);

  /** Unlock audio on the user's click — browsers require a gesture. */
  const toggleSound = async () => {
    if (!soundOn) {
      try {
        ctxRef.current ??= new (window.AudioContext ||
          (window as any).webkitAudioContext)();
        await ctxRef.current.resume();
        setSoundOn(true);
        primedRef.current = true;
        ping(false); // audible confirmation that sound is on
      } catch {
        setSoundOn(false); // audio unavailable — the scope still works silently
      }
    } else {
      setSoundOn(false);
    }
  };

  // New detections -> new blips (+ ping).
  useEffect(() => {
    const fresh = detections.filter((d) => d.id && !seenRef.current.has(d.id));
    if (fresh.length === 0) return;

    // First load populates the scope without a burst of beeps.
    const quiet = seenRef.current.size === 0;
    fresh.forEach((d) => seenRef.current.add(d.id));

    const made: Blip[] = fresh.map((d) => ({
      ...d,
      angle: angleFor(d.id),
      // High confidence reads as "close": 90% -> near centre, 40% -> outer ring.
      radius: Math.min(0.9, Math.max(0.25, 1 - (d.confidence ?? 50) / 100)),
      born: Date.now(),
    }));

    setBlips((prev) => [...prev, ...made].slice(-8));
    setLatest(made[made.length - 1]);

    if (soundOn && !quiet) {
      made.forEach((b, i) =>
        setTimeout(() => ping(isThreat(b.prediction)), i * 320),
      );
    }
  }, [detections, soundOn, ping]);

  // Age blips out so the scope doesn't silt up.
  useEffect(() => {
    const id = setInterval(() => {
      setBlips((prev) => prev.filter((b) => Date.now() - b.born < 30000));
    }, 2000);
    return () => clearInterval(id);
  }, []);

  const threatLatest = isThreat(latest?.prediction);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-200/40 dark:border-slate-800/40 shadow-premium">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm uppercase tracking-wider">
          <Radar className="w-4 h-4 text-forest-600 dark:text-emerald-400" />
          {locale === 'en' ? 'Detection Radar' : 'ಪತ್ತೆ ರಾಡಾರ್'}
        </h3>
        <button
          onClick={toggleSound}
          aria-pressed={soundOn}
          aria-label={locale === 'en' ? 'Toggle radar alert sound' : 'ರಾಡಾರ್ ಶಬ್ದ'}
          className={`ml-auto flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[10px] font-black uppercase tracking-wide transition-all active:scale-95 ${
            soundOn
              ? 'bg-forest-700 text-white'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
          }`}
        >
          {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          {soundOn ? (locale === 'en' ? 'Sound On' : 'ಶಬ್ದ ಆನ್') : (locale === 'en' ? 'Sound Off' : 'ಶಬ್ದ ಆಫ್')}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5">
        {/* ---- The scope ---- */}
        <div className="relative w-56 h-56 shrink-0">
          <svg viewBox="0 0 200 200" className="w-full h-full">
            <defs>
              <radialGradient id="radar-bg">
                <stop offset="0%" stopColor="#052e16" />
                <stop offset="100%" stopColor="#020617" />
              </radialGradient>
              <linearGradient id="radar-sweep" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#4ade80" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#4ade80" stopOpacity="0" />
              </linearGradient>
            </defs>

            <circle cx="100" cy="100" r="96" fill="url(#radar-bg)" />
            {[32, 64, 96].map((r) => (
              <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#22c55e" strokeOpacity="0.22" strokeWidth="1" />
            ))}
            <line x1="4" y1="100" x2="196" y2="100" stroke="#22c55e" strokeOpacity="0.18" strokeWidth="1" />
            <line x1="100" y1="4" x2="100" y2="196" stroke="#22c55e" strokeOpacity="0.18" strokeWidth="1" />

            {/* Sweep arm */}
            <g className="samanvaya-radar-sweep" style={{ transformOrigin: '100px 100px' }}>
              <path d="M100 100 L196 100 A96 96 0 0 0 148 17 Z" fill="url(#radar-sweep)" />
              <line x1="100" y1="100" x2="196" y2="100" stroke="#4ade80" strokeOpacity="0.8" strokeWidth="1.5" />
            </g>

            {/* Blips */}
            {blips.map((b) => {
              const rad = (b.angle * Math.PI) / 180;
              const cx = 100 + Math.cos(rad) * b.radius * 92;
              const cy = 100 + Math.sin(rad) * b.radius * 92;
              const threat = isThreat(b.prediction);
              const age = (Date.now() - b.born) / 30000;
              return (
                <g key={b.id} opacity={Math.max(0.25, 1 - age)}>
                  <circle cx={cx} cy={cy} r="9" fill={threat ? '#ef4444' : '#facc15'} fillOpacity="0.18">
                    <animate attributeName="r" values="6;13;6" dur="2s" repeatCount="indefinite" />
                  </circle>
                  <circle cx={cx} cy={cy} r="3.5" fill={threat ? '#ef4444' : '#facc15'} />
                </g>
              );
            })}
          </svg>

          {/* Emoji markers, positioned over the SVG */}
          {blips.slice(-4).map((b) => {
            const rad = (b.angle * Math.PI) / 180;
            return (
              <span
                key={`e-${b.id}`}
                className="absolute text-sm pointer-events-none drop-shadow"
                style={{
                  left: `${50 + Math.cos(rad) * b.radius * 46}%`,
                  top: `${50 + Math.sin(rad) * b.radius * 46}%`,
                  transform: 'translate(-50%, -140%)',
                }}
              >
                {speciesEmoji(b.prediction)}
              </span>
            );
          })}
        </div>

        {/* ---- Callout ---- */}
        <div className="flex-1 w-full min-w-0">
          <AnimatePresence mode="wait">
            {latest ? (
              <motion.div
                key={latest.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`rounded-2xl px-4 py-3 border ${
                  threatLatest
                    ? 'bg-red-500/10 border-red-500/30'
                    : 'bg-amber-400/10 border-amber-400/30'
                }`}
              >
                <div className="text-[9px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {locale === 'en' ? 'Latest contact' : 'ಇತ್ತೀಚಿನ ಪತ್ತೆ'}
                </div>
                <div className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center gap-2 mt-0.5">
                  <span>{speciesEmoji(latest.prediction)}</span>
                  <span className="truncate">
                    {locale === 'en' ? latest.prediction : speciesKn(latest.prediction)}
                  </span>
                  {threatLatest && (
                    <span className="text-[9px] font-black uppercase bg-red-600 text-white px-2 py-0.5 rounded-full shrink-0">
                      {locale === 'en' ? 'Threat' : 'ಅಪಾಯ'}
                    </span>
                  )}
                </div>
                <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-0.5">
                  {latest.confidence}% · 📍 {latest.village}
                  {latest.species && latest.species.toLowerCase() !== String(latest.prediction).toLowerCase()
                    ? ` · ${latest.species}`
                    : ''}
                </div>
              </motion.div>
            ) : (
              <motion.p
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xs text-slate-400 text-center sm:text-left py-6"
              >
                {locale === 'en'
                  ? 'Scope clear. Waiting for contact…'
                  : 'ರಾಡಾರ್ ಖಾಲಿ. ಪತ್ತೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ…'}
              </motion.p>
            )}
          </AnimatePresence>

          {!soundOn && (
            <p className="text-[10px] text-slate-400 mt-2">
              {locale === 'en'
                ? '🔇 Press “Sound Off” to enable the alert beep — browsers need one click before they allow audio.'
                : '🔇 ಶಬ್ದಕ್ಕಾಗಿ ಒಮ್ಮೆ ಕ್ಲಿಕ್ ಮಾಡಿ — ಬ್ರೌಸರ್‌ಗೆ ಅನುಮತಿ ಬೇಕು.'}
            </p>
          )}
        </div>
      </div>

      {/* Sweep animation; also respects the OS "reduce motion" setting. */}
      <style>{`
        @keyframes samanvaya-radar-spin { to { transform: rotate(360deg); } }
        .samanvaya-radar-sweep { animation: samanvaya-radar-spin 4s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .samanvaya-radar-sweep { animation-duration: 12s; }
        }
      `}</style>
    </div>
  );
};
