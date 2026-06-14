import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  Phone, 
  CreditCard, 
  Lock, 
  MapPin, 
  Sprout, 
  Layers, 
  Navigation, 
  Globe, 
  ArrowRight,
  ShieldCheck,
  Award,
  AlertCircle
} from 'lucide-react';
import { AppLanguage, translations } from '../lib/translations';
import LanguageSelector, { languages } from './LanguageSelector';
import { FarmerProfile, SoilType } from '../types';

interface LoginRegisterProps {
  currentLanguage: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  onAuthSuccess: (profile: FarmerProfile) => void;
  isOnline: boolean;
}

export default function LoginRegister({
  currentLanguage,
  onLanguageChange,
  onAuthSuccess,
  isOnline
}: LoginRegisterProps) {
  const t = translations[currentLanguage];
  
  // Toggle modes
  const [isLogin, setIsLogin] = useState(true);
  
  // Common error states
  const [errorMessage, setErrorMessage] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [govId, setGovId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [landSize, setLandSize] = useState('4.5');
  const [soilType, setSoilType] = useState<SoilType>('Red Soil');
  const [primaryCrop, setPrimaryCrop] = useState('Sugarcane');

  const handleLanguageClick = (langId: AppLanguage) => {
    onLanguageChange(langId);
    setErrorMessage('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMsg('');
    setLoading(true);

    if (govId.trim().length < 4) {
      setErrorMessage("Government ID must be at least 4 digits.");
      setLoading(false);
      return;
    }
    if (password.length < 3) {
      setErrorMessage("Password PIN must be at least 3 characters.");
      setLoading(false);
      return;
    }

    if (isLogin) {
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ govId, password })
        });

        const data = await response.json();
        
        if (response.ok && data.status === 'success') {
          // Success login
          localStorage.setItem('sankalp_active_profile', JSON.stringify(data.profile));
          localStorage.setItem('sankalp_logged_in', 'true');
          onAuthSuccess(data.profile);
        } else {
          throw new Error(data.error || t.invalidCredentials);
        }
      } catch (err: any) {
        console.warn("Express Login connection failed. Checking offline localStorage backup:", err);
        
        // Offline Fallback Login check
        const offlineProfilesStr = localStorage.getItem('sankalp_offline_profiles_db');
        const offlineDb = offlineProfilesStr ? JSON.parse(offlineProfilesStr) : {};
        
        // Default backup seed Suresh
        if (govId === '111122223333' && password === '1234') {
          const defaultProfile: FarmerProfile = {
            id: "farmer_01",
            name: "Suresh S. Gowda",
            location: "Mandya",
            district: "Mandya",
            state: "Karnataka",
            language: "Kannada",
            landSizeAcres: 4.5,
            soilType: "Red Soil",
            primaryCrop: "Sugarcane",
            govId: "111122223333"
          };
          localStorage.setItem('sankalp_active_profile', JSON.stringify(defaultProfile));
          localStorage.setItem('sankalp_logged_in', 'true');
          onAuthSuccess(defaultProfile);
        } else if (offlineDb[govId] && offlineDb[govId].password === password) {
          const foundProfile: FarmerProfile = {
            id: offlineDb[govId].id,
            name: offlineDb[govId].name,
            location: offlineDb[govId].location,
            district: offlineDb[govId].district,
            state: offlineDb[govId].state,
            language: offlineDb[govId].language,
            landSizeAcres: offlineDb[govId].landSizeAcres,
            soilType: offlineDb[govId].soilType,
            primaryCrop: offlineDb[govId].primaryCrop,
            govId: offlineDb[govId].govId
          };
          localStorage.setItem('sankalp_active_profile', JSON.stringify(foundProfile));
          localStorage.setItem('sankalp_logged_in', 'true');
          onAuthSuccess(foundProfile);
        } else {
          setErrorMessage(err.message || t.invalidCredentials);
        }
      } finally {
        setLoading(false);
      }
    } else {
      // Registration mode
      if (!name.trim()) {
        setErrorMessage("Please specify your Farmer Full Name.");
        setLoading(false);
        return;
      }

      // Phone number validation: must contain exactly 10 digits
      const phoneDigits = phone.trim();
      if (!phoneDigits) {
        setErrorMessage("Mobile Phone Number is required.");
        setLoading(false);
        return;
      }
      if (!/^\d{10}$/.test(phoneDigits)) {
        setErrorMessage("Phone number must contain exactly 10 digits (numbers only).");
        setLoading(false);
        return;
      }

      // Security PIN confirmation check
      if (password !== confirmPassword) {
        setErrorMessage("Confirm Security PIN does not match your Security PIN.");
        setLoading(false);
        return;
      }

      try {
        const payload = {
          govId,
          password,
          name,
          phone,
          location: location || "Mandya",
          landSizeAcres: landSize,
          soilType,
          primaryCrop,
          language: currentLanguage
        };

        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok && data.status === 'success') {
          // Store Offline mirror
          const offlineProfilesStr = localStorage.getItem('sankalp_offline_profiles_db');
          const offlineDb = offlineProfilesStr ? JSON.parse(offlineProfilesStr) : {};
          offlineDb[govId] = { ...payload, id: data.profile.id };
          localStorage.setItem('sankalp_offline_profiles_db', JSON.stringify(offlineDb));

          setSuccessMsg(t.successCreated);
          setIsLogin(true);
        } else {
          throw new Error(data.error || "Failed to register profile.");
        }
      } catch (err: any) {
        console.warn("Express registration failed, saving locally offline:", err);
        
        // Save local mock registration
        const offlineProfilesStr = localStorage.getItem('sankalp_offline_profiles_db');
        const offlineDb = offlineProfilesStr ? JSON.parse(offlineProfilesStr) : {};
        
        if (offlineDb[govId]) {
          setErrorMessage("A profile with this Government ID is already stashed offline.");
        } else {
          const customId = `offline_farmer_${Date.now()}`;
          const fallbackProfile = {
            id: customId,
            name,
            location: location || "Mandya",
            district: location || "Mandya",
            state: "Karnataka",
            language: currentLanguage,
            landSizeAcres: parseFloat(landSize) || 4.5,
            soilType,
            primaryCrop,
            govId,
            password,
            phone
          };

          offlineDb[govId] = fallbackProfile;
          localStorage.setItem('sankalp_offline_profiles_db', JSON.stringify(offlineDb));
          
          setSuccessMsg("Offline registration saved! Your custom details will show up immediately. Please Login now.");
          setIsLogin(true);
        }
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#0B1020] text-gray-100 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden font-sans">
      
      {/* Visual background layers */}
      <div className="absolute top-10 left-10 w-80 h-80 rounded-full bg-emerald-600/5 blur-3xl animate-pulse" />
      <div className="absolute bottom-10 right-10 w-96 h-96 rounded-full bg-emerald-500/5 blur-3xl animate-pulse" style={{ animationDelay: '3s' }} />

      <div className="max-w-4xl w-full mx-auto relative z-10 space-y-8">
        
        {/* Header Branding */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-4 py-1.5 rounded-full text-emerald-400">
            <Sprout className="w-5 h-5 animate-pulse" />
            <span className="text-sm font-bold tracking-widest uppercase font-sans">SANKALP</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white font-sans">
            {isLogin ? "Welcome Back to Sankalp" : "Sankalp Rural Enrollment"}
          </h1>
          <p className="max-w-md mx-auto text-xs text-gray-400 font-sans">
            {isLogin ? t.loginDesc : t.registerDesc}
          </p>
        </div>

        {/* Flag Selection Block (the clickable visual images representing linguistic options) */}
        <div className="bg-gray-950/40 p-6 rounded-3xl border border-gray-800 space-y-4">
          <div className="flex items-center justify-between border-b border-gray-800/80 pb-3">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest font-mono flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>Language Shortcuts (Click Flag Image to Shift Instantly)</span>
            </span>
            <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded text-[8px] font-bold font-mono">
              Active: {currentLanguage}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {languages.map((lang) => {
              const isActive = currentLanguage === lang.id;
              return (
                <button
                  key={lang.id}
                  onClick={() => handleLanguageClick(lang.id)}
                  type="button"
                  className={`flex items-center gap-2.5 p-2 rounded-xl text-left border transition-all duration-305 cursor-pointer ${
                    isActive
                      ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300 ring-1 ring-emerald-500/20'
                      : 'bg-gray-900/40 border-gray-850 text-gray-400 hover:bg-gray-800/50 hover:text-white'
                  }`}
                >
                  <span className="text-xl shrink-0 filter drop-shadow">{lang.symbol}</span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold truncate leading-tight">{lang.native}</p>
                    <p className="text-[8px] text-gray-500 font-mono truncate uppercase">{lang.badge}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Auth Error & Success Banner Alerts */}
        {errorMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-rose-955/20 border border-rose-500/30 text-rose-300 rounded-2xl flex items-center gap-3 text-xs"
          >
            <AlertCircle className="w-5 h-5 text-rose-450 shrink-0" />
            <span className="font-medium">{errorMessage}</span>
          </motion.div>
        )}

        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 rounded-2xl flex items-center gap-3 text-xs"
          >
            <ShieldCheck className="w-5 h-5 text-emerald-405 shrink-0" />
            <span className="font-medium">{successMsg}</span>
          </motion.div>
        )}

        {/* Core Dual Forms Card */}
        <div className="bg-gray-900/30 backdrop-blur-md rounded-3xl border border-gray-800 max-w-xl mx-auto overflow-hidden shadow-2xl">
          
          <div className="p-8 space-y-6">
            
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {!isLogin && (
                <>
                  {/* Farmer Name Field */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-emerald-450" />
                      <span>{t.fullName} <span className="text-emerald-550">*</span></span>
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Anand Kempanna"
                      className="w-full bg-gray-950 text-xs text-white border border-gray-805 rounded-xl px-4 py-3 placeholder-gray-600 focus:outline-none focus:border-emerald-500/80 transition-all font-sans font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Mobile Phone Number */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-emerald-450" />
                        <span>{t.phoneNo} <span className="text-emerald-550">*</span></span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="e.g. 9845012345"
                        className="w-full bg-gray-950 text-xs text-white border border-gray-805 rounded-xl px-4 py-3 placeholder-gray-600 focus:outline-none focus:border-emerald-500/80 transition-all font-sans"
                      />
                    </div>

                    {/* Sowing Location / District */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-emerald-450" />
                        <span>Sowing District</span>
                      </label>
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Mandya, KA"
                        className="w-full bg-gray-950 text-xs text-white border border-gray-805 rounded-xl px-4 py-3 placeholder-gray-600 focus:outline-none focus:border-emerald-500/80 transition-all font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Landholdings Acreage */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
                        <Navigation className="w-3.5 h-3.5 text-emerald-455" />
                        <span>{t.landholding}</span>
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        value={landSize}
                        onChange={(e) => setLandSize(e.target.value)}
                        className="w-full bg-gray-950 text-xs text-white border border-gray-805 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500/80 transition-all font-mono"
                      />
                    </div>

                    {/* Soil Type Selection */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-emerald-450" />
                        <span>{t.soilType}</span>
                      </label>
                      <select
                        value={soilType}
                        onChange={(e) => setSoilType(e.target.value as SoilType)}
                        className="w-full bg-gray-950 text-xs text-white border border-gray-805 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500/80 transition-all"
                      >
                        <option value="Sandy">Sandy</option>
                        <option value="Clayey">Clayey</option>
                        <option value="Loamy">Loamy</option>
                        <option value="Silty">Silty</option>
                        <option value="Black Soil">Black Soil</option>
                        <option value="Red Soil">Red Soil</option>
                      </select>
                    </div>

                    {/* Primary Crop preference */}
                    <div className="space-y-1">
                      <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
                        <Sprout className="w-3.5 h-3.5 text-emerald-450" />
                        <span>{t.primaryCrop}</span>
                      </label>
                      <input
                        type="text"
                        value={primaryCrop}
                        onChange={(e) => setPrimaryCrop(e.target.value)}
                        placeholder="e.g. Paddy"
                        className="w-full bg-gray-950 text-xs text-white border border-gray-805 rounded-xl px-4 py-3 placeholder-gray-600 focus:outline-none focus:border-emerald-500/80 transition-all font-sans"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Government ID Field (Mandatory on both login and register) */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-450" />
                  <span>{t.govId} <span className="text-emerald-555">*</span></span>
                </label>
                <input
                  type="text"
                  required
                  value={govId}
                  onChange={(e) => setGovId(e.target.value)}
                  placeholder={t.govtIdPlaceholder}
                  className="w-full bg-gray-950 text-xs text-white border border-raw border-gray-805 rounded-xl px-4 py-3 font-mono placeholder-gray-600 focus:outline-none focus:border-emerald-500/80 transition-all"
                />
              </div>

              {/* Password PIN Field */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-450" />
                  <span>{t.password} <span className="text-emerald-555">*</span></span>
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter 4-digit Security PIN (e.g. 1234)"
                  className="w-full bg-gray-950 text-xs text-white border border-gray-805 rounded-xl px-4 py-3 font-mono placeholder-gray-600 focus:outline-none focus:border-emerald-500/80 transition-all"
                />
              </div>

              {/* Confirm Password PIN Field (Register only) */}
              {!isLogin && (
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-450" />
                    <span>Confirm Security PIN <span className="text-emerald-555">*</span></span>
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your 4-digit Security PIN"
                    className="w-full bg-gray-950 text-xs text-white border border-gray-805 rounded-xl px-4 py-3 font-mono placeholder-gray-600 focus:outline-none focus:border-emerald-500/80 transition-all"
                  />
                </div>
              )}

              {/* Form submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 mt-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-700/50 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
              >
                {loading ? (
                  <span>Syncing Credentials...</span>
                ) : (
                  <>
                    <span>{isLogin ? t.submitLogin : t.submitRegister}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

            </form>

            {/* Alternator toggle */}
            <div className="pt-4 border-t border-gray-850/80 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setErrorMessage('');
                  setSuccessMsg('');
                  setConfirmPassword('');
                }}
                className="text-xs text-emerald-400 hover:text-emerald-300 transition-all hover:underline cursor-pointer font-medium"
              >
                {isLogin ? t.toRegister : t.toLogin}
              </button>
            </div>

          </div>

        </div>

        {/* Footnote information */}
        <div className="text-center text-[10px] text-gray-500 font-mono tracking-wide max-w-sm mx-auto">
          Sankalp uses local data sandboxes to preserve absolute operational capability even when signal is lost. (Aadhaar Seed: "111122223333", Passcode: "1234")
        </div>

      </div>

    </div>
  );
}
