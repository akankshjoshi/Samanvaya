import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, Map, PlusCircle, Users, User, Bell,
  ShieldAlert, Globe, Sun, Moon, Type, Shield,
  Share2, ArrowLeft, Volume2, Calendar, LogOut, Cpu
} from 'lucide-react';
import { SamanvayaLogo } from '../components/SamanvayaLogo';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';
import type { Alert } from '../types';

export const AppLayout: React.FC = () => {
  const { 
    locale, setLocale, t, 
    darkMode, toggleDarkMode,
    fontScale, toggleFontScale,
    highContrast, toggleHighContrast,
    alerts, currentUserVillage, villages,
    realtimeConnected
  } = useApp();
  
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const [notificationsOpen, setNotificationsOpen] = useState<boolean>(false);
  const [activeToast, setActiveToast] = useState<Alert | null>(null);
  const { profile, logout, user, role } = useAuth();
  const [profileMenuOpen, setProfileMenuOpen] = useState<boolean>(false);

  // Monitor for newly added alerts to show Apple-style notification popups
  useEffect(() => {
    if (alerts.length > 0) {
      const latest = alerts[0];
      // Only toast alerts from the last 15 seconds (e.g. freshly reported)
      const timeDiff = Date.now() - new Date(latest.time).getTime();
      if (timeDiff < 15000) {
        setActiveToast(latest);
        // Play subtle sound if audio is enabled
        try {
          const synth = window.speechSynthesis;
          if (synth) {
            const utterance = new SpeechSynthesisUtterance(
              locale === 'en' 
                ? `Alert! Elephant spotted near ${latest.villageName}`
                : `ಎಚ್ಚರಿಕೆ! ${latest.villageName} ಹತ್ತಿರ ಆನೆ ಕಂಡುಬಂದಿದೆ`
            );
            utterance.lang = locale === 'en' ? 'en-IN' : 'kn-IN';
            synth.speak(utterance);
          }
        } catch (e) {
          console.log('Audio speech synthesis not supported', e);
        }

        const timer = setTimeout(() => {
          setActiveToast(null);
        }, 6000);
        return () => clearTimeout(timer);
      }
    }
  }, [alerts]);

  const handleLangToggle = () => {
    setLocale(locale === 'en' ? 'kn' : 'en');
  };

  // Determine active tab
  const getActiveTab = () => {
    if (currentPath.includes('/app/home')) return 'home';
    if (currentPath.includes('/app/map')) return 'map';
    if (currentPath.includes('/app/report')) return 'report';
    if (currentPath.includes('/app/community')) return 'community';
    if (currentPath.includes('/app/profile')) return 'profile';
    return 'home';
  };

  const activeTab = getActiveTab();

  return (
    <div className={`min-h-screen flex flex-col justify-between bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 transition-colors-300 font-sans ${fontScale === 'large' ? 'text-lg' : 'text-sm'}`}>
      
      {/* 1. Header Bar */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 px-4 py-3 flex items-center justify-between">
        
        {/* Left: Brand Identity.
            flex-1 + min-w-0 lets the brand absorb any shortfall by truncating,
            so the header can never push the page wider than the phone. */}
        <div className="flex items-center gap-2 cursor-pointer flex-1 min-w-0" onClick={() => navigate('/app/home')}>
          <SamanvayaLogo className="w-9 h-9 sm:w-11 sm:h-11 shrink-0 drop-shadow-sm" />
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold tracking-tight leading-none text-slate-900 dark:text-white truncate">
              {t('appName')}
            </h1>
            {/* Decorative on a small phone — hidden so the app name fits whole. */}
            <div className="hidden xs:flex items-center gap-1.5 mt-0.5">
              <span className="text-[9px] font-bold text-forest-600 dark:text-emerald-400 tracking-wider">
                {locale === 'en' ? 'BANNERGHATTA' : 'ಬನ್ನೇರುಘಟ್ಟ'}
              </span>
              <span 
                className={`w-1.5 h-1.5 rounded-full inline-block ${realtimeConnected ? 'bg-emerald-500 shadow-[0_0_6px_#10b981] animate-pulse' : 'bg-red-500 shadow-[0_0_6px_#ef4444] animate-ping'}`} 
                title={realtimeConnected ? 'Connected to live feeds' : 'Reconnecting to live feeds...'} 
              />
              <span className="text-[8px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {realtimeConnected ? 'Live' : 'Syncing'}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Toggle Actions — never shrink, never wrap */}
        <div className="flex items-center gap-1.5 md:gap-3 shrink-0">
          
          {/* FontSize Toggle */}
          <button
            onClick={toggleFontScale}
            title={t('largeFont')}
            className={`p-2 rounded-xl border transition-all hidden xs:block ${
              fontScale === 'large'
                ? 'bg-forest-50 border-forest-200 text-forest-700 dark:bg-forest-950/20 dark:border-forest-900 dark:text-emerald-400'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            <Type className="w-4 h-4" />
          </button>

          {/* DarkMode Toggle */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-all hidden xs:block"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amberWarning" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Language Toggle */}
          <button
            onClick={handleLangToggle}
            className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            <Globe className="w-3.5 h-3.5" />
            {/* Label costs ~34px — icon alone is enough on a phone. */}
            <span className="hidden xs:inline">{t('languageToggle')}</span>
          </button>

          {/* AI Prediction Engine Shortcut */}
          <button
            onClick={() => navigate('/app/prediction')}
            title={locale === 'en' ? 'AI Prediction Engine' : 'ಎಐ ಭವಿಷ್ಯ ಎಂಜಿನ್'}
            className={`font-bold text-xs px-3 py-1.5 rounded-xl items-center gap-1 shadow-sm active:scale-95 transition-all border hidden sm:flex ${
              currentPath.includes('/app/prediction')
                ? 'bg-forest-700 text-white border-forest-800'
                : 'bg-forest-50 dark:bg-slate-900 text-forest-700 dark:text-emerald-400 border-forest-200 dark:border-slate-800 hover:bg-forest-100 dark:hover:bg-slate-800'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>{locale === 'en' ? 'AI Model' : 'ಎಐ'}</span>
          </button>

          {/* Forest Guard Console Shortcut */}
          <button
            onClick={() => navigate('/app/guard')}
            title={locale === 'en' ? 'Forest Guard Console' : 'ಅರಣ್ಯ ಕಾವಲುಗಾರ'}
            className={`font-bold text-xs px-3 py-1.5 rounded-xl items-center gap-1 shadow-sm active:scale-95 transition-all border hidden sm:flex ${
              currentPath.includes('/app/guard')
                ? 'bg-forest-700 text-white border-forest-800'
                : 'bg-forest-50 dark:bg-slate-900 text-forest-700 dark:text-emerald-400 border-forest-200 dark:border-slate-800 hover:bg-forest-100 dark:hover:bg-slate-800'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{locale === 'en' ? 'Guard' : 'ಕಾವಲು'}</span>
          </button>

          {/* SOS Shortcut Button */}
          <button
            onClick={() => navigate('/app/emergency')}
            className="bg-dangerRed hover:bg-red-600 text-white font-bold text-xs px-3.5 py-1.5 rounded-xl flex items-center gap-1 shadow-md hover:shadow-red-500/20 active:scale-95 transition-all-300 border border-red-700"
          >
            <ShieldAlert className="w-3.5 h-3.5 animate-pulse" />
            <span>SOS</span>
          </button>

          {/* Notifications Bell */}
          <button
            onClick={() => setNotificationsOpen(true)}
            className="relative p-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 transition-all cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {alerts.filter(a => a.status === 'unverified').length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-dangerRed rounded-full pulse-glow-danger" />
            )}
          </button>

          {/* User Avatar & Dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="w-9 h-9 rounded-xl bg-forest-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-black text-forest-800 dark:text-emerald-400 flex items-center justify-center shadow-sm select-none cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all"
            >
              {profile?.name ? profile.name.slice(0, 2).toUpperCase() : (user?.email ? user.email.slice(0, 2).toUpperCase() : 'US')}
            </button>

            <AnimatePresence>
              {profileMenuOpen && (
                <>
                  {/* Backdrop overlay */}
                  <div 
                    className="fixed inset-0 z-40 bg-transparent" 
                    onClick={() => setProfileMenuOpen(false)} 
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2.5 w-52 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl shadow-premium p-2.5 z-50 flex flex-col gap-1.5 text-left"
                  >
                    {/* User Details Header */}
                    <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800/80 pb-2 mb-1">
                      <span className="block text-xs font-black text-slate-850 dark:text-slate-100 truncate">
                        {profile?.name || user?.email?.split('@')[0]}
                      </span>
                      <span className="block text-[9px] text-slate-400 font-bold truncate mt-0.5">
                        {user?.email}
                      </span>
                      <span className="inline-block text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-forest-500/10 dark:bg-emerald-500/10 text-forest-700 dark:text-emerald-400 mt-2">
                        {role || 'Villager'}
                      </span>
                    </div>

                    {/* Menu Actions */}
                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/app/profile');
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-950/40 flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>{locale === 'en' ? 'View Profile' : 'ಪ್ರೊಫೈಲ್ ನೋಡಿ'}</span>
                    </button>

                    <div className="h-[1px] bg-slate-100 dark:bg-slate-800/60" />

                    <button
                      onClick={async () => {
                        setProfileMenuOpen(false);
                        await logout();
                        navigate('/');
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-xl text-xs font-bold text-dangerRed hover:bg-red-50 dark:hover:bg-red-950/10 flex items-center gap-2 transition-all cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{locale === 'en' ? 'Sign Out' : 'ಲಾಗ್ ಔಟ್'}</span>
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </header>

      {/* 2. Main Content Routing Area */}
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-4 mb-24">
        <Outlet />
      </main>

      {/* 3. Floating Bottom Navigation Bar */}
      <nav className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-40 w-[92%] max-w-md md:max-w-lg glass-effect rounded-[28px] py-2 px-3 flex justify-between items-center shadow-premium border border-white/20 dark:border-slate-800/60">
        
        {/* Tab 1: Home */}
        <button
          onClick={() => navigate('/app/home')}
          className={`flex flex-col items-center justify-center py-2 px-3 rounded-2xl transition-all-300 ${
            activeTab === 'home' 
              ? 'text-forest-700 dark:text-emerald-400 scale-105 font-bold' 
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'
          }`}
        >
          <Home className="w-5.5 h-5.5" />
          <span className="text-[10px] mt-0.5">{locale === 'en' ? 'Home' : 'ಹೋಮ್'}</span>
        </button>

        {/* Tab 2: Map */}
        <button
          onClick={() => navigate('/app/map')}
          className={`flex flex-col items-center justify-center py-2 px-3 rounded-2xl transition-all-300 ${
            activeTab === 'map' 
              ? 'text-forest-700 dark:text-emerald-400 scale-105 font-bold' 
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'
          }`}
        >
          <Map className="w-5.5 h-5.5" />
          <span className="text-[10px] mt-0.5">{locale === 'en' ? 'Live Map' : 'ನಕ್ಷೆ'}</span>
        </button>

        {/* Tab 3: Centered Report FAB */}
        <div className="relative -mt-6">
          <motion.button
            whileHover={{ scale: 1.08, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/app/report')}
            className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg border-2 border-white dark:border-slate-900 transition-all ${
              activeTab === 'report'
                ? 'bg-gradient-to-tr from-amberWarning to-[#E53935] shadow-red-500/25 pulse-glow-danger'
                : 'bg-gradient-to-tr from-forest-800 to-leafGreen shadow-emerald-500/25 pulse-glow-safe'
            }`}
          >
            <span className="text-xl">🐘</span>
          </motion.button>
          <span className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 text-[9px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {t('reportElephant').split(' ')[0]}
          </span>
        </div>

        {/* Tab 4: Community */}
        <button
          onClick={() => navigate('/app/community')}
          className={`flex flex-col items-center justify-center py-2 px-3 rounded-2xl transition-all-300 ${
            activeTab === 'community' 
              ? 'text-forest-700 dark:text-emerald-400 scale-105 font-bold' 
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'
          }`}
        >
          <Users className="w-5.5 h-5.5" />
          <span className="text-[10px] mt-0.5">{locale === 'en' ? 'Community' : 'ಸಮುದಾಯ'}</span>
        </button>

        {/* Tab 5: Profile */}
        <button
          onClick={() => navigate('/app/profile')}
          className={`flex flex-col items-center justify-center py-2 px-3 rounded-2xl transition-all-300 ${
            activeTab === 'profile' 
              ? 'text-forest-700 dark:text-emerald-400 scale-105 font-bold' 
              : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-400'
          }`}
        >
          <User className="w-5.5 h-5.5" />
          <span className="text-[10px] mt-0.5">{locale === 'en' ? 'Profile' : 'ಪ್ರೊಫೈಲ್'}</span>
        </button>

      </nav>

      {/* 4. Apple-style Real-time Toast Notification Banner */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, y: -80, scale: 0.95 }}
            animate={{ opacity: 1, y: 16, scale: 1 }}
            exit={{ opacity: 0, y: -80, scale: 0.95 }}
            className="fixed top-16 left-4 right-4 z-50 max-w-sm mx-auto glass-effect border border-red-500/30 dark:border-red-500/20 rounded-2xl shadow-xl overflow-hidden cursor-pointer"
            onClick={() => {
              navigate(`/app/map`);
              setActiveToast(null);
            }}
          >
            {/* Red Alert Header bar */}
            <div className="bg-dangerRed px-4 py-2 text-white flex items-center justify-between text-xs font-bold">
              <div className="flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 animate-bounce" />
                <span>{locale === 'en' ? 'CRITICAL ELEPHANT WARNING' : 'ತುರ್ತು ಆನೆ ಎಚ್ಚರಿಕೆ'}</span>
              </div>
              <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] uppercase font-bold">
                {activeToast.severity}
              </span>
            </div>
            
            <div className="p-4 flex gap-3.5 items-start">
              <div className="text-3xl mt-0.5">🐘</div>
              <div className="flex-grow">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  {activeToast.count} {locale === 'en' ? 'Elephant(s) near' : 'ಆನೆ(ಗಳು)'} {locale === 'en' ? activeToast.villageName : villages.find((v) => v.name === activeToast.villageName)?.kannadaName || activeToast.villageName}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                  {activeToast.description}
                </p>
                
                <div className="flex gap-4 mt-2.5 text-[11px] font-semibold text-slate-400">
                  <span>{t('distance')}: {activeToast.distance} km</span>
                  <span>{t('direction')}: {activeToast.direction}</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Full-Screen Sliding Apple-Style Notifications Panel */}
      <AnimatePresence>
        {notificationsOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed inset-0 z-50 bg-white dark:bg-slate-950 flex flex-col"
          >
            {/* Header */}
            <div className="sticky top-0 bg-slate-50 dark:bg-slate-900 px-4 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button 
                onClick={() => setNotificationsOpen(false)}
                className="flex items-center gap-1 text-slate-600 dark:text-slate-400 font-bold hover:text-forest-700"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>{t('back')}</span>
              </button>
              <h2 className="text-base font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                {t('recentAlerts')}
              </h2>
              <div className="w-6 h-6" /> {/* Spacer */}
            </div>

            {/* List */}
            <div className="flex-grow overflow-y-auto p-4 flex flex-col gap-4">
              {alerts.length === 0 ? (
                <div className="h-full flex flex-col justify-center items-center text-center p-8">
                  <div className="text-5xl mb-4">💚</div>
                  <h3 className="font-bold text-slate-700 dark:text-slate-300">{locale === 'en' ? 'Everything is safe today!' : 'ಇಂದು ಎಲ್ಲವೂ ಸುರಕ್ಷಿತವಾಗಿದೆ!'}</h3>
                  <p className="text-xs text-slate-400 mt-1 max-w-[200px]">{t('safeDesc')}</p>
                </div>
              ) : (
                <>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{locale === 'en' ? 'Today Alerts' : 'ಇಂದಿನ ಎಚ್ಚರಿಕೆಗಳು'}</span>
                  </div>
                  
                  {alerts.map((alert) => {
                    const isDanger = alert.severity === 'DANGER';
                    const isResolved = alert.status === 'resolved';
                    
                    return (
                      <div
                        key={alert.id}
                        onClick={() => {
                          setNotificationsOpen(false);
                          navigate(`/app/map`);
                        }}
                        className={`rounded-2xl p-4 border transition-all active:scale-[0.98] cursor-pointer flex gap-4 ${
                          isResolved
                            ? 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-60'
                            : isDanger
                            ? 'bg-red-50/50 dark:bg-red-950/10 border-red-200 dark:border-red-900/30'
                            : 'bg-amber-50/50 dark:bg-amber-950/10 border-amber-200 dark:border-amber-900/30'
                        }`}
                      >
                        <div className="text-3xl">🐘</div>
                        <div className="flex-grow">
                          <div className="flex items-center justify-between">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              isResolved 
                                ? 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                : isDanger 
                                ? 'bg-dangerRed/10 text-dangerRed'
                                : 'bg-amberWarning/10 text-amber-700 dark:text-amber-400'
                            }`}>
                              {isResolved ? 'Resolved' : alert.severity}
                            </span>
                            <span className="text-[10px] font-medium text-slate-400">
                              {new Date(alert.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          
                          <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1">
                            {alert.count} {locale === 'en' ? 'Elephant(s) in' : 'ಆನೆ(ಗಳು)'} {locale === 'en' ? alert.villageName : villages.find((v) => v.name === alert.villageName)?.kannadaName || alert.villageName}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                            {alert.description}
                          </p>

                          <div className="flex items-center justify-between mt-3 text-[11px] font-bold text-slate-400 dark:text-slate-500">
                            <span>📍 {alert.distance} km away</span>
                            <span>🧭 {alert.direction}</span>
                            <span>{alert.status === 'verified' ? '✓ Verified' : '⧗ Unverified'}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
