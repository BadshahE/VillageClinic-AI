import React, { useState } from 'react';
import {
  Stethoscope,
  AlertOctagon,
  CheckCircle2,
  Building2,
  Clock,
  Search,
  Sparkles,
  ChevronRight,
  Filter
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { Consultation } from '../../lib/supabase';
import { ConsultationReviewModal } from './ConsultationReviewModal';
import { VitalsBadge } from '../common/VitalsBadge';

export const DoctorDashboard: React.FC = () => {
  const { consultations, patients, vitalsList, aiSummaries } = useClinic();

  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'referred'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConsult, setSelectedConsult] = useState<Consultation | null>(null);

  const pendingCount = consultations.filter(c => c.status === 'pending').length;
  const emergencyCount = consultations.filter(c => c.urgency === 'emergency' && c.status !== 'completed').length;
  const completedCount = consultations.filter(c => c.status === 'completed').length;
  const referredCount = consultations.filter(c => c.status === 'referred').length;

  const filteredConsultations = consultations.filter(c => {
    if (statusFilter !== 'all' && c.status !== statusFilter) return false;
    const pat = patients.find(p => p.id === c.patient_id);
    if (!pat) return true;
    return (
      pat.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pat.patient_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pat.village.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Stats Overview */}
      <div className="bg-gradient-to-r from-blue-950/70 via-slate-900 to-slate-900 border border-blue-500/30 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg">
                <Stethoscope className="w-5 h-5" />
              </span>
              <h2 className="text-xl font-extrabold text-white">Doctor Tele-Consultation Console</h2>
            </div>
            <p className="text-xs text-slate-300 mt-1">Review AI preliminary summaries, validate diagnosis, prescribe medications, and order referrals.</p>
          </div>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl">
            <div className="text-xs font-bold text-slate-400 flex items-center justify-between">
              <span>Pending Review</span>
              <Clock className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-2xl font-black text-white mt-1">{pendingCount}</div>
          </div>

          <div className="bg-slate-950/80 border border-rose-500/40 p-3.5 rounded-xl glow-rose">
            <div className="text-xs font-bold text-rose-300 flex items-center justify-between">
              <span>Emergency Triage</span>
              <AlertOctagon className="w-4 h-4 text-rose-400 animate-bounce" />
            </div>
            <div className="text-2xl font-black text-rose-400 mt-1">{emergencyCount}</div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl">
            <div className="text-xs font-bold text-slate-400 flex items-center justify-between">
              <span>Completed Today</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400 mt-1">{completedCount}</div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-xl">
            <div className="text-xs font-bold text-slate-400 flex items-center justify-between">
              <span>Hospital Referrals</span>
              <Building2 className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-black text-amber-400 mt-1">{referredCount}</div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
        
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {(['pending', 'completed', 'referred', 'all'] as const).map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                statusFilter === st
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search patient, village..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Consultations List */}
      <div className="space-y-3">
        {filteredConsultations.length > 0 ? (
          filteredConsultations.map(consult => {
            const pat = patients.find(p => p.id === consult.patient_id);
            const vit = vitalsList.find(v => v.id === consult.vitals_id || v.patient_id === consult.patient_id);
            const ai = aiSummaries.find(a => a.id === consult.ai_summary_id || a.patient_id === consult.patient_id);

            const isEmergency = consult.urgency === 'emergency';

            return (
              <div
                key={consult.id}
                className={`bg-slate-900 border rounded-2xl p-4 sm:p-5 shadow-xl transition-all ${
                  isEmergency ? 'border-rose-500/60 bg-gradient-to-r from-rose-950/20 via-slate-900 to-slate-900' : 'border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  
                  {/* Patient Info */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-base text-white">{pat?.full_name || 'Patient'}</h3>
                      <span className="text-xs font-mono text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/30">
                        {pat?.patient_code}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        isEmergency ? 'bg-rose-500/20 text-rose-300 border border-rose-500/60 animate-pulse' : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {consult.urgency} Urgency
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      {pat?.age} Yrs / {pat?.gender} • Village: <span className="text-slate-200 font-semibold">{pat?.village}</span>
                    </p>
                  </div>

                  {/* Right Status / Action */}
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      consult.status === 'completed'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : consult.status === 'referred'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                    }`}>
                      {consult.status.replace('_', ' ')}
                    </span>

                    <button
                      onClick={() => setSelectedConsult(consult)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <span>Review & Consult</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                </div>

                {/* Vitals Quick Row */}
                {vit && (
                  <div className="mt-3 pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <VitalsBadge type="temp" value={vit.temperature_f || '--'} />
                      <VitalsBadge type="bp" value={`${vit.bp_systolic || '--'}/${vit.bp_diastolic || '--'}`} />
                      <VitalsBadge type="pulse" value={vit.pulse_rate || '--'} />
                      <VitalsBadge type="spo2" value={vit.spo2 || '--'} isEmergency={(vit.spo2 || 100) < 92} />
                    </div>

                    <div className="text-xs text-slate-400 line-clamp-1 max-w-md">
                      <strong className="text-slate-300">Symptoms:</strong> "{vit.symptoms_text}"
                    </div>
                  </div>
                )}

                {/* AI Summary Preview line */}
                {ai && (
                  <div className="mt-2.5 bg-purple-950/30 border border-purple-500/20 rounded-xl p-2.5 text-xs text-purple-200 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                    <span className="font-semibold text-purple-300 shrink-0">AI Insight:</span>
                    <span className="truncate text-slate-300">{ai.summary_text}</span>
                  </div>
                )}

              </div>
            );
          })
        ) : (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-sm">
            No consultations matching current filter ({statusFilter}).
          </div>
        )}
      </div>

      {/* Review Modal */}
      {selectedConsult && (
        <ConsultationReviewModal
          isOpen={!!selectedConsult}
          onClose={() => setSelectedConsult(null)}
          consultation={selectedConsult}
          patient={patients.find(p => p.id === selectedConsult.patient_id)}
          vitals={vitalsList.find(v => v.id === selectedConsult.vitals_id || v.patient_id === selectedConsult.patient_id)}
          aiSummary={aiSummaries.find(a => a.id === selectedConsult.ai_summary_id || a.patient_id === selectedConsult.patient_id)}
        />
      )}

    </div>
  );
};
