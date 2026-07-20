export type Severity = 'SAFE' | 'CAUTION' | 'DANGER';

export type AlertStatus = 'verified' | 'unverified' | 'resolved';

export type ElephantActivity = 'Walking' | 'Eating' | 'Crossing road' | 'Near village' | 'Near crops';

export type ElephantDirection = 'North' | 'South' | 'East' | 'West' | 'North-East' | 'North-West' | 'South-East' | 'South-West';

export interface Alert {
  id: string;
  villageName: string;
  location: { lat: number; lng: number };
  distance: number; // km from user
  time: string; // ISO String or relative
  severity: Severity;
  status: AlertStatus;
  count: number; // number of elephants
  activity: ElephantActivity;
  direction: ElephantDirection;
  reporterName: string;
  description?: string;
  photoUrl?: string;
  audioDuration?: number; // seconds
  hasAudio?: boolean;
  shares: number;
}

export interface Village {
  id: string;
  name: string;
  kannadaName: string;
  location: { lat: number; lng: number };
  riskLevel: Severity;
  safetyScore: number; // 0 to 100
  elephantDistance: number; // km
}

export interface Volunteer {
  id: string;
  name: string;
  kannadaName: string;
  villageName: string;
  location: { lat: number; lng: number };
  isAvailable: boolean;
  phone: string;
  avatarUrl: string;
}

export interface Badge {
  id: string;
  title: string;
  kannadaTitle: string;
  description: string;
  kannadaDescription: string;
  iconName: string;
  unlocked: boolean;
  unlockedDate?: string;
  pointsRequired: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
}

export interface UserProfile {
  name: string;
  kannadaName: string;
  phone: string;
  village: string;
  reportsSubmitted: number;
  livesProtected: number;
  points: number;
  level: number;
  badges: Badge[];
  trustScore: number; // 0 to 100
  avatarUrl: string;
}

export interface CommunityMessage {
  id: string;
  userName: string;
  userVillage: string;
  content: string;
  time: string;
  likes: number;
  isLikedByUser?: boolean;
  reportsCount?: number;
}

export interface EmergencyContact {
  id: string;
  role: string;
  kannadaRole?: string;
  phone: string;
  name: string;
  kannadaName?: string;
  icon: string;
  color: string;
}

export interface ElephantReport {
  id: string;
  villageName: string;
  lat: number;
  lng: number;
  count: number;
  activity: ElephantActivity;
  direction: ElephantDirection;
  description: string;
  reporterName: string;
  hasAudio: boolean;
  photoUrl?: string;
  createdAt: string;
}


