import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Award, Shield, Calendar, BarChart2, ShieldCheck, 
  MapPin, Heart, Flame, CalendarRange, Eye, TreePine, 
  CheckCircle, ShieldAlert, LogOut, Mail
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';

export const Profile: React.FC = () => {
  const { userProfile, locale, t, villages } = useApp();
  const { profile: authProfile, role, logout, user } = useAuth();
  const [activeSegment, setActiveSegment] = useState<'profile' | 'analytics'>('profile');

  // Use authenticated profile if available, fall back to mock data
  const activeProfile = authProfile || userProfile;

  // Gamification metrics
  const level = activeProfile.level;
  const points = activeProfile.points;
  const nextLevelPoints = level * 150;
  const progressPercent = Math.min(100, Math.floor((points / nextLevelPoints) * 100));

  // Analytics mock data
  const weeklyReports = [4, 6, 2, 8, 5, 3, 7]; // Mon-Sun
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const maxWeekly = Math.max(...weeklyReports);

  const monthlyCrossings = [12, 18, 25, 14, 30, 22]; // Jan-Jun
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const maxMonthly = Math.max(...monthlyCrossings);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.error('Error during logout:', err);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-slate-50 dark:bg-slate-950 pb-16 select-none relative text-left">
      
      {/* 1. Page Header */}
      <div className="mb-6">
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
          {activeSegment === 'profile' ? (
            <>
              <Award className="w-6 h-6 text-forest-700 dark:text-emerald-400" />
              <span>{t('profile')}</span>
            </>
          ) : (
            <>
              <BarChart2 className="w-6 h-6 text-forest-700 dark:text-emerald-400" />
              <span>{t('analytics')}</span>
            </>
          )}
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          {activeSegment === 'profile' 
            ? (locale === 'en' ? 'Manage your level, badges, and volunteer status.' : 'ನಿಮ್ಮ ಹಂತ, ಬ್ಯಾಡ್ಜ್‌ಗಳು ಮತ್ತು ಸ್ವಯಂಸೇವಕ ಸ್ಥಿತಿಯನ್ನು ನಿರ್ವಹಿಸಿ.')
            : (locale === 'en' ? 'Live incident trends and hotspot monitoring around Bannerghatta.' : 'ಬನ್ನೇರುಘಟ್ಟ ಸುತ್ತಮುತ್ತಲಿನ ಘಟನೆಗಳ ಲೈವ್ ವಿಶ್ಲೇಷಣೆ.')}
        </p>
      </div>

      {/* 2. Segmented Controller Tab */}
      <div className="bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 shadow-premium flex mb-6">
        <button
          onClick={() => setActiveSegment('profile')}
          className={`flex-grow py-3 text-xs font-bold rounded-xl transition-all-300 ${
            activeSegment === 'profile'
              ? 'bg-forest-900 text-white shadow-md'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          {locale === 'en' ? 'My Achievements' : 'ನನ್ನ ಸಾಧನೆಗಳು'}
        </button>
        <button
          onClick={() => setActiveSegment('analytics')}
          className={`flex-grow py-3 text-xs font-bold rounded-xl transition-all-300 ${
            activeSegment === 'analytics'
              ? 'bg-forest-900 text-white shadow-md'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          {t('analytics').split(' ')[0]}
        </button>
      </div>

      {/* 3. Render Profiles vs. Analytics */}
      {activeSegment === 'profile' ? (
        <div className="flex flex-col gap-6">
          
          {/* PROFILE CARD */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-5 shadow-premium flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <img
                src={activeProfile.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120'}
                alt={activeProfile.name}
                className="w-16 h-16 rounded-2xl border-2 border-forest-500/20 object-cover shadow-sm"
              />
              <div className="flex-grow">
                <span className="text-[10px] font-extrabold text-forest-700 dark:text-emerald-400 bg-forest-50 dark:bg-forest-950/20 px-2 py-0.5 rounded-md">
                  LEVEL {level} • {role || 'Community Guardian'}
                </span>
                <h3 className="text-lg font-extrabold text-slate-800 dark:text-white mt-1.5 leading-none">
                  {locale === 'en' ? activeProfile.name : activeProfile.kannadaName}
                </h3>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-forest-600 shrink-0" />
                  <span>📍 {locale === 'en' ? activeProfile.village : villages.find(v => v.name === activeProfile.village)?.kannadaName || activeProfile.village}</span>
                </p>
                {user?.email && (
                  <p className="text-[10px] text-slate-400 font-semibold mt-1 flex items-center gap-1">
                    <Mail className="w-3 h-3 text-forest-500 shrink-0" />
                    <span>{user.email}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Level progress bar */}
            <div className="flex flex-col gap-1.5 border-t border-slate-100 dark:border-slate-800/50 pt-3">
              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase">
                <span>XP: {points} / {nextLevelPoints}</span>
                <span>{progressPercent}% to Level {level + 1}</span>
              </div>
              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className="h-full bg-gradient-to-r from-forest-800 to-leafGreen rounded-full"
                />
              </div>
            </div>
          </div>

          {/* METRIC SCORECARDS */}
          <div className="grid grid-cols-3 gap-3">
            {/* Reports */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 p-4 rounded-2xl shadow-premium text-center flex flex-col items-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{t('reports')}</span>
              <span className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{activeProfile.reportsSubmitted}</span>
              <span className="text-[8px] text-slate-400 font-semibold mt-0.5">Submitted</span>
            </div>

            {/* Lives Protected */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 p-4 rounded-2xl shadow-premium text-center flex flex-col items-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{t('livesProtected').split(' ')[0]}</span>
              <span className="text-xl font-extrabold text-slate-800 dark:text-white mt-1">{activeProfile.livesProtected}</span>
              <span className="text-[8px] text-slate-400 font-semibold mt-0.5">Alert views</span>
            </div>

            {/* Trust Score */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 p-4 rounded-2xl shadow-premium text-center flex flex-col items-center">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{t('communityScore').split(' ')[0]}</span>
              <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{activeProfile.trustScore}%</span>
              <span className="text-[8px] text-slate-400 font-semibold mt-0.5">Verified</span>
            </div>
          </div>

          {/* BADGES GRID */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-5 shadow-premium flex flex-col gap-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {t('badges')}
            </h4>

            <div className="grid grid-cols-2 gap-3">
              {(activeProfile.badges && activeProfile.badges.length > 0 ? activeProfile.badges : [
                { id: 'b1', title: 'Forest Guardian', kannadaTitle: 'ಅರಣ್ಯ ರಕ್ಷಕ', description: 'Report 5 verified spottings.', kannadaDescription: '೫ ದೃಢೀಕರಿಸಿದ ವರದಿ ಸಲ್ಲಿಸಿ.', iconName: 'ShieldAlert', unlocked: true, pointsRequired: 100, tier: 'bronze' as const },
                { id: 'b2', title: 'Life Saver', kannadaTitle: 'ಜೀವ ರಕ್ಷಕ', description: 'Protect 100+ community lives.', kannadaDescription: '೧೦೦+ ಜನರ ಜೀವಗಳನ್ನು ರಕ್ಷಿಸಿ.', iconName: 'Heart', unlocked: points >= 300, pointsRequired: 300, tier: 'silver' as const },
                { id: 'b3', title: 'Nature Advocate', kannadaTitle: 'ಪ್ರಕೃತಿ ಪ್ರೇಮಿ', description: 'Log a crop warning safely.', kannadaDescription: 'ಬೆಳೆ ಸುರಕ್ಷತಾ ಎಚ್ಚರಿಕೆ ನೀಡಿ.', iconName: 'TreePine', unlocked: points >= 450, pointsRequired: 450, tier: 'gold' as const },
                { id: 'b4', title: 'Vigilant Watcher', kannadaTitle: 'ನಿರಂತರ ನಿಗಾ', description: 'Read 20 critical alert feeds.', kannadaDescription: '೨೦ ತುರ್ತು ಸಂದೇಶಗಳನ್ನು ಓದಿ.', iconName: 'Eye', unlocked: points >= 600, pointsRequired: 600, tier: 'platinum' as const }
              ]).map((badge) => {
                // Tier styled borders
                const tierColors = 
                  badge.tier === 'gold' ? 'border-amber-400 bg-amber-500/5' :
                  badge.tier === 'platinum' ? 'border-sky-400 bg-sky-500/5' :
                  badge.tier === 'silver' ? 'border-slate-350 bg-slate-350/5' :
                  'border-amber-600 bg-amber-600/5';

                return (
                  <div
                    key={badge.id}
                    className={`border p-3.5 rounded-2xl flex flex-col items-center text-center gap-1.5 transition-all ${
                      badge.unlocked ? `${tierColors} opacity-100` : 'opacity-40 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-950 flex items-center justify-center shadow-sm">
                      {badge.iconName === 'ShieldAlert' && <ShieldCheck className="w-5.5 h-5.5 text-orange-500" />}
                      {badge.iconName === 'Heart' && <Heart className="w-5.5 h-5.5 text-red-500" />}
                      {badge.iconName === 'TreePine' && <TreePine className="w-5.5 h-5.5 text-emerald-600" />}
                      {badge.iconName === 'Eye' && <Eye className="w-5.5 h-5.5 text-skyBlue" />}
                    </div>

                    <div>
                      <h5 className="text-xs font-extrabold text-slate-800 dark:text-slate-100">
                        {locale === 'en' ? badge.title : badge.kannadaTitle}
                      </h5>
                      <p className="text-[9px] text-slate-400 leading-tight mt-1">
                        {locale === 'en' ? badge.description : badge.kannadaDescription}
                      </p>
                    </div>

                    {badge.unlocked ? (
                      <span className="text-[8px] font-bold text-emerald-600 mt-1 uppercase">Unlocked ✓</span>
                    ) : (
                      <span className="text-[8px] font-bold text-slate-400 mt-1 uppercase">{badge.pointsRequired} XP Required</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Log out */}
          <button
            onClick={handleLogout}
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 py-3.5 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-red-500 active:scale-[0.98] transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out Account</span>
          </button>

        </div>
      ) : (
        /* ANALYTICS SECTION CONTAINER */
        <div className="flex flex-col gap-6">
          
          {/* ANALYTICS CARD 1: WEEKLY SIGHTINGS REPORT BAR CHART */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-5 shadow-premium flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {t('weeklyReports')}
              </h4>
              <span className="text-[10px] text-slate-500 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                Active Week
              </span>
            </div>

            <div className="h-28 flex items-end justify-between px-2 pt-2 border-b border-slate-105 dark:border-slate-800">
              {weeklyReports.map((val, i) => {
                const barHeight = `${Math.floor((val / maxWeekly) * 100)}%`;
                return (
                  <div key={i} className="flex flex-col items-center flex-grow gap-2">
                    <span className="text-[9px] font-extrabold text-slate-500">{val}</span>
                    <div className="w-4.5 rounded-t-lg bg-gradient-to-t from-forest-800 to-leafGreen relative overflow-hidden" style={{ height: val > 0 ? barHeight : '2px' }} />
                    <span className="text-[9px] font-black text-slate-400 mt-0.5">{days[i]}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ANALYTICS CARD 2: MONTHLY TRENDS LINE CHART */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-5 shadow-premium flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                {t('movementTrends')}
              </h4>
              <span className="text-[10px] text-slate-500 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                H1 Analytics
              </span>
            </div>

            {/* Custom SVG Line Chart */}
            <div className="h-32 pt-4 relative">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 300 100">
                <defs>
                  <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4CAF50" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#4CAF50" stopOpacity="0.1" />
                  </linearGradient>
                </defs>

                <line x1="0" y1="33" x2="300" y2="33" stroke="currentColor" className="text-slate-100 dark:text-slate-800/60" strokeWidth="0.5" />
                <line x1="0" y1="66" x2="300" y2="66" stroke="currentColor" className="text-slate-100 dark:text-slate-800/60" strokeWidth="0.5" />

                <path
                  d="M 20 80 Q 45 75 70 70 T 120 50 T 170 75 T 220 30 T 270 55"
                  fill="none"
                  stroke="#4CAF50"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                
                <circle cx="20" cy="80" r="4.5" className="fill-forest-800 stroke-white" strokeWidth="1.5" />
                <circle cx="70" cy="70" r="4.5" className="fill-forest-800 stroke-white" strokeWidth="1.5" />
                <circle cx="120" cy="50" r="4.5" className="fill-forest-800 stroke-white" strokeWidth="1.5" />
                <circle cx="170" cy="75" r="4.5" className="fill-forest-800 stroke-white" strokeWidth="1.5" />
                <circle cx="220" cy="30" r="4.5" className="fill-forest-800 stroke-white" strokeWidth="1.5" />
                <circle cx="270" cy="55" r="4.5" className="fill-forest-800 stroke-white" strokeWidth="1.5" />

                <text x="20" y="98" className="fill-slate-400 font-bold text-[8px]" textAnchor="middle">Jan</text>
                <text x="70" y="98" className="fill-slate-400 font-bold text-[8px]" textAnchor="middle">Feb</text>
                <text x="120" y="98" className="fill-slate-400 font-bold text-[8px]" textAnchor="middle">Mar</text>
                <text x="170" y="98" className="fill-slate-400 font-bold text-[8px]" textAnchor="middle">Apr</text>
                <text x="220" y="98" className="fill-slate-400 font-bold text-[8px]" textAnchor="middle">May</text>
                <text x="270" y="98" className="fill-slate-400 font-bold text-[8px]" textAnchor="middle">Jun</text>
              </svg>
            </div>
          </div>

          {/* ANALYTICS CARD 3: CONFLICT HOTSPOTS LIST */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 rounded-3xl p-5 shadow-premium flex flex-col gap-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {t('hotspots')}
            </h4>

            <div className="flex flex-col gap-2.5">
              <div className="flex justify-between items-center bg-red-50/50 dark:bg-red-950/10 p-3 rounded-2xl border border-red-100 dark:border-red-900/30">
                <div className="flex items-center gap-2 text-xs font-extrabold text-red-700 dark:text-red-400">
                  <Flame className="w-4 h-4 animate-pulse" />
                  <span>Kalkere Village Border</span>
                </div>
                <span className="text-[10px] font-black text-slate-500">14 Sightings</span>
              </div>

              <div className="flex justify-between items-center bg-amber-50/50 dark:bg-amber-950/10 p-3 rounded-2xl border border-amber-100 dark:border-amber-900/30">
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-700 dark:text-amber-400">
                  <Flame className="w-4 h-4" />
                  <span>Ragihalli Forest Curve</span>
                </div>
                <span className="text-[10px] font-black text-slate-500">8 Sightings</span>
              </div>

              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-extrabold text-slate-600 dark:text-slate-400">
                  <MapPin className="w-4 h-4" />
                  <span>Bhoothanahalli Solar Fence</span>
                </div>
                <span className="text-[10px] font-black text-slate-500">3 Sightings</span>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
