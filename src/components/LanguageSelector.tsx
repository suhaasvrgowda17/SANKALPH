import React from 'react';
import { motion } from 'motion/react';
import { Check } from 'lucide-react';
import { AppLanguage } from '../lib/translations';

interface LanguageSelectorProps {
  currentLanguage: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
  showLabels?: boolean;
}

export interface LanguageInfo {
  id: AppLanguage;
  name: string;
  native: string;
  region: string;
  badge: string;
  color: string;
  symbol: string;
}

export const languages: LanguageInfo[] = [
  { 
    id: 'English', 
    name: 'English', 
    native: 'English', 
    region: 'Global Sowing standard', 
    badge: 'EN', 
    color: 'from-blue-600 to-indigo-600',
    symbol: '🇬🇧'
  },
  { 
    id: 'Kannada', 
    name: 'Kannada', 
    native: 'ಕನ್ನಡ', 
    region: 'ಕರ್ನಾಟಕ (Karnataka)', 
    badge: 'ಕೆಎ', 
    color: 'from-amber-500 to-red-600',
    symbol: '🌾'
  },
  { 
    id: 'Hindi', 
    name: 'Hindi', 
    native: 'हिन्दी', 
    region: 'भारत (India)', 
    badge: 'हि', 
    color: 'from-orange-500 to-white/70 to-emerald-600',
    symbol: '🇮🇳'
  },
  { 
    id: 'Telugu', 
    name: 'Telugu', 
    native: 'తెలుగు', 
    region: 'ఆంధ్ర / తెలంగాణ', 
    badge: 'తె', 
    color: 'from-teal-500 to-cyan-600',
    symbol: '🌿'
  },
  { 
    id: 'Tamil', 
    name: 'Tamil', 
    native: 'தமிழ்', 
    region: 'தமிழ்நாடு (Tamil Nadu)', 
    badge: 'த', 
    color: 'from-rose-500 to-red-700',
    symbol: '🦚'
  },
  { 
    id: 'Marathi', 
    name: 'Marathi', 
    native: 'मराठी', 
    region: 'महाराष्ट्र (Maharashtra)', 
    badge: 'म', 
    color: 'from-orange-600 to-amber-600',
    symbol: '🏵️'
  },
  { 
    id: 'Punjabi', 
    name: 'Punjabi', 
    native: 'ਪੰਜਾਬੀ', 
    region: 'ਪੰਜਾਬ (Punjab Harvest)', 
    badge: 'ਪੰ', 
    color: 'from-yellow-400 to-orange-500',
    symbol: '🌾'
  },
  { 
    id: 'Gujarati', 
    name: 'Gujarati', 
    native: 'ગુજરાતી', 
    region: 'ગુજરાત (Gujarat Sowing)', 
    badge: 'ગુ', 
    color: 'from-emerald-500 to-blue-600',
    symbol: '🌻'
  }
];

export default function LanguageSelector({ currentLanguage, onLanguageChange, showLabels = true }: LanguageSelectorProps) {
  return (
    <div className="space-y-4">
      {showLabels && (
        <span className="text-[11px] font-bold text-gray-400 font-mono tracking-wider uppercase block">
          Select Sowing Interface Language (Click card region)
        </span>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {languages.map((lang) => {
          const isActive = currentLanguage === lang.id;
          return (
            <button
              key={lang.id}
              type="button"
              onClick={() => onLanguageChange(lang.id)}
              className={`relative overflow-hidden text-left p-4 rounded-2xl border transition-all duration-300 cursor-pointer group ${
                isActive
                  ? 'bg-emerald-600/10 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.15)]'
                  : 'bg-gray-900/60 hover:bg-gray-800/40 border-gray-805 hover:border-gray-700'
              }`}
            >
              {/* Colored visual backdrop flash on card matching language color */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-transparent to-white/[0.02] rounded-full blur-2xl group-hover:scale-110 transition-transform" />
              
              {/* Image indicator representing flag/region */}
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${lang.color} p-[1px] shadow-inner shrink-0 flex items-center justify-center`}>
                  <div className="w-full h-full rounded-[11px] bg-gray-950/80 flex items-center justify-center text-lg font-bold">
                    <span className="group-hover:scale-110 transition-transform">{lang.symbol}</span>
                  </div>
                </div>

                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5 truncate">
                    {lang.native}
                    {isActive && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                  </h4>
                  <p className="text-[9px] text-gray-500 truncate font-mono mt-0.5">{lang.name}</p>
                </div>
              </div>

              {/* Subtitle location tags */}
              <div className="mt-3 pt-2 border-t border-gray-850 flex items-center justify-between text-[8px] font-mono text-gray-400">
                <span className="truncate max-w-[100px]">{lang.region}</span>
                <span className="bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded text-[7px] uppercase font-bold">
                  {lang.badge}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
