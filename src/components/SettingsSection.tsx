import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Sliders, 
  Sparkles, 
  Volume2, 
  BellRing, 
  RefreshCcw, 
  Map, 
  ShieldAlert, 
  Leaf, 
  Smartphone,
  Save,
  CheckCircle,
  Sun,
  Moon
} from 'lucide-react';
import { AppLanguage, translations } from '../lib/translations';
import LanguageSelector from './LanguageSelector';

interface SettingsSectionProps {
  currentLanguage: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  isDarkMode: boolean;
  onThemeToggle: (val: boolean) => void;
  voiceSpeed: number;
  onVoiceSpeedChange: (speed: number) => void;
  smsAlerts: boolean;
  onSmsAlertsToggle: (val: boolean) => void;
  syncInterval: string;
  onSyncIntervalChange: (val: string) => void;
}

export default function SettingsSection({
  currentLanguage,
  onLanguageChange,
  isDarkMode,
  onThemeToggle,
  voiceSpeed,
  onVoiceSpeedChange,
  smsAlerts,
  onSmsAlertsToggle,
  syncInterval,
  onSyncIntervalChange
}: SettingsSectionProps) {
  const t = translations[currentLanguage];
  const [saveAlert, setSaveAlert] = useState(false);

  const handleApply = () => {
    setSaveAlert(true);
    setTimeout(() => {
      setSaveAlert(false);
    }, 3000);
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-16">
      
      {/* Title Header Block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6 border-slate-800/60 dark:border-slate-800/60">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white dark:text-white flex items-center gap-3">
            <Sliders className="w-6 h-6 text-emerald-400" />
            <span>{t.settingsTitle}</span>
          </h2>
          <p className="text-xs text-gray-400 font-sans mt-1">
            Configure default audio parameters, synchronization clocks, visual layers, and crop communication preferences.
          </p>
        </div>

        <button
          onClick={handleApply}
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg hover:shadow-[0_0_20px_rgba(16,185,129,0.35)]"
        >
          <Save className="w-4 h-4" />
          <span>Save Preferences</span>
        </button>
      </div>

      {saveAlert && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-emerald-950/45 border border-emerald-500/30 text-emerald-300 rounded-2xl flex items-center gap-3 text-xs"
        >
          <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="font-semibold">{t.savedSettingAlert}</span>
        </motion.div>
      )}

      {/* Language Section Grid (clickable card layout representing flags/icon tags) */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-405" />
          <span className="text-xs font-bold text-gray-300 uppercase tracking-wider font-mono">
            {t.languageSelectDesc}
          </span>
        </div>
        <LanguageSelector 
          currentLanguage={currentLanguage} 
          onLanguageChange={onLanguageChange} 
          showLabels={false}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Theme Setting Section (Golden Harvest Light vs Cosmic Dark) */}
        <div className={`p-6 rounded-2xl border transition-all ${
          isDarkMode 
            ? 'bg-gray-900/40 border-gray-805' 
            : 'bg-white border-gray-200'
        }`}>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h3 className={`text-sm font-bold flex items-center gap-2.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {isDarkMode ? <Moon className="w-4.5 h-4.5 text-blue-400" /> : <Sun className="w-4.5 h-4.5 text-amber-500" />}
                <span>{t.themeSelect}</span>
              </h3>
              <p className="text-[10px] text-gray-500 font-sans">
                Render dashboard styles under natural light contrast guidelines.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-5">
            {/* Dark option button */}
            <button
              onClick={() => onThemeToggle(true)}
              className={`p-4 rounded-xl border flex flex-col items-center gap-2.5 transition-all text-center cursor-pointer ${
                isDarkMode
                  ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                  : 'bg-slate-100/50 border-gray-200 text-gray-500 hover:bg-slate-100 hover:text-gray-700'
              }`}
            >
              <Moon className="w-6 h-6" />
              <div className="leading-tight">
                <span className="text-[11px] font-bold block">{t.darkMode}</span>
                <span className="text-[9px] opacity-70 font-mono">Low-glare Emerald</span>
              </div>
            </button>

            {/* Light option button */}
            <button
              onClick={() => onThemeToggle(false)}
              className={`p-4 rounded-xl border flex flex-col items-center gap-2.5 transition-all text-center cursor-pointer ${
                !isDarkMode
                  ? 'bg-emerald-700/10 border-emerald-600 text-emerald-700 shadow-sm'
                  : 'bg-gray-950/40 border-gray-850 text-gray-400 hover:bg-gray-900 hover:text-white'
              }`}
            >
              <Sun className="w-6 h-6 text-amber-500" />
              <div className="leading-tight">
                <span className="text-[11px] font-bold block">{t.lightMode}</span>
                <span className="text-[9px] opacity-70 font-mono">High-visibility Crop</span>
              </div>
            </button>
          </div>
        </div>

        {/* AI Voice Speed Settings */}
        <div className={`p-6 rounded-2xl border transition-all ${
          isDarkMode ? 'bg-gray-900/40 border-gray-805' : 'bg-white border-gray-200'
        }`}>
          <div className="space-y-1">
            <h3 className={`text-sm font-bold flex items-center gap-2.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              <Volume2 className="w-4.5 h-4.5 text-emerald-400" />
              <span>{t.voiceSpeedHeader}</span>
            </h3>
            <p className="text-[10px] text-gray-500 font-sans">
              Slow down advice audio for precise translation understanding or speed it up.
            </p>
          </div>

          <div className="mt-5 space-y-4">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-gray-500">Slow (0.75x)</span>
              <span className="font-bold text-emerald-500">{voiceSpeed}x</span>
              <span className="text-gray-500">Fast (1.5x)</span>
            </div>
            
            <input
              type="range"
              min="0.75"
              max="1.5"
              step="0.25"
              value={voiceSpeed}
              onChange={(e) => onVoiceSpeedChange(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-emerald-500 focus:outline-none"
            />

            <div className="flex gap-2 justify-between">
              {[0.75, 1.0, 1.25, 1.5].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => onVoiceSpeedChange(val)}
                  className={`px-3 py-1 text-[10px] rounded-lg font-mono font-bold transition-all ${
                    voiceSpeed === val 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-gray-800/40 text-gray-400 hover:bg-gray-800'
                  }`}
                >
                  {val === 1.0 ? 'Normal' : `${val}x`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* SMS alerts toggle */}
        <div className={`p-6 rounded-2xl border transition-all ${
          isDarkMode ? 'bg-gray-900/40 border-gray-805' : 'bg-white border-gray-200'
        }`}>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <h3 className={`text-sm font-bold flex items-center gap-2.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                <BellRing className="w-4.5 h-4.5 text-emerald-400" />
                <span>{t.alertsToggle}</span>
              </h3>
              <p className="text-[10px] text-gray-500 font-sans leading-relaxed">
                Send emergency warnings directly to mobile network (Aadhaar account linked number) on lightning risk, excessive runoff index changes, or high white-grub incidence thresholds nearby.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSmsAlertsToggle(!smsAlerts)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                smsAlerts ? 'bg-emerald-500' : 'bg-gray-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  smsAlerts ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Auto synchronization frequency intervals */}
        <div className={`p-6 rounded-2xl border transition-all ${
          isDarkMode ? 'bg-gray-900/40 border-gray-805' : 'bg-white border-gray-200'
        }`}>
          <div className="space-y-1">
            <h3 className={`text-sm font-bold flex items-center gap-2.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              <RefreshCcw className="w-4.5 h-4.5 text-emerald-400" />
              <span>{t.syncInterval}</span>
            </h3>
            <p className="text-[10px] text-gray-500 font-sans">
              Choose background database query frequency to secure voice queries.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-5">
            {[
              { id: '5min', label: '5 Mins', desc: 'Realtime' },
              { id: 'hour', label: 'Hourly', desc: 'Standard' },
              { id: 'day', label: 'Daily', desc: 'Battery-Safe' }
            ].map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSyncIntervalChange(item.id)}
                className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                  syncInterval === item.id 
                    ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400' 
                    : 'bg-gray-950/20 border-gray-850 hover:bg-gray-900 text-gray-400'
                }`}
              >
                <span className="text-[11px] font-bold block">{item.label}</span>
                <span className="text-[8px] opacity-70 font-mono block mt-0.5">{item.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Premium Satellite Crop Protection block */}
        <div className={`p-6 rounded-2xl border md:col-span-2 transition-all ${
          isDarkMode ? 'bg-gray-900/40 border-gray-805' : 'bg-white border-slate-200'
        }`}>
          <h3 className={`text-sm font-bold flex items-center gap-2.5 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            <ShieldAlert className="w-5 h-5 text-emerald-405" />
            <span>{t.advancedParams}</span>
          </h3>
          <p className="text-xs text-gray-500 font-sans mt-1.5 leading-relaxed">
            Configure precision coordinate maps. Registering real credentials via Sankalp enables live 10-meter resolution moisture readings using synthetic aperture radar models inside agricultural grids.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 text-xs">
            <div className="p-3 bg-gray-950/40 rounded-xl border border-gray-850">
              <span className="text-[10px] text-gray-500 font-mono block">GPS BOUNDING COORDS</span>
              <span className="font-semibold text-white">Grid Mandya-West-IV</span>
            </div>
            <div className="p-3 bg-gray-950/40 rounded-xl border border-gray-850">
              <span className="text-[10px] text-gray-500 font-mono block">SAR PASS TIMES</span>
              <span className="font-semibold text-white">09:12 AM UTC</span>
            </div>
            <div className="p-3 bg-gray-950/40 rounded-xl border border-gray-850">
              <span className="text-[10px] text-gray-500 font-mono block">SOIL MOISTURE THRESHOLD</span>
              <span className="font-semibold text-white">68% Relative</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
