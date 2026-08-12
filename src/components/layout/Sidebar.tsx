import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Stethoscope,
  CalendarCheck,
  AlertOctagon,
  Cpu,
  Settings,
  Building2,
  BookOpen,
  UserPlus,
  HeartPulse,
  Send,
  FileSpreadsheet,
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { activeRole } = useAuth();

  const renderAdminNav = () => (
    <div className="space-y-1">
      <div className="flex items-center gap-2 px-3 mb-3 pb-2 border-b border-slate-800">
        <ShieldCheck className="w-4 h-4 text-purple-400" />
        <span className="text-[11px] font-extrabold text-purple-300 uppercase tracking-wider">Admin Control Panel</span>
      </div>

      {[
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'patients', label: 'Patients Directory', icon: Users },
        { id: 'doctors', label: 'Manage Doctors', icon: Stethoscope },
        { id: 'health_workers', label: 'Manage Health Workers', icon: UserCheck },
        { id: 'appointments', label: 'Appointments Log', icon: CalendarCheck },
        { id: 'emergency_cases', label: 'Emergency Cases Feed', icon: AlertOctagon },
        { id: 'ai_usage', label: 'AI Usage & Token Logs', icon: Cpu },
        { id: 'health_centres', label: 'Health Sub-Centres', icon: Building2 },
        { id: 'first_aid', label: 'First-Aid Protocols', icon: BookOpen },
        { id: 'settings', label: 'System AI Settings', icon: Settings }
      ].map(item => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? 'text-purple-400' : 'text-slate-400'}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  const renderHealthWorkerNav = () => (
    <div className="space-y-1">
      <div className="flex items-center gap-2 px-3 mb-3 pb-2 border-b border-slate-800">
        <UserCheck className="w-4 h-4 text-teal-400" />
        <span className="text-[11px] font-extrabold text-teal-300 uppercase tracking-wider">User / Health Worker Panel</span>
      </div>

      {[
        { id: 'hw_dashboard', label: 'Patient Queue & Vitals', icon: HeartPulse },
        { id: 'hw_register', label: 'Register New Patient', icon: UserPlus },
        { id: 'hw_consultations', label: 'Doctor Consult Requests', icon: Send },
        { id: 'hw_first_aid', label: 'First-Aid Protocols', icon: BookOpen }
      ].map(item => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? 'text-teal-400' : 'text-slate-400'}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  const renderDoctorNav = () => (
    <div className="space-y-1">
      <div className="flex items-center gap-2 px-3 mb-3 pb-2 border-b border-slate-800">
        <Stethoscope className="w-4 h-4 text-blue-400" />
        <span className="text-[11px] font-extrabold text-blue-300 uppercase tracking-wider">Tele-Doctor Panel</span>
      </div>

      {[
        { id: 'doc_dashboard', label: 'Assigned Consultations', icon: Stethoscope },
        { id: 'doc_emergencies', label: 'Emergency Priority Feed', icon: AlertOctagon },
        { id: 'doc_history', label: 'Patient Records & Referrals', icon: FileSpreadsheet }
      ].map(item => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              isActive
                ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <aside className="w-64 bg-slate-900/95 border-r border-slate-800 p-4 min-h-[calc(100vh-4rem)] flex flex-col justify-between shrink-0">
      <nav className="space-y-6">
        {activeRole === 'admin' && renderAdminNav()}
        {activeRole === 'health_worker' && renderHealthWorkerNav()}
        {activeRole === 'doctor' && renderDoctorNav()}
      </nav>

      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs space-y-1 text-slate-400">
        <div className="font-bold text-slate-300 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>Supabase Auth & DB Active</span>
        </div>
        <p className="text-[10px] text-slate-400">Project: ppaoivjapdlkiuuggnex</p>
      </div>
    </aside>
  );
};
