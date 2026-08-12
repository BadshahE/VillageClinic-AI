import React, { useState } from 'react';
import { Building2, Plus, Search, MapPin, Phone, X } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';

export const ManageHealthCentresTab: React.FC = () => {
  const { healthCentres, addHealthCentre } = useClinic();
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [name, setName] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('State Medical Bureau');
  const [contact, setContact] = useState('');

  const filtered = healthCentres.filter(hc =>
    hc.name.toLowerCase().includes(search.toLowerCase()) ||
    hc.village_name.toLowerCase().includes(search.toLowerCase()) ||
    hc.district.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !village) return;
    await addHealthCentre({
      name,
      village_name: village,
      district: district || 'Central District',
      state,
      contact_number: contact || '+91 98765 11000'
    });
    setName('');
    setVillage('');
    setDistrict('');
    setContact('');
    setIsAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-500/20 text-purple-400 rounded-xl">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">Rural Health Sub-Centres</h3>
            <p className="text-xs text-slate-400">Manage primary health posts, village sub-centres, and rural clinics</p>
          </div>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/20 flex items-center gap-2 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Health Centre</span>
        </button>
      </div>

      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Search by clinic name, village, district..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(hc => (
          <div key={hc.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h4 className="font-extrabold text-sm text-white">{hc.name}</h4>
              <span className="bg-teal-500/20 border border-teal-500/40 text-teal-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                Active Sub-Centre
              </span>
            </div>
            <div className="text-xs text-slate-300 space-y-1">
              <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-purple-400" /> Village: <strong className="text-white">{hc.village_name}</strong>, District: {hc.district}</div>
              <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-teal-400" /> Helpline: {hc.contact_number}</div>
            </div>
          </div>
        ))}
      </div>

      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="font-bold text-lg text-white">Add Rural Health Centre</h3>
              <button onClick={() => setIsAddOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Centre Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Kishanpur Primary Sub-Centre"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Village Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Kishanpur"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">District</label>
                  <input
                    type="text"
                    placeholder="Subansiri"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Helpline Phone</label>
                  <input
                    type="tel"
                    placeholder="+91 98765 11000"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-xs text-slate-400 hover:text-white">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg">
                  Save Sub-Centre
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
