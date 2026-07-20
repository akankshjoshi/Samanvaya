import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useInView } from 'framer-motion';
import { 
  Shield, Sparkles, Globe, ArrowRight, Play, CheckCircle2, 
  MapPin, Bell, Activity, Phone, Users, 
  Clock, AlertTriangle, AlertCircle, Layers, Cpu, Code,
  Volume2, Award, ChevronRight, Menu, X, Check
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { SamanvayaLogo } from '../components/SamanvayaLogo';

interface WelcomeProps {
  onFinish: () => void;
}

// Custom Counter Component with scroll-trigger using framer-motion useInView
const AnimatedCounter: React.FC<{ value: number; suffix?: string; prefix?: string; duration?: number }> = ({ 
  value, 
  suffix = '', 
  prefix = '', 
  duration = 1.5 
}) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const end = value;
      if (start === end) return;

      const totalMiliseconds = duration * 1000;
      const incrementTime = Math.max(Math.floor(totalMiliseconds / end), 8);
      
      const timer = setInterval(() => {
        start += Math.ceil(end / (totalMiliseconds / incrementTime));
        if (start >= end) {
          clearInterval(timer);
          setCount(end);
        } else {
          setCount(start);
        }
      }, incrementTime);

      return () => clearInterval(timer);
    }
  }, [isInView, value, duration]);

  return <span ref={ref}>{prefix}{count.toLocaleString()}{suffix}</span>;
};

// Bilingual dictionary for the landing page
const dict = {
  en: {
    hero: {
      headlinePart1: "Protecting Farmers.",
      headlinePart2: "Preserving Wildlife.",
      subheading: "Real-time elephant movement alerts for communities near Bannerghatta National Park. Deployed to mitigate human-wildlife conflict and protect lives.",
      getStarted: "Get Started",
      watchDemo: "Watch Live Demo",
      deptBadge: "Karnataka Forest Department Initiative",
      bannerghatta: "Bannerghatta Range"
    },
    nav: {
      howItWorks: "How It Works",
      features: "Features",
      stats: "Statistics",
      testimonials: "Testimonials",
      portalLogin: "Portal Login"
    },
    stats: {
      title: "Platform Impact",
      subtitle: "Proven results across Bannerghatta National Park peripheral ranges.",
      reports: "Reports Submitted",
      villages: "Villages Protected",
      farmers: "Farmers Registered",
      time: "Response Time",
      timeVal: "< 3 mins",
      verify: "Verified Incident Logs"
    },
    howItWorks: {
      title: "Real-Time Response Pipeline",
      subtitle: "How our early warning network protects lives in under three minutes.",
      steps: [
        {
          title: "1. Sighting Reported",
          desc: "Verified Forest Guards or trained local volunteers log a sighting using the Samanvaya field app with GPS coordinates.",
          icon: MapPin,
          color: "from-emerald-600 to-teal-500"
        },
        {
          title: "2. AI Validation",
          desc: "Our neural network model analyzes photos to confirm elephant presence and cross-references historical transit corridors.",
          icon: Cpu,
          color: "from-blue-600 to-indigo-500"
        },
        {
          title: "3. Cloud Dispatch Engine",
          desc: "The verified incident triggers our automated alert dispatch system, routing messages to SMS gateways and range patrols.",
          icon: Code,
          color: "from-purple-600 to-pink-500"
        },
        {
          title: "4. Farmers Notified",
          desc: "SMS alerts, voice memos, and mobile app warnings dispatch instantly to farmers within a 3km hazard radius.",
          icon: Bell,
          color: "from-amber-600 to-orange-500"
        },
        {
          title: "5. Lives Protected",
          desc: "Farmers secure fields and return to safety, while Forest Range officers intercept the herd, achieving safe coexistence.",
          icon: Shield,
          color: "from-forest-700 to-forest-500"
        }
      ]
    },
    features: {
      title: "Enterprise Grade Capabilities",
      subtitle: "Engineered for harsh rural environments, poor connectivity, and high-stakes operations.",
      list: [
        {
          title: "Live Movement Map",
          desc: "Interactive satellite coordinates showing active herd location, direction indicators, and historical elephant trail vectors.",
          badge: "Spatial Tracking",
          color: "border-emerald-500/20"
        },
        {
          title: "Instant SMS Alerts",
          desc: "High-priority SMS broadcasting independent of mobile data. Delivers flashing notification warnings and local voice calls.",
          badge: "0-Delay Delivery",
          color: "border-amber-500/20"
        },
        {
          title: "AI Safety Advisor",
          desc: "On-demand LLM safety protocols detailing specific actions based on elephant count, activity, crop fields, and time.",
          badge: "Context Awareness",
          color: "border-blue-500/20"
        },
        {
          title: "Emergency SOS Network",
          desc: "One-tap hotline connection to local guards, rapid response patrols, veterinary teams, and village representatives.",
          badge: "Immediate Dispatch",
          color: "border-red-500/20"
        },
        {
          title: "Forest Dept. Dashboard",
          desc: "Full administrative portal for Range Officers to verify incoming reports, direct patrols, and audit regional risk levels.",
          badge: "Unified Command",
          color: "border-indigo-500/20"
        }
      ]
    },
    testimonials: {
      title: "Voices from the Field",
      subtitle: "Verified experiences from local residents and forestry staff.",
      list: [
        {
          quote: "Samanvaya saved my standing banana harvest twice this season. The SMS alert arrived 20 minutes before the herd crossed my village outskirts. I had time to safely guide my family and cows home.",
          author: "Kempanna Gowda",
          role: "Farmer, Kalkere Village",
          badge: "Verified Farmer"
        },
        {
          quote: "The automated dispatch system and direct SMS integration has bridged the gap between our rangers and the local community. Incident dispatch times dropped from 25 minutes to under 3 minutes.",
          author: "Ramanatha K.",
          role: "Forest Range Officer, Bannerghatta Division",
          badge: "KFD Official"
        },
        {
          quote: "Having the AI safety advisor guide us on how to act when a herd is nearby has prevented panic. We now handle sightings with discipline instead of chaos, saving lives.",
          author: "Sujatha R.",
          role: "Gram Panchayat President, Ragihalli",
          badge: "Community Lead"
        }
      ]
    },
    demo: {
      title: "Interactive Platform Simulation",
      subtitle: "Experience the real-time early warning pipeline in action.",
      step1: "Ranger Sighting Logged",
      step1Desc: "Ranger Ravi logs 3 elephants at Kalkere outer forest boundary",
      step2: "AI Validation Activated",
      step2Desc: "AI verifies elephant signature and spatial proximity (98% confidence)",
      step3: "Dispatch Webhook Triggered",
      step3Desc: "Dispatch system matches registered numbers in the 3km risk zone",
      step4: "SMS Alerts Broadcasted",
      step4Desc: "Alert broadcasted to 142 registered farmers within 3km in 1.4 seconds",
      mockSms: "⚠️ SAMANVAYA: 3 Elephants spotted near Kalkere village outer boundary at 09:35 AM. Moving North-East. Avoid fields. Patrol dispatched.",
      play: "Start Simulation",
      reset: "Reset Simulator",
      running: "Running Pipeline..."
    },
    sdg: {
      title: "SDG 15: Life on Land Impact",
      subtitle: "Securing terrestrial ecosystems and fostering wildlife-human coexistence.",
      badge: "UN SDG 15 Partnership",
      card1Title: "Halt Biodiversity Loss",
      card1Desc: "Active mitigation pathways around corridors to protect the endangered Asian Elephant (Elephas maximus).",
      card2Title: "Migratory Corridor Planning",
      card2Desc: "Sharing spatial trail logs with the Forest Department to map boundaries and secure migratory routes.",
      card3Title: "Poaching & Threat Prevention",
      card3Desc: "Sensor networks and ranger dispatch integrations halt illegal boundary encroachments and crop destructions."
    },
    techStack: {
      title: "V2.0 Platform Technology Stack",
      subtitle: "Low-latency notifications, distributed sync, and automated workflows.",
      card1Title: "Modern React Client",
      card1Desc: "React 19, TypeScript, and Tailwind CSS. Responsive viewport animations with Framer Motion.",
      card2Title: "Leaflet GIS Engine",
      card2Desc: "Interactive vector maps plotting danger zones, trails, and volunteer markers without API key overheads.",
      card3Title: "Supabase & Realtime",
      card3Desc: "PostgreSQL database with custom Row-Level Security (RLS) policies and WebSocket subscription sync.",
      card4Title: "Cloud Dispatch Hub",
      card4Desc: "Trigger-based automation managing automated ranger SMS alerts and community safety broadcasts."
    },
    cta: {
      title: "Secure Your Village Range Today",
      subtitle: "Connect your Gram Panchayat to the Samanvaya early warning conflict-mitigation pipeline in minutes.",
      button: "Access Dashboard"
    },
    footer: {
      tagline: "Bridging technology and conservation to ensure zero conflict, protecting livelihoods and wildlife.",
      tech: "Technology Stack",
      contact: "Contact Division",
      team: "Development Team",
      address: "Bannerghatta Wildlife Division, Kalkere Range Forest Office, Bengaluru, Karnataka - 560083",
      rights: "All rights reserved. Dedicated to the Karnataka Forest Department. Supported by community volunteers."
    }
  },
  kn: {
    hero: {
      headlinePart1: "ರೈತರ ರಕ್ಷಣೆ.",
      headlinePart2: "ವನ್ಯಜೀವಿಗಳ ಸಂರಕ್ಷಣೆ.",
      subheading: "ಬನ್ನೇರುಘಟ್ಟ ರಾಷ್ಟ್ರೀಯ ಉದ್ಯಾನವನದ ಸಮೀಪವಿರುವ ಹಳ್ಳಿಗಳಿಗಾಗಿ ರಿಯಲ್-ಟೈಮ್ ಆನೆ ಚಲನವಲನದ ಮುನ್ನೆಚ್ಚರಿಕೆ ವ್ಯವಸ್ಥೆ. ಮಾನವ-ವನ್ಯಜೀವಿ ಸಂಘರ್ಷ ತಡೆಗಟ್ಟಲು ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ.",
      getStarted: "ಪ್ರಾರಂಭಿಸಿ",
      watchDemo: "ಲೈವ್ ಡೆಮೊ ವೀಕ್ಷಿಸಿ",
      deptBadge: "ಕರ್ನಾಟಕ ಅರಣ್ಯ ಇಲಾಖೆಯ ವಿಶೇಷ ಯೋಜನೆ",
      bannerghatta: "ಬನ್ನೇರುಘಟ್ಟ ವಲಯ"
    },
    nav: {
      howItWorks: "ಕಾರ್ಯವೈಖರಿ",
      features: "ವೈಶಿಷ್ಟ್ಯಗಳು",
      stats: "ಅಂಕಿಅಂಶಗಳು",
      testimonials: "ಅಭಿಪ್ರಾಯಗಳು",
      portalLogin: "ಲಾಗಿನ್"
    },
    stats: {
      title: "ವೇದಿಕೆಯ ಪ್ರಭಾವ",
      subtitle: "ಬನ್ನೇರುಘಟ್ಟದ ಸುತ್ತಮುತ್ತಲಿನ ಹಳ್ಳಿಗಳಲ್ಲಿ ಕಂಡುಬಂದ ಯಶಸ್ವಿ ಫಲಿತಾಂಶಗಳು.",
      reports: "ಸಲ್ಲಿಸಿದ ವರದಿಗಳು",
      villages: "ರಕ್ಷಿಸಿದ ಗ್ರಾಮಗಳು",
      farmers: "ನೋಂದಾಯಿತ ರೈತರು",
      time: "ಪ್ರತಿಕ್ರಿಯೆಯ ಸಮಯ",
      timeVal: "< ೩ ನಿಮಿಷ",
      verify: "ದೃಢೀಕರಿಸಿದ ದಾಖಲೆಗಳು"
    },
    howItWorks: {
      title: "ನೈಜ-ಸಮಯದ ಪ್ರತಿಕ್ರಿಯೆ ವ್ಯವಸ್ಥೆ",
      subtitle: "ಮೂರು ನಿಮಿಷಗಳಿಗಿಂತ ಕಡಿಮೆ ಅವಧಿಯಲ್ಲಿ ನಮ್ಮ ಮುನ್ನೆಚ್ಚರಿಕೆ ಜಾಲವು ಜೀವಗಳನ್ನು ಹೇಗೆ ರಕ್ಷಿಸುತ್ತದೆ.",
      steps: [
        {
          title: "೧. ಪತ್ತೆಯಾದ ವರದಿ",
          desc: "ತರಬೇತಿ ಪಡೆದ ಅರಣ್ಯ ಸಿಬ್ಬಂದಿ ಅಥವಾ ಸ್ವಯಂಸೇವಕರು ಸಮನ್ವಯ ಆಪ್ ಮೂಲಕ ಜಿಪಿಎಸ್ ಲೋಕೇಶನ್‌ನೊಂದಿಗೆ ವರದಿ ದಾಖಲಿಸುತ್ತಾರೆ.",
          icon: MapPin,
          color: "from-emerald-600 to-teal-500"
        },
        {
          title: "೨. ಎಐ ದೃಢೀಕರಣ",
          desc: "ನಮ್ಮ ಎಐ ಮಾದರಿಯು ಫೋಟೋಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ ಮತ್ತು ಹಳೆಯ ಆನೆಗಳ ಸಂಚಾರದ ಪಥಕ್ಕೆ ಹೋಲಿಸಿ ದೃಢೀಕರಿಸುತ್ತದೆ.",
          icon: Cpu,
          color: "from-blue-600 to-indigo-500"
        },
        {
          title: "೩. ಸ್ವಯಂಚಾಲಿತ ಸಂದೇಶ ಪ್ರಸಾರ",
          desc: "ದೃಢೀಕರಿಸಿದ ವರದಿಯು ಸ್ವಯಂಚಾಲಿತ ವ್ಯವಸ್ಥೆಯನ್ನು ಸಕ್ರಿಯಗೊಳಿಸುತ್ತದೆ ಮತ್ತು ಮೊಬೈಲ್ ನೆಟ್‌ವರ್ಕ್ ಗೇಟ್‌ವೇಗಳಿಗೆ ಮಾಹಿತಿ ರವಾನಿಸುತ್ತದೆ.",
          icon: Code,
          color: "from-purple-600 to-pink-500"
        },
        {
          title: "೪. ರೈತರಿಗೆ ಮುನ್ನೆಚ್ಚರಿಕೆ",
          desc: "ವರದಿ ದೃಢೀಕರಿಸಿದ ೩ ಕಿ.ಮೀ ವ್ಯಾಪ್ತಿಯೊಳಗೆ ನೋಂದಾಯಿಸಲಾದ ಎಲ್ಲಾ ರೈತರಿಗೆ ತಕ್ಷಣವೇ ಧ್ವನಿ ಸಂದೇಶ ರವಾನೆಯಾಗುತ್ತದೆ.",
          icon: Bell,
          color: "from-amber-600 to-orange-500"
        },
        {
          title: "೫. ಪ್ರಾಣ ರಕ್ಷಣೆ",
          desc: "ರೈತರು ಕಾಡಿನಿಂದ ಸುರಕ್ಷಿತ ಸ್ಥಳಕ್ಕೆ ಹಿಂದಿರುಗುತ್ತಾರೆ ಮತ್ತು ಗಸ್ತು ಸಿಬ್ಬಂದಿ ಆನೆಗಳನ್ನು ಕಾಡಿಗೆ ಮರಳಿ ಓಡಿಸುತ್ತಾರೆ.",
          icon: Shield,
          color: "from-forest-700 to-forest-500"
        }
      ]
    },
    features: {
      title: "ಪ್ರಮುಖ ತಾಂತ್ರಿಕ ವೈಶಿಷ್ಟ್ಯಗಳು",
      subtitle: "ಕಡಿಮೆ ನೆಟ್‌ವರ್ಕ್ ಮತ್ತು ಕಠಿಣ ಗ್ರಾಮೀಣ ವಾತಾವರಣದಲ್ಲೂ ಕಾರ್ಯನಿರ್ವಹಿಸಲು ವಿನ್ಯಾಸಗೊಳಿಸಲಾಗಿದೆ.",
      list: [
        {
          title: "ನೈಜ-ಸಮಯದ ನಕ್ಷೆ",
          desc: "ಆನೆಗಳ ಪ್ರಸ್ತುತ ಚಲನೆ, ದಿಕ್ಕು ಮತ್ತು ಹಳೆಯ ಸಂಚಾರ ಮಾರ್ಗಗಳನ್ನು ಉಪಗ್ರಹ ನಕ್ಷೆಯ ಮೂಲಕ ಸುಲಭವಾಗಿ ವೀಕ್ಷಿಸಿ.",
          badge: "ಸ್ಪೇಷಿಯಲ್ ಟ್ರ್ಯಾಕಿಂಗ್",
          color: "border-emerald-500/20"
        },
        {
          title: "ನೈಜ-ಸಮಯದ ಎಸ್‌ಎಮ್‌ಎಸ್",
          desc: "ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವಿಲ್ಲದಿದ್ದರೂ ರೈತರಿಗೆ ಸ್ವಯಂಚಾಲಿತ ಮುನ್ನೆಚ್ಚರಿಕೆ ಸಂದೇಶ ಮತ್ತು ತುರ್ತು ಕರೆ ಕಳುಹಿಸುವ ವ್ಯವಸ್ಥೆ.",
          badge: "ಶೂನ್ಯ ವಿಳಂಬ",
          color: "border-amber-500/20"
        },
        {
          title: "ಎಐ ರಕ್ಷಣೆ ಸಲಹೆ",
          desc: "ಆನೆಗಳ ಸಂಖ್ಯೆ, ಚಟುವಟಿಕೆ ಮತ್ತು ಸಮಯದ ಆಧಾರದ ಮೇಲೆ ರೈತರಿಗೆ ಬೆಳೆ ರಕ್ಷಣೆಗೆ ತಕ್ಕ ಎಐ ಮಾರ್ಗದರ್ಶನ.",
          badge: "ಬುದ್ಧಿವಂತ ಎಐ",
          color: "border-blue-500/20"
        },
        {
          title: "ತುರ್ತು ಎಸ್‌ಓಎಸ್",
          desc: "ಕೇವಲ ಒಂದೇ ಒಂದು ಬಟನ್ ಒತ್ತುವ ಮೂಲಕ ಹತ್ತಿರದ ಅರಣ್ಯ ಸಿಬ್ಬಂದಿ ಮತ್ತು ವೈದ್ಯಕೀಯ ತಂಡಕ್ಕೆ ಸಂದೇಶ ರವಾನೆ.",
          badge: "ತ್ವರಿತ ಸಹಾಯ",
          color: "border-red-500/20"
        },
        {
          title: "ಅಧಿಕೃತ ಪೋರ್ಟಲ್",
          desc: "ಅರಣ್ಯ ರೇಂಜ್ ಆಫೀಸರ್‌ಗಳು ಸುಲಭವಾಗಿ ವರದಿಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಮತ್ತು ಆನೆಗಳ ಚಲನೆಯ ಪ್ರವೃತ್ತಿಯನ್ನು ವಿಶ್ಲೇಷಿಸಲು ಅರಣ್ಯಾಧಿಕಾರಿಗಳಿಗಿರುವ ವಿಶೇಷ ವೇದಿಕೆ.",
          badge: "ಏಕೀಕೃತ ನಿಯಂತ್ರಣ",
          color: "border-indigo-500/20"
        }
      ]
    },
    testimonials: {
      title: "ರೈತರ ಮತ್ತು ಅಧಿಕಾರಿಗಳ ಅನುಭವಗಳು",
      subtitle: "ನಮ್ಮ ಬಗ್ಗೆ ಸ್ಥಳೀಯ ಮುಖಂಡರು ಮತ್ತು ಅರಣ್ಯಾಧಿಕಾರಿಗಳ ಅನಿಸಿಕೆಗಳು.",
      list: [
        {
          quote: "ಸಮನ್ವಯ ಈ ಸೀಸನ್‌ನಲ್ಲಿ ಎರಡು ಬಾರಿ ನನ್ನ ಬಾಳೆ ಬೆಳೆಯನ್ನು ಉಳಿಸಿದೆ. ಆನೆಗಳು ಬರುವ ೨೦ ನಿಮಿಷ ಮುಂಚೆಯೇ ಮೊಬೈಲ್‌ಗೆ ಮೆಸೇಜ್ ಬಂದಿತ್ತು. ಹೀಗಾಗಿ ನಾವೆಲ್ಲಾ ಸುರಕ್ಷಿತವಾಗಿ ಮನೆ ತಲುಪಿದೆವು.",
          author: "ಕೆಂಪಣ್ಣ ಗೌಡ",
          role: "ರೈತರು, ಕಲ್ಕೆರೆ ಗ್ರಾಮ",
          badge: "ಪರಿಶೀಲಿಸಿದ ರೈತರು"
        },
        {
          quote: "ಸ್ವಯಂಚಾಲಿತ ಸಂದೇಶ ವ್ಯವಸ್ಥೆಯು ನಮ್ಮ ಸಿಬ್ಬಂದಿ ಮತ್ತು ರೈತರ ನಡುವಿನ ಸಂಪರ್ಕವನ್ನು ಸುಲಭಗೊಳಿಸಿದೆ. ಗಸ್ತು ತಂಡ ಪ್ರತಿಕ್ರಿಯೆ ನೀಡುವ ಸಮಯ ೨೫ ನಿಮಿಷದಿಂದ ೩ ನಿಮಿಷಕ್ಕೆ ಇಳಿದಿದೆ.",
          author: "ರಾಮನಾಥ ಕೆ.",
          role: "ಅರಣ್ಯ ವಲಯ ಅಧಿಕಾರಿ, ಬನ್ನೇರುಘಟ್ಟ ವಿಭಾಗ",
          badge: "ಅರಣ್ಯ ಇಲಾಖೆ ಅಧಿಕಾರಿ"
        },
        {
          quote: "ಆನೆಗಳು ಬಂದಾಗ ಹೇಗೆ ವರ್ತಿಸಬೇಕು ಎಂದು ಎಐ ನೀಡುವ ಮಾರ್ಗದರ್ಶನದಿಂದಾಗಿ ಗಾಬರಿ ತಪ್ಪಿದೆ ಮತ್ತು ಎಷ್ಟೋ ಜನರ ಜೀವ ಉಳಿದಿದೆ. ಗದ್ದೆಗೆ ಹೋಗುವುದನ್ನು ತಪ್ಪಿಸಿದ್ದೇವೆ.",
          author: "ಸುಜಾತಾ ಆರ್.",
          role: "ಗ್ರಾಮ ಪಂಚಾಯಿತಿ ಅಧ್ಯಕ್ಷರು, ರಾಗಿಹಳ್ಳಿ",
          badge: "ಸಮುದಾಯದ ಮುಖಂಡರು"
        }
      ]
    },
    demo: {
      title: "ಲೈವ್ ಸಿಮ್ಯುಲೇಟರ್",
      subtitle: "ರಿಯಲ್-ಟೈಮ್ ಎಚ್ಚರಿಕೆ ವ್ಯವಸ್ಥೆಯ ಸಂಪೂರ್ಣ ಪ್ರಕ್ರಿಯೆಯನ್ನು ಇಲ್ಲಿ ವೀಕ್ಷಿಸಿ.",
      step1: "ಅಧಿಕಾರಿಯಿಂದ ವರದಿ ಸಲ್ಲಿಕೆ",
      step1Desc: "ಅರಣ್ಯ ಸಿಬ್ಬಂದಿ ಕಲ್ಕೆರೆ ಗಡಿಯಲ್ಲಿ ೩ ಆನೆಗಳನ್ನು ಗುರುತಿಸಿ ಆಪ್‌ನಲ್ಲಿ ದಾಖಲಿಸುತ್ತಾರೆ",
      step2: "ಎಐ ಪರಿಶೀಲನೆ ಸಕ್ರಿಯ",
      step2Desc: "ಎಐ ಫೋಟೋ ಮತ್ತು ಜಿಪಿಎಸ್ ಕೋಆರ್ಡಿನೇಟ್‌ಗಳನ್ನು ದೃಢೀಕರಿಸುತ್ತದೆ (೯೮% ಖಾತರಿ)",
      step3: "ಪ್ರಸಾರ ಸಕ್ರಿಯಗೊಳ್ಳುವಿಕೆ",
      step3Desc: "ಸ್ವಯಂಚಾಲಿತ ಎಂಜಿನ್ ತಕ್ಷಣ ಕಾರ್ಯಪ್ರವೃತ್ತವಾಗಿ ೩ ಕಿಮೀ ವ್ಯಾಪ್ತಿಯ ಸಂಖ್ಯೆಗಳನ್ನು ಲಿಂಕ್ ಮಾಡುತ್ತದೆ",
      step4: "ಎಸ್‌ಎಂಎಸ್ ಎಚ್ಚರಿಕೆ ರವಾನೆ",
      step4Desc: "೩ ಕಿಮೀ ವ್ಯಾಪ್ತಿಯಲ್ಲಿರುವ ೧೪೨ ರೈತರಿಗೆ ಕೇವಲ ೧.೪ ಸೆಕೆಂಡಿನಲ್ಲಿ ಎಚ್ಚರಿಕೆ ರವಾನೆಯಾಗುತ್ತದೆ",
      mockSms: "⚠️ ಸಮನ್ವಯ ಎಚ್ಚರಿಕೆ: ಕಲ್ಕೆರೆ ಗ್ರಾಮದ ಹತ್ತಿರ ೩ ಆನೆಗಳು ಪತ್ತೆಯಾಗಿವೆ. ಈಶಾನ್ಯ ದಿಕ್ಕಿಗೆ ಚಲಿಸುತ್ತಿವೆ. ಗದ್ದೆಗಳಿಗೆ ಹೋಗಬೇಡಿ. ಸಿಬ್ಬಂದಿ ಬರುತ್ತಿದ್ದಾರೆ.",
      play: "ಸಿಮ್ಯುಲೇಶನ್ ಪ್ರಾರಂಭಿಸಿ",
      reset: "ಮರುಹೊಂದಿಸಿ",
      running: "ಪ್ರಕ್ರಿಯೆ ಚಾಲನೆಯಲ್ಲಿದೆ..."
    },
    sdg: {
      title: "ಎಸ್‌ಡಿಜಿ ೧೫: ಭೂಮಿಯ ಮೇಲಿನ ಜೀವ ಸಂಕುಲ",
      subtitle: "ಪರಿಸರ ವ್ಯವಸ್ಥೆಯನ್ನು ರಕ್ಷಿಸುವುದು ಮತ್ತು ಕಾಡುಪ್ರಾಣಿ-ಮಾನವ ಸಹಬಾಳ್ವೆಯನ್ನು ಉತ್ತೇಜಿಸುವುದು.",
      badge: "ವಿಶ್ವಸಂಸ್ಥೆಯ SDG 15 ಸಹಯೋಗ",
      card1Title: "ಜೀವವೈವಿಧ್ಯದ ರಕ್ಷಣೆ",
      card1Desc: "ಬನ್ನೇರುಘಟ್ಟದ ಸುತ್ತಮುತ್ತ ಸಂರಕ್ಷಿತ ವಲಯಗಳಲ್ಲಿ ಏಷ್ಯಾ ಆನೆಗಳ ರಕ್ಷಣೆಗಾಗಿ ಸಕ್ರಿಯ ಮುನ್ನೆಚ್ಚರಿಕೆ ವ್ಯವಸ್ಥೆ.",
      card2Title: "ಆನೆ ಕಾರಿಡಾರ್ ಯೋಜನೆ",
      card2Desc: "ಅರಣ್ಯ ಇಲಾಕೆಯೊಂದಿಗೆ ಆನೆಗಳ ಸಂಚಾರ ಪಥದ ದತ್ತಾಂಶಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳುವ ಮೂಲಕ ಸುರಕ್ಷಿತ ಮಾರ್ಗ ನಿರ್ಮಾಣಕ್ಕೆ ಸಹಾಯ.",
      card3Title: "ಅರಣ್ಯ ಅತಿಕ್ರಮಣ ತಡೆ",
      card3Desc: "ಸೆನ್ಸರ್ ನೆಟ್‌ವರ್ಕ್ ಮತ್ತು ಗಸ್ತು ಸಿಬ್ಬಂದಿ ಕಾರ್ಯಾಚರಣೆಯ ಮೂಲಕ ಬೆಳೆ ನಾಶ ಹಾಗೂ ಅಕ್ರಮ ನುಸುಳುವಿಕೆ ತಡೆ."
    },
    techStack: {
      title: "ವಿ-೨.೦ ತಂತ್ರಜ್ಞಾನದ ಹಿನ್ನೆಲೆ",
      subtitle: "ಕಡಿಮೆ ವಿಳಂಬದ ನೋಟಿಫಿಕೇಶನ್‌ಗಳು, ಗರಿಷ್ಠ ಸುರಕ್ಷತೆ ಮತ್ತು ಸ್ವಯಂಚಾಲಿತ ಕಾರ್ಯವೈಖರಿ.",
      card1Title: "ಆಧುನಿಕ ರಿಯಾಕ್ಟ್ ತಂತ್ರಜ್ಞಾನ",
      card1Desc: "React 19, TypeScript, ಮತ್ತು Tailwind CSS. Framer Motion ಮೂಲಕ ಅತ್ಯಾಕರ್ಷಕ ವಿನ್ಯಾಸಗಳು.",
      card2Title: "ಲೀಫ್‌ಲೆಟ್ ಮ್ಯಾಪ್ಸ್ ಎಂಜಿನ್",
      card2Desc: "ಆನೆಗಳ ಸಂಚಾರ ಪಥ, ಹಳ್ಳಿಗಳ ಸುರಕ್ಷತಾ ವಲಯಗಳು ಮತ್ತು ರೇಂಜರ್ಸ್ ಲೋಕೇಶನ್ ತೋರಿಸುವ ನಕ್ಷೆ.",
      card3Title: "ಸೂಪರ್‌ಬೇಸ್ ಮತ್ತು ರಿಯಲ್-ಟೈಮ್",
      card3Desc: "ಪೋಸ್ಟ್‌ಗ್ರೆಸ್ಕ್ಯೂಎಲ್ ಡೇಟಾಬೇಸ್, ರೌ-ಲೆವೆಲ್ ಸೆಕ್ಯುರಿಟಿ (RLS) ಮತ್ತು ವೆಬ್‌ಸಾಕೆಟ್‌ಗಳ ಸ್ವಯಂಚಾಲಿತ ಸಿಂಕ್ ವ್ಯವಸ್ಥೆ.",
      card4Title: "ಸ್ವಯಂಚಾಲಿತ ಪ್ರಸಾರ ಹಬ್",
      card4Desc: "ಸ್ವಯಂಚಾಲಿತ ತಂತ್ರಜ್ಞಾನದ ಮುಖಾಂತರ ಗಾರ್ಡ್‌ಗಳು ಮತ್ತು ರೈತರಿಗೆ ತಕ್ಷಣದ ಎಸ್‌ಎಮ್‌ಎಸ್ ರವಾನಿಸುವ ತಂತ್ರಜ್ಞಾನ."
    },
    cta: {
      title: "ನಿಮ್ಮ ಗ್ರಾಮವನ್ನು ಇಂದೇ ಸುರಕ್ಷಿತಗೊಳಿಸಿ",
      subtitle: "ನಿಮ್ಮ ಗ್ರಾಮ ಪಂಚಾಯಿತಿಯನ್ನು ಸಮನ್ವಯ ಮುನ್ನೆಚ್ಚರಿಕೆ ಜಾಲಕ್ಕೆ ಕೆಲವೇ ನಿಮಿಷಗಳಲ್ಲಿ ಜೋಡಿಸಿ.",
      button: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಪ್ರವೇಶಿಸಿ"
    },
    footer: {
      tagline: "ರೈತರ ಒಳಿತಿಗಾಗಿ ಮತ್ತು ಕಾಡುಪ್ರಾಣಿಗಳ ಸಂರಕ್ಷಣೆಗಾಗಿ ಅತ್ಯಾಧುನಿಕ ತಂತ್ರಜ್ಞಾನ.",
      tech: "ಬಳಸಿದ ತಂತ್ರಜ್ಞಾನಗಳು",
      contact: "ಸಂಪರ್ಕಿಸಿ",
      team: "ಅಭಿವೃದ್ಧಿ ತಂಡ",
      address: "ಬನ್ನೇರುಘಟ್ಟ ವನ್ಯಜೀವಿ ವಿಭಾಗ, ಕಲ್ಕೆರೆ ವಲಯ ಅರಣ್ಯ ಕಚೇರಿ, ಬೆಂಗಳೂರು, ಕರ್ನಾಟಕ - ೫೬೦೦೮೩",
      rights: "ಎಲ್ಲಾ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ. ಕರ್ನಾಟಕ ಅರಣ್ಯ ಇಲಾಖೆ ಸಹಯೋಗ."
    }
  }
};


export const Welcome: React.FC<WelcomeProps> = ({ onFinish }) => {
  const { 
    locale, 
    setLocale, 
    fontScale, 
    toggleFontScale, 
    highContrast, 
    toggleHighContrast 
  } = useApp();
  
  // Choose correct translation based on language setting
  const t = locale === 'kn' ? dict.kn : dict.en;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isDemoOpen, setIsDemoOpen] = useState(false);
  
  // Parallax Scroll configuration for Forest Backdrop
  const { scrollY } = useScroll();
  
  // Parallax translation curves
  const ySky = useTransform(scrollY, [0, 800], [0, 160]);
  const yMountain = useTransform(scrollY, [0, 800], [0, 100]);
  const yForestMid = useTransform(scrollY, [0, 800], [0, 50]);
  const yElephant = useTransform(scrollY, [0, 800], [0, 40]);
  const xElephant = useTransform(scrollY, [0, 800], [-80, 240]);
  const yForestFront = useTransform(scrollY, [0, 800], [0, 15]);

  // Demo Pipeline Simulation States
  const [demoStep, setDemoStep] = useState(0);
  const [demoRunning, setDemoRunning] = useState(false);

  const startSimulation = () => {
    if (demoRunning) return;
    setDemoStep(1);
    setDemoRunning(true);
  };

  const resetSimulation = () => {
    setDemoStep(0);
    setDemoRunning(false);
  };

  useEffect(() => {
    if (demoRunning && demoStep > 0 && demoStep < 4) {
      const timer = setTimeout(() => {
        setDemoStep(prev => prev + 1);
      }, 1600);
      return () => clearTimeout(timer);
    } else if (demoStep === 4) {
      setDemoRunning(false);
    }
  }, [demoStep, demoRunning]);

  // Handle smooth scroll to section helper
  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Green & Cream Theme Adjustments
  const textPrimary = highContrast ? 'text-black dark:text-white font-extrabold' : 'text-[#1E3F2F] dark:text-[#FAF6EE]';
  const textMuted = highContrast ? 'text-slate-850 dark:text-slate-200' : 'text-[#3E5C4E] dark:text-[#A6BEB2]';
  const cardBorder = highContrast ? 'border-2 border-black dark:border-white bg-white dark:bg-black' : 'border border-[#E4DDD0] dark:border-emerald-950/80 bg-white/75 dark:bg-[#0E2016]/40 backdrop-blur-xl';
  const bgMain = highContrast ? 'bg-white dark:bg-black' : 'bg-[#FAF6EE] dark:bg-[#07100B]';

  return (
    <div className={`w-full min-h-screen ${bgMain} overflow-x-hidden relative selection:bg-[#2E5A44] selection:text-white transition-colors duration-300`}>
      
      {/* Background glowing particles (Green and Gold tones) */}
      {!highContrast && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute top-[20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-[#2E5A44]/10 filter blur-[100px]" />
          <div className="absolute top-[60%] right-[-10%] w-[600px] h-[600px] rounded-full bg-[#E69522]/5 filter blur-[120px]" />
          <div className="absolute top-[40%] left-[30%] w-[350px] h-[350px] rounded-full bg-[#4C8C67]/5 filter blur-[90px]" />
        </div>
      )}

      {/* 1. STICKY GLASSMORPHIC NAVIGATION HEADER */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        highContrast 
          ? 'bg-white dark:bg-black border-b-2 border-black dark:border-white' 
          : 'backdrop-blur-md bg-[#FAF6EE]/85 dark:bg-[#07100B]/85 border-b border-[#E4DDD0] dark:border-emerald-950/60 shadow-sm'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20 md:h-24">
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <SamanvayaLogo className="w-12 h-12 md:w-16 md:h-16 drop-shadow-sm shrink-0" />
              <div>
                <span className="text-xl md:text-3xl font-extrabold tracking-tight text-[#1E3F2F] dark:text-white font-sans flex items-center gap-2">
                  Samanvaya
                  <span className="h-2.5 w-2.5 rounded-full bg-[#2E5A44] dark:bg-emerald-400 animate-pulse hidden md:inline-block" />
                </span>
                <span className="text-[9px] md:text-xs text-[#2E5A44] dark:text-emerald-400 font-bold uppercase tracking-[0.14em] md:tracking-[0.18em] block -mt-0.5 font-sans whitespace-nowrap">
                  {t.hero.bannerghatta}
                </span>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => scrollToSection('how-it-works')} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-forest-600 dark:hover:text-emerald-400 transition-colors">
                {t.nav.howItWorks}
              </button>
              <button onClick={() => scrollToSection('features')} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-forest-600 dark:hover:text-emerald-400 transition-colors">
                {t.nav.features}
              </button>
              <button onClick={() => scrollToSection('sdg15')} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-forest-600 dark:hover:text-emerald-400 transition-colors">
                SDG 15
              </button>
              <button onClick={() => scrollToSection('statistics')} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-forest-600 dark:hover:text-emerald-400 transition-colors">
                {t.nav.stats}
              </button>
              <button onClick={() => scrollToSection('testimonials')} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-forest-600 dark:hover:text-emerald-400 transition-colors">
                {t.nav.testimonials}
              </button>
              <button onClick={() => scrollToSection('pricing')} className="text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-forest-600 dark:hover:text-emerald-400 transition-colors">
                {locale === 'en' ? 'Pricing' : 'ಬೆಲೆ'}
              </button>
            </div>

            {/* Action Group (Languages, Contrast, Portal Button) */}
            <div className="hidden md:flex items-center gap-4">
              {/* Language Switcher */}
              <button
                onClick={() => setLocale(locale === 'en' ? 'kn' : 'en')}
                className="px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{locale === 'en' ? 'ಕನ್ನಡ' : 'English'}</span>
              </button>

              {/* High Contrast Toggle */}
              <button
                onClick={toggleHighContrast}
                className="p-2 rounded-full border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all"
                title="Toggle High Contrast"
              >
                <Layers className="w-4 h-4" />
              </button>

              {/* Get Started / Portal Link */}
              <button
                onClick={onFinish}
                className="px-5 py-2.5 rounded-2xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-sm font-bold shadow-md hover:shadow-lg active:scale-95 transition-all flex items-center gap-1.5"
              >
                <span>{t.nav.portalLogin}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center gap-3">
              <button
                onClick={() => setLocale(locale === 'en' ? 'kn' : 'en')}
                className="px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1"
              >
                <Globe className="w-3 h-3" />
                <span>{locale === 'en' ? 'ಕನ್ನಡ' : 'EN'}</span>
              </button>
              
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Panel */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-slate-200 dark:border-slate-900 bg-white dark:bg-slate-950 px-4 py-4 flex flex-col gap-4 shadow-xl"
            >
              <button onClick={() => { scrollToSection('how-it-works'); setMobileMenuOpen(false); }} className="text-left py-2 font-semibold text-slate-600 dark:text-slate-300 hover:text-forest-600">
                {t.nav.howItWorks}
              </button>
              <button onClick={() => { scrollToSection('features'); setMobileMenuOpen(false); }} className="text-left py-2 font-semibold text-slate-600 dark:text-slate-300 hover:text-forest-600">
                {t.nav.features}
              </button>
              <button onClick={() => { scrollToSection('sdg15'); setMobileMenuOpen(false); }} className="text-left py-2 font-semibold text-slate-600 dark:text-slate-300 hover:text-forest-600">
                SDG 15
              </button>
              <button onClick={() => { scrollToSection('statistics'); setMobileMenuOpen(false); }} className="text-left py-2 font-semibold text-slate-600 dark:text-slate-300 hover:text-forest-600">
                {t.nav.stats}
              </button>
              <button onClick={() => { scrollToSection('testimonials'); setMobileMenuOpen(false); }} className="text-left py-2 font-semibold text-slate-600 dark:text-slate-300 hover:text-forest-600">
                {t.nav.testimonials}
              </button>
              <button onClick={() => { scrollToSection('pricing'); setMobileMenuOpen(false); }} className="text-left py-2 font-semibold text-slate-600 dark:text-slate-300 hover:text-forest-600">
                {locale === 'en' ? 'Pricing' : 'ಬೆಲೆ'}
              </button>

              <div className="h-[1px] bg-slate-100 dark:bg-slate-950 my-1" />

              <div className="flex gap-3">
                <button
                  onClick={toggleHighContrast}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 flex items-center justify-center gap-1.5"
                >
                  <Layers className="w-4 h-4" />
                  <span>High Contrast</span>
                </button>
                <button
                  onClick={onFinish}
                  className="flex-1 py-2.5 rounded-xl bg-forest-900 dark:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1"
                >
                  <span>{t.nav.portalLogin}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* 2. HERO SECTION */}
      <section className="pt-28 md:pt-36 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-6 flex flex-col items-start text-left">
            
            {/* Karnataka Department Badge */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-400 text-xs font-bold tracking-wide uppercase mb-6"
            >
              <Award className="w-4 h-4 animate-bounce" />
              <span>{t.hero.deptBadge}</span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.6 }}
              className={`text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] font-sans ${
                highContrast ? 'text-black dark:text-white' : 'text-slate-900 dark:text-white bg-clip-text'
              }`}
            >
              <span className="block text-slate-950 dark:text-white">{t.hero.headlinePart1}</span>
              <span className="block bg-gradient-to-r from-forest-600 to-emerald-500 dark:from-emerald-400 dark:to-teal-300 text-transparent bg-clip-text">
                {t.hero.headlinePart2}
              </span>
            </motion.h1>

            {/* Subheading */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 0.8, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className={`text-base md:text-lg mt-6 max-w-xl leading-relaxed ${
                fontScale === 'large' ? 'text-xl font-semibold' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {t.hero.subheading}
            </motion.p>

            {/* Hero CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mt-8 w-full sm:w-auto"
            >
              <button
                onClick={onFinish}
                className="px-8 py-4 rounded-2xl bg-forest-900 dark:bg-emerald-600 hover:bg-forest-800 dark:hover:bg-emerald-500 text-white font-extrabold text-base shadow-lg shadow-emerald-500/10 hover:shadow-xl hover:shadow-emerald-500/20 active:scale-98 transition-all flex items-center justify-center gap-2 border border-emerald-800 dark:border-emerald-500/30"
              >
                <span>{t.hero.getStarted}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => setIsDemoOpen(true)}
                className={`px-8 py-4 rounded-2xl font-bold text-base transition-all flex items-center justify-center gap-2 active:scale-98 border ${
                  highContrast 
                    ? 'border-black dark:border-white text-black dark:text-white' 
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900/50 text-slate-800 dark:text-slate-200 bg-white/30 dark:bg-slate-950/25 backdrop-blur-md shadow-sm'
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{t.hero.watchDemo}</span>
              </button>
            </motion.div>

          </div>

          {/* Hero Right: Parallax Elephant/Forest Interactive Vector Showcase */}
          <div className="lg:col-span-6 w-full flex justify-center items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden shadow-premium border border-slate-200 dark:border-slate-800/80 bg-gradient-to-b from-slate-900 to-forest-950/80 flex items-end select-none"
            >
              {/* Parallax Layer 1: Sky & Glowing Moon (Deep Background) */}
              <motion.div 
                style={{ y: ySky }} 
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                {/* Glowing moon */}
                <div className="w-36 h-36 rounded-full bg-gradient-to-tr from-amber-400 to-amber-100/10 filter blur-[4px] opacity-20 absolute top-[15%] right-[20%]" />
                {/* Subtle stars */}
                <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-10" />
              </motion.div>

              {/* Parallax Layer 2: Distant Mountains */}
              <motion.svg
                style={{ y: yMountain }}
                className="absolute bottom-0 w-full h-[60%] fill-emerald-950/40 pointer-events-none"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <path d="M0,80 L20,40 L40,65 L70,30 L90,70 L100,50 L100,100 L0,100 Z" />
              </motion.svg>

              {/* Parallax Layer 3: Mid Trees Line */}
              <motion.svg
                style={{ y: yForestMid }}
                className="absolute bottom-0 w-full h-[45%] fill-emerald-900/60 pointer-events-none"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <path d="M0,85 L10,65 L20,78 L35,55 L50,75 L65,60 L80,78 L90,62 L100,80 L100,100 L0,100 Z" />
              </motion.svg>

              {/* Parallax Layer 4: Walking Elephant Silhouette */}
              <motion.div
                style={{ y: yElephant, x: xElephant }}
                className="absolute bottom-[10%] left-0 w-28 h-20 pointer-events-none z-10"
              >
                <motion.svg
                  animate={{ 
                    y: [0, -3, 0], 
                    rotate: [0, 1.5, 0] 
                  }}
                  transition={{ 
                    duration: 1.4, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                  className="w-full h-full fill-slate-950/95 drop-shadow-[0_4px_8px_rgba(4,40,23,0.3)]"
                  viewBox="0 0 100 100"
                >
                  <path d="M92.2,45.4C90,44.1,84.4,43.2,80,44.8c-1.2,0.4-3.1-0.2-3.8-1.2c-2.4-3.7-5-5-8.8-5c-2.9,0-5.8,0.7-8.3,2.2
                    c-3.1,1.9-6.4,2.9-10.1,2.9c-7.9,0-14.7-4.4-18.4-11c-1.3-2.3-2.6-3.8-4.5-5.2c-3.1-2.2-6.6-3.2-10.4-3.2c-5.8,0-10.9,2.4-14,6.7
                    C1.8,33.5,0,38.8,0,44.4v20.4c0,2.1,1.7,3.8,3.8,3.8h2.3c2.1,0,3.8-1.7,3.8-3.8v-7.3c0,0,1.2-3.5,3.7-3.5s2.4,3.5,2.4,3.5v7.3
                    c0,2.1,1.7,3.8,3.8,3.8h2.3c2.1,0,3.8-1.7,3.8-3.8v-8.7c0,0,1.3-2.2,3.1-2.2s2.6,2.2,2.6,2.2v8.7c0,2.1,1.7,3.8,3.8,3.8h2.3
                    c2.1,0,3.8-1.7,3.8-3.8v-9.6c0,0,1.5-2.2,3.3-2.2s2.9,2.2,2.9,2.2v9.6c0,2.1,1.7,3.8,3.8,3.8h2.3c2.1,0,3.8-1.7,3.8-3.8V53.2
                    c4.3,0.3,7.6,1.4,10.6,3.6c5,3.6,9.1,8.3,13.8,12c5.9,4.6,13.5,6,20.7,3.9c5.1-1.5,9.4-4.8,11.8-9.4c1.1-2.1,1.7-4.5,1.7-7
                    C98,51.8,95.8,47.6,92.2,45.4z" />
                </motion.svg>
              </motion.div>

              {/* Parallax Layer 5: Foreground Canopy (Vines, Grass, Rocks) */}
              <motion.svg
                style={{ y: yForestFront }}
                className="absolute bottom-[-1px] w-full h-[32%] fill-[#041a0d] pointer-events-none z-20"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <path d="M0,90 C15,80 30,95 45,75 C60,65 75,85 90,70 C95,68 98,75 100,72 L100,100 L0,100 Z" />
              </motion.svg>

              {/* Glowing Safety Node Radar effect */}
              <div className="absolute top-6 left-6 z-30 flex items-center gap-2 bg-slate-950/80 backdrop-blur-md border border-emerald-500/30 px-3 py-1.5 rounded-full text-[10px] font-bold text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Simulating Live Radar Link</span>
              </div>
            </motion.div>
          </div>

        </div>
      </section>

      {/* 3. LIVE STATISTICS SECTION */}
      <section id="statistics" className="py-20 bg-slate-100/50 dark:bg-slate-950/40 relative z-10 border-y border-slate-200/60 dark:border-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className={`text-3xl md:text-4xl font-extrabold ${textPrimary}`}>{t.stats.title}</h2>
            <p className={`mt-3 ${textMuted} ${fontScale === 'large' ? 'text-lg' : 'text-sm'}`}>{t.stats.subtitle}</p>
          </div>

          {/* Grid Statistics Counters */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {[
              { label: t.stats.reports, value: 1842, suffix: "+", color: "text-emerald-600 dark:text-emerald-400" },
              { label: t.stats.villages, value: 24, suffix: "", color: "text-blue-600 dark:text-blue-400" },
              { label: t.stats.farmers, value: 4850, suffix: "+", color: "text-amber-500" },
              { label: t.stats.time, value: 3, suffix: " min", prefix: "< ", color: "text-red-500" }
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className={`p-6 text-center rounded-3xl ${cardBorder} shadow-sm hover:shadow-premium transition-all duration-300 group hover:-translate-y-1`}
              >
                <h3 className={`text-4xl md:text-5xl font-black ${stat.color} tracking-tight font-sans mb-2`}>
                  {stat.value === 3 ? (
                    <span>{stat.prefix}{stat.value}{stat.suffix}</span>
                  ) : (
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} prefix={stat.prefix} />
                  )}
                </h3>
                <p className={`text-xs md:text-sm font-bold uppercase tracking-wider ${textMuted}`}>{stat.label}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-12 flex justify-center">
            <span className="inline-flex items-center gap-1.5 text-xs text-forest-600 dark:text-emerald-400 font-semibold px-4 py-1.5 rounded-full bg-forest-500/5 dark:bg-emerald-500/10 border border-forest-500/10 dark:border-emerald-500/20">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t.stats.verify}</span>
            </span>
          </div>

        </div>
      </section>

      {/* 4. HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className={`text-3xl md:text-4xl font-extrabold ${textPrimary}`}>{t.howItWorks.title}</h2>
          <p className={`mt-3 ${textMuted} ${fontScale === 'large' ? 'text-lg' : 'text-sm'}`}>{t.howItWorks.subtitle}</p>
        </div>

        {/* Illustrated Timeline (Bilingual adaptive workflow layout) */}
        <div className="relative">
          
          {/* Continuous connector line on desktop */}
          <div className="absolute top-1/2 left-4 right-4 h-1 bg-gradient-to-r from-emerald-600/30 via-indigo-600/30 to-forest-500/30 -translate-y-1/2 hidden lg:block z-0" />
          
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-6 relative z-10">
            {t.howItWorks.steps.map((step, idx) => {
              const IconComp = dict.en.howItWorks.steps[idx].icon;
              const colorGrad = dict.en.howItWorks.steps[idx].color;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ delay: idx * 0.15, duration: 0.5 }}
                  className={`p-6 rounded-3xl ${cardBorder} shadow-sm flex flex-col items-center lg:items-start text-center lg:text-left relative hover:-translate-y-1 hover:shadow-premium transition-all duration-300`}
                >
                  {/* Step Icon Badge */}
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${colorGrad} text-white flex items-center justify-center shadow-md mb-5`}>
                    <IconComp className="w-6 h-6" />
                  </div>

                  {/* Connecting indicator in mobile */}
                  {idx < 4 && (
                    <div className="h-8 w-1 bg-slate-200 dark:bg-slate-800 lg:hidden my-3" />
                  )}

                  <h3 className={`text-lg font-bold tracking-tight mb-2 ${textPrimary}`}>
                    {step.title}
                  </h3>
                  <p className={`text-xs leading-relaxed ${textMuted}`}>
                    {step.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 5. FEATURES SHOWCASE */}
      <section id="features" className="py-24 bg-slate-100/50 dark:bg-slate-950/40 relative z-10 border-y border-slate-200/60 dark:border-slate-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className={`text-3xl md:text-4xl font-extrabold ${textPrimary}`}>{t.features.title}</h2>
            <p className={`mt-3 ${textMuted} ${fontScale === 'large' ? 'text-lg' : 'text-sm'}`}>{t.features.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {t.features.list.map((feature, idx) => {
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ delay: idx * 0.1, duration: 0.5 }}
                  className={`p-8 rounded-3xl border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900/40 shadow-sm hover:shadow-premium hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between ${
                    idx === 3 || idx === 4 ? 'md:col-span-1' : ''
                  }`}
                >
                  <div>
                    {/* Header with feature tags */}
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {feature.badge}
                      </span>
                      {idx === 0 && <Activity className="w-5 h-5 text-emerald-500" />}
                      {idx === 1 && <Bell className="w-5 h-5 text-amber-500" />}
                      {idx === 2 && <Cpu className="w-5 h-5 text-blue-500" />}
                      {idx === 3 && <Phone className="w-5 h-5 text-red-500" />}
                      {idx === 4 && <Shield className="w-5 h-5 text-indigo-500" />}
                    </div>

                    <h3 className={`text-xl font-bold tracking-tight mb-3 ${textPrimary}`}>
                      {feature.title}
                    </h3>
                    <p className={`text-xs md:text-sm leading-relaxed ${textMuted}`}>
                      {feature.desc}
                    </p>
                  </div>

                  <div className="mt-8 flex justify-end">
                    <button 
                      onClick={onFinish}
                      className="text-xs font-bold text-forest-600 dark:text-emerald-400 flex items-center gap-1 hover:underline"
                    >
                      <span>Explore</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>

        </div>
      </section>

      {/* SDG 15 IMPACT SECTION */}
      <section id="sdg15" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 border-b border-slate-200/50 dark:border-slate-900/50">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-extrabold px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 uppercase tracking-widest mb-4">
            💚 {t.sdg.badge}
          </span>
          <h2 className={`text-3xl md:text-4xl font-extrabold ${textPrimary}`}>{t.sdg.title}</h2>
          <p className={`mt-3 ${textMuted} ${fontScale === 'large' ? 'text-lg' : 'text-sm'}`}>{t.sdg.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: t.sdg.card1Title, desc: t.sdg.card1Desc, icon: "🐾", color: "from-emerald-500/10 to-teal-500/5 border-emerald-500/20" },
            { title: t.sdg.card2Title, desc: t.sdg.card2Desc, icon: "🗺️", color: "from-indigo-500/10 to-blue-500/5 border-indigo-500/20" },
            { title: t.sdg.card3Title, desc: t.sdg.card3Desc, icon: "🛡️", color: "from-purple-500/10 to-pink-500/5 border-purple-500/20" }
          ].map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: idx * 0.15, duration: 0.5 }}
              className={`p-8 rounded-3xl border bg-gradient-to-br ${item.color} shadow-sm hover:shadow-premium hover:-translate-y-1 transition-all duration-300 text-left flex flex-col gap-4`}
            >
              <div className="text-3xl">{item.icon}</div>
              <h3 className={`text-lg font-black tracking-tight ${textPrimary}`}>{item.title}</h3>
              <p className={`text-xs md:text-sm leading-relaxed ${textMuted}`}>{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 6. TESTIMONIALS SECTION */}
      <section id="testimonials" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className={`text-3xl md:text-4xl font-extrabold ${textPrimary}`}>{t.testimonials.title}</h2>
          <p className={`mt-3 ${textMuted} ${fontScale === 'large' ? 'text-lg' : 'text-sm'}`}>{t.testimonials.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {t.testimonials.list.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: idx * 0.15, duration: 0.5 }}
              className={`p-8 rounded-3xl ${cardBorder} shadow-sm hover:shadow-premium transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 relative group`}
            >
              {/* Giant elegant quotes in background */}
              <span className="absolute top-2 right-6 text-7xl font-serif text-slate-200 dark:text-slate-800/25 select-none pointer-events-none group-hover:scale-110 transition-transform">
                “
              </span>

              <p className={`text-sm italic leading-relaxed relative z-10 mb-8 ${textPrimary}`}>
                "{item.quote}"
              </p>

              <div>
                <div className="h-[1px] bg-slate-100 dark:bg-slate-800 my-4" />
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className={`text-sm font-extrabold ${textPrimary}`}>{item.author}</h4>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold">{item.role}</p>
                  </div>
                  <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                    {item.badge}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-24 bg-slate-100/50 dark:bg-slate-950/40 relative z-10 border-y border-slate-200/60 dark:border-slate-900/50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <span className="inline-block text-xs font-black uppercase tracking-widest text-forest-600 dark:text-emerald-400 mb-3">
              {locale === 'en' ? 'Transparent Pricing' : 'ಪಾರದರ್ಶಕ ಬೆಲೆ'}
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-white font-sans">
              {locale === 'en' ? 'One camera. One village protected.' : 'ಒಂದು ಕ್ಯಾಮೆರಾ. ಒಂದು ಗ್ರಾಮ ಸುರಕ್ಷಿತ.'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 max-w-2xl mx-auto">
              {locale === 'en'
                ? 'Affordable, ruggedised edge-AI hardware with local support — priced for phased forest-department rollout.'
                : 'ಕೈಗೆಟುಕುವ ಎಡ್ಜ್-ಎಐ ಸಾಧನ ಮತ್ತು ಸ್ಥಳೀಯ ಬೆಂಬಲ — ಅರಣ್ಯ ಇಲಾಖೆ ವಿಸ್ತರಣೆಗೆ.'}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: '📡', en: 'AI Device', kn: 'ಎಐ ಸಾಧನ', price: '₹40,000', unit: locale === 'en' ? 'one-time' : 'ಒಂದು ಬಾರಿ', highlight: true },
              { icon: '🔧', en: 'Installation', kn: 'ಅಳವಡಿಕೆ', price: '₹5,000', unit: locale === 'en' ? 'one-time' : 'ಒಂದು ಬಾರಿ' },
              { icon: '🛠️', en: 'AMC', kn: 'ವಾರ್ಷಿಕ ನಿರ್ವಹಣೆ', price: '₹8,000', unit: locale === 'en' ? 'per year' : 'ವರ್ಷಕ್ಕೆ' },
              { icon: '☁️', en: 'Software & Cloud', kn: 'ಸಾಫ್ಟ್‌ವೇರ್ ಮತ್ತು ಕ್ಲೌಡ್', price: '₹500', unit: locale === 'en' ? 'per month · optional' : 'ತಿಂಗಳಿಗೆ · ಐಚ್ಛಿಕ' },
            ].map((p, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className={`rounded-[28px] p-6 flex flex-col gap-3 border shadow-premium ${
                  p.highlight
                    ? 'bg-gradient-to-tr from-forest-800 to-forest-700 text-white border-emerald-700'
                    : 'bg-white dark:bg-slate-900 border-slate-200/60 dark:border-slate-800/60'
                }`}
              >
                <div className="text-3xl">{p.icon}</div>
                <div className={`text-sm font-extrabold ${p.highlight ? 'text-white' : 'text-slate-800 dark:text-slate-100'}`}>
                  {locale === 'en' ? p.en : p.kn}
                </div>
                <div className="mt-auto">
                  <div className={`text-2xl font-black ${p.highlight ? 'text-white' : 'text-slate-900 dark:text-white'}`}>{p.price}</div>
                  <div className={`text-[11px] font-bold uppercase tracking-wide ${p.highlight ? 'text-emerald-100/80' : 'text-slate-400'}`}>{p.unit}</div>
                </div>
              </motion.div>
            ))}
          </div>

          <p className="text-center text-[11px] text-slate-400 mt-8">
            {locale === 'en'
              ? '* Indicative pricing per camera site. Volume/government pricing available for multi-village deployments.'
              : '* ಪ್ರತಿ ಕ್ಯಾಮೆರಾಗೆ ಸೂಚಕ ಬೆಲೆ. ಬಹು-ಗ್ರಾಮ ಅಳವಡಿಕೆಗೆ ಸರ್ಕಾರಿ ದರ ಲಭ್ಯ.'}
          </p>
        </div>
      </section>

      {/* BOTTOM CTA BANNER */}
      <section className="py-20 relative z-10 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative rounded-[36px] overflow-hidden bg-gradient-to-tr from-forest-900 via-forest-950 to-emerald-950 border border-emerald-800/40 p-8 md:p-14 text-center shadow-premium"
          >
            {/* Background decorative circles */}
            <div className="absolute top-[-50%] left-[-20%] w-[400px] h-[400px] rounded-full bg-emerald-500/10 filter blur-[80px]" />
            <div className="absolute bottom-[-50%] right-[-20%] w-[400px] h-[400px] rounded-full bg-amber-500/10 filter blur-[80px]" />

            <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center gap-6">
              <h2 className="text-3xl md:text-5xl font-black text-white leading-tight font-sans">
                {t.cta.title}
              </h2>
              <p className="text-sm md:text-base text-emerald-100/80 leading-relaxed max-w-2xl font-medium">
                {t.cta.subtitle}
              </p>
              <button
                onClick={onFinish}
                className="mt-4 px-8 py-4 rounded-2xl bg-white hover:bg-emerald-50 text-slate-900 font-extrabold text-base shadow-lg hover:shadow-xl active:scale-97 transition-all flex items-center gap-2 border border-slate-200"
              >
                <span>{t.cta.button}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className={`relative z-10 pt-20 pb-12 border-t ${
        highContrast 
          ? 'bg-white dark:bg-black border-t-2 border-black dark:border-white' 
          : 'bg-slate-900 text-slate-400 border-slate-800'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                        {/* Footer Left: Brand info */}
            <div>
              <div className="flex items-center gap-2.5 mb-6">
                <SamanvayaLogo className="w-11 h-11" />
                <span className="text-xl font-black text-white tracking-tight">Samanvaya</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                {t.footer.tagline}
              </p>
              <div className="mt-6 text-[10px] text-slate-500 font-semibold">
                {t.footer.address}
              </div>
            </div>

            {/* Footer Middle 1: Tech Stack */}
            <div>
              <h4 className="text-sm font-extrabold text-white uppercase tracking-wider mb-6">{t.footer.tech}</h4>
              <ul className="flex flex-col gap-2.5 text-xs text-slate-400">
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Vite / React 19 / TypeScript</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Tailwind CSS v3</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Supabase Backend & Realtime</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Cloud Workflow Automation</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>Framer Motion & Lucide Icons</span>
                </li>
              </ul>
            </div>

            {/* Footer Middle 2: Contact */}
            <div>
              <h4 className="text-sm font-extrabold text-white uppercase tracking-wider mb-6">{t.footer.contact}</h4>
              <ul className="flex flex-col gap-3 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-400" />
                  <span>Range Officer: +91 80 2296 6123</span>
                </li>
                <li className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400" />
                  <span>Emergency Line: 108 / 1926</span>
                </li>
                <li className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-emerald-400" />
                  <span>karnatakaforest.gov.in</span>
                </li>
              </ul>
            </div>

            {/* Footer Right: Developers */}
            <div>
              <h4 className="text-sm font-extrabold text-white uppercase tracking-wider mb-6">{t.footer.team}</h4>
              <p className="text-xs leading-relaxed text-slate-400 mb-4">
                Collaboratively designed by Range Officers, GIS analysts, and community developers.
              </p>
              <div className="flex gap-3">
                <span className="px-2.5 py-1 rounded bg-slate-800 text-[10px] text-emerald-400 font-bold border border-slate-700">
                  Open Source
                </span>
                <span className="px-2.5 py-1 rounded bg-slate-800 text-[10px] text-emerald-400 font-bold border border-slate-700">
                  NGO Funded
                </span>
              </div>
            </div>

          </div>

          <div className="h-[1px] bg-slate-800 my-8" />

          {/* Copyright line */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500 font-medium">
            <span>&copy; {new Date().getFullYear()} Samanvaya. {t.footer.rights}</span>
            <div className="flex gap-4">
              <span className="hover:text-slate-400 cursor-pointer">Security Protocol</span>
              <span className="hover:text-slate-400 cursor-pointer">Terms of Use</span>
            </div>
          </div>

        </div>
      </footer>

      {/* 8. INTERACTIVE "WATCH LIVE DEMO" MODAL SIMULATOR */}
      <AnimatePresence>
        {isDemoOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            
            {/* Modal Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDemoOpen(false)}
              className="absolute inset-0 bg-slate-950"
            />

            {/* Modal Body Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-4xl rounded-3xl bg-slate-900 border border-slate-800 shadow-premium overflow-hidden z-10 grid grid-cols-1 lg:grid-cols-12 max-h-[90vh]"
            >
              
              {/* Left Column: Flow status steps */}
              <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800 overflow-y-auto no-scrollbar">
                
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20">
                      Live Simulation
                    </span>
                    <button 
                      onClick={() => setIsDemoOpen(false)} 
                      className="p-1 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <h3 className="text-xl font-extrabold text-white mb-2">{t.demo.title}</h3>
                  <p className="text-xs text-slate-400 mb-6">{t.demo.subtitle}</p>

                  {/* Flow Steps list */}
                  <div className="flex flex-col gap-4">
                    
                    {/* Step 1 */}
                    <div className={`p-4 rounded-2xl border transition-all duration-300 ${
                      demoStep >= 1 ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-slate-800 bg-slate-950/20'
                    }`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                          demoStep >= 1 ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-500'
                        }`}>
                          {demoStep > 1 ? <Check className="w-4 h-4" /> : '1'}
                        </div>
                        <div>
                          <h4 className={`text-xs md:text-sm font-bold ${demoStep >= 1 ? 'text-white' : 'text-slate-500'}`}>
                            {t.demo.step1}
                          </h4>
                          <p className="text-[10px] md:text-xs text-slate-400 mt-0.5">{t.demo.step1Desc}</p>
                        </div>
                      </div>
                    </div>

                    {/* Step 2 */}
                    <div className={`p-4 rounded-2xl border transition-all duration-300 ${
                      demoStep >= 2 ? 'border-blue-500/30 bg-blue-500/5' : 'border-slate-800 bg-slate-950/20'
                    }`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                          demoStep >= 2 ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500'
                        }`}>
                          {demoStep > 2 ? <Check className="w-4 h-4" /> : '2'}
                        </div>
                        <div>
                          <h4 className={`text-xs md:text-sm font-bold ${demoStep >= 2 ? 'text-white' : 'text-slate-500'}`}>
                            {t.demo.step2}
                          </h4>
                          <p className="text-[10px] md:text-xs text-slate-400 mt-0.5">{t.demo.step2Desc}</p>
                        </div>
                      </div>
                    </div>

                    {/* Step 3 */}
                    <div className={`p-4 rounded-2xl border transition-all duration-300 ${
                      demoStep >= 3 ? 'border-purple-500/30 bg-purple-500/5' : 'border-slate-800 bg-slate-950/20'
                    }`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                          demoStep >= 3 ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-500'
                        }`}>
                          {demoStep > 3 ? <Check className="w-4 h-4" /> : '3'}
                        </div>
                        <div>
                          <h4 className={`text-xs md:text-sm font-bold ${demoStep >= 3 ? 'text-white' : 'text-slate-500'}`}>
                            {t.demo.step3}
                          </h4>
                          <p className="text-[10px] md:text-xs text-slate-400 mt-0.5">{t.demo.step3Desc}</p>
                        </div>
                      </div>
                    </div>

                    {/* Step 4 */}
                    <div className={`p-4 rounded-2xl border transition-all duration-300 ${
                      demoStep >= 4 ? 'border-amber-500/30 bg-amber-500/5' : 'border-slate-800 bg-slate-950/20'
                    }`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                          demoStep >= 4 ? 'bg-amber-600 text-white' : 'bg-slate-800 text-slate-500'
                        }`}>
                          {demoStep >= 4 ? <Check className="w-4 h-4" /> : '4'}
                        </div>
                        <div>
                          <h4 className={`text-xs md:text-sm font-bold ${demoStep >= 4 ? 'text-white' : 'text-slate-500'}`}>
                            {t.demo.step4}
                          </h4>
                          <p className="text-[10px] md:text-xs text-slate-400 mt-0.5">{t.demo.step4Desc}</p>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Simulation Control Buttons */}
                <div className="flex gap-4 mt-8">
                  <button
                    onClick={startSimulation}
                    disabled={demoRunning}
                    className="flex-1 py-3.5 rounded-2xl bg-forest-700 hover:bg-forest-600 disabled:bg-slate-800 text-white font-extrabold text-xs md:text-sm flex items-center justify-center gap-1.5 transition-all shadow-md"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>{demoRunning ? t.demo.running : t.demo.play}</span>
                  </button>
                  <button
                    onClick={resetSimulation}
                    className="px-5 py-3.5 rounded-2xl bg-slate-850 hover:bg-slate-800 border border-slate-700 text-slate-350 text-xs md:text-sm font-semibold transition-all"
                  >
                    {t.demo.reset}
                  </button>
                </div>

              </div>

              {/* Right Column: Phone Mock/Notification Simulator */}
              <div className="lg:col-span-5 bg-slate-950 p-6 md:p-8 flex items-center justify-center relative overflow-hidden">
                
                {/* Background visual detail */}
                <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-10 pointer-events-none" />

                {/* Phone Frame */}
                <div className="w-[230px] h-[440px] rounded-[40px] border-[6px] border-slate-800 bg-[#0e1628] shadow-2xl relative flex flex-col items-center justify-between p-3.5 overflow-hidden">
                  
                  {/* Speaker Bar & Camera dot */}
                  <div className="w-20 h-4 bg-slate-800 rounded-full absolute top-1.5 left-1/2 -translate-x-1/2 flex items-center justify-center gap-1">
                    <span className="w-6 h-[2px] bg-slate-900 rounded-full" />
                    <span className="w-1.5 h-1.5 bg-slate-900 rounded-full" />
                  </div>

                  {/* Phone Screen Head */}
                  <div className="w-full flex justify-between items-center text-[9px] font-bold text-slate-500 mt-2 px-1">
                    <span>9:35 AM</span>
                    <div className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded bg-slate-600" />
                      <span className="w-3.5 h-2 rounded-sm bg-emerald-500" />
                    </div>
                  </div>

                  {/* Dynamic map preview / alert preview screen content */}
                  <div className="flex-grow w-full flex flex-col justify-center items-center relative my-4 rounded-2xl overflow-hidden bg-[#0a0f1d] border border-slate-900">
                    
                    {/* Simulated mini Map */}
                    <div className="absolute inset-0 bg-[radial-gradient(#1e3a2b_1px,transparent_1px)] [background-size:12px_12px] opacity-15" />
                    
                    {/* Kalkere village marker */}
                    <div className="absolute top-[60%] left-[50%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10">
                      <div className="w-6 h-6 rounded-full bg-forest-500/20 border border-forest-500/80 flex items-center justify-center pulse-glow-safe">
                        <MapPin className="w-3 h-3 text-emerald-400" />
                      </div>
                      <span className="text-[7px] font-extrabold text-emerald-400 mt-0.5">Kalkere</span>
                    </div>

                    {/* Active elephant spot danger zone */}
                    {demoStep >= 1 && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="absolute top-[35%] left-[60%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10"
                      >
                        <div className="w-8 h-8 rounded-full bg-red-500/25 border border-red-500 flex items-center justify-center pulse-glow-danger">
                          <AlertTriangle className="w-4 h-4 text-red-500 animate-bounce" />
                        </div>
                        <span className="text-[7px] font-extrabold text-red-500 mt-0.5">Alert Node</span>
                      </motion.div>
                    )}

                    {/* AI verification line flow */}
                    {demoStep >= 2 && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.8 }}
                        className="absolute inset-0 border border-blue-500/25 rounded-2xl pointer-events-none flex items-start justify-center pt-2"
                      >
                        <span className="text-[6px] font-bold uppercase tracking-wider text-blue-400 px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/25 animate-pulse">
                          AI Verification Active
                        </span>
                      </motion.div>
                    )}

                    {/* Dispatch transmission rays */}
                    {demoStep >= 3 && (
                      <svg className="absolute inset-0 w-full h-full stroke-purple-500 stroke-[1.5] fill-none stroke-dasharray-[4]">
                        <path d="M 130 90 Q 100 130 100 200" />
                      </svg>
                    )}

                    {/* Default screen backdrop instructions */}
                    {demoStep === 0 && (
                      <div className="text-center p-4">
                        <Activity className="w-8 h-8 text-slate-700 mx-auto mb-2 animate-pulse" />
                        <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">
                          Awaiting Alert Trigger
                        </span>
                      </div>
                    )}

                  </div>

                  {/* SMS Alert Pop-up Notification at final step */}
                  <AnimatePresence>
                    {demoStep >= 4 && (
                      <motion.div
                        initial={{ y: 80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 80, opacity: 0 }}
                        className="w-full bg-slate-900 border border-amber-500/40 rounded-2xl p-2.5 absolute bottom-12 left-0 right-0 mx-2 shadow-2xl z-20"
                      >
                        <div className="flex items-start gap-2">
                          <div className="w-6 h-6 rounded-lg bg-amber-500 flex items-center justify-center text-white shrink-0 mt-0.5">
                            <Volume2 className="w-3.5 h-3.5 animate-bounce" />
                          </div>
                          <div>
                            <div className="flex justify-between items-center w-full">
                              <span className="text-[8px] font-black text-amber-400 uppercase tracking-wider">Samanvaya Broadcast</span>
                              <span className="text-[7px] text-slate-500 font-bold">Now</span>
                            </div>
                            <p className="text-[8px] md:text-[9px] text-slate-200 mt-1 leading-normal">
                              {t.demo.mockSms}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Home Bar indicator */}
                  <div className="w-16 h-[3px] bg-slate-800 rounded-full mb-1" />

                </div>

              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
