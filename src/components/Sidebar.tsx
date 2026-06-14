import React from 'react';
import { 
  Sprout, 
  Mic, 
  TrendingUp, 
  Leaf, 
  Users, 
  Calendar, 
  Award, 
  Sliders,
  User, 
  Wifi, 
  WifiOff,
  LogOut,
  CreditCard
} from 'lucide-react';
import { AppLanguage, translations } from '../lib/translations';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  isOnline: boolean;
  onSync: () => void;
  syncing: boolean;
  currentLanguage: AppLanguage;
  farmerName?: string;
  farmerGovId?: string;
  onLogout?: () => void;
}

export default function Sidebar({ 
  currentView, 
  setView, 
  isOnline, 
  onSync, 
  syncing, 
  currentLanguage, 
  farmerName, 
  farmerGovId, 
  onLogout 
}: SidebarProps) {
  const t = translations[currentLanguage];

  const menuItems = [
    { id: 'dashboard', name: t.dashboard, icon: Sprout },
    { id: 'voice', name: t.voiceAdvisor, icon: Mic, badge: 'Live Voice' },
    { id: 'disease', name: t.leafVision, icon: Leaf, badge: 'Vision' },
    { id: 'market', name: t.cropPrices, icon: TrendingUp },
    { id: 'planner', name: t.smartPlanner, icon: Calendar },
    { id: 'community', name: t.communityHub, icon: Users },
    { id: 'schemes', name: t.govSchemes, icon: Award },
    { id: 'settings', name: t.settings, icon: Sliders },
  ];

  return (
    <aside className="w-full md:w-64 bg-[#111827] border-b md:border-b-0 md:border-r border-gray-800 flex flex-col justify-between shrink-0 h-auto md:h-screen sticky top-0">
      <div>
        {/* Logo Section */}
        <div className="p-6 flex items-center gap-3 border-b border-gray-800 bg-gray-950/20">
          <div className="w-10 h-10 rounded-xl bg-emerald-600/20 flex items-center justify-center text-emerald-400 border border-emerald-500/30">
            <Sprout className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white font-sans">
              SANKALP
            </h1>
            <p className="text-[10px] text-emerald-450 font-mono tracking-wider">
              {t.tagline}
            </p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="p-4 space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-btn-${item.id}`}
                onClick={() => setView(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-250 text-sm font-medium cursor-pointer ${
                  isActive
                    ? 'bg-emerald-600/15 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.05)]'
                    : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-205 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-400' : 'text-gray-400 group-hover:text-gray-200'}`} />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono ${
                    isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-gray-800 text-gray-500'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-gray-800 space-y-3">
        {/* Dynamic Logged-in Farmer ID Badge */}
        {farmerName && (
          <div className="bg-gray-950/65 p-3 rounded-2xl border border-gray-850 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/10">
                  <User className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0 leading-tight">
                  <p className="text-[10.5px] font-bold text-white truncate">{farmerName}</p>
                  <p className="text-[8px] text-gray-500 font-mono tracking-wider flex items-center gap-1">
                    <CreditCard className="w-2.5 h-2.5 shrink-0" />
                    <span className="truncate">{farmerGovId || 'Aadhaar Verified'}</span>
                  </p>
                </div>
              </div>

              {onLogout && (
                <button
                  type="button"
                  title="Logout Account"
                  onClick={onLogout}
                  className="p-1 px-1.5 bg-gray-900 hover:bg-rose-950/40 text-gray-400 hover:text-rose-400 rounded-lg border border-gray-800 hover:border-rose-900/30 transition-all cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Connectivity & Synchronization Footbar */}
        <div className="flex items-center justify-between bg-gray-950/40 p-3 rounded-xl border border-gray-850 text-xs">
          <div className="flex items-center gap-2">
            {isOnline ? (
              <>
                <div className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </div>
                <span className="text-gray-300 font-medium">Online Mode</span>
              </>
            ) : (
              <>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                <span className="text-amber-400 font-medium">Offline Active</span>
              </>
            )}
          </div>
          <span className="text-[10px] text-gray-500 font-mono">
            {isOnline ? 'Sankalp-Net' : 'IndexedDB'}
          </span>
        </div>

        <button
          onClick={onSync}
          disabled={syncing || !isOnline}
          className={`w-full text-xs font-semibold py-2.5 px-3 rounded-xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${
            !isOnline
              ? 'bg-gray-800/45 border-gray-850 text-gray-650 cursor-not-allowed'
              : syncing
              ? 'bg-emerald-600/10 border-emerald-500/20 text-emerald-400 animate-pulse'
              : 'bg-emerald-600 hover:bg-emerald-500 border-emerald-600 text-white hover:shadow-[0_0_15px_rgba(16,185,129,0.25)]'
          }`}
        >
          {syncing ? 'Syncing local db...' : 'Synchronize Database'}
        </button>
      </div>
    </aside>
  );
}
