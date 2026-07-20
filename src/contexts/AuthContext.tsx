import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import type { UserProfile } from '../types';

export type UserRole = 'Farmer' | 'Villager' | 'Forest Guard' | 'Administrator';

interface AuthUser {
  id: string;
  email: string;
}

interface AuthContextType {
  user: AuthUser | null;
  profile: UserProfile | null;
  role: UserRole | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  demoLogin: (email: string) => Promise<void>;
  signUp: (email: string, password: string, additionalData: {
    name: string;
    kannadaName: string;
    phone: string;
    village: string;
    role: UserRole;
  }) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  updateRole: (newRole: UserRole) => Promise<void>; // Administrator utility
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Pre-seeded mock users for offline demonstration
const MOCK_ACCOUNTS = [
  { email: 'farmer@samanvaya.in', password: 'password123', name: 'Ravi Prasad', kannadaName: 'ರವಿ ಪ್ರಸಾದ್', phone: '+91 98450 98765', village: 'Kalkere', role: 'Farmer' as UserRole },
  { email: 'villager@samanvaya.in', password: 'password123', name: 'Sujatha Gowda', kannadaName: 'ಸುಜಾತಾ ಗೌಡ', phone: '+91 94480 12345', village: 'Ragihalli', role: 'Villager' as UserRole },
  { email: 'guard@samanvaya.in', password: 'password123', name: 'Range Officer Ramanatha', kannadaName: 'ವಲಯ ಅಧಿಕಾರಿ ರಾಮನಾಥ್', phone: '+91 98800 54321', village: 'Bannerghatta', role: 'Forest Guard' as UserRole },
  { email: 'admin@samanvaya.in', password: 'password123', name: 'KFD Admin Control', kannadaName: 'ಕರ್ನಾಟಕ ಅರಣ್ಯ ಇಲಾಖೆ ನಿರ್ವಾಹಕರು', phone: '+91 80 2296 6123', village: 'Kalkere', role: 'Administrator' as UserRole }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize offline users in LocalStorage if not present
  useEffect(() => {
    if (!isSupabaseConfigured) {
      const storedUsers = localStorage.getItem('wildalert_mock_users');
      if (!storedUsers) {
        localStorage.setItem('wildalert_mock_users', JSON.stringify(MOCK_ACCOUNTS));
      }
    }
  }, []);

  // Fetch public user profile from DB (or LocalStorage)
  const fetchProfile = async (userId: string, email: string) => {
    if (isSupabaseConfigured) {
      try {
        const { data, error: fetchErr } = await supabase
          .from('users')
          .select('*')
          .eq('id', userId)
          .maybeSingle();

        if (fetchErr) throw fetchErr;

        if (data) {
          const userProfile: UserProfile = {
            name: data.name || data.email?.split('@')[0] || 'User',
            kannadaName: data.kannada_name || data.name || 'ಬಳಕೆದಾರ',
            phone: data.phone || '',
            village: data.village || 'Kalkere',
            reportsSubmitted: Number(data.reports_submitted || 0),
            livesProtected: Number(data.lives_protected || 0),
            points: Number(data.points || 0),
            level: Number(data.level || 1),
            badges: [],
            trustScore: Number(data.trust_score || 95),
            avatarUrl: data.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120'
          };
          
          setProfile(userProfile);
          setRole((data.role || 'Villager') as UserRole);
        } else {
          // Fallback: If auth exists but public profile doesn't, create a default one
          const defaultRole: UserRole = 'Villager';
          const defaultProfile = {
            id: userId,
            name: email.split('@')[0],
            kannada_name: email.split('@')[0],
            phone: '',
            village: 'Kalkere',
            role: defaultRole,
            points: 100,
            reports_submitted: 0,
            level: 1,
            trust_score: 95
          };

          await supabase.from('users').insert([defaultProfile]);
          
          setProfile({
            name: defaultProfile.name,
            kannadaName: defaultProfile.kannada_name,
            phone: '',
            village: 'Kalkere',
            reportsSubmitted: 0,
            livesProtected: 0,
            points: 100,
            level: 1,
            badges: [],
            trustScore: 95,
            avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120'
          });
          setRole(defaultRole);
        }
      } catch (err: any) {
        console.error('Error fetching public user profile:', err.message);
        setError(err.message);
      }
    } else {
      // Offline mode: Fetch from LocalStorage
      const mockUsers = JSON.parse(localStorage.getItem('wildalert_mock_users') || '[]');
      const match = mockUsers.find((u: any) => u.email === email);
      if (match) {
        setProfile({
          name: match.name,
          kannadaName: match.kannadaName,
          phone: match.phone,
          village: match.village,
          reportsSubmitted: match.role === 'Forest Guard' ? 14 : 6,
          livesProtected: match.role === 'Forest Guard' ? 385 : 82,
          points: match.role === 'Forest Guard' ? 950 : 320,
          level: match.role === 'Forest Guard' ? 6 : 3,
          badges: [],
          trustScore: 98,
          avatarUrl: match.role === 'Forest Guard'
            ? 'https://images.unsplash.com/photo-1600486913747-55e5470d6f40?auto=format&fit=crop&q=80&w=120'
            : 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&q=80&w=120'
        });
        setRole(match.role);
      }
    }
  };

  // Apply a demo account's identity directly to state (used by demoLogin and
  // by demo-session restore). Works regardless of Supabase configuration.
  const applyDemoAccount = (acct: typeof MOCK_ACCOUNTS[number]) => {
    const isGuard = acct.role === 'Forest Guard';
    const sessionUser = { id: `demo-${acct.email}`, email: acct.email };
    setUser(sessionUser);
    setProfile({
      name: acct.name,
      kannadaName: acct.kannadaName,
      phone: acct.phone,
      village: acct.village,
      reportsSubmitted: isGuard ? 14 : 6,
      livesProtected: isGuard ? 385 : 82,
      points: isGuard ? 950 : 320,
      level: isGuard ? 6 : 3,
      badges: [],
      trustScore: 98,
      avatarUrl: isGuard
        ? 'https://images.unsplash.com/photo-1600486913747-55e5470d6f40?auto=format&fit=crop&q=80&w=120'
        : 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&q=80&w=120'
    });
    setRole(acct.role);
    return sessionUser;
  };

  // One-click DEMO login — bypasses Supabase so the demo accounts always work,
  // even when a live Supabase project is connected.
  const demoLogin = async (email: string) => {
    setIsLoading(true);
    setError(null);
    const acct = MOCK_ACCOUNTS.find((a) => a.email.toLowerCase() === email.toLowerCase());
    if (!acct) {
      setIsLoading(false);
      throw new Error('Unknown demo account.');
    }
    const sessionUser = applyDemoAccount(acct);
    try { localStorage.setItem('samanvaya_demo_session', JSON.stringify(sessionUser)); } catch { /* ignore */ }
    setIsLoading(false);
  };

  // Sync session on mount (and listen to updates)
  useEffect(() => {
    // Restore a demo session first (works with or without Supabase).
    try {
      const demoSession = localStorage.getItem('samanvaya_demo_session');
      if (demoSession) {
        const parsed = JSON.parse(demoSession);
        const acct = MOCK_ACCOUNTS.find((a) => a.email === parsed.email);
        if (acct) {
          applyDemoAccount(acct);
          setIsLoading(false);
          return;
        }
      }
    } catch { /* ignore */ }

    if (isSupabaseConfigured) {
      // Get initial session
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email || '' });
          fetchProfile(session.user.id, session.user.email || '');
        } else {
          setUser(null);
          setProfile(null);
          setRole(null);
        }
        setIsLoading(false);
      });

      // Listen to auth state transitions
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email || '' });
          await fetchProfile(session.user.id, session.user.email || '');
        } else {
          setUser(null);
          setProfile(null);
          setRole(null);
        }
        setIsLoading(false);
      });

      return () => subscription.unsubscribe();
    } else {
      // Offline mode check LocalStorage session
      const storedSession = localStorage.getItem('wildalert_mock_session');
      if (storedSession) {
        const parsed = JSON.parse(storedSession);
        setUser({ id: parsed.id, email: parsed.email });
        fetchProfile(parsed.id, parsed.email);
      }
      setIsLoading(false);
    }
  }, []);

  // 1. Email/Password Login
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    setError(null);
    if (isSupabaseConfigured) {
      const { error: loginErr } = await supabase.auth.signInWithPassword({ email, password });
      if (loginErr) {
        // Fallback: if these are the built-in demo credentials, log in via the
        // demo path so the demo accounts always work even against live Supabase.
        const demo = MOCK_ACCOUNTS.find(
          (a) => a.email.toLowerCase() === email.toLowerCase() && a.password === password
        );
        if (demo) {
          await demoLogin(demo.email);
          return;
        }
        setIsLoading(false);
        setError(loginErr.message);
        throw loginErr;
      }
    } else {
      // Offline Simulation
      const mockUsers = JSON.parse(localStorage.getItem('wildalert_mock_users') || '[]');
      const match = mockUsers.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      
      if (match) {
        const sessionUser = { id: `mock-${match.email}`, email: match.email };
        localStorage.setItem('wildalert_mock_session', JSON.stringify(sessionUser));
        setUser(sessionUser);
        await fetchProfile(sessionUser.id, sessionUser.email);
        setIsLoading(false);
      } else {
        setIsLoading(false);
        const err = 'Invalid email or password credentials.';
        setError(err);
        throw new Error(err);
      }
    }
  };

  // 2. Email/Password Registration
  const signUp = async (email: string, password: string, additionalData: {
    name: string;
    kannadaName: string;
    phone: string;
    village: string;
    role: UserRole;
  }) => {
    setIsLoading(true);
    setError(null);
    if (isSupabaseConfigured) {
      // Supabase Sign Up
      const { data, error: signUpErr } = await supabase.auth.signUp({ email, password });
      if (signUpErr) {
        setIsLoading(false);
        setError(signUpErr.message);
        throw signUpErr;
      }

      if (data.user) {
        // Insert public profile
        const { error: profileErr } = await supabase
          .from('users')
          .insert([
            {
              id: data.user.id,
              name: additionalData.name,
              kannada_name: additionalData.kannadaName,
              phone: additionalData.phone,
              village: additionalData.village,
              role: additionalData.role,
              points: 100,
              reports_submitted: 0,
              level: 1,
              trust_score: 95
            }
          ]);

        if (profileErr) {
          console.error('Error inserting user profile:', profileErr.message);
        }
      }
      setIsLoading(false);
    } else {
      // Offline Simulation: Add user to LocalStorage dictionary
      const mockUsers = JSON.parse(localStorage.getItem('wildalert_mock_users') || '[]');
      if (mockUsers.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
        setIsLoading(false);
        const err = 'An account with this email address already exists.';
        setError(err);
        throw new Error(err);
      }

      const newUserObj = {
        email,
        password,
        name: additionalData.name,
        kannadaName: additionalData.kannadaName,
        phone: additionalData.phone,
        village: additionalData.village,
        role: additionalData.role
      };

      mockUsers.push(newUserObj);
      localStorage.setItem('wildalert_mock_users', JSON.stringify(mockUsers));

      // Automatically login
      const sessionUser = { id: `mock-${email}`, email };
      localStorage.setItem('wildalert_mock_session', JSON.stringify(sessionUser));
      setUser(sessionUser);
      await fetchProfile(sessionUser.id, sessionUser.email);
      setIsLoading(false);
    }
  };

  // 3. Password Reset
  const forgotPassword = async (email: string) => {
    setError(null);
    if (isSupabaseConfigured) {
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin
      });
      if (resetErr) {
        setError(resetErr.message);
        throw resetErr;
      }
    } else {
      // Offline Simulation: verify email exists
      const mockUsers = JSON.parse(localStorage.getItem('wildalert_mock_users') || '[]');
      const match = mockUsers.some((u: any) => u.email.toLowerCase() === email.toLowerCase());
      if (!match) {
        const err = 'No account found with this email address.';
        setError(err);
        throw new Error(err);
      }
      console.log(`[Offline Simulation] Password reset link sent to: ${email}`);
    }
  };

  // 4. Logout Session
  const logout = async () => {
    setIsLoading(true);
    try { localStorage.removeItem('samanvaya_demo_session'); } catch { /* ignore */ }
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    } else {
      localStorage.removeItem('wildalert_mock_session');
    }
    setUser(null);
    setProfile(null);
    setRole(null);
    setIsLoading(false);
  };

  // 5. Dynamic Role Update (Administrator Demonstration Helper)
  const updateRole = async (newRole: UserRole) => {
    if (!user) return;
    setIsLoading(true);
    if (isSupabaseConfigured) {
      try {
        const { error: updateErr } = await supabase
          .from('users')
          .update({ role: newRole })
          .eq('id', user.id);
        if (updateErr) throw updateErr;
      } catch (err: any) {
        console.error('Error changing database role:', err.message);
        setError(err.message);
      }
    } else {
      // Offline: update LocalStorage user profile
      const mockUsers = JSON.parse(localStorage.getItem('wildalert_mock_users') || '[]');
      const index = mockUsers.findIndex((u: any) => u.email === user.email);
      if (index !== -1) {
        mockUsers[index].role = newRole;
        localStorage.setItem('wildalert_mock_users', JSON.stringify(mockUsers));
      }
    }
    
    // Refresh local role & profile states
    setRole(newRole);
    if (profile) {
      setProfile({
        ...profile,
        // Swap default level / stats values for guards if upgraded
        level: newRole === 'Forest Guard' ? 6 : profile.level,
        points: newRole === 'Forest Guard' ? 950 : profile.points
      });
    }
    setIsLoading(false);
  };

  return (
    <AuthContext.Provider value={{ user, profile, role, isLoading, error, login, demoLogin, signUp, forgotPassword, logout, updateRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
