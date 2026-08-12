import React, { useState } from 'react';
import { Users, Search, Phone, MapPin, Heart, Calendar } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';

export const ManagePatientsTab: React.FC = () => {
  const { patients, vitalsList, consultations } = useClinic();
  const [search, setSearch] = useState('');

  const filtered = patients.filter(p =>
    p.full_name.toLowerCase().includes(search.toLowerCase()) ||
    p.patient_code.toLowerCase().includes(search.toLowerCase()) ||
    p.village.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-teal-500/20 text-teal-400 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">Central Rural Patient Directory</h3>
            <p className="text-xs text-slate-400">View registered patients across all village health sub-centres</p>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Search by patient name, code PAT-1001, village..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-extrabold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Code</th>
                <th className="p-3.5">Patient Name</th>
                <th className="p-3.5">Age / Gender</th>
                <th className="p-3.5">Village</th>
                <th className="p-3.5">Phone</th>
                <th className="p-3.5">Blood Group</th>
                <th className="p-3.5">Consult Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filtered.map(pat => {
                const consult = consultations.find(c => c.patient_id === pat.id);

                return (
                  <tr key={pat.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="p-3.5 font-mono text-teal-400 font-bold">{pat.patient_code}</td>
                    <td className="p-3.5 font-bold text-white">{pat.full_name}</td>
                    <td className="p-3.5 text-slate-400">{pat.age} yrs / {pat.gender}</td>
                    <td className="p-3.5 flex items-center gap-1 text-slate-300">
                      <MapPin className="w-3 h-3 text-teal-400" /> {pat.village}
                    </td>
                    <td className="p-3.5 text-slate-400">{pat.contact_number || '--'}</td>
                    <td className="p-3.5">
                      <span className="bg-slate-800 border border-slate-700 px-2 py-0.5 rounded text-[10px] font-bold text-rose-300">
                        {pat.blood_group || 'O+'}
                      </span>
                    </td>
                    <td className="p-3.5">
                      {consult ? (
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold capitalize ${
                          consult.status === 'completed'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : consult.status === 'referred'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-blue-500/20 text-blue-300'
                        }`}>
                          {consult.status.replace('_', ' ')}
                        </span>
                      ) : (
                        <span className="text-slate-500 text-[10px]">No Consult</span>
                      )}
                    </td>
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
