import React from 'react';
import {
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Stethoscope,
  Cpu,
  FileCheck
} from 'lucide-react';
import { AISummary, Patient, VitalsAndSymptoms } from '../../lib/supabase';
import { DisclaimerBanner } from '../common/DisclaimerBanner';

interface AISummaryCardProps {
  summary: AISummary;
  patient?: Patient;
  vitals?: VitalsAndSymptoms;
  onRequestConsultation: () => void;
}

export const AISummaryCard: React.FC<AISummaryCardProps> = ({
  summary,
  patient,
  onRequestConsultation
}) => {
  const getRiskBadge = () => {
    switch (summary.risk_level) {
      case 'Emergency':
        return (
          <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/60 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5" /> Emergency Priority
          </span>
        );
      case 'High':
        return (
          <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/60 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" /> High Risk
          </span>
        );
      case 'Moderate':
        return (
          <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/60 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> Moderate
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/60 font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" /> Low Risk
          </span>
        );
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-5 animate-fadeIn">
      
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-purple-500/20 text-purple-400 rounded-xl">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base text-white">AI Preliminary Clinical Summary</h3>
            <p className="text-xs text-slate-400">Generated for {patient?.full_name || 'Patient'} ({patient?.patient_code})</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {getRiskBadge()}
          <span className="bg-slate-800 border border-slate-700 text-slate-400 text-[11px] font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1">
            <Cpu className="w-3 h-3 text-purple-400" />
            <span>{summary.tokens_used || 150} Tokens</span>
          </span>
        </div>
      </div>

      {/* Medical Disclaimer Banner */}
      <DisclaimerBanner compact />

      {/* Summary Text Box */}
      <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3">
        <div>
          <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <FileCheck className="w-4 h-4" /> Observations & Clinical Assessment
          </h4>
          <p className="text-sm text-slate-200 leading-relaxed font-normal">{summary.summary_text}</p>
        </div>

        {summary.preliminary_recommendations && (
          <div className="pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">
              Preliminary Guidance & Actions
            </h4>
            <div className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
              {summary.preliminary_recommendations}
            </div>
          </div>
        )}
      </div>

      {/* Footer / Action */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="text-xs text-slate-400">
          Suggested Triage: <span className="font-bold text-slate-200">{summary.suggested_triage || 'Routine Doctor Review'}</span>
        </div>

        <button
          onClick={onRequestConsultation}
          className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Stethoscope className="w-4 h-4" />
          <span>Request Doctor Consultation</span>
        </button>
      </div>

    </div>
  );
};
