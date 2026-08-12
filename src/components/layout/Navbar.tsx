import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useClinic } from '../../context/ClinicContext';
import { useAI } from '../../context/AIContext';
import {
  Activity,
  UserCheck,
  Stethoscope,
  ShieldCheck,
  AlertTriangle,
  Globe,
  Cpu,
  LogOut,
  ChevronDown,
  LogIn,
  UserPlus
} from 'lucide-react';
import { AuthModal } from '../auth/AuthModal';

export const Navbar: React.FC = () => {
  const { currentUser, activeRole, setActiveRole, demoProfiles, switchDemoUser, signOut } = useAuth();
  const { consultations, systemSettings } = useClinic();
  const { totalTokensUsedToday } = useAI();

  const [selectedLang, setSelectedLang] = useState<string>('English');
  const [showRoleDropdown, setShowRoleDropdown] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'register' | null>(null);

  const emergencyCount = consultations.filter(c => c.urgency === 'emergency' && c.status !== 'completed').length;
  const tokenPercent = Math.min(100, Math.round((totalTokensUsedToday / systemSettings.daily_token_limit) * 100));

  const getRolePanelBadge = () => {
    switch (activeRole) {
      case 'health_worker':
        return (
          <span className="bg-teal-500/20 border border-teal-500/50 text-teal-300 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider hidden md:inline-flex items-center gap-1">
            <UserCheck className="w-3 h-3" /> Health Worker Panel
          </span>
        );
      case 'doctor':
        return (
          <span className="bg-blue-500/20 border border-blue-500/50 text-blue-300 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider hidden md:inline-flex items-center gap-1">
            <Stethoscope className="w-3 h-3" /> Doctor Panel
          </span>
        );
      case 'admin':
        return (
          <span className="bg-purple-500/20 border border-purple-500/50 text-purple-300 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider hidden md:inline-flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> Admin Panel
          </span>
        );
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white shadow-lg">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 p-0.5 shadow-lg shadow-teal-500/20">
              <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
                <Activity className="w-6 h-6 text-teal-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-lg tracking-tight text-white">
                  Village<span className="text-teal-400">Clinic</span> AI
                </h1>
                {getRolePanelBadge()}
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">AI Preliminary Summaries & Rural Tele-Consultations</p>
            </div>
          </div>

          {/* Live Emergency Ticker */}
          {emergencyCount > 0 && (
            <div className="hidden lg:flex items-center gap-2 bg-rose-950/80 border border-rose-500/60 px-3.5 py-1.5 rounded-full animate-pulse glow-rose">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span className="text-xs font-black text-rose-200 uppercase tracking-wide">
                {emergencyCount} Emergency {emergencyCount === 1 ? 'Case' : 'Cases'} Active
              </span>
            </div>
          )}

          {/* Right Action Bar */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* AI Token Limit Indicator */}
            <div className="hidden xl:flex items-center gap-2 bg-slate-800/80 border border-slate-700/80 px-3 py-1.5 rounded-xl text-xs">
              <Cpu className="w-4 h-4 text-purple-400 shrink-0" />
              <div>
                <div className="flex justify-between gap-2 text-[10px] text-slate-400 font-semibold">
                  <span>AI Tokens:</span>
                  <span className="text-purple-300 font-bold">{totalTokensUsedToday.toLocaleString()} / {systemSettings.daily_token_limit.toLocaleString()}</span>
                </div>
                <div className="w-24 bg-slate-700 h-1.5 rounded-full overflow-hidden mt-0.5">
                  <div
                    className={`h-full transition-all ${tokenPercent > 85 ? 'bg-rose-500' : 'bg-purple-500'}`}
                    style={{ width: `${tokenPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Multilingual Selector */}
            <div className="relative hidden sm:block">
              <div className="flex items-center gap-1.5 bg-slate-800/80 border border-slate-700 px-2.5 py-1.5 rounded-xl text-xs text-slate-300">
                <Globe className="w-3.5 h-3.5 text-teal-400" />
                <select
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value)}
                  className="bg-transparent text-slate-200 outline-none text-xs font-medium cursor-pointer"
                >
                  <option value="English" className="bg-slate-900 text-slate-200">English</option>
                  <option value="Hindi" className="bg-slate-900 text-slate-200">हिन्दी (Hindi)</option>
                  <option value="Bengali" className="bg-slate-900 text-slate-200">বাংলা (Bengali)</option>
                  <option value="Marathi" className="bg-slate-900 text-slate-200">मराठी (Marathi)</option>
                  <option value="Tamil" className="bg-slate-900 text-slate-200">தமிழ் (Tamil)</option>
                </select>
              </div>
            </div>

            {/* DEMO ROLE PANEL SWITCHER */}
            <div className="bg-slate-800/90 p-1 border border-slate-700/80 rounded-xl flex items-center gap-1">
              <button
                onClick={() => {
                  setActiveRole('health_worker');
                  const hw = demoProfiles.find(p => p.role === 'health_worker');
                  if (hw) switchDemoUser(hw.id);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  activeRole === 'health_worker'
                    ? 'bg-teal-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Switch to Health Worker Panel"
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Health Worker</span>
              </button>

              <button
                onClick={() => {
                  setActiveRole('doctor');
                  const doc = demoProfiles.find(p => p.role === 'doctor');
                  if (doc) switchDemoUser(doc.id);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  activeRole === 'doctor'
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Switch to Doctor Panel"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Doctor</span>
              </button>

              <button
                onClick={() => {
                  setActiveRole('admin');
                  const adm = demoProfiles.find(p => p.role === 'admin');
                  if (adm) switchDemoUser(adm.id);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  activeRole === 'admin'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Switch to Admin Panel"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Admin</span>
              </button>
            </div>

            {/* Login / Register Button or User Profile Badge */}
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setShowRoleDropdown(!showRoleDropdown)}
                  className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700/80 border border-slate-700 p-1.5 sm:px-3 rounded-xl transition-all"
                >
                  <img
                    src={currentUser.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                    alt="Avatar"
                    className="w-7 h-7 rounded-full object-cover border border-teal-400"
                  />
                  <div className="text-left hidden xl:block">
                    <div className="text-xs font-bold text-white line-clamp-1">{currentUser.full_name}</div>
                    <div className="text-[10px] text-teal-400 capitalize">{currentUser.role.replace('_', ' ')}</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showRoleDropdown && (
                  <div className="absolute right-0 mt-2 w-60 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl p-2 z-50 animate-fadeIn">
                    <div className="p-2 border-b border-slate-800">
                      <p className="text-xs font-bold text-white">{currentUser.full_name}</p>
                      <p className="text-[11px] text-slate-400">{currentUser.email}</p>
                    </div>
                    
                    <div className="py-1">
                      <p className="text-[10px] font-bold text-slate-500 uppercase px-2 py-1">Switch Account Profile</p>
                      {demoProfiles.map(profile => (
                        <button
                          key={profile.id}
                          onClick={() => {
                            switchDemoUser(profile.id);
                            setShowRoleDropdown(false);
                          }}
                          className={`w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center justify-between ${
                            currentUser?.id === profile.id ? 'bg-teal-500/20 text-teal-300 font-semibold' : 'text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <span>{profile.full_name}</span>
                          <span className="text-[10px] text-slate-400 capitalize">{profile.role.replace('_', ' ')}</span>
                        </button>
                      ))}
                    </div>

                    <div className="pt-1 border-t border-slate-800 flex gap-1">
                      <button
                        onClick={() => {
                          setShowRoleDropdown(false);
                          setAuthModalMode('register');
                        }}
                        className="w-1/2 py-1.5 px-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <UserPlus className="w-3.5 h-3.5 text-purple-400" /> + Register
                      </button>
                      <button
                        onClick={() => {
                          signOut();
                          setShowRoleDropdown(false);
                        }}
                        className="w-1/2 py-1.5 px-2 bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAuthModalMode('signin')}
                  className="px-3.5 py-1.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" /> Sign In
                </button>
                <button
                  onClick={() => setAuthModalMode('register')}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-500/40 font-bold text-xs rounded-xl flex items-center gap-1.5"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Register
                </button>
              </div>
            )}

          </div>
        </div>
      </header>

      {authModalMode && (
        <AuthModal
          isOpen={!!authModalMode}
          onClose={() => setAuthModalMode(null)}
          initialMode={authModalMode}
        />
      )}
    </>
  );
};
