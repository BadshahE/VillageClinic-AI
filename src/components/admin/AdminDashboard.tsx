import React from 'react';
import {
  Users,
  Stethoscope,
  UserCheck,
  CalendarCheck,
  AlertOctagon,
  Cpu,
  Building2,
  TrendingUp
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { useAI } from '../../context/AIContext';

interface AdminDashboardProps {
  onNavigateTab: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigateTab }) => {
  const { patients, doctors, healthWorkers, consultations, healthCentres, systemSettings } = useClinic();
  const { totalTokensUsedToday } = useAI();

  const emergencyCount = consultations.filter(c => c.urgency === 'emergency' && c.status !== 'completed').length;
  const todayAppointments = consultations.length;
  const tokenPercent = Math.min(100, Math.round((totalTokensUsedToday / systemSettings.daily_token_limit) * 100));

  return (
    <div className="space-y-6">
      
      {/* Top Welcome Card */}
      <div className="bg-gradient-to-r from-purple-950/70 via-slate-900 to-slate-900 border border-purple-500/30 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-white">Rural Healthcare Admin Command Centre</h2>
            <p className="text-xs text-purple-200/80 mt-1">System-wide monitoring of clinics, medical personnel, tele-appointments, emergency cases, and AI token limits.</p>
          </div>
          <span className="px-3 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/40 rounded-full text-xs font-bold uppercase tracking-wider">
            System Live
          </span>
        </div>
      </div>

      {/* 6 Key Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        
        {/* Total Patients */}
        <div
          onClick={() => onNavigateTab('patients')}
          className="bg-slate-900 border border-slate-800 hover:border-teal-500/50 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Patients</span>
            <div className="p-2.5 bg-teal-500/10 text-teal-400 rounded-xl group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mt-2">{patients.length}</div>
          <div className="text-[11px] text-teal-400 mt-2 font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Registered Village Records
          </div>
        </div>

        {/* Total Doctors */}
        <div
          onClick={() => onNavigateTab('doctors')}
          className="bg-slate-900 border border-slate-800 hover:border-blue-500/50 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Doctors</span>
            <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-xl group-hover:scale-110 transition-transform">
              <Stethoscope className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mt-2">{doctors.length}</div>
          <div className="text-[11px] text-blue-400 mt-2 font-medium">On-Call Tele-Consultants</div>
        </div>

        {/* Total Health Workers */}
        <div
          onClick={() => onNavigateTab('health_workers')}
          className="bg-slate-900 border border-slate-800 hover:border-emerald-500/50 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Health Workers</span>
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl group-hover:scale-110 transition-transform">
              <UserCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mt-2">{healthWorkers.length}</div>
          <div className="text-[11px] text-emerald-400 mt-2 font-medium">Field Sub-Centre Staff</div>
        </div>

        {/* Today's Appointments */}
        <div
          onClick={() => onNavigateTab('appointments')}
          className="bg-slate-900 border border-slate-800 hover:border-amber-500/50 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Today's Appointments</span>
            <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl group-hover:scale-110 transition-transform">
              <CalendarCheck className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white mt-2">{todayAppointments}</div>
          <div className="text-[11px] text-amber-400 mt-2 font-medium">Consultations Queued</div>
        </div>

        {/* Emergency Cases */}
        <div
          onClick={() => onNavigateTab('emergency_cases')}
          className="bg-slate-900 border border-rose-500/40 hover:border-rose-500 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group glow-rose"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-300 uppercase tracking-wider">Emergency Cases</span>
            <div className="p-2.5 bg-rose-500/20 text-rose-400 rounded-xl group-hover:scale-110 transition-transform">
              <AlertOctagon className="w-5 h-5 animate-bounce" />
            </div>
          </div>
          <div className="text-3xl font-black text-rose-400 mt-2">{emergencyCount}</div>
          <div className="text-[11px] text-rose-300 mt-2 font-bold">Critical Triage Active</div>
        </div>

        {/* AI Token Usage Gauge */}
        <div
          onClick={() => onNavigateTab('ai_usage')}
          className="bg-slate-900 border border-purple-500/30 hover:border-purple-500 p-5 rounded-2xl shadow-xl transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">AI Token Usage</span>
            <div className="p-2.5 bg-purple-500/20 text-purple-400 rounded-xl group-hover:scale-110 transition-transform">
              <Cpu className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-black text-white mt-2">{totalTokensUsedToday.toLocaleString()}</div>
          <div className="mt-2 space-y-1">
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all"
                style={{ width: `${tokenPercent}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400 flex justify-between">
              <span>Limit: {systemSettings.daily_token_limit.toLocaleString()} / day</span>
              <span className="text-purple-300 font-bold">{tokenPercent}% Used</span>
            </div>
          </div>
        </div>

      </div>

      {/* Quick Summary Grid: Health Centres & Active Consults Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Health Centres Overview */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-purple-400" />
              <span>Village Health Centres ({healthCentres.length})</span>
            </h3>
            <button
              onClick={() => onNavigateTab('health_centres')}
              className="text-xs font-semibold text-purple-400 hover:text-purple-300"
            >
              Manage All →
            </button>
          </div>

          <div className="space-y-2">
            {healthCentres.map(hc => (
              <div key={hc.id} className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white">{hc.name}</div>
                  <div className="text-slate-400 text-[11px]">Village: {hc.village_name} | District: {hc.district}</div>
                </div>
                <span className="text-teal-400 font-mono text-[10px] bg-teal-500/10 px-2.5 py-1 rounded border border-teal-500/30">
                  {hc.contact_number}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Consultation Status Breakdown */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-blue-400" />
              <span>Recent Appointments Feed</span>
            </h3>
            <button
              onClick={() => onNavigateTab('appointments')}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300"
            >
              View Log →
            </button>
          </div>

          <div className="space-y-2">
            {consultations.slice(0, 4).map(c => (
              <div key={c.id} className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <div className="font-bold text-white">{c.patient?.full_name || 'Patient record'}</div>
                  <div className="text-slate-400 text-[11px]">Urgency: <span className="capitalize text-slate-200">{c.urgency}</span></div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                  c.status === 'completed'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : c.status === 'referred'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                }`}>
                  {c.status.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
