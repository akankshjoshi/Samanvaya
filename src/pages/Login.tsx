import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, Globe, Shield, ArrowRight, Mail, Lock, Eye, EyeOff, KeyRound } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';
import { SamanvayaLogo } from '../components/SamanvayaLogo';



export const Login: React.FC = () => {
  const { locale, setLocale, t } = useApp();
  const { login, demoLogin, forgotPassword, isLoading } = useAuth();
  const navigate = useNavigate();

  // Screen modes: 'login' | 'forgot'
  const [mode, setMode] = useState<'login' | 'forgot'>('login');

  // Input states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Feedback states
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleLangToggle = () => {
    setLocale(locale === 'en' ? 'kn' : 'en');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!email.trim() || !email.includes('@')) {
      setError(locale === 'en' ? 'Please enter a valid email address' : 'ದಯವಿಟ್ಟು ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ');
      return;
    }
    if (password.length < 6) {
      setError(locale === 'en' ? 'Password must be at least 6 characters long' : 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ ೬ ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು');
      return;
    }

    try {
      await login(email, password);
      navigate('/app/home');
    } catch (err: any) {
      setError(err.message || (locale === 'en' ? 'Login failed' : 'ಲಾಗಿನ್ ವಿಫಲವಾಗಿದೆ'));
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!email.trim() || !email.includes('@')) {
      setError(locale === 'en' ? 'Please enter a valid email address' : 'ದಯವಿಟ್ಟು ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ');
      return;
    }

    try {
      await forgotPassword(email);
      setInfo(locale === 'en' 
        ? 'Password reset link sent to your email address!' 
        : 'ನಿಮ್ಮ ಇಮೇಲ್ ವಿಳಾಸಕ್ಕೆ ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸುವ ಲಿಂಕ್ ಕಳುಹಿಸಲಾಗಿದೆ!'
      );
      setTimeout(() => {
        setMode('login');
        setError('');
        setInfo('');
      }, 3500);
    } catch (err: any) {
      setError(err.message || (locale === 'en' ? 'Password reset request failed' : 'ಪಾಸ್‌ವರ್ಡ್ ರಿಸೆಟ್ ವಿನಂತಿ ವಿಫಲವಾಗಿದೆ'));
    }
  };

  // One-click demo login — signs in instantly with a demo role (bypasses Supabase).
  const enterDemo = async (roleEmail: string) => {
    setError('');
    setInfo('');
    try {
      await demoLogin(roleEmail);
      navigate('/app/home');
    } catch {
      setError(locale === 'en' ? 'Demo login failed. Please try again.' : 'ಡೆಮೊ ಲಾಗಿನ್ ವಿಫಲವಾಗಿದೆ.');
    }
  };

  const guestLogin = async () => {
    try {
      await demoLogin('villager@samanvaya.in');
      navigate('/app/home');
    } catch {
      navigate('/app/home');
    }
  };

  return (
    <div className="relative w-full h-screen overflow-y-auto no-scrollbar bg-slate-50 dark:bg-slate-950 flex flex-col justify-between select-none">
      
      {/* Top Header Section */}
      <div className="w-full relative h-[32vh] rounded-b-[40px] overflow-hidden bg-gradient-to-br from-forest-800 to-forest-950 flex flex-col justify-between p-6">
        <div className="absolute top-[-50px] right-[-50px] w-48 h-48 rounded-full bg-emerald-500/10 filter blur-[40px] pointer-events-none" />
        <div className="absolute bottom-[-100px] left-[-20px] w-64 h-64 rounded-full bg-amber-500/10 filter blur-[50px] pointer-events-none" />
        
        {/* Language & Logo */}
        <div className="w-full flex justify-between items-center z-10">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
            <SamanvayaLogo className="w-14 h-14 drop-shadow-sm shrink-0" />
            <span className="text-2xl font-black text-white tracking-tight font-sans">Samanvaya</span>
          </div>
          
          <button
            onClick={handleLangToggle}
            className="glass-effect px-4 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold text-white hover:bg-white/20 active:scale-95 transition-all border border-white/20"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{locale === 'en' ? 'ಕನ್ನಡ' : 'English'}</span>
          </button>
        </div>

        {/* Dynamic headings based on sub-mode */}
        <div className="mb-4 z-10">
          <motion.h1
            key={mode}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-2xl md:text-3xl font-extrabold text-white leading-tight font-sans"
          >
            {mode === 'login' 
              ? (locale === 'en' ? 'Stay Safe, Keep Alert' : 'ಸುರಕ್ಷಿತವಾಗಿರಿ, ಎಚ್ಚರದಿಂದಿರಿ')
              : (locale === 'en' ? 'Recover Password' : 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಪಡೆಯಿರಿ')
            }
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            className="text-xs text-emerald-100 mt-1 max-w-[280px]"
          >
            {mode === 'login'
              ? t('taglineSub')
              : (locale === 'en' ? 'We will send reset link to your email' : 'ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಲು ಲಿಂಕ್ ಕಳುಹಿಸಲಾಗುವುದು')
            }
          </motion.p>
        </div>
      </div>

      {/* Main Form Sheet */}
      <div className="w-full px-6 flex-grow flex flex-col justify-center max-w-md mx-auto py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="bg-white dark:bg-slate-900 rounded-[32px] p-6 md:p-8 shadow-premium border border-slate-200/50 dark:border-slate-800/50 flex flex-col gap-6"
        >
          
          <AnimatePresence mode="wait">
            {mode === 'login' ? (
              
              /* EMAIL/PASSWORD LOGIN FORM */
              <motion.div
                key="login-form"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex flex-col gap-5"
              >
                <div>
                  <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
                    {locale === 'en' ? 'Portal Login' : 'ಖಾತೆಗೆ ಲಾಗಿನ್ ಆಗಿ'}
                  </h2>
                  <p className="text-xs text-slate-450 mt-1">
                    {locale === 'en' ? 'Access your localized safety alert dashboard.' : 'ನಿಮ್ಮ ಸ್ಥಳೀಯ ಸುರಕ್ಷತಾ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಪ್ರವೇಶಿಸಿ.'}
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
                  {/* Email Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                      {locale === 'en' ? 'Email Address' : 'ಇಮೇಲ್ ವಿಳಾಸ'}
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="absolute left-4 w-4 h-4 text-slate-400" />
                      <input
                        type="email"
                        placeholder="email@samanvaya.in"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl pl-11 pr-4 py-3.5 text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-forest-500 transition-all"
                        required
                      />
                    </div>
                  </div>

                  {/* Password Input */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                        {locale === 'en' ? 'Password' : 'ಪಾಸ್‌ವರ್ಡ್'}
                      </label>
                      <button
                        type="button"
                        onClick={() => setMode('forgot')}
                        className="text-xs font-bold text-forest-750 dark:text-emerald-400 hover:underline"
                      >
                        {locale === 'en' ? 'Forgot Password?' : 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿದೆಯೇ?'}
                      </button>
                    </div>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-4 w-4 h-4 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl pl-11 pr-10 py-3.5 text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-forest-500 transition-all"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 text-slate-450 hover:text-slate-650"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <p className="text-[11px] text-dangerRed font-medium bg-red-50 dark:bg-red-950/20 px-3 py-1.5 rounded-lg border border-red-100 dark:border-red-900/30">
                      {error}
                    </p>
                  )}

                  {/* Action Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-forest-900 dark:bg-forest-850 hover:bg-forest-800 dark:hover:bg-forest-750 text-white rounded-2xl py-3.5 font-bold text-sm flex items-center justify-center gap-2 hover:shadow-lg active:scale-[0.98] transition-all mt-2 border border-emerald-800 disabled:opacity-60"
                  >
                    <span>{isLoading ? (locale === 'en' ? 'Logging in...' : 'ಲಾಗಿನ್ ಮಾಡಲಾಗುತ್ತಿದೆ...') : t('login')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {/* Redirect Link to Signup */}
                <div className="text-center text-xs font-semibold text-slate-500 my-1">
                  <span>{locale === 'en' ? "Don't have an account? " : 'ಹೊಸ ಖಾತೆ ತೆರೆಯಬೇಕೇ? '}</span>
                  <button
                    onClick={() => navigate('/signup')}
                    className="text-forest-700 dark:text-emerald-400 font-extrabold hover:underline"
                  >
                    {locale === 'en' ? 'Register here' : 'ಇಲ್ಲಿ ನೋಂದಾಯಿಸಿ'}
                  </button>
                </div>

                {/* Developer Demo Accounts Drawer */}
                <div className="h-[1px] bg-slate-100 dark:bg-slate-800 my-1" />
                <div className="flex flex-col gap-2 bg-slate-50/50 dark:bg-slate-950/30 p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                    <KeyRound className="w-3 h-3 text-forest-500" />
                    <span>{locale === 'en' ? 'Demo Login (One-Click)' : 'ಡೆಮೊ ಲಾಗಿನ್ (ಒಂದೇ ಕ್ಲಿಕ್)'}</span>
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 text-[9px] font-bold">
                    <button type="button" onClick={() => enterDemo('farmer@samanvaya.in')} className="px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400 text-left truncate hover:border-forest-400 hover:text-forest-700 dark:hover:text-emerald-400 active:scale-95 transition-all">
                      🌾 Farmer
                    </button>
                    <button type="button" onClick={() => enterDemo('villager@samanvaya.in')} className="px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400 text-left truncate hover:border-forest-400 hover:text-forest-700 dark:hover:text-emerald-400 active:scale-95 transition-all">
                      🏡 Villager
                    </button>
                    <button type="button" onClick={() => enterDemo('guard@samanvaya.in')} className="px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400 text-left truncate hover:border-forest-400 hover:text-forest-700 dark:hover:text-emerald-400 active:scale-95 transition-all">
                      👮 Forest Guard
                    </button>
                    <button type="button" onClick={() => enterDemo('admin@samanvaya.in')} className="px-2 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-400 text-left truncate hover:border-forest-400 hover:text-forest-700 dark:hover:text-emerald-400 active:scale-95 transition-all">
                      🛠️ Administrator
                    </button>
                  </div>
                </div>

              </motion.div>
            ) : (
              
              /* FORGOT PASSWORD FORM */
              <motion.div
                key="forgot-form"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex flex-col gap-5"
              >
                <div>
                  <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
                    {locale === 'en' ? 'Password Recovery' : 'ಪಾಸ್‌ವರ್ಡ್ ರಿಕವರಿ'}
                  </h2>
                  <p className="text-xs text-slate-450 mt-1">
                    {locale === 'en' ? 'Enter your email to receive recovery instructions.' : 'ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಮರುಹೊಂದಿಸಲು ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.'}
                  </p>
                </div>

                <form onSubmit={handleForgotSubmit} className="flex flex-col gap-4">
                  {/* Email input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                      {locale === 'en' ? 'Email Address' : 'ಇಮೇಲ್ ವಿಳಾಸ'}
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="absolute left-4 w-4 h-4 text-slate-400" />
                      <input
                        type="email"
                        placeholder="email@samanvaya.in"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl pl-11 pr-4 py-3.5 text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-forest-500 transition-all"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="text-[11px] text-dangerRed font-medium bg-red-50 dark:bg-red-950/20 px-3 py-1.5 rounded-lg border border-red-100 dark:border-red-900/30">
                      {error}
                    </p>
                  )}

                  {info && (
                    <p className="text-[11px] text-forest-700 dark:text-emerald-400 font-medium bg-emerald-50 dark:bg-emerald-950/20 px-3 py-1.5 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
                      {info}
                    </p>
                  )}

                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-forest-900 dark:bg-forest-850 hover:bg-forest-800 dark:hover:bg-forest-750 text-white rounded-2xl py-3.5 font-bold text-sm flex items-center justify-center gap-2 hover:shadow-lg active:scale-[0.98] transition-all mt-2 border border-emerald-800 disabled:opacity-60"
                  >
                    <span>{isLoading ? (locale === 'en' ? 'Sending Link...' : 'ಲಿಂಕ್ ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...') : (locale === 'en' ? 'Send Reset Link' : 'ರಿಸೆಟ್ ಲಿಂಕ್ ಕಳುಹಿಸಿ')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {/* Back button */}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                      setInfo('');
                    }}
                    className="text-xs font-bold text-slate-450 hover:text-slate-600 py-1"
                  >
                    {locale === 'en' ? 'Back to Sign In' : 'ಲಾಗಿನ್‌ಗೆ ಹಿಂತಿರುಗಿ'}
                  </button>

                </form>
              </motion.div>
            )}
          </AnimatePresence>

        </motion.div>
      </div>

      {/* Guest Mode Bypass bottom trigger */}
      <div className="w-full text-center py-6">
        <button
          onClick={guestLogin}
          className="text-xs font-bold text-forest-700 dark:text-emerald-400 hover:text-forest-900 hover:underline px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full transition-all"
        >
          {t('guestMode')}
        </button>
      </div>

    </div>
  );
};
