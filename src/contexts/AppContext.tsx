import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Alert, Village, Volunteer, UserProfile, CommunityMessage, Severity, ElephantActivity, ElephantDirection, EmergencyContact, ElephantReport } from '../types';
import { mockAlerts, mockVillages, mockVolunteers, mockUserProfile, mockCommunityMessages, translations, mockEmergencyContacts } from '../services/mockData';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';

type Locale = 'en' | 'kn';
type FontScale = 'normal' | 'large';

interface AppContextType {
  // Localization
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
  
  // Theme
  darkMode: boolean;
  toggleDarkMode: () => void;
  
  // Accessibility
  fontScale: FontScale;
  toggleFontScale: () => void;
  highContrast: boolean;
  toggleHighContrast: () => void;
  
  // App Data State
  alerts: Alert[];
  villages: Village[];
  volunteers: Volunteer[];
  userProfile: UserProfile;
  communityMessages: CommunityMessage[];
  emergencyContacts: EmergencyContact[];
  elephantReports: ElephantReport[];
  isLoading: boolean;
  error: string | null;
  realtimeConnected: boolean;
  
  // Actions
  reportElephant: (data: {
    count: number;
    activity: ElephantActivity;
    direction: ElephantDirection;
    villageName: string;
    description: string;
    hasAudio: boolean;
    photoUrl?: string;
  }) => Promise<void>;
  triggerSOS: () => void;
  addCommunityMessage: (content: string) => void;
  likeCommunityMessage: (id: string) => void;
  
  // Current user village context
  currentUserVillage: Village;
  setCurrentUserVillage: (name: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>('en');
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [fontScale, setFontScale] = useState<FontScale>('normal');
  const [highContrast, setHighContrast] = useState<boolean>(false);
  
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts);
  const [villages, setVillages] = useState<Village[]>(mockVillages);
  const [volunteers] = useState<Volunteer[]>(mockVolunteers);
  const [userProfile, setUserProfile] = useState<UserProfile>(mockUserProfile);
  const [communityMessages, setCommunityMessages] = useState<CommunityMessage[]>(mockCommunityMessages);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(mockEmergencyContacts);
  const [elephantReports, setElephantReports] = useState<ElephantReport[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [realtimeConnected, setRealtimeConnected] = useState<boolean>(false);
  
  const [currentVillageName, setCurrentVillageName] = useState<string>('Kalkere');

  // Load live database values from Supabase on mount
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setIsLoading(false);
      return;
    }

    const fetchSupabaseData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // 1. Fetch Villages
        const { data: vData, error: vErr } = await supabase
          .from('villages')
          .select('*')
          .order('name');
        if (vErr) throw vErr;
        if (vData && vData.length > 0) {
          const mapped = vData.map((v: any) => ({
            id: String(v.id),
            name: v.name,
            kannadaName: v.kannada_name || v.name,
            location: { lat: parseFloat(v.lat), lng: parseFloat(v.lng) },
            riskLevel: (v.risk_level || 'SAFE') as Severity,
            safetyScore: Number(v.safety_score || 95),
            elephantDistance: Number(v.elephant_distance || 99.0)
          }));
          setVillages(mapped);
        } else {
          setVillages(mockVillages);
        }

        // 2. Fetch Alerts
        const { data: aData, error: aErr } = await supabase
          .from('alerts')
          .select('*')
          .order('created_at', { ascending: false });
        if (aErr) throw aErr;
        if (aData && aData.length > 0) {
          const mapped = aData.map((a: any) => ({
            id: String(a.id),
            villageName: a.village_name,
            location: { lat: parseFloat(a.lat) || 12.7750, lng: parseFloat(a.lng) || 77.5850 },
            distance: Number(a.distance || 0.0),
            time: a.time || a.created_at || new Date().toISOString(),
            severity: (a.severity || 'CAUTION') as Severity,
            status: (a.status || 'unverified') as any,
            count: Number(a.count || 1),
            activity: (a.activity || 'Walking') as ElephantActivity,
            direction: (a.direction || 'North') as ElephantDirection,
            reporterName: a.reporter_name || 'System',
            description: a.description || '',
            shares: Number(a.shares || 0),
            hasAudio: Boolean(a.has_audio),
            photoUrl: a.photo_url
          }));
          setAlerts(mapped);
        } else {
          setAlerts([]);
        }

        // 3. Fetch Emergency Contacts
        const { data: ecData, error: ecErr } = await supabase
          .from('emergency_contacts')
          .select('*')
          .order('name');
        if (ecErr) throw ecErr;
        if (ecData && ecData.length > 0) {
          const mapped = ecData.map((ec: any) => ({
            id: String(ec.id),
            name: ec.name,
            kannadaName: ec.kannada_name || ec.name,
            role: ec.role,
            phone: ec.phone,
            icon: ec.icon || 'PhoneCall',
            color: ec.color || '#ef4444'
          }));
          setEmergencyContacts(mapped);
        } else {
          setEmergencyContacts(mockEmergencyContacts);
        }

        // 5. Fetch Raw Elephant Reports
        const { data: erData, error: erErr } = await supabase
          .from('elephant_reports')
          .select('*')
          .order('created_at', { ascending: false });
        if (erErr) throw erErr;
        if (erData) {
          const mapped = erData.map((er: any) => ({
            id: String(er.id),
            villageName: er.village_name,
            lat: parseFloat(er.lat) || 12.7750,
            lng: parseFloat(er.lng) || 77.5850,
            count: Number(er.count),
            activity: er.activity as ElephantActivity,
            direction: er.direction as ElephantDirection,
            description: er.description,
            reporterName: er.reporter_name,
            hasAudio: Boolean(er.has_audio),
            photoUrl: er.photo_url,
            createdAt: er.created_at || er.time || new Date().toISOString()
          }));
          setElephantReports(mapped);
        }
      } catch (err: any) {
        console.error('Supabase load failed:', err);
        setError(err.message || 'Failed to sync with live database.');
        // Fallback to high-fidelity mock data so the app doesn't crash
        setVillages(mockVillages);
        setAlerts(mockAlerts);
        setEmergencyContacts(mockEmergencyContacts);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSupabaseData();
  }, []);

  // Supabase Realtime Subscription Listener
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setRealtimeConnected(true);
      return;
    }

    const channel = supabase
      .channel('realtime_alerts_channel')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'alerts' },
        (payload: any) => {
          console.log('Realtime Sighting INSERT payload:', payload.new);
          const newAlert: Alert = {
            id: String(payload.new.id),
            villageName: payload.new.village_name,
            location: {
              lat: parseFloat(payload.new.lat) || 12.7750,
              lng: parseFloat(payload.new.lng) || 77.5850
            },
            distance: Number(payload.new.distance || 0.0),
            time: payload.new.time || payload.new.created_at || new Date().toISOString(),
            severity: (payload.new.severity || 'CAUTION') as Severity,
            status: (payload.new.status || 'unverified') as any,
            count: Number(payload.new.count || 1),
            activity: (payload.new.activity || 'Walking') as ElephantActivity,
            direction: (payload.new.direction || 'North') as ElephantDirection,
            reporterName: payload.new.reporter_name || 'System',
            description: payload.new.description || '',
            shares: Number(payload.new.shares || 0),
            hasAudio: Boolean(payload.new.has_audio),
            photoUrl: payload.new.photo_url
          };

          setAlerts(prev => {
            // Prevent duplicate records if local reportElephant inserted it already
            if (prev.some(a => a.id === newAlert.id)) return prev;
            return [newAlert, ...prev];
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'alerts' },
        (payload: any) => {
          console.log('Realtime Sighting UPDATE payload:', payload.new);
          setAlerts(prev => {
            const index = prev.findIndex(a => a.id === String(payload.new.id));
            if (index === -1) return prev;
            const updated = [...prev];
            updated[index] = {
              ...updated[index],
              status: payload.new.status,
              severity: payload.new.severity,
              count: Number(payload.new.count),
              description: payload.new.description,
              direction: payload.new.direction,
              activity: payload.new.activity
            };
            return updated;
          });
        }
      )
      .subscribe((status: string) => {
        console.log('Supabase Realtime status transition:', status);
        if (status === 'SUBSCRIBED') {
          setRealtimeConnected(true);
        } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
          setRealtimeConnected(false);
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Reactive Risk Recalculator whenever alerts state is updated
  useEffect(() => {
    if (alerts.length > 0) {
      recalculateVillageRisks(alerts);
    }
  }, [alerts]);

  // Translation helper
  const t = (key: string): string => {
    const dict = translations[locale];
    return (dict as any)[key] || key;
  };

  // Switch HTML classes for Dark Mode & Accessibility
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (highContrast) {
      root.classList.add('contrast-high');
    } else {
      root.classList.remove('contrast-high');
    }
  }, [highContrast]);

  const toggleDarkMode = () => setDarkMode(!darkMode);
  const toggleFontScale = () => setFontScale(prev => prev === 'normal' ? 'large' : 'normal');
  const toggleHighContrast = () => setHighContrast(!highContrast);
  
  const setLocale = (l: Locale) => setLocaleState(l);

  // Find active village data
  const currentUserVillage = villages.find(v => v.name === currentVillageName) || villages[0];

  const setCurrentUserVillage = (name: string) => {
    setCurrentVillageName(name);
    // Update user profile location
    setUserProfile(prev => ({
      ...prev,
      village: name
    }));
  };

  // Re-calculate village danger levels based on latest alerts
  const recalculateVillageRisks = (currentAlerts: Alert[]) => {
    setVillages(prevVillages => {
      return prevVillages.map(village => {
        // Find recent active alerts in this village (e.g., within 3 hours, unverified/verified status)
        const villageAlerts = currentAlerts.filter(
          a => a.villageName === village.name && a.status !== 'resolved'
        );
        
        if (villageAlerts.length === 0) {
          return {
            ...village,
            riskLevel: 'SAFE' as Severity,
            safetyScore: 95,
            elephantDistance: 99.0 // No elephant nearby
          };
        }

        // Determine highest severity
        let highestSeverity = 'SAFE' as Severity;
        let minDistance = 99.0;
        
        villageAlerts.forEach(a => {
          if (a.severity === 'DANGER') highestSeverity = 'DANGER';
          else if (a.severity === 'CAUTION' && highestSeverity !== 'DANGER') highestSeverity = 'CAUTION';
          
          if (a.distance < minDistance) {
            minDistance = a.distance;
          }
        });

        // Set safety score based on risk
        let safetyScore = 95;
        if (highestSeverity === 'DANGER') {
          safetyScore = Math.max(10, Math.floor(40 - minDistance * 10));
        } else if (highestSeverity === 'CAUTION') {
          safetyScore = Math.max(45, Math.floor(80 - minDistance * 10));
        }

        return {
          ...village,
          riskLevel: highestSeverity,
          safetyScore,
          elephantDistance: minDistance
        };
      });
    });
  };

  // Report Elephant Spotting Action
  const reportElephant = async (data: {
    count: number;
    activity: ElephantActivity;
    direction: ElephantDirection;
    villageName: string;
    description: string;
    hasAudio: boolean;
    photoUrl?: string;
  }) => {
    // Generate new local alert parameters
    const latOffset = (villages.find(v => v.name === data.villageName)?.location.lat || 12.75) + (Math.random() - 0.5) * 0.005;
    const lngOffset = (villages.find(v => v.name === data.villageName)?.location.lng || 77.58) + (Math.random() - 0.5) * 0.005;
    const dist = parseFloat((0.2 + Math.random() * 0.8).toFixed(1));
    const sev = data.activity === 'Near crops' || data.activity === 'Near village' ? 'DANGER' : 'CAUTION';
    const desc = data.description || `Spotted ${data.count} elephant(s) showing ${data.activity} activity, moving ${data.direction}.`;

    const newPoints = userProfile.points + 25;
    const newReportsCount = userProfile.reportsSubmitted + 1;
    const newLevel = Math.floor(newPoints / 100) + 1;
    const updatedBadges = userProfile.badges.map(b => {
      if (!b.unlocked && newPoints >= b.pointsRequired) {
        return { ...b, unlocked: true, unlockedDate: new Date().toISOString().split('T')[0] };
      }
      return b;
    });

    setUserProfile(prev => ({
      ...prev,
      points: newPoints,
      reportsSubmitted: newReportsCount,
      level: newLevel,
      badges: updatedBadges,
      trustScore: Math.min(100, prev.trustScore + 1)
    }));

    if (isSupabaseConfigured) {
      try {
        // 1. Insert into elephant_reports ONLY
        await supabase.from('elephant_reports').insert({
          village_name: data.villageName,
          lat: latOffset,
          lng: lngOffset,
          count: data.count,
          activity: data.activity,
          direction: data.direction,
          description: desc,
          reporter_name: userProfile.name,
          has_audio: data.hasAudio,
          photo_url: data.photoUrl
        });

        // 2. Update User stats in DB
        await supabase
          .from('users')
          .update({
            points: newPoints,
            reports_submitted: newReportsCount,
            level: newLevel,
            trust_score: Math.min(100, userProfile.trustScore + 1)
          })
          .eq('name', userProfile.name);

      } catch (err) {
        console.error('Supabase write error during report submission:', err);
        throw err;
      }
    } else {
      // OFFLINE FALLBACK MODE: Instantly generate local alert warning card
      const newAlert: Alert = {
        id: `alert-${Date.now()}`,
        villageName: data.villageName,
        location: { lat: latOffset, lng: lngOffset },
        distance: dist,
        time: new Date().toISOString(),
        severity: sev,
        status: 'unverified',
        count: data.count,
        activity: data.activity,
        direction: data.direction,
        reporterName: userProfile.name,
        description: desc,
        shares: 0,
        hasAudio: data.hasAudio,
        audioDuration: data.hasAudio ? 8 : undefined,
        photoUrl: data.photoUrl
      };

      setAlerts(prev => [newAlert, ...prev]);
    }
  };

  // SOS Trigger
  const triggerSOS = async () => {
    // Send immediate SOS alert
    const sosAlert: Alert = {
      id: `sos-${Date.now()}`,
      villageName: currentVillageName,
      location: {
        lat: currentUserVillage.location.lat,
        lng: currentUserVillage.location.lng
      },
      distance: 0.0,
      time: new Date().toISOString(),
      severity: 'DANGER',
      status: 'verified', // SOS is auto-elevated as high priority
      count: 1, // SOS trigger defaults to emergency
      activity: 'Near village',
      direction: 'North',
      reporterName: `SOS - ${userProfile.name}`,
      description: `EMERGENCY SOS TRIGGERED by ${userProfile.name}. Elephant active inside residential/farm boundary. Urgent response needed!`,
      shares: 100
    };

    setAlerts(prev => [sosAlert, ...prev]);

    // Update community discussion about SOS
    const newMsg: CommunityMessage = {
      id: `msg-sos-${Date.now()}`,
      userName: 'Samanvaya System 🚨',
      userVillage: currentVillageName,
      content: `Emergency SOS triggered by ${userProfile.name} in ${currentVillageName}. Forest Department Patrol has been dispatched to coordinate.`,
      time: 'Just now',
      likes: 0
    };
    setCommunityMessages([newMsg, ...communityMessages]);

    // Send SOS to Supabase
    if (isSupabaseConfigured) {
      try {
        await supabase.from('alerts').insert({
          village_name: currentVillageName,
          lat: currentUserVillage.location.lat,
          lng: currentUserVillage.location.lng,
          distance: 0.0,
          severity: 'DANGER',
          status: 'verified',
          count: 1,
          activity: 'Near village',
          direction: 'North',
          reporter_name: `SOS - ${userProfile.name}`,
          description: `EMERGENCY SOS TRIGGERED by ${userProfile.name}. Elephant active inside residential/farm boundary. Urgent response needed!`
        });
      } catch (err) {
        console.error('Supabase write error during SOS dispatch:', err);
      }
    }
  };

  // Add Discussion Message
  const addCommunityMessage = (content: string) => {
    const newMessage: CommunityMessage = {
      id: `msg-${Date.now()}`,
      userName: userProfile.name,
      userVillage: currentVillageName,
      content,
      time: 'Just now',
      likes: 0
    };
    setCommunityMessages([newMessage, ...communityMessages]);
  };

  // Like Message
  const likeCommunityMessage = (id: string) => {
    setCommunityMessages(prev =>
      prev.map(m => {
        if (m.id === id) {
          const isLiked = !m.isLikedByUser;
          return {
            ...m,
            likes: isLiked ? m.likes + 1 : m.likes - 1,
            isLikedByUser: isLiked
          };
        }
        return m;
      })
    );
  };

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
        t,
        darkMode,
        toggleDarkMode,
        fontScale,
        toggleFontScale,
        highContrast,
        toggleHighContrast,
        alerts,
        villages,
        volunteers,
        userProfile,
        communityMessages,
        emergencyContacts,
        elephantReports,
        isLoading,
        error,
        realtimeConnected,
        reportElephant,
        triggerSOS,
        addCommunityMessage,
        likeCommunityMessage,
        currentUserVillage,
        setCurrentUserVillage
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
