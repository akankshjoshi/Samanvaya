import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Flame, Route, Users, Navigation, Compass, Search, 
  MapPin, X, AlertTriangle, ShieldCheck, Phone, Share2, 
  ChevronRight, Volume2, Calendar, UserCheck, Shield
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { InteractiveMap } from '../components/InteractiveMap';
import type { Alert, Village, Volunteer } from '../types';

export const MapScreen: React.FC = () => {
  const { alerts, villages, volunteers, locale, t, isLoading, error } = useApp();
  
  // Search query
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Map filter states
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);
  const [showTrails, setShowTrails] = useState<boolean>(true);
  const [showSafeZones, setShowSafeZones] = useState<boolean>(true);
  const [showVolunteers, setShowVolunteers] = useState<boolean>(true);
  const [showSafeRoutes, setShowSafeRoutes] = useState<boolean>(true);

  // Selection states for Bottom Sheet
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [selectedVillage, setSelectedVillage] = useState<Village | null>(null);
  const [selectedVolunteer, setSelectedVolunteer] = useState<Volunteer | null>(null);

  // Handle marker selections
  const handleSelectAlert = (alert: Alert) => {
    setSelectedVillage(null);
    setSelectedVolunteer(null);
    setSelectedAlert(alert);
  };

  const handleSelectVillage = (village: Village) => {
    setSelectedAlert(null);
    setSelectedVolunteer(null);
    setSelectedVillage(village);
  };

  const handleSelectVolunteer = (volunteer: Volunteer) => {
    setSelectedAlert(null);
    setSelectedVillage(null);
    setSelectedVolunteer(volunteer);
  };

  const closeBottomSheet = () => {
    setSelectedAlert(null);
    setSelectedVillage(null);
    setSelectedVolunteer(null);
  };

  // Sound synthesis speaker for warning guidelines
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const speakGuidelines = (instructions: string[]) => {
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      
      if (isSpeaking) {
        synth.cancel();
        setIsSpeaking(false);
        return;
      }
      
      setIsSpeaking(true);
      const textToSpeak = instructions.join('. ');
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = locale === 'en' ? 'en-IN' : 'kn-IN';
      utterance.onend = () => setIsSpeaking(false);
      synth.speak(utterance);
    } catch (e) {
      console.log('Audio output error', e);
    }
  };

  // Filter villages by search query
  const filteredVillages = villages.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.kannadaName.includes(searchQuery)
  );

  return (
    <div className="relative w-full h-[76vh] flex flex-col gap-4 select-none">
      
      {/* 1. Map Search and Filters Overlay */}
      <div className="w-full flex flex-col md:flex-row gap-3 z-10">
        
        {/* Search Input */}
        <div className="relative flex-grow flex items-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-premium px-4">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder={t('searchVillage')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent border-none py-3 px-3 text-xs font-semibold text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
              <X className="w-3.5 h-3.5 text-slate-400" />
            </button>
          )}

          {/* Dynamic live search results */}
          <AnimatePresence>
            {searchQuery.trim() && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="absolute top-full left-0 right-0 mt-2 z-30 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 shadow-premium overflow-hidden max-h-64 overflow-y-auto no-scrollbar"
              >
                {filteredVillages.length === 0 ? (
                  <div className="px-4 py-3 text-xs font-semibold text-slate-400 flex items-center gap-2">
                    <Search className="w-3.5 h-3.5" />
                    {locale === 'en' ? 'No village found' : 'ಯಾವುದೇ ಗ್ರಾಮ ಸಿಗಲಿಲ್ಲ'}
                  </div>
                ) : (
                  filteredVillages.map((v) => {
                    const dot = v.riskLevel === 'DANGER' ? 'bg-red-500'
                      : v.riskLevel === 'CAUTION' ? 'bg-amber-500' : 'bg-emerald-500';
                    return (
                      <button
                        key={v.id}
                        onClick={() => { handleSelectVillage(v); setSearchQuery(''); }}
                        className="w-full flex items-center justify-between gap-2 px-4 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors border-b border-slate-100 dark:border-slate-800/40 last:border-0"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <MapPin className="w-4 h-4 text-forest-600 dark:text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <span className="block text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                              {locale === 'en' ? v.name : v.kannadaName}
                            </span>
                            <span className="block text-[10px] text-slate-400 truncate">
                              {locale === 'en' ? v.kannadaName : v.name}
                            </span>
                          </div>
                        </div>
                        <span className="flex items-center gap-1.5 shrink-0">
                          <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
                          <span className="text-[9px] font-black uppercase text-slate-400">{v.riskLevel}</span>
                        </span>
                      </button>
                    );
                  })
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Filter Badges Row */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
          {/* Heatmap Toggle */}
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-4 py-2.5 rounded-2xl text-[11px] font-bold flex items-center gap-1.5 shadow-premium border transition-all whitespace-nowrap ${
              showHeatmap
                ? 'bg-red-500 border-red-400 text-white shadow-red-500/20'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>{t('heatmap')}</span>
          </button>

          {/* Movement Trails Toggle */}
          <button
            onClick={() => setShowTrails(!showTrails)}
            className={`px-4 py-2.5 rounded-2xl text-[11px] font-bold flex items-center gap-1.5 shadow-premium border transition-all whitespace-nowrap ${
              showTrails
                ? 'bg-amber-500 border-amber-400 text-white shadow-amber-500/20'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            <Compass className="w-3.5 h-3.5 animate-spin-slow" />
            <span>{t('trails')}</span>
          </button>

          {/* Safe Zones Toggle */}
          <button
            onClick={() => setShowSafeZones(!showSafeZones)}
            className={`px-4 py-2.5 rounded-2xl text-[11px] font-bold flex items-center gap-1.5 shadow-premium border transition-all whitespace-nowrap ${
              showSafeZones
                ? 'bg-emerald-600 border-emerald-500 text-white shadow-emerald-500/20'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            <Route className="w-3.5 h-3.5" />
            <span>{locale === 'en' ? 'Safe Paths' : 'ಸುರಕ್ಷಿತ ಪಥಗಳು'}</span>
          </button>

          {/* Safe Routes Toggle */}
          <button
            onClick={() => setShowSafeRoutes(!showSafeRoutes)}
            className={`px-4 py-2.5 rounded-2xl text-[11px] font-bold flex items-center gap-1.5 shadow-premium border transition-all whitespace-nowrap ${
              showSafeRoutes
                ? 'bg-forest-700 border-forest-600 text-white shadow-emerald-500/20'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>{locale === 'en' ? 'Safe Routes' : 'ಸುರಕ್ಷಿತ ಮಾರ್ಗ'}</span>
          </button>

          {/* Volunteers Toggle */}
          <button
            onClick={() => setShowVolunteers(!showVolunteers)}
            className={`px-4 py-2.5 rounded-2xl text-[11px] font-bold flex items-center gap-1.5 shadow-premium border transition-all whitespace-nowrap ${
              showVolunteers
                ? 'bg-sky-600 border-sky-500 text-white shadow-sky-500/20'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{t('volunteerNetwork')}</span>
          </button>
        </div>
      </div>

      {/* 2. Interactive Map Container */}
      <div className="flex-grow rounded-[32px] overflow-hidden border border-slate-200 dark:border-slate-800 relative shadow-premium bg-slate-50 min-h-[300px]">
        {isLoading && (
          <div className="absolute inset-0 z-20 bg-slate-100/70 dark:bg-slate-900/70 backdrop-blur-xs flex flex-col items-center justify-center gap-3">
            <span className="w-8 h-8 rounded-full border-t-2 border-r-2 border-forest-500 animate-spin" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest animate-pulse">
              {locale === 'en' ? 'Synchronizing Live Map Trails...' : 'ನಕ್ಷೆಯನ್ನು ಸಿಂಕ್ ಮಾಡಲಾಗುತ್ತಿದೆ...'}
            </span>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 z-20 bg-slate-100/90 dark:bg-slate-900/90 flex flex-col items-center justify-center p-6 text-center gap-2">
            <span className="text-3xl">⚠️</span>
            <span className="text-xs font-bold text-red-600 dark:text-red-400">
              {locale === 'en' ? 'Map Sync Error' : 'ನಕ್ಷೆ ಸಿಂಕ್ ವಿಫಲವಾಗಿದೆ'}
            </span>
            <span className="text-[10px] text-slate-400 max-w-[200px]">{error}</span>
          </div>
        )}

        <InteractiveMap
          showHeatmap={showHeatmap}
          showTrails={showTrails}
          showSafeZones={showSafeZones}
          showSafeRoutes={showSafeRoutes}
          showVolunteers={showVolunteers}
          onSelectAlert={handleSelectAlert}
          onSelectVillage={handleSelectVillage}
          onSelectVolunteer={handleSelectVolunteer}
          heightClass="h-full w-full"
          zoomable={true}
        />
        
        {/* User Location Simulated Indicator */}
        <div className="absolute bottom-4 left-4 z-10 glass-effect p-2 rounded-xl flex items-center gap-1.5 text-[9px] font-extrabold text-slate-600 dark:text-slate-300">
          <span className="w-2.5 h-2.5 bg-skyBlue rounded-full animate-ping" />
          <span>📍 {locale === 'en' ? 'My Location Lock' : 'ನನ್ನ ಸ್ಥಳ ಲಾಕ್'}</span>
        </div>
      </div>

      {/* 3. Apple-style Sliding Details Bottom Sheet Drawer */}
      <AnimatePresence>
        {(selectedAlert || selectedVillage || selectedVolunteer) && (
          <>
            {/* Dark background modal overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={closeBottomSheet}
              className="fixed inset-0 bg-slate-950/40 z-40"
            />

            {/* Sliding Panel */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white dark:bg-slate-900 rounded-t-[36px] shadow-2xl z-50 overflow-y-auto no-scrollbar max-h-[82vh] border-t border-slate-200/50 dark:border-slate-800/50"
            >
              {/* Bottom Sheet Handlebar */}
              <div className="w-full flex justify-center py-3.5">
                <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full cursor-pointer" onClick={closeBottomSheet} />
              </div>

              {/* Close Button */}
              <button
                onClick={closeBottomSheet}
                className="absolute top-4 right-4 p-2 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 rounded-full transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="px-6 pb-8 pt-2">
                
                {/* CASE 1: ALERT DETAILS */}
                {selectedAlert && (
                  <div className="flex flex-col gap-6">
                    {/* Header Alert Flag */}
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        selectedAlert.severity === 'DANGER' 
                          ? 'bg-red-50 dark:bg-red-950/20 text-dangerRed' 
                          : 'bg-amber-50 dark:bg-amber-950/20 text-amberWarning'
                      }`}>
                        <AlertTriangle className={`w-6 h-6 ${selectedAlert.severity === 'DANGER' ? 'animate-bounce' : 'animate-pulse'}`} />
                      </div>
                      <div>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                          selectedAlert.severity === 'DANGER' 
                            ? 'bg-red-500/10 text-red-500' 
                            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        }`}>
                          {selectedAlert.severity} {t('activeIncidents').split(' ')[1]}
                        </span>
                        <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">
                          {selectedAlert.count} {locale === 'en' ? 'Elephant(s) near' : 'ಆನೆ(ಗಳು)'} {locale === 'en' ? selectedAlert.villageName : villages.find(v => v.name === selectedAlert.villageName)?.kannadaName || selectedAlert.villageName}
                        </h3>
                      </div>
                    </div>

                    {/* Stats Pill */}
                    <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
                      <div>
                        <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">{t('distance')}</span>
                        <span className="text-sm font-extrabold mt-0.5 block">{selectedAlert.distance} km away</span>
                      </div>
                      <div>
                        <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">{t('directionOfMovement')}</span>
                        <span className="text-sm font-extrabold mt-0.5 block">Moving {selectedAlert.direction}</span>
                      </div>
                      <div className="mt-2.5 col-span-2 border-t border-slate-200/50 dark:border-slate-800/50 pt-2.5 flex items-center justify-between">
                        <div>
                          <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">{t('elephantActivity')}</span>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5 block">{selectedAlert.activity}</span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">{new Date(selectedAlert.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({t('lastUpdated')})</span>
                      </div>
                    </div>

                    {/* Incident description */}
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{locale === 'en' ? 'Sighting Report Description' : 'ವರದಿ ಮಾಹಿತಿ'}</span>
                      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50/50 dark:bg-slate-950/10 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                        {selectedAlert.description}
                      </p>
                    </div>

                    {/* Safety instructions and Guideline Speaker */}
                    <div className="flex flex-col gap-3 bg-red-50/20 dark:bg-red-950/5 border border-red-500/10 rounded-2xl p-4">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-red-600 dark:text-red-400 flex items-center gap-1">
                          <Shield className="w-3.5 h-3.5" />
                          <span>{t('safetyInstructions')}</span>
                        </h4>
                        
                        <button
                          onClick={() => speakGuidelines([
                            t('instruction1'), t('instruction2'), t('instruction3'), t('instruction4'), t('instruction5')
                          ])}
                          className={`p-1.5 rounded-xl border flex items-center gap-1 text-[10px] font-bold transition-all ${
                            isSpeaking
                              ? 'bg-red-500 text-white border-red-400 animate-pulse'
                              : 'bg-white dark:bg-slate-950 border-red-200/50 dark:border-red-900/30 text-red-600 dark:text-red-400'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{isSpeaking ? (locale === 'en' ? 'Stop' : 'ನಿಲ್ಲಿಸು') : (locale === 'en' ? 'Listen' : 'ಕೇಳಿ')}</span>
                        </button>
                      </div>

                      <ul className="list-disc pl-4 text-xs font-medium text-slate-600 dark:text-slate-300 flex flex-col gap-1.5 leading-relaxed">
                        <li>{t('instruction1')}</li>
                        <li>{t('instruction2')}</li>
                        <li>{t('instruction3')}</li>
                        <li>{t('instruction4')}</li>
                        <li>{t('instruction5')}</li>
                      </ul>
                    </div>

                    {/* Emergency actions footer */}
                    <div className="grid grid-cols-3 gap-2.5 pt-2">
                      <a
                        href="tel:+919845012345"
                        className="bg-dangerRed text-white font-bold text-xs py-3.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-red-700 hover:bg-red-600 transition-all shadow-md"
                      >
                        <Phone className="w-4 h-4" />
                        <span>{locale === 'en' ? 'Call Patrol' : 'ಗಸ್ತು ಕರೆ'}</span>
                      </a>
                      <button
                        onClick={() => alert('Alert details link copied to clipboard!')}
                        className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs py-3.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-slate-200/50 dark:border-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>{locale === 'en' ? 'Share Alert' : 'ಹಂಚಿಕೊಳ್ಳಿ'}</span>
                      </button>
                      <button
                        onClick={closeBottomSheet}
                        className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs py-3.5 rounded-xl flex flex-col items-center justify-center gap-1 border border-slate-200/50 dark:border-slate-700/50 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                      >
                        <Navigation className="w-4 h-4" />
                        <span>{t('navigate').split(' ')[0]}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* CASE 2: VILLAGE DETAILS */}
                {selectedVillage && (
                  <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        selectedVillage.riskLevel === 'DANGER'
                          ? 'bg-red-50 dark:bg-red-950/20 text-dangerRed'
                          : selectedVillage.riskLevel === 'CAUTION'
                          ? 'bg-amber-50 dark:bg-amber-950/20 text-amberWarning'
                          : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600'
                      }`}>
                        <MapPin className="w-6 h-6" />
                      </div>
                      <div>
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase ${
                          selectedVillage.riskLevel === 'DANGER'
                            ? 'bg-red-500/10 text-red-500'
                            : selectedVillage.riskLevel === 'CAUTION'
                            ? 'bg-amber-500/10 text-amber-600'
                            : 'bg-emerald-500/10 text-emerald-600'
                        }`}>
                          {selectedVillage.riskLevel} {t('riskLevel')}
                        </span>
                        <h3 className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">
                          {locale === 'en' ? selectedVillage.name : selectedVillage.kannadaName} Village
                        </h3>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-3 bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
                      <div>
                        <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">{locale === 'en' ? 'Safety Score' : 'ಸುರಕ್ಷತೆ'}</span>
                        <span className="text-base font-extrabold mt-0.5 block">{selectedVillage.safetyScore}%</span>
                      </div>
                      <div>
                        <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">{t('nearbyElephant').split(' ')[0]}</span>
                        <span className="text-sm font-extrabold mt-0.5 block">{selectedVillage.elephantDistance > 50 ? '--' : `${selectedVillage.elephantDistance} km`}</span>
                      </div>
                    </div>

                    {/* Historical summary mock */}
                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{locale === 'en' ? 'Village Buffer Status' : 'ಅರಣ್ಯ ಗಡಿ ಸ್ಥಿತಿ'}</span>
                      <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50/50 dark:bg-slate-950/10 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800/50">
                        {selectedVillage.riskLevel === 'DANGER'
                          ? `ALERT: Recent sightings spotted within ${selectedVillage.elephantDistance} km. Solar fence border is active. Keep cattle inside sheds and avoid forest buffer walks.`
                          : selectedVillage.riskLevel === 'CAUTION'
                          ? `Caution advised. Elephant trails spotted nearby. Voluteer patrol teams are checking border trenches. Keep lights active on farm sheds.`
                          : `Status Green. All fences reporting fully active. No elephant movement trails registered in the immediate village vicinity in the last 48 hours.`}
                      </p>
                    </div>

                    <button
                      onClick={closeBottomSheet}
                      className="w-full bg-forest-900 text-white font-bold py-3 rounded-xl border border-emerald-800 hover:bg-forest-800 transition-all shadow-md text-xs uppercase"
                    >
                      Done
                    </button>
                  </div>
                )}

                {/* CASE 3: VOLUNTEER DETAILS */}
                {selectedVolunteer && (
                  <div className="flex flex-col gap-6">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={selectedVolunteer.avatarUrl}
                        alt={selectedVolunteer.name}
                        className="w-14 h-14 rounded-2xl border-2 border-forest-500/20 object-cover shadow-sm"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-sky-600 bg-sky-50 dark:bg-sky-950/20 px-2 py-0.5 rounded-md flex items-center gap-0.5">
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>{locale === 'en' ? 'Verified Volunteer' : 'ಪರಿಶೀಲಿಸಿದ ಸ್ವಯಂಸೇವಕ'}</span>
                          </span>
                          <span className={`w-2 h-2 rounded-full ${selectedVolunteer.isAvailable ? 'bg-emerald-500 pulse-glow-safe' : 'bg-slate-300'}`} />
                        </div>
                        
                        <h3 className="text-lg font-extrabold text-slate-800 dark:text-white mt-1">
                          {locale === 'en' ? selectedVolunteer.name : selectedVolunteer.kannadaName}
                        </h3>
                        <p className="text-xs font-semibold text-slate-400 mt-0.5">
                          Village: {locale === 'en' ? selectedVolunteer.villageName : villages.find(v => v.name === selectedVolunteer.villageName)?.kannadaName || selectedVolunteer.villageName}
                        </p>
                      </div>
                    </div>

                    {/* Contact Detail Card */}
                    <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between">
                      <div>
                        <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">{locale === 'en' ? 'Status' : 'ಸ್ಥಿತಿ'}</span>
                        <span className="text-xs font-extrabold mt-0.5 block text-emerald-600">
                          {selectedVolunteer.isAvailable ? t('available') : t('busy')}
                        </span>
                      </div>
                      
                      <a
                        href={`tel:${selectedVolunteer.phone}`}
                        className="bg-forest-900 hover:bg-forest-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md border border-emerald-800 transition-all"
                      >
                        <Phone className="w-4 h-4" />
                        <span>{t('call')}</span>
                      </a>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{locale === 'en' ? 'Community Contribution' : 'ಸಮುದಾಯ ಸೇವೆ'}</span>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed bg-slate-50/50 dark:bg-slate-950/10 p-3 rounded-2xl">
                        {locale === 'en' 
                          ? `${selectedVolunteer.name} is a certified volunteer coordinator trained by the Karnataka Forest Department. Contact for crop protection queries, solar gate repairs, or report verifications.` 
                          : `${selectedVolunteer.kannadaName} ಅವರು ಅರಣ್ಯ ಇಲಾಖೆಯಿಂದ ತರಬೇತಿ ಪಡೆದ ಪರಿಶೀಲಿತ ಸ್ವಯಂಸೇವಕರಾಗಿದ್ದಾರೆ. ಇವರನ್ನು ಬೆಳೆ ರಕ್ಷಣೆ ಮತ್ತು ಸೋಲಾರ್ ಬೇಲಿ ದುರಸ್ತಿಗಾಗಿ ಸಂಪರ್ಕಿಸಬಹುದು.`}
                      </p>
                    </div>
                  </div>
                )}

              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
