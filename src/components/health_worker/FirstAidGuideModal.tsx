import React, { useState } from 'react';
import { X, Search, BookOpen, AlertTriangle, CheckSquare } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { FirstAidProtocol } from '../../lib/supabase';

interface FirstAidGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FirstAidGuideModal: React.FC<FirstAidGuideModalProps> = ({ isOpen, onClose }) => {
  const { firstAidProtocols } = useClinic();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProtocol, setSelectedProtocol] = useState<FirstAidProtocol | null>(null);

  if (!isOpen) return null;

  const filteredProtocols = firstAidProtocols.filter(p =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.symptoms_keywords.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const active = selectedProtocol || filteredProtocols[0] || null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Rural First-Aid Protocols & Triage Guide</h3>
              <p className="text-xs text-slate-400">Emergency step-by-step guidance for village health workers</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-4 overflow-hidden flex-1">
          
          {/* Left Column: Search & List */}
          <div className="space-y-3 flex flex-col h-full border-r border-slate-800 pr-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search fever, snakebite..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="overflow-y-auto space-y-2 flex-1 pr-1">
              {filteredProtocols.map(proto => (
                <button
                  key={proto.id}
                  onClick={() => setSelectedProtocol(proto)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    active?.id === proto.id
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-white'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <div className="text-xs font-bold">{proto.title}</div>
                  <div className="text-[10px] text-emerald-400 mt-0.5 font-medium">{proto.category}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Protocol Instructions */}
          <div className="md:col-span-2 overflow-y-auto pr-2 space-y-4">
            {active ? (
              <div className="space-y-4">
                <div className="border-b border-slate-800 pb-3">
                  <span className="px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold uppercase tracking-wider">
                    {active.category}
                  </span>
                  <h4 className="text-xl font-black text-white mt-2">{active.title}</h4>
                  <p className="text-xs text-slate-400 mt-1">Keywords: <span className="text-slate-300">{active.symptoms_keywords}</span></p>
                </div>

                {/* Steps */}
                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h5 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4" /> Immediate Field Action Steps
                  </h5>
                  <div className="text-xs text-slate-200 whitespace-pre-line leading-relaxed">
                    {active.immediate_steps}
                  </div>
                </div>

                {/* Warnings */}
                {active.warnings && (
                  <div className="bg-rose-950/50 p-4 rounded-xl border border-rose-500/40 space-y-1">
                    <h5 className="text-xs font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-400" /> Critical Warnings & Contraindications
                    </h5>
                    <p className="text-xs text-rose-200/90 leading-relaxed">{active.warnings}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500 text-sm">Select a protocol from the list to view instructions.</div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
