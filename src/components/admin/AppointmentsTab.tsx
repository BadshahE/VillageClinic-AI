import React, { useState } from 'react';
import { CalendarCheck, Search, Stethoscope, UserCheck } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';

export const AppointmentsTab: React.FC = () => {
  const { consultations, patients, doctors } = useClinic();
  const [search, setSearch] = useState('');

  const filtered = consultations.filter(c => {
    const pat = patients.find(p => p.id === c.patient_id);
    if (!pat) return true;
    return (
      pat.full_name.toLowerCase().includes(search.toLowerCase()) ||
      pat.patient_code.toLowerCase().includes(search.toLowerCase()) ||
      c.status.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-xl">
            <CalendarCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">System Appointments & Consultations Log</h3>
            <p className="text-xs text-slate-400">Track all rural tele-consultation requests and status</p>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Search by patient name, code, status..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-extrabold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Patient</th>
                <th className="p-3.5">Urgency</th>
                <th className="p-3.5">Doctor Assigned</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Referral Hospital</th>
                <th className="p-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map(c => {
                const pat = patients.find(p => p.id === c.patient_id);
                const doc = doctors.find(d => d.id === c.doctor_id);

                return (
                  <tr key={c.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="p-3.5">
                      <div className="font-bold text-white">{pat?.full_name || 'Patient'}</div>
                      <div className="text-[10px] text-teal-400 font-mono">{pat?.patient_code}</div>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        c.urgency === 'emergency' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {c.urgency}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-300 font-medium">
                      {doc ? doc.full_name : 'Dr. Rajesh Sharma'}
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        c.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : c.status === 'referred'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-blue-500/20 text-blue-300'
                      }`}>
                        {c.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-400">{c.referral_hospital || 'N/A'}</td>
                    <td className="p-3.5 text-slate-500 text-[10px]">{new Date(c.created_at || Date.now()).toLocaleTimeString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
