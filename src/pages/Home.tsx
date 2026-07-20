import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CloudSun, ShieldCheck, AlertTriangle, AlertOctagon, 
  MapPin, Clock, ArrowRight, ShieldAlert, PhoneCall, 
  Users, Landmark, ChevronRight, Share2, Compass, Shield,
  Cpu, Code, Terminal, CheckCircle2, RefreshCw, Eye, EyeOff, Radio, Settings,
  Camera, Plus, Trash2
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';
import type { UserRole } from '../contexts/AuthContext';
import { InteractiveMap } from '../components/InteractiveMap';
import { AIAssistant } from '../components/AIAssistant';
import { speciesKn } from '../lib/species';
import type { Alert, CommunityMessage } from '../types';
import { API_BASE } from '../lib/api';

export const Home: React.FC = () => {
  const { role } = useAuth();

  // Route to correct role-based dashboard layout
  if (role === 'Farmer') {
    return <FarmerDashboard />;
  }
  if (role === 'Forest Guard') {
    return <ForestGuardDashboard />;
  }
  if (role === 'Administrator') {
    return <AdminCommandCenter />;
  }
  
  // Default fallback to Villager Dashboard
  return <VillagerDashboard />;
};

// ----------------------------------------------------
// 1. FARMER DASHBOARD
// ----------------------------------------------------
const FarmerDashboard: React.FC = () => {
  const { locale, t, alerts, currentUserVillage } = useApp();
  const { profile } = useAuth();
  const navigate = useNavigate();

  // Simulated agricultural telemetry
  const soilMoisture = '64%';
  const weatherLabel = locale === 'en' ? 'Partly Cloudy' : 'ಭಾಗಶಃ ಮೋಡ ಕವಿದ ವಾತಾವರಣ';
  const temperature = '25°C';

  // Farm safety indicators
  const risk = currentUserVillage.riskLevel;
  const isDanger = risk === 'DANGER';
  const isCaution = risk === 'CAUTION';

  // Get active alerts in user's village
  const activeFarmAlerts = alerts.filter(
    a => a.villageName === currentUserVillage.name && a.status !== 'resolved'
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-6 select-none text-left"
    >
      {/* 1. Greeting & Farm Stats Header */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-[28px] p-5 shadow-premium border border-slate-200/40 dark:border-slate-800/40">
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-forest-500" />
            <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {locale === 'en' ? currentUserVillage.name : currentUserVillage.kannadaName}</span>
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-1">
            {locale === 'en' ? `Welcome, Farmer ${profile?.name}` : `ಸ್ವಾಗತ, ರೈತ ${profile?.kannadaName}`}
          </h2>
        </div>
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 rounded-2xl border border-slate-200/30 dark:border-slate-800/30">
          <CloudSun className="w-5 h-5 text-amber-500 shrink-0" />
          <div className="text-right">
            <span className="block text-xs font-black text-slate-700 dark:text-slate-300 leading-none">{temperature}</span>
            <span className="text-[9px] font-bold text-slate-400 block mt-0.5">{weatherLabel}</span>
          </div>
        </div>
      </div>

      {/* 2. Crop Security Safety Card */}
      <div className={`relative overflow-hidden rounded-[36px] border shadow-premium flex flex-col justify-between p-6 min-h-[200px] transition-all-300 ${
        isDanger 
          ? 'bg-gradient-to-br from-red-650 to-red-800 border-red-700 text-white' 
          : isCaution
          ? 'bg-gradient-to-br from-amber-500 to-amber-700 border-amber-600 text-slate-900'
          : 'bg-gradient-to-br from-forest-800 to-forest-950 border-emerald-800 text-white'
      }`}>
        <div className="flex items-start justify-between z-10">
          <div>
            <span className={`text-[10px] font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-full ${
              isCaution ? 'bg-black/10 text-slate-900 border border-black/10' : 'bg-white/10 text-white'
            }`}>
              {locale === 'en' ? 'Crop Protection Status' : 'ಬೆಳೆ ರಕ್ಷಣೆ ಸ್ಥಿತಿ'}
            </span>
            <h3 className="text-2xl md:text-3xl font-black mt-4 leading-tight">
              {isDanger 
                ? (locale === 'en' ? 'DANGER: Herd spotted near your crops!' : 'ಅಪಾಯ: ನಿಮ್ಮ ಬೆಳೆಗಳ ಹತ್ತಿರ ಆನೆ ಹಿಂಡು ಪತ್ತೆಯಾಗಿದೆ!')
                : isCaution 
                ? (locale === 'en' ? 'CAUTION: Herd spotted in adjacent range.' : 'ಎಚ್ಚರಿಕೆ: ಪಕ್ಕದ ವಲಯದಲ್ಲಿ ಆನೆ ಸಂಚಾರ.')
                : (locale === 'en' ? 'SAFE: No active crop risks reported.' : 'ಸುರಕ್ಷಿತ: ಯಾವುದೇ ಆನೆ ಹಾವಳಿ ವರದಿಯಾಗಿಲ್ಲ.')
              }
            </h3>
          </div>
          <span className="text-4xl">🌾</span>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-t border-white/15 pt-4 z-10">
          <p className={`text-xs max-w-md ${isCaution ? 'text-slate-800 font-medium' : 'text-slate-200'}`}>
            {isDanger 
              ? (locale === 'en' ? 'Avoid going to fields. Range patrol guards are deploying deterrence measures.' : 'ಹೊಲಗಳಿಗೆ ಹೋಗುವುದನ್ನು ತಕ್ಷಣ ತಪ್ಪಿಸಿ. ರೇಂಜ್ ಗಸ್ತು ಸಿಬ್ಬಂದಿ ಕಾರ್ಯಾಚರಣೆ ನಡೆಸುತ್ತಿದ್ದಾರೆ.')
              : (locale === 'en' ? 'Keep solar fences charged. Keep flashlights active during evening logs.' : 'ಸೌರ ಬೇಲಿಗಳನ್ನು ಚಾರ್ಜ್ ಮಾಡಿಡಿ. ಸಾಯಂಕಾಲ ಹೊಲಗಳಿಗೆ ಹೋಗುವಾಗ ಜಾಗರೂಕರಾಗಿರಿ.')
            }
          </p>
          <button 
            onClick={() => navigate('/app/map')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 shrink-0 ${
              isCaution ? 'bg-black text-white hover:bg-slate-900' : 'bg-white text-slate-900 hover:bg-slate-100'
            }`}
          >
            {locale === 'en' ? 'View Field Map' : 'ನಕ್ಷೆ ವೀಕ್ಷಿಸಿ'}
          </button>
        </div>
      </div>

      {/* 3. Ag telemetry and AI Protection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Card: Soil Moisture & Safe Hours */}
        <div className="bg-white dark:bg-slate-900 rounded-[28px] p-6 border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between gap-6">
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <span>📡 Telemetry Monitors</span>
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-250/20 dark:border-slate-800/50">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">Soil Moisture</span>
              <span className="text-xl font-black text-slate-800 dark:text-slate-200 block mt-1">{soilMoisture}</span>
              <span className="text-[9px] font-bold text-emerald-500 block mt-0.5">Optimal Range</span>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-250/20 dark:border-slate-800/50">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">Safe Field Hours</span>
              <span className="text-sm font-black text-slate-800 dark:text-slate-200 block mt-1">06 AM - 05 PM</span>
              <span className="text-[9px] font-bold text-slate-405 block mt-0.5">Daylight Shift</span>
            </div>
          </div>
        </div>

        {/* Right Card: Crop Protection Guides */}
        <AIAssistant
          type="crop"
          cardTitle={locale === 'en' ? '💡 AI Crop Deterrent Advisor' : '💡 ಎಐ ಬೆಳೆ ರಕ್ಷಣೆ ಸಲಹೆಗಾರ'}
          placeholder={locale === 'en' ? 'Ask about crop protection or elephant deterrents...' : 'ಬೆಳೆ ರಕ್ಷಣೆ ಅಥವಾ ಆನೆ ವಿಕರ್ಷಕಗಳ ಬಗ್ಗೆ ಕೇಳಿ...'}
        />

      </div>

      {/* 4. Active Farm Area Incidents */}
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-extrabold text-slate-500 uppercase tracking-wider">
          {locale === 'en' ? 'Active Local Warnings' : 'ಸ್ಥಳೀಯ ಸಕ್ರಿಯ ಎಚ್ಚರಿಕೆಗಳು'}
        </h3>
        {activeFarmAlerts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-[28px] p-8 border border-slate-200/40 dark:border-slate-800/40 shadow-sm text-center">
            <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <h4 className="font-bold text-slate-700 dark:text-slate-300">
              {locale === 'en' ? 'No elephant threats logged near your crops' : 'ನಿಮ್ಮ ಹೊಲಗಳ ಸಮೀಪ ಯಾವುದೇ ಆನೆಗಳ ಸಂಚಾರವಿಲ್ಲ'}
            </h4>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {activeFarmAlerts.map(alert => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 15, scale: 0.95 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  layout
                  className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-4 flex gap-4"
                >
                  <span className="text-3xl">🐘</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="bg-red-500/10 text-red-500 text-[9px] font-bold px-2 py-0.5 rounded uppercase">
                        {alert.severity}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold">{new Date(alert.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 mt-1">
                      {alert.count} Elephants spotted: {alert.activity}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{alert.description}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

    </motion.div>
  );
};

// ----------------------------------------------------
// 2. VILLAGER DASHBOARD
// ----------------------------------------------------
const VillagerDashboard: React.FC = () => {
  const { locale, t, alerts, userProfile, currentUserVillage, setCurrentUserVillage, emergencyContacts } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'alerts' | 'sightings'>('alerts');

  // Safety values
  const risk = currentUserVillage.riskLevel;
  const isDanger = risk === 'DANGER';
  const isCaution = risk === 'CAUTION';

  // Simulated weather data
  const temp = '24°C';
  const weatherLabel = locale === 'en' ? 'Partly Cloudy' : 'ಭಾಗಶಃ ಮೋಡ ಕವಿದ ವಾತಾವರಣ';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-6 select-none text-left"
    >
      {/* 1. Greeting header */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-[28px] p-5 shadow-premium border border-slate-200/40 dark:border-slate-800/40">
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-forest-500" />
            <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {locale === 'en' ? currentUserVillage.name : currentUserVillage.kannadaName}</span>
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-1">
            {locale === 'en' ? `Welcome, ${userProfile.name}` : `ಸ್ವಾಗತ, ${userProfile.kannadaName}`}
          </h2>
        </div>
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 rounded-2xl border border-slate-200/30 dark:border-slate-800/30">
          <CloudSun className="w-5 h-5 text-amber-500 shrink-0" />
          <div className="text-right">
            <span className="block text-xs font-black text-slate-700 dark:text-slate-300 leading-none">{temp}</span>
            <span className="text-[9px] font-bold text-slate-400 block mt-0.5">{weatherLabel}</span>
          </div>
        </div>
      </div>

      {/* 2. Safety Status Card */}
      <div className={`relative overflow-hidden rounded-[36px] border shadow-premium flex flex-col justify-between p-6 min-h-[220px] transition-all-300 ${
        isDanger 
          ? 'bg-gradient-to-br from-[#ef4444] to-[#c026d3] border-red-500 text-white' 
          : isCaution
          ? 'bg-gradient-to-br from-amber-500 via-[#E53935] to-transparent border-amber-500 text-white'
          : 'bg-gradient-to-br from-forest-800 via-forest-900 to-forest-950 border-emerald-800 text-white'
      }`}>
        <div className="flex items-start justify-between z-10">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-full bg-white/10 border border-white/10 text-white">
              {t('safetyStatus')}
            </span>
            <h3 className="text-3xl md:text-4xl font-black mt-4 leading-tight">
              {isDanger ? t('danger') : isCaution ? t('caution') : t('safe')}
            </h3>
          </div>
          <span className="text-5xl shrink-0">
            {isDanger ? '🚨' : isCaution ? '⚠️' : '🛡️'}
          </span>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-t border-white/15 pt-4 z-10">
          <p className="text-xs max-w-md text-slate-100">
            {isDanger ? t('dangerDesc') : isCaution ? t('cautionDesc') : t('safeDesc')}
          </p>
          <button 
            onClick={() => navigate('/app/map')}
            className="bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs px-5.5 py-2.5 rounded-2xl transition-all shadow-md hover:shadow-lg active:scale-95 shrink-0"
          >
            {t('viewLiveMap')}
          </button>
        </div>
      </div>

      {/* 3. Interactive Map Preview */}
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-extrabold text-slate-500 uppercase tracking-wider">
          {locale === 'en' ? 'Live Alert Grid Map' : 'ಲೈವ್ ಅಪ್‌ಡೇಟ್ಸ್ ನಕ್ಷೆ'}
        </h3>
        <div className="h-72 rounded-[28px] overflow-hidden border border-slate-200/50 dark:border-slate-800 shadow-sm relative">
          <InteractiveMap
            showHeatmap={false}
            showTrails={true}
            showSafeZones={true}
            showVolunteers={false}
            heightClass="h-full w-full"
            zoomable={false}
          />
        </div>
      </div>

      {/* 4. Quick Support Contacts dialer */}
      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-extrabold text-slate-500 uppercase tracking-wider">
          {t('quickActions')}
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {emergencyContacts.slice(0, 2).map(contact => (
            <a
              key={contact.id}
              href={`tel:${contact.phone}`}
              className="bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl p-4 flex items-center justify-between shadow-sm hover:-translate-y-0.5 hover:shadow-premium transition-all"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{contact.icon}</span>
                <div className="text-left">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-250 truncate max-w-[120px]">
                    {locale === 'en' ? contact.name : contact.kannadaName || contact.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                    {locale === 'kn' && contact.kannadaRole ? contact.kannadaRole : contact.role}
                  </p>
                </div>
              </div>
              <PhoneCall className="w-4 h-4 text-forest-600 dark:text-emerald-400 shrink-0" />
            </a>
          ))}
        </div>
      </div>

      <AIAssistant
        type="general"
        cardTitle={locale === 'en' ? '💡 AI Safety Assistant' : '💡 ಎಐ ಸುರಕ್ಷತಾ ಸಹಾಯಕಿ'}
        placeholder={locale === 'en' ? 'Ask safety protocols (e.g. what to do if I see an elephant?)...' : 'ಸುರಕ್ಷತಾ ಕ್ರಮಗಳ ಬಗ್ಗೆ ಕೇಳಿ (ಉದಾ. ಆನೆ ಎದುರಾದರೆ ಏನು ಮಾಡಬೇಕು?)...'}
      />

    </motion.div>
  );
};

// ----------------------------------------------------
// 3. FOREST GUARD DASHBOARD

// ----------------------------------------------------
const CCTVPanel: React.FC = () => {
  const { locale, reportElephant } = useApp();
  
  // Camera State
  const [cameras, setCameras] = useState([
    { id: 'cam-1', name: 'Camera 1 - Kalkere North', village: 'Kalkere', status: 'Active', source: 'Simulated Pathway' },
    { id: 'cam-2', name: 'Camera 2 - Ragihalli Sector', village: 'Ragihalli', status: 'Active', source: 'Simulated Pathway' },
  ]);
  const [selectedCamId, setSelectedCamId] = useState('cam-1');
  
  // Add Camera Form State
  const [newCamName, setNewCamName] = useState('');
  const [newCamVillage, setNewCamVillage] = useState('Kalkere');
  const [newCamSource, setNewCamSource] = useState('Simulated Pathway');
  const [showAddCam, setShowAddCam] = useState(false);

  // Registered Alert Users State
  const [registeredUsers, setRegisteredUsers] = useState([
    { id: 'user-1', name: 'Kempanna Gowda', phone: '+91 98450 12345', language: 'kn', village: 'Kalkere' },
    { id: 'user-2', name: 'Ravi Prasad', phone: '+91 94480 54321', language: 'en', village: 'Ragihalli' },
    { id: 'user-3', name: 'Sujatha Gowda', phone: '+91 99001 98765', language: 'kn', village: 'Kalkere' },
    { id: 'user-4', name: 'Range Guard Ravi', phone: '+91 90123 45678', language: 'en', village: 'Bannerghatta' }
  ]);
  
  // Add User Form State
  const [newUserName, setNewUserName] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserLang, setNewUserLang] = useState<'en' | 'kn'>('en');
  const [newUserVillage, setNewUserVillage] = useState('Kalkere');
  const [showAddUser, setShowAddUser] = useState(false);

  // Simulation / Detection State
  const [detectionActive, setDetectionActive] = useState(true);
  const [testScenario, setTestScenario] = useState<'Elephant' | 'Human' | 'Deer' | 'Empty'>('Elephant');
  const [detectedClass, setDetectedClass] = useState<'Human' | 'Elephant' | 'Leopard' | 'Deer' | null>(null);
  const [confidence, setConfidence] = useState(0);
  
  // Pending AI Camera Detections (Requires Guard Approval)
  const [pendingDetections, setPendingDetections] = useState<any[]>([
    { 
      id: 'det-mock-1', 
      camera: 'Camera 1 - Kalkere North', 
      prediction: 'Elephant', 
      confidence: 94, 
      time: '10:12 AM', 
      village: 'Kalkere',
      msgEn: '⚠️ SAMANVAYA ALERT: Animal (Elephant) detected at Camera 1 - Kalkere North in Kalkere at 10:12 AM. Avoid the area.',
      msgKn: '⚠️ ಸಮನ್ವಯ ಎಚ್ಚರಿಕೆ: ಕಲ್ಕೆರೆ ಗ್ರಾಮದ ಕ್ಯಾಮೆರಾ 1 ರ ಹತ್ತಿರ ಪ್ರಾಣಿ (ಆನೆ) ಪತ್ತೆಯಾಗಿದೆ (10:12 AM). ದಯವಿಟ್ಟು ಗದ್ದೆಗಳಿಗೆ ಹೋಗಬೇಡಿ.'
    }
  ]);

  // SMS Alert Sent Logs
  const [smsLogs, setSmsLogs] = useState([
    { 
      id: 'log-1', 
      time: '10:14 AM', 
      camera: 'Camera 1 - Kalkere North', 
      prediction: 'Elephant', 
      village: 'Kalkere',
      messageEn: '⚠️ SAMANVAYA ALERT: Animal (Elephant) detected at Camera 1 - Kalkere North in Kalkere at 10:14 AM. Avoid the area.', 
      messageKn: '⚠️ ಸಮನ್ವಯ ಎಚ್ಚರಿಕೆ: ಕಲ್ಕೆರೆ ಗ್ರಾಮದ ಕ್ಯಾಮೆರಾ 1 ರ ಹತ್ತಿರ ಪ್ರಾಣಿ (ಆನೆ) ಪತ್ತೆಯಾಗಿದೆ. ದಯವಿಟ್ಟು ಗದ್ದೆಗಳಿಗೆ ಹೋಗಬೇಡಿ.' 
    }
  ]);

  const [toastMsg, setToastMsg] = useState('');

  const activeCam = cameras.find(c => c.id === selectedCamId) || cameras[0];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);
  const lastTriggeredRef = useRef<string | null>(null);

  // Poll local python Camera AI server for live predictions
  useEffect(() => {
    let active = true;
    const fetchDetections = async () => {
      try {
        const res = await fetch(`${API_BASE}/detections`, { signal: AbortSignal.timeout(4000) });
        if (!res.ok) throw new Error('Offline');
        const data = await res.json();
        if (active && Array.isArray(data)) {
          setPendingDetections(prev => {
            const existingIds = new Set(prev.map(p => p.id));
            const newItems = data.filter((d: any) => !existingIds.has(d.id)).map((d: any) => {
              const timeStr = d.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              const animalKn = speciesKn(d.prediction);

              return {
                id: d.id,
                camera: d.camera || 'Camera 3 - External Feed',
                prediction: d.prediction,
                confidence: d.confidence || 95,
                time: timeStr,
                village: d.village || 'Kalkere',
                msgEn: `⚠️ SAMANVAYA ALERT: ${d.prediction === 'Human' ? 'Human activity' : `Animal (${d.prediction})`} detected at ${d.camera || 'Camera 3'} in ${d.village || 'Kalkere'} at ${timeStr}. Stay safe.`,
                msgKn: `⚠️ ಸಮನ್ವಯ ಎಚ್ಚರಿಕೆ: ${d.village || 'Kalkere'} ಗ್ರಾಮದ ${d.camera || 'ಕ್ಯಾಮೆರಾ 3'} ಹತ್ತಿರ ${animalKn} ಪತ್ತೆಯಾಗಿದೆ (${timeStr}). ದಯವಿಟ್ಟು ಸುರಕ್ಷಿತವಾಗಿರಿ.`,
                isExternal: true
              };
            });
            if (newItems.length > 0) {
              return [...newItems, ...prev];
            }
            return prev;
          });
        }
      } catch (err) {
        // Silent catch for offline server
      }
    };

    fetchDetections();
    const interval = setInterval(fetchDetections, 2500);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const handleApproveDetection = async (det: any) => {
    setPendingDetections(prev => prev.filter(d => d.id !== det.id));

    const newLog = {
      id: `log-${Date.now()}`,
      time: det.time,
      camera: det.camera,
      prediction: det.prediction,
      village: det.village,
      messageEn: det.msgEn,
      messageKn: det.msgKn
    };
    setSmsLogs(prev => [newLog, ...prev.slice(0, 10)]);

    if (det.prediction === 'Elephant') {
      reportElephant({
        count: 1,
        activity: 'Near village',
        direction: 'North',
        villageName: det.village,
        description: `Auto-generated by AI camera prediction on ${det.camera} and approved by forest guard.`,
        hasAudio: false
      }).catch(err => console.log('Failed to dispatch alert', err));
    }

    if (det.isExternal) {
      try {
        await fetch(`${API_BASE}/approve?id=${det.id}`);
      } catch (err) {
        console.log('Failed to sync approval back to camera script', err);
      }
    }

    setToastMsg(locale === 'en' ? `✅ Approved! Bilingual SMS Warning broadcasted to ${det.village} villagers.` : `✅ ಅನುಮೋದಿಸಲಾಗಿದೆ! ದ್ವಿಭಾಷಾ ಎಸ್‌ಎಂಎಸ್ ಎಚ್ಚರಿಕೆಯನ್ನು ${det.village} ನಿವಾಸಿಗಳಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ.`);
    setTimeout(() => setToastMsg(''), 4500);
  };

  const handleDismissDetection = async (det: any) => {
    setPendingDetections(prev => prev.filter(d => d.id !== det.id));
    if (det.isExternal) {
      try {
        await fetch(`${API_BASE}/dismiss?id=${det.id}`);
      } catch (err) {
        console.log('Failed to sync dismissal back to camera script', err);
      }
    }
  };

  // Handle webcam video stream
  useEffect(() => {
    if (detectionActive && activeCam.source === 'Webcam Feed') {
      navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } })
        .then(stream => {
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(e => console.log('Video play error:', e));
          }
        })
        .catch(err => {
          console.log('Webcam access error, falling back to simulation:', err);
        });
    }
    
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, [detectionActive, activeCam.source, activeCam.id]);

  // Handle Canvas Drawing Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let xVal = 0;
    let yVal = 140;
    let speed = 1.2;
    let direction = 1; // 1 = right, -1 = left

    const drawFrame = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (activeCam.source === 'Webcam Feed' && streamRef.current && videoRef.current) {
        // Draw video feed on canvas
        try {
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        } catch (e) {
          // Fallback if video isn't ready
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      } else {
        // Draw Forest Simulation Background
        // Sky
        ctx.fillStyle = '#FAF6EE';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Sun
        ctx.beginPath();
        ctx.arc(280, 50, 20, 0, Math.PI * 2);
        ctx.fillStyle = '#FCE38A';
        ctx.fill();

        // Mountains/Hills in background
        ctx.beginPath();
        ctx.moveTo(0, 180);
        ctx.lineTo(80, 100);
        ctx.lineTo(160, 150);
        ctx.lineTo(240, 90);
        ctx.lineTo(320, 180);
        ctx.closePath();
        ctx.fillStyle = '#3E6650';
        ctx.fill();

        // Pathway
        ctx.beginPath();
        ctx.moveTo(100, 240);
        ctx.lineTo(130, 160);
        ctx.lineTo(170, 160);
        ctx.lineTo(200, 240);
        ctx.closePath();
        ctx.fillStyle = '#FAF6EE';
        ctx.strokeStyle = '#E4DDD0';
        ctx.lineWidth = 1;
        ctx.fill();
        ctx.stroke();

        // Forest details/trees on the sides
        ctx.fillStyle = '#2E5A44';
        // Left tree
        ctx.fillRect(15, 100, 12, 80);
        ctx.beginPath();
        ctx.moveTo(5, 110);
        ctx.lineTo(21, 60);
        ctx.lineTo(37, 110);
        ctx.closePath();
        ctx.fill();

        // Right tree
        ctx.fillRect(285, 110, 10, 70);
        ctx.beginPath();
        ctx.moveTo(275, 120);
        ctx.lineTo(290, 75);
        ctx.lineTo(305, 120);
        ctx.closePath();
        ctx.fill();
      }

      // Scanner Line Overlay
      if (detectionActive) {
        const scanY = (Date.now() / 15) % canvas.height;
        ctx.strokeStyle = 'rgba(46, 90, 68, 0.4)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(canvas.width, scanY);
        ctx.stroke();

        // Overlay camera scan label
        ctx.fillStyle = '#2E5A44';
        ctx.font = 'bold 8px monospace';
        ctx.fillText('• REC AI LIVE', 12, 20);
        ctx.fillText(`CAM: ${activeCam.name.toUpperCase()}`, 12, 32);
      }

      // Draw entity for simulation or detect center for webcam
      if (detectionActive) {
        if (activeCam.source === 'Webcam Feed') {
          const centerX = canvas.width / 2;
          const centerY = canvas.height / 2;
          
          setDetectedClass('Human');
          setConfidence(98);

          // Draw Bounding Box
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 4]);
          ctx.strokeRect(centerX - 40, centerY - 60, 80, 120);
          ctx.setLineDash([]);

          // Draw label
          ctx.fillStyle = '#EF4444';
          ctx.font = 'bold 10px sans-serif';
          ctx.fillText(`Human / ಮಾನವ (98%)`, centerX - 38, centerY - 66);

          triggerSmsAlert('Human', activeCam);
        } else {
          if (testScenario !== 'Empty') {
            xVal += speed * direction;
            if (xVal > canvas.width - 20) {
              direction = -1;
            } else if (xVal < 20) {
              direction = 1;
            }

            // Draw Silhouettes
            if (testScenario === 'Elephant') {
              drawElephantSilhouette(ctx, xVal, yVal);
              setDetectedClass('Elephant');
              setConfidence(95);

              if (xVal > 30 && xVal < 290) {
                ctx.strokeStyle = '#EF4444';
                ctx.lineWidth = 2;
                ctx.strokeRect(xVal - 35, yVal - 45, 70, 65);
                ctx.fillStyle = '#EF4444';
                ctx.font = 'bold 10px sans-serif';
                ctx.fillText(`Elephant / ಆನೆ (95%)`, xVal - 32, yVal - 50);

                triggerSmsAlert('Elephant', activeCam);
              }
            } else if (testScenario === 'Human') {
              drawHumanSilhouette(ctx, xVal, yVal + 10);
              setDetectedClass('Human');
              setConfidence(98);

              if (xVal > 30 && xVal < 290) {
                ctx.strokeStyle = '#EF4444';
                ctx.lineWidth = 2;
                ctx.strokeRect(xVal - 15, yVal - 45, 30, 75);
                ctx.fillStyle = '#EF4444';
                ctx.font = 'bold 10px sans-serif';
                ctx.fillText(`Human / ಮಾನವ (98%)`, xVal - 12, yVal - 50);

                triggerSmsAlert('Human', activeCam);
              }
            } else if (testScenario === 'Deer') {
              drawDeerSilhouette(ctx, xVal, yVal + 10);
              setDetectedClass('Deer');
              setConfidence(88);

              if (xVal > 30 && xVal < 290) {
                ctx.strokeStyle = '#FAF6EE';
                ctx.fillStyle = '#E69522';
                ctx.lineWidth = 2;
                ctx.strokeRect(xVal - 22, yVal - 35, 45, 55);
                ctx.font = 'bold 10px sans-serif';
                ctx.fillText(`Deer / ಜಿಂಕೆ (88%)`, xVal - 20, yVal - 40);

                triggerSmsAlert('Deer', activeCam);
              }
            }
          } else {
            setDetectedClass(null);
            setConfidence(0);
          }
        }
      } else {
        setDetectedClass(null);
        setConfidence(0);
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CAMERA FEED ACTIVE - AI STANDBY', canvas.width / 2, canvas.height / 2);
        ctx.textAlign = 'left';
      }

      animationRef.current = requestAnimationFrame(drawFrame);
    };

    animationRef.current = requestAnimationFrame(drawFrame);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [detectionActive, testScenario, activeCam.id, activeCam.source]);

  const triggerSmsAlert = (predictionType: 'Elephant' | 'Human' | 'Deer' | 'Leopard', cam: typeof cameras[0]) => {
    const triggerKey = `${cam.id}-${predictionType}`;
    const now = Date.now();
    
    if (lastTriggeredRef.current === triggerKey) return;
    lastTriggeredRef.current = triggerKey;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msgEn = `⚠️ SAMANVAYA ALERT: ${predictionType === 'Human' ? 'Human activity' : `Animal (${predictionType})`} detected at ${cam.name} in ${cam.village} at ${timeStr}. Stay safe.`;
    
    const animalKn = speciesKn(predictionType);

    const msgKn = `⚠️ ಸಮನ್ವಯ ಎಚ್ಚರಿಕೆ: ${cam.village} ಗ್ರಾಮದ ${cam.name === 'Camera 1 - Kalkere North' ? 'ಕ್ಯಾಮೆರಾ 1' : cam.name === 'Camera 2 - Ragihalli Sector' ? 'ಕ್ಯಾಮೆರಾ 2' : cam.name} ಹತ್ತಿರ ${animalKn} ಪತ್ತೆಯಾಗಿದೆ (${timeStr}). ದಯವಿಟ್ಟು ಸುರಕ್ಷಿತವಾಗಿರಿ.`;

    const newDetection = {
      id: `det-${now}`,
      camera: cam.name,
      prediction: predictionType,
      confidence: predictionType === 'Elephant' ? 95 : predictionType === 'Human' ? 98 : 88,
      time: timeStr,
      village: cam.village,
      msgEn: msgEn,
      msgKn: msgKn
    };

    setPendingDetections(prev => {
      const exists = prev.some(d => d.camera === cam.name && d.prediction === predictionType);
      if (exists) return prev;
      return [newDetection, ...prev];
    });
  };

  const drawElephantSilhouette = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.fillStyle = '#4A5568';
    ctx.fillRect(x - 18, y, 5, 20);
    ctx.fillRect(x - 8, y, 5, 20);
    ctx.fillRect(x + 5, y, 5, 20);
    ctx.fillRect(x + 13, y, 5, 20);
    ctx.beginPath();
    ctx.ellipse(x, y - 5, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 18, y - 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 24, y - 10);
    ctx.quadraticCurveTo(x + 30, y - 4, x + 26, y + 10);
    ctx.quadraticCurveTo(x + 23, y + 10, x + 24, y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2D3748';
    ctx.beginPath();
    ctx.ellipse(x + 12, y - 12, 6, 9, 0.2, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawHumanSilhouette = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.fillStyle = '#1A202C';
    ctx.beginPath();
    ctx.arc(x, y - 36, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 3, y - 30, 6, 25);
    ctx.strokeStyle = '#1A202C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 3, y - 26);
    ctx.lineTo(x - 10, y - 15);
    ctx.moveTo(x + 3, y - 26);
    ctx.lineTo(x + 10, y - 15);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 2, y - 6);
    ctx.lineTo(x - 7, y + 15);
    ctx.moveTo(x + 2, y - 6);
    ctx.lineTo(x + 7, y + 15);
    ctx.stroke();
  };

  const drawDeerSilhouette = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.fillStyle = '#8B5A2B';
    ctx.fillRect(x - 12, y + 5, 2.5, 18);
    ctx.fillRect(x - 7, y + 5, 2.5, 18);
    ctx.fillRect(x + 5, y + 5, 2.5, 18);
    ctx.fillRect(x + 9, y + 5, 2.5, 18);
    ctx.beginPath();
    ctx.ellipse(x, y, 15, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8B5A2B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 10, y - 4);
    ctx.lineTo(x + 16, y - 18);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x + 17, y - 18, 5, 3, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5C3818';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + 15, y - 20);
    ctx.lineTo(x + 13, y - 26);
    ctx.moveTo(x + 15, y - 20);
    ctx.lineTo(x + 18, y - 28);
    ctx.stroke();
  };

  const handleAddCamera = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCamName) return;
    const newCam = {
      id: `cam-${Date.now()}`,
      name: newCamName,
      village: newCamVillage,
      status: 'Active',
      source: newCamSource
    };
    setCameras(prev => [...prev, newCam]);
    setSelectedCamId(newCam.id);
    setNewCamName('');
    setShowAddCam(false);
  };

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserPhone) return;
    const newUser = {
      id: `user-${Date.now()}`,
      name: newUserName,
      phone: newUserPhone,
      language: newUserLang,
      village: newUserVillage
    };
    setRegisteredUsers(prev => [...prev, newUser]);
    setNewUserName('');
    setNewUserPhone('');
    setShowAddUser(false);
  };

  const handleDeleteCamera = (id: string) => {
    if (cameras.length <= 1) return;
    setCameras(prev => prev.filter(c => c.id !== id));
    if (selectedCamId === id) {
      setSelectedCamId(cameras.find(c => c.id !== id)!.id);
    }
  };

  const handleDeleteUser = (id: string) => {
    setRegisteredUsers(prev => prev.filter(u => u.id !== id));
  };

  // Helper to trigger a mock AI camera detection for testing
  const triggerMockAI = () => {
    const isElephant = Math.random() > 0.4;
    const randomType = isElephant ? 'Elephant' : 'Human';
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const camName = activeCam.name;
    const village = activeCam.village;

    const animalKn = speciesKn(randomType);

    const msgEn = `⚠️ SAMANVAYA ALERT: ${randomType === 'Human' ? 'Human activity' : `Animal (${randomType})`} detected at ${camName} in ${village} at ${timeStr}. Stay safe.`;
    const msgKn = `⚠️ ಸಮನ್ವಯ ಎಚ್ಚರಿಕೆ: ${village} ಗ್ರಾಮದ ${camName} ಹತ್ತಿರ ${animalKn} ಪತ್ತೆಯಾಗಿದೆ (${timeStr}). ದಯವಿಟ್ಟು ಸುರಕ್ಷಿತವಾಗಿರಿ.`;

    const mockDet = {
      id: `det-mock-${Date.now()}`,
      camera: camName,
      prediction: randomType,
      confidence: randomType === 'Elephant' ? 95 : 98,
      time: timeStr,
      village: village,
      msgEn: msgEn,
      msgKn: msgKn
    };

    setPendingDetections(prev => [mockDet, ...prev]);
  };

  return (
    <div className="flex flex-col gap-6">
      {toastMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-500 text-white rounded-2xl p-4 font-bold text-xs flex items-center gap-2 border border-emerald-600 shadow-md z-30"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toastMsg}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none text-left">
        {/* LEFT COLUMN: CCTV Live Monitor & Connecting Cameras */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-200/40 dark:border-slate-800/40 shadow-premium flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-forest-655 dark:text-emerald-400" />
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100">
                  {locale === 'en' ? 'Live CCTV AI Engine Feed' : 'ಲೈವ್ ಸಿಸಿಟಿವಿ ಎಐ ಫೀಡ್'}
                </h3>
              </div>
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                detectionActive 
                  ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 animate-pulse'
                  : 'bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:border-slate-700'
              }`}>
                {detectionActive 
                  ? (locale === 'en' ? 'AI Scanning Active' : 'ಎಐ ಸ್ಕ್ಯಾನಿಂಗ್ ಸಕ್ರಿಯ') 
                  : (locale === 'en' ? 'AI Standby' : 'ಎಐ ಸ್ಟ್ಯಾಂಡ್‌ಬೈ')}
              </span>
            </div>

            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-800/60 shadow-inner flex items-center justify-center">
              <video ref={videoRef} className="hidden" width="320" height="240" muted playsInline />
              <canvas ref={canvasRef} width="320" height="240" className="w-full h-full object-cover" />
              <div className="absolute bottom-4 left-4 text-[9px] font-bold text-white bg-black/60 px-2.5 py-1 rounded-md backdrop-blur-sm tracking-wider uppercase">
                📍 {activeCam.village} Division • {activeCam.name}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setDetectionActive(!detectionActive)}
                  className={`px-4 py-2 rounded-xl font-bold text-xs shadow-sm transition-all active:scale-95 border ${
                    detectionActive 
                      ? 'bg-red-650 hover:bg-red-700 border-red-700 text-white' 
                      : 'bg-emerald-650 hover:bg-emerald-555 border-emerald-700 text-white'
                  }`}
                >
                  {detectionActive 
                    ? (locale === 'en' ? 'Pause Detection' : 'ಸ್ಕ್ಯಾನಿಂಗ್ ನಿಲ್ಲಿಸಿ') 
                    : (locale === 'en' ? 'Start Detection' : 'ಸ್ಕ್ಯಾನಿಂಗ್ ಪ್ರಾರಂಭಿಸಿ')}
                </button>

                {activeCam.source !== 'Webcam Feed' && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {locale === 'en' ? 'AI Scenario:' : 'ಎಐ ದೃಶ್ಯ:'}
                    </span>
                    <select
                      value={testScenario}
                      onChange={(e) => setTestScenario(e.target.value as any)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 focus:outline-none"
                    >
                      <option value="Elephant">{locale === 'en' ? 'Elephant Encroachment' : 'ಆನೆ ನುಸುಳುವಿಕೆ'}</option>
                      <option value="Human">{locale === 'en' ? 'Human Boundary Crossing' : 'ಮಾನವ ಅತಿಕ್ರಮಣ'}</option>
                      <option value="Deer">{locale === 'en' ? 'Deer Trail Pathing' : 'ಜಿಂಕೆ ಸಂಚಾರ'}</option>
                      <option value="Empty">{locale === 'en' ? 'Empty Forest Border' : 'ಖಾಲಿ ಅರಣ್ಯ ಗಡಿ'}</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="text-right flex items-center gap-3">
                <button
                  onClick={triggerMockAI}
                  className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/20 rounded-xl font-bold text-[10px] transition-all"
                  title="Simulate a new AI detection from this camera"
                >
                  ⚡ Test AI Prediction
                </button>
                <div className="text-right">
                  <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block leading-none">
                    {locale === 'en' ? 'Detection Status' : 'ಪತ್ತೆಯಾದ ಮಾಹಿತಿ'}
                  </span>
                  <span className={`text-xs font-black block mt-1 ${detectedClass ? 'text-red-500 animate-pulse' : 'text-slate-500'}`}>
                    {detectedClass 
                      ? (locale === 'en' ? `⚠️ ${detectedClass} Detected (${confidence}%)` : `⚠️ ${detectedClass === 'Elephant' ? 'ಆನೆ' : detectedClass === 'Human' ? 'ಮಾನವ' : 'ಪ್ರಾಣಿ'} ಪತ್ತೆಯಾಗಿದೆ (${confidence}%)`)
                      : (locale === 'en' ? '🔍 Scanning sector...' : '🔍 ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-200/40 dark:border-slate-800/40 shadow-premium flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm uppercase tracking-wider">
                🖥️ {locale === 'en' ? 'Connected CCTV Servers' : 'ಸಂಪರ್ಕಿತ ಸಿಸಿಟಿವಿಗಳು'}
              </h3>
              <button
                onClick={() => setShowAddCam(!showAddCam)}
                className="text-xs font-extrabold text-forest-650 dark:text-emerald-455 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{locale === 'en' ? 'Connect Camera' : 'ಕ್ಯಾಮೆರಾ ಜೋಡಿಸಿ'}</span>
              </button>
            </div>

            {showAddCam && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                onSubmit={handleAddCamera}
                className="p-4 bg-slate-50 dark:bg-slate-955 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl flex flex-col gap-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">{locale === 'en' ? 'Camera Name' : 'ಕ್ಯಾಮೆರಾ ಹೆಸರು'}</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Camera 3 - Border East"
                      value={newCamName}
                      onChange={(e) => setNewCamName(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-250 focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">{locale === 'en' ? 'Village / Zone' : 'ಗ್ರಾಮ / ವಲಯ'}</label>
                    <select
                      value={newCamVillage}
                      onChange={(e) => setNewCamVillage(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-250 focus:outline-none"
                    >
                      <option value="Kalkere">Kalkere / ಕಲ್ಕೆರೆ</option>
                      <option value="Ragihalli">Ragihalli / ರಾಗಿಹಳ್ಳಿ</option>
                      <option value="Bannerghatta">Bannerghatta / ಬನ್ನೇರುಘಟ್ಟ</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">{locale === 'en' ? 'Feed Source' : 'ಫೀಡ್ ಮೂಲ'}</label>
                    <select
                      value={newCamSource}
                      onChange={(e) => setNewCamSource(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-250 focus:outline-none"
                    >
                      <option value="Simulated Pathway">{locale === 'en' ? 'Simulated Pathway Preset' : 'ಸಿಮ್ಯುಲೇಟೆಡ್ ಗಾರ್ಡನ್'}</option>
                      <option value="Webcam Feed">{locale === 'en' ? 'Webcam / local server' : 'ವೆಬ್‌ಕ್ಯಾಮ್ / ಸರ್ವರ್'}</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end gap-2.5 mt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddCam(false)}
                    className="px-3.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-455 hover:bg-slate-100 dark:hover:bg-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-forest-700 hover:bg-forest-600 text-white text-xs font-bold rounded-xl shadow-sm"
                  >
                    Connect
                  </button>
                </div>
              </motion.form>
            )}

            <div className="flex flex-col gap-2">
              {cameras.map(c => {
                const isActive = c.id === selectedCamId;
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCamId(c.id)}
                    className={`flex justify-between items-center p-3 rounded-2xl cursor-pointer border transition-all ${
                      isActive 
                        ? 'bg-forest-50/50 border-forest-200 dark:bg-emerald-950/10 dark:border-emerald-900/60'
                        : 'bg-slate-50 dark:bg-slate-955 border-slate-200/40 dark:border-slate-800/40 hover:bg-slate-100/60 dark:hover:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Camera className={`w-4 h-4 ${isActive ? 'text-forest-650 dark:text-emerald-400' : 'text-slate-400'}`} />
                      <div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-250 block">{c.name}</span>
                        <span className="text-[9px] text-slate-455 font-bold block mt-0.5 uppercase">
                          📍 {c.village} • Source: {c.source === 'Webcam Feed' ? 'Webcam Stream' : 'Simulated AI Trail'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {c.status}
                      </span>
                      {cameras.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCamera(c.id);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-900"
                          title="Remove Server"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Pending AI Review, Registered Alert Users & Sent Alert History */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* 1. PENDING AI CAMERA DETECTIONS (Requires Guard Approval) */}
          <div className="bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-200/40 dark:border-slate-800/40 shadow-premium flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm uppercase tracking-wider">
                📥 {locale === 'en' ? 'Pending AI Detections' : 'ಬಾಕಿ ಉಳಿದ ಎಐ ಎಚ್ಚರಿಕೆಗಳು'}
              </h3>
              <span className="bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded text-[10px] font-bold animate-pulse">
                {pendingDetections.length} Review
              </span>
            </div>

            {pendingDetections.length === 0 ? (
              <div className="p-6 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-200/20 dark:border-slate-800/50 text-center">
                <span className="text-2xl">🛡️</span>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-2">
                  {locale === 'en' ? 'No pending camera detections' : 'ಯಾವುದೇ ಬಾಕಿ ಎಐ ವರದಿಗಳಿಲ್ಲ'}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {locale === 'en' ? 'Live feeds scanning sectors normally.' : 'ಕ್ಯಾಮೆರಾಗಳು ನಾರ್ಮಲ್ ಆಗಿ ಸ್ಕ್ಯಾನ್ ಮಾಡುತ್ತಿವೆ.'}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 max-h-[220px] overflow-y-auto pr-1 no-scrollbar">
                {pendingDetections.map(det => (
                  <div key={det.id} className="p-3 bg-[#FAF6EE] dark:bg-slate-955 border border-amber-500/20 rounded-2xl flex flex-col gap-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-extrabold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded">
                        🤖 AI {det.prediction.toUpperCase()} ({det.confidence}%)
                      </span>
                      <span className="text-[9px] text-slate-400 font-bold">{det.time}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-black text-slate-850 dark:text-slate-200 block">📍 {det.camera}</span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5 italic truncate">{locale === 'en' ? det.msgEn : det.msgKn}</span>
                    </div>
                    <div className="flex gap-2 border-t border-slate-200/40 dark:border-slate-800/30 pt-2">
                      <button
                        onClick={() => handleApproveDetection(det)}
                        className="flex-1 bg-emerald-650 hover:bg-emerald-600 text-white rounded-xl py-1.5 font-bold text-[10px] transition-all flex items-center justify-center gap-1 shadow-sm animate-pulse"
                      >
                        Approve & Send SMS
                      </button>
                      <button
                        onClick={() => handleDismissDetection(det)}
                        className="px-2.5 py-1.5 border border-slate-250 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-xl font-bold text-[10px] hover:bg-slate-100 dark:hover:bg-slate-900"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. Registered Alert Users */}
          <div className="bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-200/40 dark:border-slate-800/40 shadow-premium flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm uppercase tracking-wider">
                👥 {locale === 'en' ? 'Registered Alert Users' : 'ನೋಂದಾಯಿತ ಬಳಕೆದಾರರು'}
              </h3>
              <button
                onClick={() => setShowAddUser(!showAddUser)}
                className="text-xs font-extrabold text-forest-650 dark:text-emerald-455 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{locale === 'en' ? 'Add User' : 'ಬಳಕೆದಾರರನ್ನು ಸೇರಿಸಿ'}</span>
              </button>
            </div>

            {showAddUser && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                onSubmit={handleAddUser}
                className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-800/40 rounded-2xl flex flex-col gap-3"
              >
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">{locale === 'en' ? 'Name' : 'ಹೆಸರು'}</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kempanna"
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-250 focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">{locale === 'en' ? 'Phone Number' : 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ'}</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +91 98765 43210"
                      value={newUserPhone}
                      onChange={(e) => setNewUserPhone(e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-250 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">{locale === 'en' ? 'Language' : 'ಭಾಷೆ'}</label>
                      <select
                        value={newUserLang}
                        onChange={(e) => setNewUserLang(e.target.value as any)}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-250 focus:outline-none"
                      >
                        <option value="en">English / ಇಂಗ್ಲಿಷ್</option>
                        <option value="kn">ಕನ್ನಡ / Kannada</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase">{locale === 'en' ? 'Village' : 'ಗ್ರಾಮ'}</label>
                      <select
                        value={newUserVillage}
                        onChange={(e) => setNewUserVillage(e.target.value)}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-250 focus:outline-none"
                      >
                        <option value="Kalkere">Kalkere</option>
                        <option value="Ragihalli">Ragihalli</option>
                        <option value="Bannerghatta">Bannerghatta</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-2.5 mt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddUser(false)}
                    className="px-3.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-500 dark:text-slate-455 hover:bg-slate-100 dark:hover:bg-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-forest-700 hover:bg-forest-600 text-white text-xs font-bold rounded-xl shadow-sm"
                  >
                    Register
                  </button>
                </div>
              </motion.form>
            )}

            <div className="max-h-[180px] overflow-y-auto pr-1 flex flex-col gap-2 no-scrollbar">
              {registeredUsers.map(u => (
                <div key={u.id} className="flex justify-between items-center p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/30 dark:border-slate-800/30 rounded-xl">
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">{u.name}</span>
                    <span className="text-[9px] text-slate-450 block font-semibold mt-0.5">
                      📞 {u.phone} • 📍 {u.village} • Lang: <span className="uppercase text-forest-650 dark:text-emerald-400 font-extrabold">{u.language}</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" title="SMS Alert Enabled" />
                    <span className="text-[8px] font-black text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded uppercase">
                      active
                    </span>
                    <button
                      onClick={() => handleDeleteUser(u.id)}
                      className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-slate-150 dark:hover:bg-slate-900"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Bilingual SMS Alert Log */}
          <div className="bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-200/40 dark:border-slate-800/40 shadow-premium flex flex-col gap-4 flex-grow">
            <h3 className="font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2 text-sm uppercase tracking-wider">
              🚨 {locale === 'en' ? 'Bilingual SMS Alert Log' : 'ದ್ವಿಭಾಷಾ ಎಸ್‌ಎಂಎಸ್ ದಾಖಲೆಗಳು'}
            </h3>

            <div className="max-h-[220px] overflow-y-auto pr-1 flex flex-col gap-3.5 no-scrollbar">
              {smsLogs.map(log => (
                <div key={log.id} className="p-3 bg-[#FAF6EE] dark:bg-[#07100B]/50 border border-[#E4DDD0] dark:border-emerald-950/60 rounded-2xl flex flex-col gap-2">
                  <div className="flex justify-between items-center border-b border-slate-200/40 dark:border-slate-800/50 pb-1.5">
                    <span className="text-[9px] font-extrabold text-red-500 uppercase bg-red-500/5 border border-red-500/10 px-2 py-0.5 rounded">
                      ⚡ {log.prediction.toUpperCase()} ALERT
                    </span>
                    <span className="text-[9px] text-slate-400 font-bold">
                      {log.time} • {log.camera.split(' - ')[0]}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-700 dark:text-slate-300 leading-normal border-b border-slate-200/20 dark:border-slate-800/20 pb-1.5">
                    <span className="font-black text-[9px] uppercase tracking-wider text-slate-400 block mb-0.5">EN SMS</span>
                    {log.messageEn}
                  </div>
                  <div className="text-[11px] text-[#2E5A44] dark:text-emerald-400 leading-normal">
                    <span className="font-black text-[9px] uppercase tracking-wider text-[#3E5C4E] dark:text-[#A6BEB2] block mb-0.5">KN SMS / ಕನ್ನಡ</span>
                    {log.messageKn}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ForestGuardDashboard: React.FC = () => {
  const { locale, alerts, triggerSOS } = useApp();
  const { profile } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'queue' | 'cctv'>('queue');
  const [localAlerts, setLocalAlerts] = useState<Alert[]>([]);
  const [activePatrols, setActivePatrols] = useState([
    { id: 1, name: 'Patrol Team Alpha', location: 'Kalkere Outer Forest Border', status: 'On Patrol' },
    { id: 2, name: 'RO Ramanatha', location: 'Ragihalli Central Sector', status: 'Monitoring' },
    { id: 3, name: 'Patrol Team Beta', location: 'Bannerghatta Range Office', status: 'On Standby' }
  ]);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    setLocalAlerts(alerts);
  }, [alerts]);

  const verifyAlert = (id: string) => {
    setLocalAlerts(prev =>
      prev.map(a => (a.id === id ? { ...a, status: 'verified' } : a))
    );
    const item = localAlerts.find(a => a.id === id);
    setSuccessMsg(`Incident verified! Automated warning broadcasted to ${item?.villageName || 'local'} farmers.`);
    setTimeout(() => setSuccessMsg(''), 4500);
  };

  const dismissAlert = (id: string) => {
    setLocalAlerts(prev => prev.filter(a => a.id !== id));
  };

  const unverifiedQueue = localAlerts.filter(a => a.status === 'unverified');

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-6 select-none text-left"
    >
      {/* 1. Header greeting */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-[28px] p-5 shadow-premium border border-slate-200/40 dark:border-slate-800/40">
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />
            <span>KFD Sector Radio Active • {profile?.village}</span>
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-1">
            {locale === 'en' ? `Welcome, Ranger ${profile?.name}` : `ರೇಂಜರ್ ಸ್ವಾಗತ, ${profile?.kannadaName}`}
          </h2>
        </div>
        <span className="bg-red-500/10 border border-red-500/20 text-red-500 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider animate-pulse">
          Forest Guard
        </span>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-4 border-b border-slate-200/60 dark:border-slate-800/80 pb-1 mt-1">
        <button
          onClick={() => setActiveTab('queue')}
          className={`pb-2 text-xs md:text-sm font-extrabold tracking-wider transition-all border-b-2 px-2 uppercase ${
            activeTab === 'queue'
              ? 'border-forest-650 dark:border-emerald-500 text-forest-750 dark:text-emerald-400'
              : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-655'
          }`}
        >
          {locale === 'en' ? 'Incident Center' : 'ಘಟನೆ ನಿಯಂತ್ರಣ ಕೇಂದ್ರ'}
        </button>
        <button
          onClick={() => setActiveTab('cctv')}
          className={`pb-2 text-xs md:text-sm font-extrabold tracking-wider transition-all border-b-2 px-2 uppercase ${
            activeTab === 'cctv'
              ? 'border-forest-650 dark:border-emerald-500 text-forest-750 dark:text-emerald-400'
              : 'border-transparent text-slate-400 dark:text-slate-500 hover:text-slate-655'
          }`}
        >
          {locale === 'en' ? 'CCTV AI Monitor' : 'ಸಿಸಿಟಿವಿ ಎಐ ಕಣ್ಗಾವಲು'}
        </button>
      </div>

      {/* Toast Feedback banner */}
      {successMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-500 text-white rounded-2xl p-4 font-bold text-xs flex items-center gap-2 border border-emerald-600 shadow-md"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMsg}</span>
        </motion.div>
      )}

      {activeTab === 'queue' ? (
        <>
          {/* 2. Interactive Sighting Verification Queue */}
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-extrabold text-slate-500 uppercase tracking-wider">
                {locale === 'en' ? 'Community Spotting Verification Queue' : 'ಸಮುದಾಯ ವರದಿ ಪರಿಶೀಲನಾ ಸರತಿ'}
              </h3>
              <span className="bg-slate-250 dark:bg-slate-800 text-slate-600 dark:text-slate-450 px-2 py-0.5 rounded text-[10px] font-bold">
                {unverifiedQueue.length} Pending
              </span>
            </div>

            {unverifiedQueue.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-[28px] p-8 border border-slate-200/40 dark:border-slate-800/40 shadow-sm text-center">
                <ShieldCheck className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <h4 className="font-bold text-slate-700 dark:text-slate-300">
                  {locale === 'en' ? 'No pending sightings to verify' : 'ಪರಿಶೀಲಿಸಲು ಯಾವುದೇ ಬಾಕಿ ವರದಿಗಳಿಲ್ಲ'}
                </h4>
                <p className="text-xs text-slate-450 mt-1">All incoming alerts have been validated or cleared.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <AnimatePresence initial={false}>
                  {unverifiedQueue.map(alert => (
                    <motion.div
                      key={alert.id}
                      initial={{ opacity: 0, y: -20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 15, scale: 0.95 }}
                      transition={{ duration: 0.4, ease: 'easeOut' }}
                      layout
                      className="bg-white dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-[24px] p-5 shadow-sm flex flex-col justify-between gap-4"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex gap-3">
                          <span className="text-3xl mt-1">🐘</span>
                          <div>
                            <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                              {alert.count} Elephants spotted at {alert.villageName}
                            </h4>
                            <p className="text-[11px] text-slate-455 font-bold uppercase tracking-wider mt-0.5">
                              Reporter: {alert.reporterName} • Spotting: {alert.activity}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 italic">
                              "{alert.description || 'No description provided.'}"
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">
                          {new Date(alert.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 border-t border-slate-100 dark:border-slate-800/50 pt-3">
                        <button
                          onClick={() => verifyAlert(alert.id)}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-2 font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Verify Alert & Broadcast</span>
                        </button>
                        <button
                          onClick={() => dismissAlert(alert.id)}
                          className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-xl font-bold text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          Dismiss
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* 3. Patrol Logs & Operations Dispatch Control */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Card: Active patrols log */}
            <div className="bg-white dark:bg-slate-900 rounded-[28px] p-6 border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col gap-4">
              <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                🚨 Active Patrol Dispatch
              </h3>
              <div className="flex flex-col gap-3">
                {activePatrols.map(p => (
                  <div key={p.id} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/20 dark:border-slate-800/50">
                    <div>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">{p.name}</span>
                      <span className="text-[9px] text-slate-400 font-semibold block mt-0.5">📍 {p.location}</span>
                    </div>
                    <span className="text-[9px] font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded">
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Card: Rapid Dispatch Call trigger */}
            <div className="bg-white dark:bg-slate-900 rounded-[28px] p-6 border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between gap-6">
              <div>
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-2">
                  📢 Immediate Siren Dispatch
                </h3>
                <p className="text-xs text-slate-450 leading-relaxed">
                  If an emergency wild animal intrusion occurs inside local village residential areas, click to trigger a local sirens SOS alarm.
                </p>
              </div>
              <button
                onClick={triggerSOS}
                className="w-full bg-red-650 hover:bg-red-500 text-white font-extrabold py-3 rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-red-500/10 border border-red-700 active:scale-95 transition-all"
              >
                <ShieldAlert className="w-4 h-4 animate-ping" />
                <span>TRIGGER REGIONAL SOS SIREN</span>
              </button>
            </div>

          </div>
        </>
      ) : (
        <CCTVPanel />
      )}
    </motion.div>
  );
};

// 4. ADMINISTRATOR COMMAND CENTER
// ----------------------------------------------------
const AdminCommandCenter: React.FC = () => {
  const { locale, alerts } = useApp();
  const { user, profile, updateRole } = useAuth();
  
  // Custom logging states for visual execution telemetry logs
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString()}] Engine: Listening on webhook endpoint /v1/alerts/trigger`,
    `[${new Date().toLocaleTimeString()}] Engine: SMS dispatch pipeline active and authenticated`,
    `[${new Date().toLocaleTimeString()}] Supabase: Connection pool verified (100% health)`
  ]);
  const logContainerRef = useRef<HTMLDivElement>(null);

  // Seed mock user lists to allow on-the-fly dashboard swaps
  const [demoUsers, setDemoUsers] = useState([
    { name: 'Ravi Prasad', email: 'farmer@samanvaya.in', role: 'Farmer' as UserRole, desc: 'Crop Protection & Alarms' },
    { name: 'Sujatha Gowda', email: 'villager@samanvaya.in', role: 'Villager' as UserRole, desc: 'General Community & Dials' },
    { name: 'RO Ramanatha', email: 'guard@samanvaya.in', role: 'Forest Guard' as UserRole, desc: 'Incident Verification & Patrols' },
    { name: 'Your Session', email: user?.email || 'admin@samanvaya.in', role: 'Administrator' as UserRole, desc: 'Command Telemetry & Overrides' }
  ]);

  // Simulate scrolling telemetry logs
  useEffect(() => {
    const messages = [
      'Engine: Received SMS webhook request from dispatch queue...',
      'AI: Initiating animal detection check on file attachment...',
      'AI: Signature matched. Elephant count: 3. Confidence score: 98%.',
      'Engine: Running geo-coordinate buffer query (3km radius)...',
      'Engine: Match complete: 142 mobile registered numbers in Kalkere village.',
      'Telecom: Broadcasting warnings via SMS gateway pool Alpha...',
      'Engine: Delivery reports verified. Dispatch latency: 1.4 seconds.',
      'Supabase: Writing incident record to table public.alerts...',
      'System: Telemetry heartbeat checked. Normal loads.',
    ];

    const timer = setInterval(() => {
      const msg = `[${new Date().toLocaleTimeString()}] ${messages[Math.floor(Math.random() * messages.length)]}`;
      setTelemetryLogs(prev => [...prev.slice(-15), msg]);
    }, 4500);

    return () => clearInterval(timer);
  }, []);

  // Auto-scroll logs terminal
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [telemetryLogs]);

  const handleRoleSelect = async (newRole: UserRole) => {
    // Invoke AuthContext update role
    await updateRole(newRole);
    // Update local table view
    setDemoUsers(prev =>
      prev.map(u => (u.email === user?.email ? { ...u, role: newRole } : u))
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-6 select-none text-left"
    >
      {/* 1. Greeting header */}
      <div className="flex items-center justify-between bg-white dark:bg-slate-900 rounded-[28px] p-5 shadow-premium border border-slate-200/40 dark:border-slate-800/40">
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
            <Settings className="w-3.5 h-3.5 text-emerald-500 animate-spin" />
            <span>Unified Command Console</span>
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-800 dark:text-slate-100 mt-1">
            {locale === 'en' ? `Admin: ${profile?.name}` : `ನಿರ್ವಾಹಕರು: ${profile?.kannadaName}`}
          </h2>
        </div>
        <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
          Admin Console
        </span>
      </div>

      {/* 2. DEMO SWAP PANEL: INTERACTIVE ROLE MANAGER */}
      <div className="bg-white dark:bg-slate-900 rounded-[28px] p-6 border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col gap-4">
        <div>
          <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1">
            <span>🛠️ Demo Controller: Change Dashboard Views on the Fly</span>
          </h3>
          <p className="text-xs text-slate-450 mt-1 leading-relaxed">
            As an Administrator, you can dynamically change your session role to Farmer, Villager, or Forest Guard using the dropdown below. The page will immediately update to present their custom specialized dashboard view!
          </p>
        </div>

        {/* User Roles lists */}
        <div className="flex flex-col gap-3.5 mt-2">
          {demoUsers.map((demoUser, idx) => {
            const isMe = demoUser.email === user?.email;
            return (
              <div key={idx} className={`p-4 rounded-2xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all duration-350 ${
                isMe ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-slate-200/10 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-950/30'
              }`}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200">{demoUser.name}</span>
                    {isMe && <span className="bg-emerald-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded">Active Session</span>}
                  </div>
                  <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">{demoUser.email} • {demoUser.desc}</span>
                </div>

                {isMe ? (
                  /* Trigger role change dropdown for the active user session */
                  <select
                    value={demoUser.role}
                    onChange={(e) => handleRoleSelect(e.target.value as UserRole)}
                    className="bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-forest-500 transition-all appearance-none cursor-pointer pr-8 relative"
                    style={{ backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`, backgroundPosition: 'right 8px center', backgroundSize: '16px', backgroundRepeat: 'no-repeat' }}
                  >
                    <option value="Administrator">Administrator Dashboard</option>
                    <option value="Farmer">Farmer Dashboard</option>
                    <option value="Forest Guard">Forest Guard Dashboard</option>
                    <option value="Villager">Villager Dashboard</option>
                  </select>
                ) : (
                  <span className="px-3 py-1.5 bg-slate-200/50 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 rounded-xl text-xs font-bold">
                    {demoUser.role}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. DISPATCH TELEMETRY & DB MONITOR GRAPH */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: scrolling logs terminal */}
        <div className="lg:col-span-8 bg-slate-950 rounded-[28px] p-5 border border-slate-850 shadow-lg flex flex-col gap-3 max-h-[300px]">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-indigo-400 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-indigo-500" />
              <span>Dispatch Webhook Stream Telemetry</span>
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>

          <div 
            ref={logContainerRef}
            className="flex-grow overflow-y-auto no-scrollbar font-mono text-[9px] md:text-[10px] text-slate-400 flex flex-col gap-2 p-3 bg-slate-900/60 rounded-xl border border-slate-850 leading-relaxed text-left h-[200px]"
          >
            {telemetryLogs.map((log, index) => (
              <div key={index} className="truncate">
                <span className="text-slate-600 font-bold">{">>> "}</span>
                <span>{log}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: SVG Automation Rates chart */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-[28px] p-5 border border-slate-200/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between gap-4">
          <div>
            <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              📈 Alert Automation Rate
            </h4>
            <span className="text-[10px] text-slate-450 block mt-0.5">Average dispatch latency: 1.4s</span>
          </div>

          {/* Simple Vector telemetry chart */}
          <div className="h-28 w-full flex items-end">
            <svg className="w-full h-full" viewBox="0 0 100 50">
              {/* Grid lines */}
              <line x1="0" y1="10" x2="100" y2="10" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-slate-800/40" />
              <line x1="0" y1="30" x2="100" y2="30" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-slate-800/40" />
              
              {/* Trend path */}
              <path
                d="M 0 45 Q 20 38 40 20 T 80 12 T 100 5 L 100 50 L 0 50 Z"
                fill="url(#grad)"
                stroke="#10b981"
                strokeWidth="1.5"
              />
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          
          <div className="flex justify-between text-[8px] font-bold text-slate-400">
            <span>08:00 AM</span>
            <span>Now</span>
          </div>
        </div>

      </div>

    </motion.div>
  );
};
