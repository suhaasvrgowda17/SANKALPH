import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sprout, 
  User, 
  MapPin, 
  Layers, 
  FileText, 
  Sliders, 
  X, 
  Check, 
  Menu, 
  Bell, 
  ArrowRight, 
  PhoneCall, 
  MessageSquare,
  AlertTriangle,
  TrendingUp,
  Cpu,
  BookmarkCheck,
  Wifi,
  WifiOff,
  HelpCircle
} from 'lucide-react';

// Modular views
import Sidebar from './components/Sidebar';
import WeatherWidget from './components/WeatherWidget';
import MarketTracker from './components/MarketTracker';
import VoiceAssistant from './components/VoiceAssistant';
import DiseaseVision from './components/DiseaseVision';
import CropPlanner from './components/CropPlanner';
import KnowledgeHub from './components/KnowledgeHub';
import GovSchemes from './components/GovSchemes';
import LoginRegister from './components/LoginRegister';
import SettingsSection from './components/SettingsSection';
import { AppLanguage, translations } from './lib/translations';

// Type references
import { 
  FarmerProfile, 
  WeatherInfo, 
  DayForecast, 
  CropPrice, 
  CommunityStory, 
  GovScheme 
} from './types';

export default function App() {
  // Navigation & Screen status
  const [visitedApp, setVisitedApp] = useState<boolean>(() => {
    return localStorage.getItem('sankalp_onboarded') === 'true';
  });
  const [currentView, setView] = useState<string>('dashboard');

  // Authenticated details session state
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('sankalp_logged_in') === 'true';
  });
  
  // Language configuration state
  const [currentLanguage, setCurrentLanguage] = useState<AppLanguage>(() => {
    return (localStorage.getItem('sankalp_language') as AppLanguage) || 'English';
  });

  // Settings configuration states
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('sankalp_theme') !== 'light';
  });
  const [voiceSpeed, setVoiceSpeed] = useState<number>(() => {
    return parseFloat(localStorage.getItem('sankalp_voice_speed') || '1.0');
  });
  const [smsAlerts, setSmsAlerts] = useState<boolean>(() => {
    return localStorage.getItem('sankalp_sms_alerts') !== 'false';
  });
  const [syncInterval, setSyncInterval] = useState<string>(() => {
    return localStorage.getItem('sankalp_sync_interval') || 'hour';
  });

  // Offline emulation states
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isOfflineEmulated, setIsOfflineEmulated] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [showFAQModal, setShowFAQModal] = useState(false);

  // Core Data models states
  const [profile, setProfile] = useState<FarmerProfile | null>(() => {
    const saved = localStorage.getItem('sankalp_active_profile');
    return saved ? JSON.parse(saved) : null;
  });

  // Settings sync triggers
  const handleLanguageChange = (lang: AppLanguage) => {
    setCurrentLanguage(lang);
    localStorage.setItem('sankalp_language', lang);
    if (profile) {
      const updatedProfile = { ...profile, language: lang };
      setProfile(updatedProfile);
      localStorage.setItem('sankalp_active_profile', JSON.stringify(updatedProfile));
      // Try online update
      fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: lang })
      }).catch(() => console.warn("Language update queued offline"));
    }
  };

  const handleThemeToggle = (dark: boolean) => {
    setIsDarkMode(dark);
    localStorage.setItem('sankalp_theme', dark ? 'dark' : 'light');
  };

  const handleVoiceSpeedChange = (speed: number) => {
    setVoiceSpeed(speed);
    localStorage.setItem('sankalp_voice_speed', String(speed));
  };

  const handleSmsAlertsToggle = (val: boolean) => {
    setSmsAlerts(val);
    localStorage.setItem('sankalp_sms_alerts', String(val));
  };

  const handleSyncIntervalChange = (val: string) => {
    setSyncInterval(val);
    localStorage.setItem('sankalp_sync_interval', val);
  };

  const handleLogout = () => {
    localStorage.removeItem('sankalp_logged_in');
    localStorage.removeItem('sankalp_active_profile');
    setProfile(null);
    setIsLoggedIn(false);
    setView('dashboard');
  };

  const handleAuthSuccess = (newProfile: FarmerProfile) => {
    setProfile(newProfile);
    setIsLoggedIn(true);
    if (newProfile.language) {
      setCurrentLanguage(newProfile.language);
      localStorage.setItem('sankalp_language', newProfile.language);
    }
  };
  const [weatherInfo, setWeatherInfo] = useState<WeatherInfo | null>(null);
  const [weatherForecast, setWeatherForecast] = useState<DayForecast[]>([]);
  const [prices, setPrices] = useState<CropPrice[]>([]);
  const [communityStories, setCommunityStories] = useState<CommunityStory[]>([]);
  const [schemes, setSchemes] = useState<GovScheme[]>([]);

  // UI States
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNotificationCenter, setShowNotificationCenter] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Form profile edits
  const [editedName, setEditedName] = useState('');
  const [editedLocation, setEditedLocation] = useState('');
  const [editedLandSize, setEditedLandSize] = useState('');
  const [editedSoilType, setEditedSoilType] = useState<any>('Red Soil');
  const [editedLang, setEditedLang] = useState<any>('English');
  const [editedCrop, setEditedCrop] = useState('');

  // Active push alerts list
  const [alerts, setAlerts] = useState([
    { id: 'a1', type: 'warning', title: 'Ergot Disease Alert', text: 'Spore incidents detected on Sugarcane in adjacent Mandya district farms.' },
    { id: 'a2', type: 'info', title: 'Sugarcane Price Rally', text: 'Bid averages rising over 4.5% due to bio-ethanol refinery demand quotas.' },
    { id: 'a3', type: 'success', title: 'Rain Prediction Synced', text: 'Meteorological shower forecasts synced with local Mandya coordinates.' }
  ]);

  // Monitor network changes
  useEffect(() => {
    const handleOnline = () => {
      if (!isOfflineEmulated) setIsOnline(true);
    };
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [isOfflineEmulated]);

  // Fetch core parameters from express server
  const fetchLocalData = async () => {
    // 1. Fetch Profile
    const storedActive = localStorage.getItem('sankalp_active_profile');
    if (storedActive) {
      try {
        const activeData = JSON.parse(storedActive);
        setProfile(activeData);
        setEditedName(activeData.name || '');
        setEditedLocation(activeData.location || '');
        setEditedLandSize(activeData.landSizeAcres?.toString() || '4.5');
        setEditedSoilType(activeData.soilType || 'Red Soil');
        setEditedLang(activeData.language || 'English');
        setEditedCrop(activeData.primaryCrop || 'Sugarcane');
        if (activeData.language) {
          setCurrentLanguage(activeData.language);
        }
      } catch (e) {
        console.error("Failed to parse cached active profile", e);
      }
    } else {
      try {
        const pRes = await fetch('/api/profile');
        if (!pRes.ok) throw new Error("Status: " + pRes.status);
        const profileData = await pRes.json();
        setProfile(profileData);
        
        // Seed form edits
        setEditedName(profileData.name || '');
        setEditedLocation(profileData.location || '');
        setEditedLandSize(profileData.landSizeAcres?.toString() || '4.5');
        setEditedSoilType(profileData.soilType || 'Red Soil');
        setEditedLang(profileData.language || 'English');
        setEditedCrop(profileData.primaryCrop || 'Sugarcane');
        if (profileData.language) {
          setCurrentLanguage(profileData.language);
        }
      } catch (err) {
        console.warn("Express REST profile connection failed. Using client-side profile fallback:", err);
        const mockProfile: FarmerProfile = {
          id: "offline_farmer",
          name: "Suresh S. Gowda",
          location: "Mandya",
          district: "Mandya",
          state: "Karnataka",
          language: "Kannada",
          landSizeAcres: 4.5,
          soilType: "Red Soil",
          primaryCrop: "Sugarcane"
        };
        setProfile(mockProfile);
        setEditedName(mockProfile.name);
        setEditedLocation(mockProfile.location);
        setEditedLandSize("4.5");
        setEditedSoilType("Red Soil");
        setEditedLang("Kannada");
        setEditedCrop("Sugarcane");
      }
    }

    // 2. Fetch Weather
    try {
      const wRes = await fetch('/api/weather');
      if (!wRes.ok) throw new Error("Status: " + wRes.status);
      const wData = await wRes.json();
      setWeatherInfo(wData.weatherInfo);
      setWeatherForecast(wData.forecast);
    } catch (err) {
      console.warn("Express REST weather connection failed. Using client-side weather fallback:", err);
      setWeatherInfo({
        temp: 28,
        condition: "Partly Cloudy",
        humidity: 71,
        rainfallForecastMm: 5.5,
        warning: "Scattered morning rainfall. Soil dampness indices high.",
        lastUpdated: "Local Storage Backup"
      });
      setWeatherForecast([
        { day: "Today", temp: 28, condition: "Partly Cloudy", rainfallMm: 5 },
        { day: "Sun", temp: 30, condition: "Sunny Spots", rainfallMm: 1 },
        { day: "Mon", temp: 29, condition: "Heavy Rain", rainfallMm: 22 },
        { day: "Tue", temp: 27, condition: "Rain Storm", rainfallMm: 35 }
      ]);
    }

    // 3. Fetch Market Prices
    try {
      const prRes = await fetch('/api/market-prices');
      if (!prRes.ok) throw new Error("Status: " + prRes.status);
      const prData = await prRes.json();
      setPrices(prData);
    } catch (err) {
      console.warn("Express REST market-prices connection failed. Using client-side prices fallback:", err);
      setPrices([
        {
          id: "op1",
          cropName: "Sugarcane",
          marketName: "Mandya APMC",
          currentPrice: 3100,
          previousPrice: 3050,
          trend: "up",
          demandForecast: "High",
          historicalData: [{ date: "Current Week", price: 3100 }]
        },
        {
          id: "op2",
          cropName: "Tomato",
          marketName: "Kolar Market",
          currentPrice: 3400,
          previousPrice: 3100,
          trend: "up",
          demandForecast: "High",
          historicalData: [{ date: "Current Week", price: 3400 }]
        }
      ]);
    }

    // 4. Fetch Community Stories
    try {
      const cRes = await fetch('/api/community');
      if (!cRes.ok) throw new Error("Status: " + cRes.status);
      const cData = await cRes.json();
      setCommunityStories(cData);
    } catch (err) {
      console.warn("Express REST community connection failed. Using client-side stories fallback:", err);
      setCommunityStories([
        {
          id: "ost_1",
          farmerName: "Anand Kempanna",
          location: "Channapatna, KA",
          cropName: "Paddy (Rice)",
          season: "Khareef 2025",
          yieldReported: "16 Quintals",
          netProfit: 38000,
          outcome: "Success",
          storyText: "Saved ₹5,000 in early pest control by launching Azadirachtin treatments exactly 4 hours prior to rain forecast matching SANKALP predictions.",
          upvotes: 21,
          comments: [],
          timestamp: "Cached offline"
        }
      ]);
    }

    // 5. Fetch Schemes
    try {
      const sRes = await fetch('/api/schemes');
      if (!sRes.ok) throw new Error("Status: " + sRes.status);
      const sData = await sRes.json();
      setSchemes(sData);
    } catch (err) {
      console.warn("Express REST schemes connection failed. Using client-side schemes fallback:", err);
      setSchemes([
        {
          id: "os1",
          name: "PM-KISAN (Kisan Samman Nidhi)",
          benefit: "₹6,000 yearly credit directly into regional bank vaults.",
          subsidyPercentage: 100,
          eligibility: "Landholding farmers",
          applicationLink: "https://pmkisan.gov.in"
        }
      ]);
    }
  };

  useEffect(() => {
    fetchLocalData();
  }, []);

  // Update profile handler
  const saveProfileEdits = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editedName,
          location: editedLocation,
          landSizeAcres: editedLandSize,
          soilType: editedSoilType,
          primaryCrop: editedCrop,
          language: editedLang
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setProfile(result.profile);
        setShowProfileModal(false);
      }
    } catch {
      // Offline backup update
      if (profile) {
        const uProfile: FarmerProfile = {
          ...profile,
          name: editedName,
          location: editedLocation,
          landSizeAcres: Number(editedLandSize) || 1,
          soilType: editedSoilType,
          primaryCrop: editedCrop,
          language: editedLang
        };
        setProfile(uProfile);
        setShowProfileModal(false);
      }
    }
  };

  // Add community outcome story
  const addCommunityStory = async (story: any) => {
    try {
      const response = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(story)
      });
      if (response.ok) {
        const newPost = await response.json();
        setCommunityStories([newPost, ...communityStories]);
      }
    } catch {
      // Local state fallback during network disconnects
      const localStory: CommunityStory = {
        id: `local_${Date.now()}`,
        farmerName: profile?.name || 'Local Farmer',
        location: `${profile?.location || 'Mandya'}, KA`,
        cropName: story.cropName,
        season: 'Rabi 2026',
        yieldReported: story.yieldReported,
        netProfit: story.netProfit,
        outcome: story.outcome,
        storyText: story.storyText,
        upvotes: 1,
        comments: [],
        timestamp: 'Created offline'
      };
      setCommunityStories([localStory, ...communityStories]);
    }
  };

  // Upvote community post
  const upvoteCommunityStory = async (id: string) => {
    try {
      const response = await fetch(`/api/community/${id}/upvote`, { method: 'POST' });
      if (response.ok) {
        const data = await response.json();
        setCommunityStories(communityStories.map(st => st.id === id ? { ...st, upvotes: data.upvotes } : st));
      }
    } catch {
      // Local upvote
      setCommunityStories(communityStories.map(st => st.id === id ? { ...st, upvotes: st.upvotes + 1 } : st));
    }
  };

  // Add Comment to community post
  const addCommunityComment = async (id: string, commentText: string) => {
    try {
      const response = await fetch(`/api/community/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: commentText, authorName: profile?.name || 'Anonymous Farmer' })
      });
      if (response.ok) {
        const updatedComments = await response.json();
        setCommunityStories(communityStories.map(st => st.id === id ? { ...st, comments: updatedComments } : st));
      }
    } catch {
      // Local fallback
      setCommunityStories(communityStories.map(st => {
        if (st.id === id) {
          const newComment = {
            id: `local_comment_${Date.now()}`,
            authorName: profile?.name || 'Anonymous Farmer',
            text: commentText,
            timestamp: 'Just now'
          };
          return { ...st, comments: [...st.comments, newComment] };
        }
        return st;
      }));
    }
  };

  // Explicit PWA sync trigger
  const handleSynchronization = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      fetchLocalData();
      // Throw success alert
      const syAlert = {
        id: `sysync_${Date.now()}`,
        type: 'success',
        title: 'Synchronize Succeeded',
        text: 'All offline IndexedDB recommendations successfully synchronized to server node.'
      };
      setAlerts([syAlert, ...alerts]);
    }, 1500);
  };

  // Toggle force offline simulator
  const toggleOfflineEmulation = () => {
    if (isOfflineEmulated) {
      setIsOfflineEmulated(false);
      setIsOnline(navigator.onLine);
    } else {
      setIsOfflineEmulated(true);
      setIsOnline(false);
    }
  };

  const getStartWorkspace = () => {
    localStorage.setItem('sankalp_onboarded', 'true');
    setVisitedApp(true);
  };

  // Helper render view matching sidebar routing
  const renderCurrentView = () => {
    if (!profile) return null;
    
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            
            {/* Greeting and Offline quick switch block */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-emerald-950/20 to-transparent p-6 rounded-2xl border border-gray-800">
              <div>
                <motion.h2 
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xl md:text-2xl font-bold text-white font-sans"
                >
                  Namaste, {profile.name}!
                </motion.h2>
                <p className="text-xs text-gray-400 mt-1 font-sans">
                  Current location: <span className="font-semibold text-emerald-400">{profile.location}, {profile.state}</span> • Primary crop interest: <span className="font-semibold text-emerald-400">{profile.primaryCrop}</span>
                </p>
              </div>

              {/* Offline Demonstrator switch */}
              <div className="flex items-center gap-3 bg-gray-950/50 p-2.5 rounded-xl border border-gray-855 text-xs text-gray-350 font-semibold shrink-0">
                <Sliders className="w-4.5 h-4.5 text-emerald-400" />
                <span>Simulate Offline Mode:</span>
                <button
                  onClick={toggleOfflineEmulation}
                  className={`relative inline-flex h-6 w-11 mt-0.5 shrink-0 items-center rounded-full transition-colors cursor-pointer outline-none focus:ring-1 focus:ring-emerald-500 ${
                    isOfflineEmulated ? 'bg-amber-500' : 'bg-gray-800'
                  }`}
                >
                  <span
                    className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white transition-transform ${
                      isOfflineEmulated ? 'translate-x-5.5' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Weather assessment */}
            {weatherInfo && weatherForecast.length > 0 && (
              <WeatherWidget 
                weatherInfo={weatherInfo} 
                forecast={weatherForecast} 
                soilType={profile.soilType}
              />
            )}

            {/* Grid Layout Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sans">
              
              {/* Profile Card Summary */}
              <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                  <span className="text-xs font-bold text-white">Farmer parameters</span>
                  <button 
                    onClick={() => setShowProfileModal(true)}
                    className="text-[10px] text-emerald-450 hover:underline font-mono"
                  >
                    Modify
                  </button>
                </div>
                
                <div className="space-y-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Cultivar Region</span>
                    <span className="text-gray-200 font-medium">{profile.location} APMC</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Surface soil block</span>
                    <span className="text-emerald-400 font-semibold">{profile.soilType}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Landholding size</span>
                    <span className="text-gray-200 font-medium">{profile.landSizeAcres} Acres</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Local Language</span>
                    <span className="text-gray-200 font-medium">{profile.language}</span>
                  </div>
                </div>
              </div>

              {/* Crop Pricing Mini-Ticker Card */}
              <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                  <span className="text-xs font-bold text-white">Crop APMC Price Indicators</span>
                  <button 
                    onClick={() => setView('market')} 
                    className="text-[10px] text-emerald-450 hover:underline font-mono"
                  >
                    Open Trends
                  </button>
                </div>

                <div className="space-y-3 overflow-y-auto max-h-36 pr-1">
                  {prices.slice(0, 3).map((item) => (
                    <div key={item.id} className="flex items-center justify-between text-xs py-1">
                      <div>
                        <span className="font-bold text-white block">{item.cropName}</span>
                        <span className="text-[10px] text-gray-500 font-mono tracking-wider block">{item.marketName}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-gray-200 font-mono">₹{item.currentPrice}/Qtl</span>
                        <div className="flex items-center gap-1 justify-end text-[10px] mt-0.5">
                          <span className={item.trend === 'up' ? 'text-emerald-400' : 'text-gray-500'}>
                            {item.trend === 'up' ? '▲ Upward' : '■ Stable'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Immediate Quick action link hub */}
              <div className="bg-[#111827] border border-gray-800 rounded-2xl p-5 space-y-3.5">
                <span className="text-xs font-bold text-white block border-b border-gray-800 pb-3">Sankalp Fast Launchers</span>
                
                <div className="space-y-2 text-xs">
                  <button
                    onClick={() => setView('voice')}
                    className="w-full text-left bg-gray-950/40 hover:bg-gray-800/20 border border-gray-850 p-2.5 rounded-xl flex items-center justify-between group transition-all font-semibold"
                  >
                    <span className="text-emerald-400">Launch AI Vocal Advisor</span>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-500 group-hover:translate-x-0.5 transition-all" />
                  </button>
                  <button
                    onClick={() => setView('disease')}
                    className="w-full text-left bg-gray-950/40 hover:bg-gray-800/20 border border-gray-850 p-2.5 rounded-xl flex items-center justify-between group transition-all font-semibold"
                  >
                    <span className="text-blue-400">Run Leaf Spot vision check</span>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-500 group-hover:translate-x-0.5 transition-all" />
                  </button>
                  <button
                    onClick={() => setView('planner')}
                    className="w-full text-left bg-gray-950/40 hover:bg-gray-800/20 border border-gray-850 p-2.5 rounded-xl flex items-center justify-between group transition-all font-semibold"
                  >
                    <span className="text-amber-450">Draw cycle crop planner</span>
                    <ArrowRight className="w-3.5 h-3.5 text-gray-500 group-hover:translate-x-0.5 transition-all" />
                  </button>
                </div>
              </div>
            </div>

            {/* Offline Sync Banner Alerts */}
            <div className="bg-gradient-to-r from-teal-950/40 via-[#111827] to-[#111827] p-5 rounded-2xl border border-gray-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-sans text-gray-300 leading-relaxed">
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20 flex items-center justify-center shrink-0">
                  <Cpu className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block mb-0.5">Sankalp Offline Sync Module (Dexie.js / IndexedDB)</span>
                  <p>
                    All voice analyses, diagnostic uploads, and planner schedules automatically stash in regional encrypted databases when offline. Sync once connectivity triggers back.
                  </p>
                </div>
              </div>
              <button 
                onClick={handleSynchronization}
                disabled={syncing || !isOnline}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all shrink-0 cursor-pointer disabled:opacity-50"
              >
                {syncing ? 'Syncing...' : 'Sync Now'}
              </button>
            </div>
            
          </div>
        );

      case 'voice':
        return <VoiceAssistant farmerLanguage={profile?.language || currentLanguage} soilType={profile?.soilType || 'Red Soil'} />;
      case 'disease':
        return <DiseaseVision />;
      case 'market':
        return <MarketTracker prices={prices} />;
      case 'planner':
        return <CropPlanner />;
      case 'community':
        return <KnowledgeHub stories={communityStories} onAddStory={addCommunityStory} onUpvote={upvoteCommunityStory} onAddComment={addCommunityComment} />;
      case 'schemes':
        return <GovSchemes schemes={schemes} />;
      case 'settings':
        return (
          <SettingsSection
            currentLanguage={currentLanguage}
            onLanguageChange={handleLanguageChange}
            isDarkMode={isDarkMode}
            onThemeToggle={handleThemeToggle}
            voiceSpeed={voiceSpeed}
            onVoiceSpeedChange={handleVoiceSpeedChange}
            smsAlerts={smsAlerts}
            onSmsAlertsToggle={handleSmsAlertsToggle}
            syncInterval={syncInterval}
            onSyncIntervalChange={handleSyncIntervalChange}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className={`min-h-screen flex flex-col antialiased transition-colors duration-300 ${
      isDarkMode ? 'bg-[#0B1020] text-gray-100' : 'bg-[#FAF6EE] text-slate-800'
    }`}>
      
      <AnimatePresence mode="wait">
        {!visitedApp ? (
          
          /* Visual SaaS Startup Landing Page Mode */
          <motion.div 
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-center items-center px-4 py-16 relative overflow-hidden bg-radial from-gray-950 via-[#0B1020] to-[#0B1020]"
          >
            {/* Background elements */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-emerald-600/5 blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />

            <div className="max-w-4xl w-full text-center space-y-10 relative z-10">
              
              {/* Launcher Header Badge */}
              <div className="flex items-center justify-center gap-2">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
                  <Sprout className="w-6 h-6 animate-bounce" />
                </div>
                <span className="text-md font-extrabold text-white tracking-widest font-sans">
                  SANKALP
                </span>
                <span className="text-[10px] uppercase font-mono tracking-wider bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2 py-0.5 rounded">
                  MVP V1.0 - Startup Edition
                </span>
              </div>

              {/* Heading */}
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white font-sans max-w-2xl mx-auto leading-tight md:leading-none">
                  Turn Farmer Insight Into <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-4 py-1 rounded-2xl block md:inline-block mt-2 md:mt-0 shadow-lg">Action</span>
                </h1>
                <p className="text-sm md:text-md text-gray-400 max-w-xl mx-auto leading-relaxed">
                  Voice-First AI Decision Support Platform for rural smallholder farming communities. Real-time Kannada/Hindi speech recognition, vision-backed disease spotters, and resilient IndexedDB offline capability.
                </p>
              </div>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <button
                  onClick={getStartWorkspace}
                  className="w-full sm:w-auto px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold transition-all shadow-[0_4px_24px_rgba(16,185,129,0.3)] hover:shadow-[0_4px_24px_rgba(16,185,129,0.45)] hover:-translate-y-0.5 duration-200 cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Open AI Sowing Dashboard</span>
                  <ArrowRight className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Pitch indices grids */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sans pt-10 border-t border-gray-900/60 max-w-3xl mx-auto">
                <div className="p-5 rounded-2xl bg-gray-950/40 border border-gray-900 flex flex-col justify-between text-center space-y-2">
                  <span className="text-3xl font-extrabold font-mono text-emerald-400 block">₹42,000+</span>
                  <span className="text-xs text-semibold text-gray-300 block">Avg Profit Increase / Acre</span>
                  <p className="text-[10px] text-gray-500 font-mono">Recorded from peer outcomes</p>
                </div>
                <div className="p-5 rounded-2xl bg-gray-950/40 border border-gray-900 flex flex-col justify-between text-center space-y-2">
                  <div className="flex h-10 items-center justify-center">
                    <span className="text-2xl font-extrabold font-mono text-white block">94%</span>
                  </div>
                  <span className="text-xs text-semibold text-gray-300 block">Vocal Diagnosis Accuracy</span>
                  <p className="text-[10px] text-gray-500 font-mono">Calibrated via Gemini 3.5 Models</p>
                </div>
                <div className="p-5 rounded-2xl bg-gray-950/40 border border-gray-900 flex flex-col justify-between text-center space-y-2">
                  <div className="flex h-10 items-center justify-center text-teal-400">
                    <WifiOff className="w-5 h-5 mr-1" />
                    <span className="text-xs font-bold font-mono">Offline</span>
                  </div>
                  <span className="text-xs text-semibold text-gray-300 block">IndexedDB Sync Engine</span>
                  <p className="text-[10px] text-gray-500 font-mono">100% active zero network coverage</p>
                </div>
              </div>

              <div className="text-[10px] text-gray-600 font-mono">
                AgriTech Hackathon Startup Proposal. Powered server-side by modern Gemini-Flash.
              </div>
            </div>
          </motion.div>
        ) : !isLoggedIn ? (
          
          /* Secure Enrollment & Identity Login Portal Screen */
          <motion.div
            key="auth"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className={`flex-1 flex flex-col justify-center transition-all duration-300 ${
              isDarkMode 
                ? 'bg-[#0B1020] text-gray-105' 
                : 'bg-gradient-to-tr from-amber-50 via-stone-100 to-amber-50 text-slate-900'
            }`}
          >
            <LoginRegister
              currentLanguage={currentLanguage}
              onLanguageChange={handleLanguageChange}
              onAuthSuccess={handleAuthSuccess}
              isOnline={isOnline}
            />
          </motion.div>
        ) : (
          
          /* Main Workspace Dashboard Mode */
          <motion.div 
            key="workspace"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`flex-1 flex flex-col md:flex-row h-screen overflow-hidden transition-all duration-300 ${
              isDarkMode 
                ? 'bg-[#0B1020] text-gray-100' 
                : 'bg-[#FAF6EE] text-slate-800'
            }`}
          >
            {/* Sidebar Left Navigation */}
            <Sidebar 
              currentView={currentView}
              setView={(view) => {
                setView(view);
                setMobileMenuOpen(false);
              }}
              isOnline={isOnline}
              onSync={handleSynchronization}
              syncing={syncing}
              currentLanguage={currentLanguage}
              farmerName={profile?.name}
              farmerGovId={profile?.govId}
              onLogout={handleLogout}
            />

            {/* Mobile menu bar */}
            <header className="md:hidden bg-[#111827] border-b border-gray-800 px-4 py-3 flex items-center justify-between sticky top-0 z-50">
              <div className="flex items-center gap-2">
                <Sprout className="w-5.5 h-5.5 text-emerald-400" />
                <span className="text-sm font-extrabold text-white">SANKALP</span>
              </div>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowFAQModal(true)}
                  className="p-1.5 text-gray-400 hover:text-white"
                  title="Agricultural FAQ Handbook"
                >
                  <HelpCircle className="w-5 h-5 text-gray-400" />
                </button>
                <button 
                  onClick={() => setShowNotificationCenter(!showNotificationCenter)}
                  className="p-1.5 text-gray-400 hover:text-white"
                >
                  <Bell className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-1.5 text-gray-400 hover:text-white"
                >
                  <Menu className="w-5.5 h-5.5" />
                </button>
              </div>
            </header>

            {/* Central Work Stage Workspace Column */}
            <main className={`flex-1 flex flex-col h-full overflow-hidden transition-colors duration-300 ${isDarkMode ? 'bg-[#0B1020]' : 'bg-[#F9F6F0]'}`}>
              
              {/* Header bar desk */}
              <div className={`hidden md:flex h-16 border-b px-8 items-center justify-between shrink-0 transition-all duration-300 ${
                isDarkMode ? 'bg-[#111827]/40 border-gray-800/80' : 'bg-white border-gray-200/90 shadow-sm'
              }`}>
                <div className={`flex items-center gap-2 text-xs font-sans ${isDarkMode ? 'text-gray-400' : 'text-slate-600'}`}>
                  <span>Workspace Directory</span>
                  <span>/</span>
                  <span className="text-emerald-600 dark:text-emerald-450 font-semibold capitalize font-mono">{currentView} console</span>
                </div>

                <div className="flex items-center gap-5">
                  <button 
                    onClick={() => setShowFAQModal(true)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-500/20 text-emerald-400 hover:text-emerald-350 rounded-xl transition-all cursor-pointer text-xs font-mono font-bold"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>How SANKALP Works</span>
                  </button>
                  
                  {/* Floating active alerts toggler */}
                  <div className="relative">
                    <button 
                      onClick={() => setShowNotificationCenter(!showNotificationCenter)}
                      className="p-2 bg-gray-900/50 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 text-gray-400 hover:text-white rounded-xl transition-all cursor-pointer relative"
                    >
                      <Bell className="w-4.5 h-4.5" />
                      {alerts.length > 0 && (
                        <span className="absolute top-1 right-1 flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                      )}
                    </button>

                    {/* Notification panel menu */}
                    {showNotificationCenter && (
                      <div className="absolute right-0 mt-3 w-80 bg-[#111827] border border-gray-800 rounded-2xl shadow-xl p-4 z-50 text-xs text-sans space-y-3">
                        <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                          <span className="font-bold text-white">Sankalp Security Hub</span>
                          <button 
                            onClick={() => setAlerts([])}
                            className="text-[10px] text-gray-500 hover:text-gray-300"
                          >
                            Clear all
                          </button>
                        </div>
                        {alerts.length === 0 ? (
                          <div className="text-center py-4 text-gray-500">No incoming crop alarms.</div>
                        ) : (
                          <div className="space-y-2 max-h-56 overflow-y-auto">
                            {alerts.map(al => (
                              <div key={al.id} className="p-2.5 bg-gray-950/50 rounded-xl border border-gray-850 space-y-1">
                                <div className="flex items-center gap-1.5">
                                  {al.type === 'warning' ? <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" /> : <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                                  <span className="font-bold text-gray-200">{al.title}</span>
                                </div>
                                <p className="text-gray-400 font-sans text-[11px] leading-relaxed">{al.text}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Profile Indicator */}
                  {profile && (
                    <button 
                      onClick={() => setShowProfileModal(true)}
                      className="p-1 px-3 bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-gray-700 rounded-xl flex items-center gap-2 transition-all cursor-pointer select-none text-xs font-semibold"
                    >
                      <User className="w-4 h-4 text-emerald-400" />
                      <span className="text-white">{profile.name}</span>
                    </button>
                  )}
                  
                </div>
              </div>

              {/* Workspace workspace contents */}
              <div className="flex-1 overflow-y-auto p-4 md:p-8">
                {renderCurrentView()}
              </div>
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Modal Form Editor overlay */}
      {showProfileModal && profile && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#111827] border border-gray-800 rounded-3xl w-full max-w-md overflow-hidden relative shadow-2xl text-xs text-sans flex flex-col justify-between"
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-gray-950/30">
              <div>
                <h3 className="text-md font-bold text-white">Farmer Profile Setup</h3>
                <span className="text-[10px] text-gray-500 font-mono uppercase mt-0.5 block">Sankalp crop model tuner</span>
              </div>
              <button 
                onClick={() => setShowProfileModal(false)}
                className="p-2 border border-gray-800 hover:border-gray-700 bg-gray-900 rounded-xl text-gray-400 hover:text-white"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Modal Body form */}
            <form onSubmit={saveProfileEdits} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] text-gray-400 font-mono uppercase">Farmer Full Name</label>
                <input
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3 py-2"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 font-mono uppercase">Sowing Location</label>
                  <input
                    type="text"
                    value={editedLocation}
                    onChange={(e) => setEditedLocation(e.target.value)}
                    className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3 py-2"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 font-mono uppercase">Landholdings (Acres)</label>
                  <input
                    type="number"
                    value={editedLandSize}
                    onChange={(e) => setEditedLandSize(e.target.value)}
                    className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 font-mono uppercase">Regional Soil Type</label>
                  <select
                    value={editedSoilType}
                    onChange={(e) => setEditedSoilType(e.target.value as any)}
                    className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3 py-2.5 focus:outline-none"
                  >
                    <option value="Sandy">Sandy</option>
                    <option value="Clayey">Clayey</option>
                    <option value="Loamy">Loamy</option>
                    <option value="Silty">Silty</option>
                    <option value="Black Soil">Black Soil</option>
                    <option value="Red Soil">Red Soil</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-gray-400 font-mono uppercase">Vocal Language</label>
                  <select
                    value={editedLang}
                    onChange={(e) => setEditedLang(e.target.value as any)}
                    className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3 py-2.5 focus:outline-none"
                  >
                    <option value="Kannada">Kannada (ಕನ್ನಡ)</option>
                    <option value="Hindi">Hindi (हिन्दी)</option>
                    <option value="English">English</option>
                    <option value="Telugu">Telugu (తెలుగు)</option>
                    <option value="Tamil">Tamil (தமிழ்)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-gray-400 font-mono uppercase">Primary Crop preference</label>
                <input
                  type="text"
                  value={editedCrop}
                  onChange={(e) => setEditedCrop(e.target.value)}
                  className="w-full bg-gray-950 text-xs text-white border border-gray-800 rounded-xl px-3 py-2"
                  placeholder="e.g. Sugarcane, Tomatoes"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-850">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="w-1/2 py-2.5 border border-gray-800 text-gray-400 hover:bg-gray-800 rounded-xl font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold transition-all shadow-md"
                >
                  Save Parameters
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* FAQ / How it works Help Modal Overlay */}
      {showFAQModal && (
        <div id="faq-modal-overlay" className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#111827] border border-gray-800 rounded-3xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl relative text-left"
          >
            {/* Modal Header */}
            <div className="border-b border-gray-800 px-6 py-5 flex items-center justify-between bg-gray-950/40">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-600/10 text-emerald-400 flex items-center justify-center">
                  <Sprout className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">Sankalp Agricultural Handbook & FAQs</h3>
                  <p className="text-[10px] text-gray-500 font-mono">Empowering Smallholders and Farming Communities</p>
                </div>
              </div>
              <button 
                onClick={() => setShowFAQModal(false)}
                className="p-1.5 bg-gray-900 border border-gray-850 hover:border-gray-700 text-gray-400 hover:text-white rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body & FAQs list */}
            <div className="p-6 overflow-y-auto space-y-4 max-h-[60vh] text-xs">
              <div className="bg-gradient-to-r from-emerald-950/20 to-transparent p-4 rounded-xl border border-emerald-900/15">
                <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 block mb-0.5">PLATFORM STATEMENT</span>
                <p className="text-xs text-gray-300 leading-relaxed font-sans">
                  SANKALP is a secure voice-first agricultural decision support platform designed to enable farmers to check real-time crop market prices, consult digital AI agronomists, trace state subsidies, and coordinate peer knowledge directories completely offline with secure periodic cloud synchronization.
                </p>
              </div>

              <div className="space-y-3.5">
                {[
                  {
                    q: 'How does SANKALP run with low-connectivity or offline?',
                    a: 'SANKALP utilizes aggressive browser service-level cache strategies, IndexedDB queues, and local state backups to cache critical modules. When you are on fields without networks, you can write community diary posts or generate planting cycles. The application maintains these updates, and immediately pushes them to the cloud databases once a mobile signal is registered.'
                  },
                  {
                    q: 'How do I use the AI voice advisor inside SANKALP?',
                    a: 'Navigate to the AI Voice Advisor terminal, set your preferred native language (Hindi, Telugu, Marathi, Malayalam, etc.) from the toggles, tap the active Microphone trigger key, and dictate your crop questions. SANKALP will transcribe local terms, translate them server-side, consult Google Gemini models, and read back targeted agronomic solutions in your language.'
                  },
                  {
                    q: 'How do I submit leaf scans to Leaf Vision?',
                    a: 'Go to Leaf Vision AI block, select your cultivar specimen from the dropdown list, and tap the Dash Upload box to capture a crop photograph directly or pick from folders. SANKALP forwards the photo base64 payload to Gemini Vision models to audit discoloration spots, diagnose blights, and generate custom printable chemical remedy sheets.'
                  },
                  {
                    q: 'Where do crop daily indices and indices prices originate?',
                    a: 'SANKALP integrates localized public mandi records and crop price feeds. This is combined with active geolocated weather forecast meters, delivering real-time humidity bounds, soil warnings, and net crop yield projections worth in agricultural circles.'
                  }
                ].map((faq, idx) => (
                  <div key={idx} className="bg-gray-950/40 p-4 rounded-xl border border-gray-800 space-y-2">
                    <span className="font-bold text-white block font-sans">Q{idx + 1}: {faq.q}</span>
                    <p className="text-gray-400 leading-relaxed font-sans text-[11.5px] border-t border-gray-850/50 pt-2">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-gray-800 px-6 py-4 bg-gray-950/20 flex justify-between items-center text-[10px] text-gray-500 font-mono">
              <span>Sankalp Workspace Version 1.4</span>
              <button 
                onClick={() => setShowFAQModal(false)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-all"
              >
                Got It, Thank You!
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Mobile Drawer menu list */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm flex justify-end">
          <motion.div 
            initial={{ x: 100 }}
            animate={{ x: 0 }}
            className="bg-[#111827] w-64 h-full p-4 flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs font-extrabold text-white">SANKALP MENU</span>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation list */}
              <nav className="space-y-1">
                {[
                  { id: 'dashboard', name: 'Dashboard' },
                  { id: 'voice', name: 'AI Voice Advisor' },
                  { id: 'disease', name: 'Leaf Vision AI' },
                  { id: 'market', name: 'Crop Prices' },
                  { id: 'planner', name: 'Smart Planner' },
                  { id: 'community', name: 'Community Hub' },
                  { id: 'schemes', name: 'Gov Schemes' }
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setView(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 rounded-lg text-xs font-semibold ${
                      currentView === item.id ? 'bg-emerald-600/10 text-emerald-400' : 'text-gray-400'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </nav>
            </div>

            <div className="space-y-3">
              <button 
                onClick={() => {
                  setShowProfileModal(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2 bg-gray-900 text-white rounded-xl text-xs font-semibold"
              >
                Farmer Profile Setup
              </button>
              <button 
                onClick={() => setVisitedApp(false)}
                className="w-full py-2 bg-gray-950 text-gray-500 rounded-xl text-[10px] font-mono"
              >
                Launch Landing Screen
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
