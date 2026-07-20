import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldAlert, PhoneCall, HeartHandshake, MapPin, 
  ArrowLeft, CheckCircle2, AlertOctagon, Info
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export const Emergency: React.FC = () => {
  const { triggerSOS, currentUserVillage, locale, t, emergencyContacts, isLoading, error } = useApp();
  const [sosActive, setSosActive] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number>(3);
  const [timerId, setTimerId] = useState<any>(null);

  const startSOSCountdown = () => {
    if (sosActive) return;
    
    setCountdown(3);
    setSosActive(true);
    
    let count = 3;
    const interval = setInterval(() => {
      count -= 1;
      setCountdown(count);
      
      if (count === 0) {
        clearInterval(interval);
        triggerSOS();
        // Play phone call click vibration simulator
        try {
          if (navigator.vibrate) navigator.vibrate([100, 50, 100]);
        } catch(e){}
      }
    }, 1000);
    
    setTimerId(interval);
  };

  const cancelSOS = () => {
    if (timerId) {
      clearInterval(timerId);
      setTimerId(null);
    }
    setSosActive(false);
  };

  return (
    <div className="w-full max-w-md mx-auto bg-slate-50 dark:bg-slate-950 pb-16 select-none relative">
      
      {/* 1. Page Header */}
      <div className="mb-6">
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-dangerRed animate-pulse" />
          <span>{locale === 'en' ? 'Emergency Dispatch' : 'ತುರ್ತು ಸಂಪರ್ಕ ಸೇವೆ'}</span>
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {locale === 'en' ? 'Immediate SOS trigger and direct support lines.' : 'ತುರ್ತು ಸಹಾಯಕ್ಕಾಗಿ ತತ್ಕ್ಷಣದ SOS ಬಟನ್ ಮತ್ತು ಸಹಾಯವಾಣಿಗಳು.'}
        </p>
      </div>

      {/* 2. Giant SOS button */}
      <div className="flex flex-col items-center justify-center bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-[40px] p-6 shadow-premium mb-6">
        
        <div className="relative w-56 h-56 flex items-center justify-center my-4">
          {/* Pulsing glow halos */}
          <div className="absolute w-52 h-52 bg-red-500/10 rounded-full animate-ping" />
          <div className="absolute w-44 h-44 bg-red-500/20 rounded-full animate-pulse" />
          
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={startSOSCountdown}
            className="absolute w-36 h-36 rounded-full bg-gradient-to-tr from-red-600 to-red-800 flex flex-col items-center justify-center gap-2 text-white font-black shadow-xl border-4 border-white dark:border-slate-950 cursor-pointer z-10 active:shadow-inner"
          >
            <ShieldAlert className="w-10 h-10 animate-bounce" />
            <span className="text-sm uppercase tracking-widest">{t('sosButton').split(' ')[0]}</span>
            <span className="text-[10px] font-bold text-red-200">{t('sosButton').split(' ').slice(1).join(' ')}</span>
          </motion.button>
        </div>

        <p className="text-xs font-bold text-slate-500 dark:text-slate-400 text-center max-w-[280px] leading-relaxed">
          {locale === 'en' 
            ? `Tapping SOS starts a 3-second countdown. On completion, your GPS location will be broadcasted to all nearby forest guards.` 
            : `SOS ಬಟನ್ ಒತ್ತಿದಾಗ ೩-ಸೆಕೆಂಡ್‌ಗಳ ಕೌಂಟ್‌ಡೌನ್ ಆರಂಭವಾಗುತ್ತದೆ. ಮುಗಿದ ತಕ್ಷಣ ನಿಮ್ಮ ಜಿಪಿಎಸ್ ಸ್ಥಳವನ್ನು ಗಸ್ತು ಸಿಬ್ಬಂದಿಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.`}
        </p>
      </div>

      {/* 3. Emergency Contacts List */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
          {t('emergencyContacts')}
        </h3>

        <div className="flex flex-col gap-3">
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 p-4 shadow-premium h-20 animate-pulse flex items-center justify-between"
              >
                <div className="flex items-center gap-3 w-3/4">
                  <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800" />
                  <div className="flex-grow flex flex-col gap-2">
                    <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/3" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-2/3" />
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
              </div>
            ))
          ) : emergencyContacts.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl p-6 text-center flex flex-col items-center justify-center shadow-premium gap-3">
              <span className="text-3xl">📇</span>
              <div>
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-350">
                  {locale === 'en' ? 'No emergency contacts found' : 'ಯಾವುದೇ ತುರ್ತು ಸಂಪರ್ಕಗಳು ಕಂಡುಬಂದಿಲ್ಲ'}
                </h4>
                <p className="text-[10px] text-slate-450 dark:text-slate-500 mt-1 max-w-[200px] mx-auto leading-normal">
                  {locale === 'en' 
                    ? 'Please dial the direct Forest Department Helpline at +91 98450 12345' 
                    : 'ದಯವಿಟ್ಟು ಅರಣ್ಯ ಇಲಾಖೆಯ ಮುಖ್ಯ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ: +91 98450 12345'}
                </p>
              </div>
              <a
                href="tel:+919845012345"
                className="px-4 py-2 bg-gradient-to-tr from-forest-650 to-emerald-700 hover:from-forest-700 hover:to-emerald-850 text-white rounded-xl text-[10px] font-extrabold flex items-center gap-1.5 transition-all active:scale-95 shadow-md"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>{locale === 'en' ? 'Call Helpline' : 'ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ'}</span>
              </a>
            </div>
          ) : (
            emergencyContacts.map((contact, idx) => (
              <motion.div
                key={idx}
                whileHover={{ x: 2 }}
                className={`bg-white dark:bg-slate-900 rounded-2xl border p-4 shadow-premium flex items-center justify-between gap-4 ${contact.color}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{contact.icon}</span>
                  <div>
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 leading-none">
                      {contact.kannadaRole && locale !== 'en' ? contact.kannadaRole : t(contact.role)}
                    </span>
                    <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mt-1.5 leading-none">
                      {locale === 'en' ? contact.name : (contact.kannadaName || contact.name)}
                    </h4>
                    <span className="block text-xs font-semibold text-slate-500 mt-1">
                      {contact.phone}
                    </span>
                  </div>
                </div>

                <a
                  href={`tel:${contact.phone}`}
                  className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 flex items-center justify-center transition-all border border-slate-200 dark:border-slate-700 active:scale-90 shadow-sm"
                >
                  <PhoneCall className="w-4 h-4" />
                </a>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* 4. Countdown overlay */}
      <AnimatePresence>
        {sosActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-red-650/95 backdrop-blur-md flex flex-col justify-between p-8 text-white"
          >
            {/* Header warning */}
            <div className="flex items-center gap-2 mt-4 bg-white/10 px-4 py-2.5 rounded-2xl self-center">
              <AlertOctagon className="w-5 h-5 text-white animate-pulse" />
              <span className="text-xs font-bold tracking-wider uppercase">SOS Broadcasting countdown</span>
            </div>

            {/* Huge Number */}
            <div className="flex flex-col items-center justify-center flex-grow text-center">
              {countdown > 0 ? (
                <>
                  <motion.span
                    key={countdown}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1.2, opacity: 1 }}
                    exit={{ scale: 1.8, opacity: 0 }}
                    className="text-8xl font-black block"
                  >
                    {countdown}
                  </motion.span>
                  <p className="text-sm font-bold text-red-100 tracking-wider mt-4">
                    {locale === 'en' ? 'TRANSMITTING CO-ORDINATES IN...' : 'ಸ್ಥಳ ಕಳುಹಿಸಲು ಬಾಕಿ ಇರುವ ಸಮಯ...'}
                  </p>
                </>
              ) : (
                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  className="flex flex-col items-center gap-4"
                >
                  <CheckCircle2 className="w-20 h-20 text-emerald-400 animate-bounce" />
                  <h3 className="text-2xl font-black">{locale === 'en' ? 'SOS DISPATCHED' : 'ವರದಿ ಯಶಸ್ವಿಯಾಗಿದೆ'}</h3>
                  <p className="text-xs text-red-100 leading-relaxed max-w-[280px]">
                    {t('sosTriggered')}
                  </p>
                </motion.div>
              )}
            </div>

            {/* Cancel bar */}
            <button
              onClick={cancelSOS}
              className="bg-white text-red-600 font-extrabold text-sm py-4 rounded-2xl shadow-lg border border-red-200 active:scale-95 transition-all text-center uppercase tracking-widest mb-6"
            >
              {countdown > 0 ? (locale === 'en' ? 'Cancel SOS' : 'SOS ರದ್ದುಗೊಳಿಸಿ') : (locale === 'en' ? 'Close Panel' : 'ಮುಚ್ಚಿ')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
