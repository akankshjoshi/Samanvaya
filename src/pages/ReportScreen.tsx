import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Compass, MapPin, Camera, Mic, Volume2, 
  Trash2, Radio, CheckCircle, Shield, AlertTriangle
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useGeolocation } from '../hooks/useGeolocation';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import type { ElephantActivity, ElephantDirection } from '../types';

export const ReportScreen: React.FC = () => {
  const { reportElephant, currentUserVillage, locale, t } = useApp();
  const navigate = useNavigate();
  
  // Geolocation & Voice hook
  const { coords, loading: gpsLoading, getCoordinates } = useGeolocation();
  const { isRecording, duration, audioLevels, startRecording, stopRecording, formatDuration } = useAudioRecorder();

  // Form states
  const [elephantCount, setElephantCount] = useState<number>(1);
  const [activity, setActivity] = useState<ElephantActivity>('Walking');
  const [direction, setDirection] = useState<ElephantDirection>('North');
  const [description, setDescription] = useState<string>('');
  
  // Photo Simulation state
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [audioSaved, setAudioSaved] = useState<boolean>(false);
  
  // Submission Success State
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Direction list
  const directions: ElephantDirection[] = ['North', 'North-East', 'East', 'South-East', 'South', 'South-West', 'West', 'North-West'];

  // Activities list with icons
  const activities: { label: ElephantActivity; icon: string; severity: 'DANGER' | 'CAUTION' }[] = [
    { label: 'Walking', icon: '🚶‍♂️', severity: 'CAUTION' },
    { label: 'Eating', icon: '🌿', severity: 'CAUTION' },
    { label: 'Crossing road', icon: '🛣️', severity: 'CAUTION' },
    { label: 'Near village', icon: '🏡', severity: 'DANGER' },
    { label: 'Near crops', icon: '🌾', severity: 'DANGER' },
  ];

  const triggerGpsLock = () => {
    getCoordinates();
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setPhotoPreview(null);
  };

  const handleStopRecording = () => {
    stopRecording();
    setAudioSaved(true);
  };

  const removeAudio = () => {
    setAudioSaved(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coords) {
      setSubmitError(locale === 'en' ? 'GPS Location Lock is required.' : 'ಜಿಪಿಎಸ್ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಲಾಕ್ ಅಗತ್ಯವಿದೆ.');
      return;
    }
    if (elephantCount < 1) {
      setSubmitError(locale === 'en' ? 'Elephant count must be at least 1.' : 'ಆನೆಗಳ ಸಂಖ್ಯೆ ಕನಿಷ್ಠ ೧ ಇರಬೇಕು.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      // Broadcast report to context database (which writes to Supabase)
      await reportElephant({
        count: elephantCount,
        activity,
        direction,
        villageName: currentUserVillage.name,
        description,
        hasAudio: audioSaved,
        photoUrl: photoPreview || undefined
      });

      setSubmitting(false);
      setSubmitSuccess(true);

      // Auto route back to home after 3.5s success visual completes
      setTimeout(() => {
        setSubmitSuccess(false);
        navigate('/app/home');
      }, 3500);
    } catch (err: any) {
      console.error('Failed to submit report:', err);
      setSubmitError(err.message || (locale === 'en' ? 'Submission failed. Please check network.' : 'ಸಲ್ಲಿಕೆ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ನೆಟ್‌ವರ್ಕ್ ಪರಿಶೀಲಿಸಿ.'));
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-slate-50 dark:bg-slate-950 pb-12 select-none relative">
      
      {/* 1. Header Info */}
      <div className="mb-4">
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <span>{t('reportTitle')}</span>
          <span className="text-base">🚨</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {locale === 'en' ? 'Provide verified inputs. False alerts impact community trust scores.' : 'ಖಚಿತ ಮಾಹಿತಿ ಒದಗಿಸಿ. ಸುಳ್ಳು ವರದಿಗಳು ನಿಮ್ಮ ವಿಶ್ವಾಸಾರ್ಹತೆ ಸ್ಕೋರ್ ತಗ್ಗಿಸುತ್ತವೆ.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        
        {/* SECTION A: Location Geotagging */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-4 shadow-premium flex flex-col gap-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('gpsLocation')}</span>
          
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-forest-50 dark:bg-forest-950/20 flex items-center justify-center text-forest-700 dark:text-emerald-400 border border-forest-100 dark:border-forest-900/40">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-xs font-bold text-slate-800 dark:text-slate-100">
                  {coords ? `${coords.lat.toFixed(5)}, ${coords.lng.toFixed(5)}` : (locale === 'en' ? 'Coordinate Lock Required' : 'ಜಿಪಿಎಸ್ ಸಂಪರ್ಕ ಬೇಕು')}
                </span>
                <span className="block text-[10px] text-slate-400 font-semibold">
                  {coords ? `Accuracy: ±${coords.accuracy}m` : (locale === 'en' ? 'Click to bind current location' : 'ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳ ತಿಳಿಸಲು ಕ್ಲಿಕ್ ಮಾಡಿ')}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={triggerGpsLock}
              disabled={gpsLoading}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
                coords
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 border border-emerald-200 dark:border-emerald-900'
                  : 'bg-forest-900 text-white border border-emerald-800'
              }`}
            >
              {gpsLoading ? (locale === 'en' ? 'Locking...' : 'ಲಾಕ್ ಆಗುತ್ತಿದೆ...') : coords ? (locale === 'en' ? 'Locked ✓' : 'ಲಾಕ್ ಆಗಿದೆ ✓') : (locale === 'en' ? 'Get GPS' : 'ಸ್ಥಳ ದಾಖಲಿಸು')}
            </button>
          </div>
        </div>

        {/* SECTION B: Elephant Count Counter */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-4 shadow-premium flex items-center justify-between">
          <div>
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wider">{t('numberOfElephants')}</span>
            <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">{locale === 'en' ? 'Estimate count of herd' : 'ಆನೆಗಳ ಅಂದಾಜು ಸಂಖ್ಯೆ'}</span>
          </div>

          <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 rounded-2xl border border-slate-200/40 dark:border-slate-800/40">
            <button
              type="button"
              onClick={() => setElephantCount(prev => Math.max(1, prev - 1))}
              className="w-9 h-9 bg-white dark:bg-slate-900 hover:bg-slate-100 rounded-xl flex items-center justify-center font-extrabold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 active:scale-90"
            >
              −
            </button>
            <span className="text-lg font-black text-slate-800 dark:text-slate-100 min-w-[20px] text-center">{elephantCount}</span>
            <button
              type="button"
              onClick={() => setElephantCount(prev => prev + 1)}
              className="w-9 h-9 bg-white dark:bg-slate-900 hover:bg-slate-100 rounded-xl flex items-center justify-center font-extrabold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 active:scale-90"
            >
              +
            </button>
          </div>
        </div>

        {/* SECTION C: Direction Picker */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-4 shadow-premium flex flex-col gap-3">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('directionOfMovement')}</span>
            <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">{locale === 'en' ? 'Where are the elephants traveling?' : 'ಆನೆಗಳು ಯಾವ ಕಡೆಗೆ ಚಲಿಸುತ್ತಿವೆ?'}</span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {directions.map(dir => {
              const isActive = direction === dir;
              return (
                <button
                  key={dir}
                  type="button"
                  onClick={() => setDirection(dir)}
                  className={`py-2 rounded-xl text-[10px] font-bold border transition-all active:scale-95 flex flex-col items-center gap-1 ${
                    isActive
                      ? 'bg-forest-900 text-white border-emerald-800 shadow-md'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  <Compass className={`w-3.5 h-3.5 ${isActive ? 'animate-spin-slow text-white' : 'text-slate-400'}`} />
                  <span>{dir}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION D: Elephant Activity (Color Coded Risk) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-4 shadow-premium flex flex-col gap-3">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t('elephantActivity')}</span>
            <span className="text-[10px] text-slate-400 font-semibold mt-0.5 block">{locale === 'en' ? 'Select current behavior' : 'ಆನೆಗಳ ನಡವಳಿಕೆ ಆಯ್ಕೆಮಾಡಿ'}</span>
          </div>

          <div className="flex flex-col gap-2">
            {activities.map(act => {
              const isActive = activity === act.label;
              const isDanger = act.severity === 'DANGER';
              
              return (
                <button
                  key={act.label}
                  type="button"
                  onClick={() => setActivity(act.label)}
                  className={`p-3 rounded-2xl border transition-all flex items-center justify-between text-left active:scale-[0.98] ${
                    isActive
                      ? isDanger
                        ? 'bg-red-500 text-white border-red-400 shadow-red-500/10'
                        : 'bg-amber-500 text-white border-amber-400 shadow-amber-500/10'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <span>{act.icon}</span>
                    <span>{t(act.label.toLowerCase().replace(' ', ''))}</span>
                  </div>
                  
                  <span className={`text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : isDanger
                      ? 'bg-red-50 text-dangerRed dark:bg-red-950/20'
                      : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20'
                  }`}>
                    {t(act.severity.toLowerCase())}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SECTION E: Multimedia attachments (Photo / Voice Note Equalizer) */}
        <div className="grid grid-cols-2 gap-3.5">
          
          {/* Photo attachment card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-4 shadow-premium flex flex-col justify-between items-center text-center relative overflow-hidden min-h-[140px]">
            {photoPreview ? (
              <>
                <img src={photoPreview} alt="Attached crop damage" className="absolute inset-0 w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={removePhoto}
                  className="absolute top-2 right-2 p-1.5 bg-red-600 text-white rounded-full shadow-lg active:scale-90"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('photoUpload').split(' ')[0]}</span>
                <Camera className="w-8 h-8 text-slate-300 dark:text-slate-600 my-1" />
                <label className="bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer active:scale-95 transition-all">
                  <span>{locale === 'en' ? 'Snap Photo' : 'ಕ್ಲಿಕ್ ಮಾಡಿ'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                </label>
              </>
            )}
          </div>

          {/* Voice Memo recording simulation card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-4 shadow-premium flex flex-col justify-between items-center text-center min-h-[140px]">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{t('voiceNote').split(' ')[0]}</span>
            
            {isRecording ? (
              // Pulsing equalizer bars
              <div className="flex items-end gap-0.5 h-7 my-1.5 w-full justify-center px-2">
                {audioLevels.map((val, idx) => (
                  <motion.span
                    key={idx}
                    animate={{ height: `${val}px` }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="w-1 bg-red-500 rounded-full"
                  />
                ))}
              </div>
            ) : audioSaved ? (
              <div className="flex items-center gap-1 text-emerald-600 font-extrabold text-xs my-3">
                <Volume2 className="w-4 h-4 animate-bounce" />
                <span>Recorded ✓</span>
              </div>
            ) : (
              <Mic className="w-8 h-8 text-slate-300 dark:text-slate-600 my-1" />
            )}

            <div className="flex gap-1.5 items-center w-full">
              {isRecording ? (
                <>
                  <span className="text-[9px] font-bold text-red-500 animate-pulse bg-red-50 dark:bg-red-950/20 px-2 py-1 rounded-lg">
                    {formatDuration(duration)}
                  </span>
                  <button
                    type="button"
                    onClick={handleStopRecording}
                    className="bg-red-600 text-white rounded-xl text-[10px] font-bold px-3 py-1.5 active:scale-90 flex-grow"
                  >
                    {t('stop')}
                  </button>
                </>
              ) : audioSaved ? (
                <button
                  type="button"
                  onClick={removeAudio}
                  className="bg-slate-100 dark:bg-slate-800 text-red-500 rounded-xl text-[10px] font-bold p-1.5 active:scale-90 w-full flex items-center justify-center gap-1 border border-slate-200 dark:border-slate-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startRecording}
                  className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 rounded-xl text-[10px] font-bold py-1.5 active:scale-90 w-full border border-slate-200 dark:border-slate-700"
                >
                  {t('record')}
                </button>
              )}
            </div>
          </div>

        </div>

        {/* Description inputs */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-4 shadow-premium flex flex-col gap-2">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{locale === 'en' ? 'Additional Context' : 'ಹೆಚ್ಚಿನ ವಿವರಣೆ'}</span>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={locale === 'en' ? 'Describe behavior (e.g. trumpeting, feeding on ragi, broken fences)' : 'ಹೆಚ್ಚಿನ ಮಾಹಿತಿ ನೀಡಿ (ಉದಾ. ಆನೆ ಕೂಗುತ್ತಿದೆ, ರಾಗಿ ತಿನ್ನುತ್ತಿದೆ, ಬೇಲಿ ಮುರಿದಿದೆ)'}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs font-semibold text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:border-forest-500 transition-all resize-none"
          />
        </div>

        {submitError && (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-2xl p-4 text-xs font-semibold text-red-650 dark:text-red-400 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-500 animate-bounce shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Submit Action buttons */}
        <div className="flex gap-3 mt-2">
          <button
            type="button"
            onClick={() => navigate('/app/home')}
            className="flex-grow bg-white dark:bg-slate-900 hover:bg-slate-50 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold text-xs py-3.5 rounded-2xl active:scale-95 transition-all text-center uppercase"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            disabled={submitting || !coords}
            className={`flex-[2] text-white font-extrabold text-xs py-3.5 rounded-2xl active:scale-95 transition-all flex items-center justify-center gap-1.5 uppercase shadow-md border ${
              !coords
                ? 'bg-slate-300 dark:bg-slate-800 border-slate-400/20 text-slate-400 cursor-not-allowed'
                : 'bg-forest-900 hover:bg-forest-800 border-emerald-800 shadow-emerald-500/10'
            }`}
          >
            {submitting ? (
              <>
                <span className="w-3.5 h-3.5 rounded-full border-t-2 border-r-2 border-white animate-spin" />
                <span>{t('submitting')}</span>
              </>
            ) : (
              <>
                <Radio className="w-3.5 h-3.5 animate-pulse text-red-200" />
                <span>{t('submitReport')}</span>
              </>
            )}
          </button>
        </div>

      </form>

      {/* 2. Success dialog confirmation (Confetti and Gamified Rewards) */}
      <AnimatePresence>
        {submitSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 20 }}
              className="bg-white dark:bg-slate-900 rounded-[40px] p-8 max-w-sm w-full border border-slate-200/50 dark:border-slate-800/50 shadow-2xl flex flex-col items-center text-center gap-6"
            >
              {/* Confetti sparkle representation in UI */}
              <div className="relative w-24 h-24 flex items-center justify-center">
                {/* Glowing rings */}
                <div className="absolute w-20 h-20 bg-emerald-500/10 rounded-full animate-ping" />
                <div className="absolute w-16 h-16 bg-emerald-500/20 rounded-full animate-pulse" />
                <div className="w-16 h-16 bg-gradient-to-tr from-forest-800 to-leafGreen rounded-full flex items-center justify-center shadow-lg border border-emerald-400">
                  <CheckCircle className="w-9 h-9 text-white" />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-extrabold text-slate-800 dark:text-white">
                  {t('reportSuccess').split('!')[0]}!
                </h3>
                <p className="text-xs text-slate-400 mt-2 leading-relaxed px-2">
                  {t('reportSuccess').split('!')[1]}
                </p>
              </div>

              {/* Gamification reward pill */}
              <div className="bg-forest-50 dark:bg-forest-950/20 border border-forest-200 dark:border-forest-900 px-4 py-3 rounded-2xl flex items-center gap-2">
                <Shield className="w-5 h-5 text-forest-700 dark:text-emerald-400 animate-bounce" />
                <div className="text-left">
                  <span className="block text-xs font-black text-forest-800 dark:text-emerald-300">
                    +25 Volunteer Points
                  </span>
                  <span className="block text-[9px] text-slate-400 font-semibold uppercase">
                    Level Up Progress Incremented
                  </span>
                </div>
              </div>

              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest animate-pulse mt-2">
                Returning to Dashboard...
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
