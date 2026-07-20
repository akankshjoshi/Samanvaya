import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Phone, MapPin, Globe, Shield, ArrowRight, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';
import type { UserRole } from '../contexts/AuthContext';


// Samanvaya Logo Component
const SamanvayaLogo: React.FC<{ className?: string }> = ({ className = "w-10 h-10" }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Background Circle */}
    <circle cx="50" cy="50" r="48" fill="#FAF6EE" stroke="#2E5A44" strokeWidth="2.5" />
    
    {/* Left Side: Green Leaves & Human Face Profile */}
    <path 
      d="M 50,15 
         C 42,15 36,20 34,26 
         C 33,29 33.5,31 31,33 
         C 29.5,34.2 28.5,34.5 28.5,37 
         C 28.5,39 29.5,39.5 30,41 
         C 30.5,42.5 29.5,44 29.5,46 
         C 29.5,48.5 32,49 33,52 
         C 34,55 33,58 35,62 
         C 37,66 41,70 45,72 
         C 48,73.5 50,75 50,78
         C 50,72 45,68 44,61
         C 43,54 46,50 43,43
         C 40,36 43,30 45,24
         C 47,18 50,15 50,15 Z" 
      fill="#2E5A44" 
    />
    
    {/* Leaf outlines/leaves on left edge */}
    <path d="M 28,24 C 20,28 18,38 22,46 C 24,42 27,38 27,33 C 27,28 28,24 28,24 Z" fill="#4C8C67" />
    <path d="M 20,44 C 14,50 16,62 23,68 C 23,62 25,56 23,50 C 21,44 20,44 20,44 Z" fill="#6EA685" />
    <path d="M 28,66 C 24,72 26,82 32,86 C 31,80 32,74 31,69 C 30,64 28,66 28,66 Z" fill="#2E5A44" opacity="0.9" />

    {/* Right Side: Yellow/Orange Elephant Profile */}
    <path 
      d="M 50,15
         C 58,15 70,18 78,25
         C 84,31 86,40 86,48
         C 86,52 83,56 80,56
         C 77,56 74,53 72,50
         C 70,47 67,45 64,48
         C 62,50 61,54 62,58
         C 63,62 66,65 70,65
         C 73,65 76,62 78,63
         C 79,64 78,66 75,68
         C 70,72 63,74 57,69
         C 54,66 52,67 52,70
         C 52,73 56,77 62,77
         C 68,77 76,73 79,67
         C 82,61 84,55 83,48
         C 81,38 72,25 50,15 Z" 
      fill="#E69522" 
    />
    
    {/* Elephant Tusk (White) */}
    <path d="M 72,50 C 74,51 76,50 78,48 C 76,46 73,46 72,50 Z" fill="#FAF6EE" />

    {/* Wi-Fi Waves at Center Bottom */}
    <path d="M 42,78 A 12,12 0 0,1 58,78" stroke="#1E3F2F" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M 45,83 A 7,7 0 0,1 55,83" stroke="#1E3F2F" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="50" cy="88" r="2.5" fill="#1E3F2F" />
  </svg>
);

export const Signup: React.FC = () => {
  const { villages, locale, setLocale, t } = useApp();
  const { signUp, isLoading } = useAuth();
  const navigate = useNavigate();

  // Registration states
  const [name, setName] = useState('');
  const [kannadaName, setKannadaName] = useState('');
  const [phone, setPhone] = useState('');
  const [village, setVillage] = useState(villages[0]?.name || 'Kalkere');
  const [role, setRole] = useState<UserRole>('Villager');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleLangToggle = () => {
    setLocale(locale === 'en' ? 'kn' : 'en');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Field Validations
    if (!name.trim()) {
      setError(locale === 'en' ? 'Please enter your name' : 'ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ');
      return;
    }
    if (phone.length < 10) {
      setError(locale === 'en' ? 'Please enter a valid 10-digit mobile number' : 'ದಯವಿಟ್ಟು ಸರಿಯಾದ ೧೦-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError(locale === 'en' ? 'Please enter a valid email address' : 'ದಯವಿಟ್ಟು ಸರಿಯಾದ ಇಮೇಲ್ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ');
      return;
    }
    if (password.length < 6) {
      setError(locale === 'en' ? 'Password must be at least 6 characters long' : 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ ೬ ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು');
      return;
    }

    try {
      await signUp(email, password, {
        name,
        kannadaName: kannadaName.trim() || name,
        phone,
        village,
        role
      });
      setSuccess(true);
      setTimeout(() => {
        navigate('/app/home');
      }, 1500);
    } catch (err: any) {
      setError(err.message || (locale === 'en' ? 'Registration failed' : 'ನೋಂದಣಿ ವಿಫಲವಾಗಿದೆ'));
    }
  };

  return (
    <div className="relative w-full min-h-screen overflow-y-auto no-scrollbar bg-slate-50 dark:bg-slate-950 flex flex-col justify-between select-none">
      
      {/* Top Header Banner */}
      <div className="w-full relative h-[25vh] rounded-b-[40px] overflow-hidden bg-gradient-to-br from-forest-800 to-forest-950 flex flex-col justify-between p-6">
        <div className="absolute top-[-50px] right-[-50px] w-48 h-48 rounded-full bg-emerald-500/10 filter blur-[40px] pointer-events-none" />
        <div className="absolute bottom-[-100px] left-[-20px] w-64 h-64 rounded-full bg-amber-500/10 filter blur-[50px] pointer-events-none" />
        
        {/* Navigation / Language Toggle */}
        <div className="w-full flex justify-between items-center z-10">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
            <SamanvayaLogo className="w-8 h-8 drop-shadow-sm" />
            <span className="text-xl font-black text-white tracking-tight font-sans">Samanvaya</span>
          </div>
          
          <button
            onClick={handleLangToggle}
            className="glass-effect px-4 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold text-white hover:bg-white/20 active:scale-95 transition-all border border-white/20"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{locale === 'en' ? 'ಕನ್ನಡ' : 'English'}</span>
          </button>
        </div>

        {/* Heading text */}
        <div className="mb-4 z-10">
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl md:text-3xl font-extrabold text-white leading-tight font-sans"
          >
            {locale === 'en' ? 'Join Samanvaya Network' : 'ಸಮನ್ವಯ ಜಾಲವನ್ನು ಸೇರಿ'}
          </motion.h1>
          <p className="text-xs text-emerald-100 mt-1 max-w-[280px]">
            {locale === 'en' ? 'Register to get instant early warning alerts' : 'ಮುನ್ನೆಚ್ಚರಿಕೆ ಸಂದೇಶ ಪಡೆಯಲು ಖಾತೆಯನ್ನು ತೆರೆಯಿರಿ'}
          </p>
        </div>
      </div>

      {/* Main Registration Card */}
      <div className="w-full px-6 flex-grow flex flex-col justify-center max-w-md mx-auto py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="bg-white dark:bg-slate-900 rounded-[32px] p-6 md:p-8 shadow-premium border border-slate-200/50 dark:border-slate-800/50 flex flex-col gap-6"
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {/* Name input */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                {locale === 'en' ? 'Full Name (English)' : 'ಪೂರ್ಣ ಹೆಸರು (ಇಂಗ್ಲಿಷ್)'}
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-4 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="e.g. Ramesh Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 placeholder-slate-450 focus:outline-none focus:border-forest-500 transition-all"
                  required
                />
              </div>
            </div>

            {/* Kannada Name input */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                {locale === 'en' ? 'Name in Kannada (Optional)' : 'ಹೆಸರು ಕನ್ನಡದಲ್ಲಿ (ಐಚ್ಛಿಕ)'}
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-4 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="ಉದಾ. ರಮೇಶ್ ಕುಮಾರ್"
                  value={kannadaName}
                  onChange={(e) => setKannadaName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 placeholder-slate-450 focus:outline-none focus:border-forest-500 transition-all"
                />
              </div>
            </div>

            {/* Mobile number */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                {locale === 'en' ? 'Mobile Number' : 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ'}
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-4 text-xs font-bold text-slate-450">+91</span>
                <Phone className="absolute right-4 w-4 h-4 text-slate-400" />
                <input
                  type="tel"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  placeholder="98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl pl-12 pr-10 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 placeholder-slate-450 focus:outline-none focus:border-forest-500 transition-all"
                  required
                />
              </div>
            </div>

            {/* Village Dropdown */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                {locale === 'en' ? 'Select Village' : 'ಗ್ರಾಮವನ್ನು ಆಯ್ಕೆಮಾಡಿ'}
              </label>
              <div className="relative flex items-center">
                <MapPin className="absolute left-4 w-4 h-4 text-forest-500" />
                <select
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl pl-11 pr-10 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-forest-500 transition-all appearance-none"
                >
                  {villages.map(v => (
                    <option key={v.id} value={v.name}>
                      {locale === 'en' ? v.name : v.kannadaName}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 pointer-events-none border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-400" />
              </div>
            </div>

            {/* Role dropdown */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                {locale === 'en' ? 'Select Role' : 'ಪಾತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ (Role)'}
              </label>
              <div className="relative flex items-center">
                <Shield className="absolute left-4 w-4 h-4 text-forest-500" />
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl pl-11 pr-10 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-forest-500 transition-all appearance-none"
                >
                  <option value="Villager">{locale === 'en' ? 'Villager' : 'ಗ್ರಾಮಸ್ಥರು (Villager)'}</option>
                  <option value="Farmer">{locale === 'en' ? 'Farmer' : 'ರೈತರು (Farmer)'}</option>
                  <option value="Forest Guard">{locale === 'en' ? 'Forest Guard' : 'ಅರಣ್ಯ ರಕ್ಷಕರು (Forest Guard)'}</option>
                  <option value="Administrator">{locale === 'en' ? 'Administrator' : 'ನಿರ್ವಾಹಕರು (Administrator)'}</option>
                </select>
                <div className="absolute right-4 pointer-events-none border-l-4 border-r-4 border-t-4 border-transparent border-t-slate-400" />
              </div>
            </div>

            {/* Email input */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                {locale === 'en' ? 'Email Address' : 'ಇಮೇಲ್ ವಿಳಾಸ'}
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-4 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  placeholder="e.g. name@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 placeholder-slate-450 focus:outline-none focus:border-forest-500 transition-all"
                  required
                />
              </div>
            </div>

            {/* Password input */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                {locale === 'en' ? 'Password' : 'ಪಾಸ್‌ವರ್ಡ್'}
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-4 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl pl-11 pr-10 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 placeholder-slate-450 focus:outline-none focus:border-forest-500 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Local Error feedback */}
            {error && (
              <div className="text-[11px] text-dangerRed font-medium bg-red-50 dark:bg-red-950/20 px-3 py-2 rounded-xl border border-red-100 dark:border-red-900/30">
                {error}
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-forest-900 dark:bg-forest-850 hover:bg-forest-800 dark:hover:bg-forest-750 text-white rounded-2xl py-3.5 font-bold text-sm flex items-center justify-center gap-2 hover:shadow-lg active:scale-[0.98] transition-all mt-2 border border-emerald-800 disabled:opacity-60"
            >
              <span>{isLoading ? (locale === 'en' ? 'Creating Account...' : 'ಖಾತೆ ಸೃಷ್ಟಿಸಲಾಗುತ್ತಿದೆ...') : (locale === 'en' ? 'Register Now' : 'ಖಾತೆ ತೆರೆಯಿರಿ')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

          </form>

          {/* Login redirection links */}
          <div className="text-center text-xs font-semibold text-slate-500">
            <span>{locale === 'en' ? 'Already have an account? ' : 'ಈಗಾಗಲೇ ಖಾತೆ ಹೊಂದಿದ್ದೀರಾ? '}</span>
            <button
              onClick={() => navigate('/login')}
              className="text-forest-700 dark:text-emerald-400 font-extrabold hover:underline"
            >
              {locale === 'en' ? 'Login' : 'ಲಾಗಿನ್ ಆಗಿ'}
            </button>
          </div>

        </motion.div>
      </div>

      {/* Guest Mode bottom link */}
      <div className="w-full text-center py-6">
        <button
          onClick={() => navigate('/')}
          className="text-xs font-bold text-forest-700 dark:text-emerald-400 hover:text-forest-900 hover:underline px-4 py-2 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full transition-all"
        >
          {locale === 'en' ? 'Back to Landing Page' : 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ'}
        </button>
      </div>

    </div>
  );
};
