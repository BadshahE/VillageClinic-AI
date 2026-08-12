import React from 'react';
import { AlertOctagon, PhoneCall, Stethoscope, Wind, Thermometer, Activity } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { VitalsBadge } from '../common/VitalsBadge';

export const EmergencyCasesTab: React.FC = () => {
  const { consultations, patients, vitalsList, aiSummaries } = useClinic();

  const emergencyConsults = consultations.filter(c => c.urgency === 'emergency');

  return (
    <div className="space-y-5">
      
      <div className="bg-gradient-to-r from-rose-950/80 via-slate-900 to-slate-900 border border-rose-500/50 p-5 rounded-2xl shadow-xl flex items-center justify-between glow-rose">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-rose-500/20 text-rose-400 rounded-xl">
            <AlertOctagon className="w-7 h-7 animate-bounce" />
          </div>
          <div>
            <h3 className="font-extrabold text-xl text-white uppercase tracking-wider">Emergency Triage Escalation Feed</h3>
            <p className="text-xs text-rose-300">Active critical patients requiring immediate medical attention, oxygen, or hospital transfer</p>
          </div>
        </div>
        <span className="px-3.5 py-1 rounded-full bg-rose-500 text-white font-black text-xs uppercase animate-pulse">
          {emergencyConsults.length} Active Emergencies
        </span>
      </div>

      <div className="space-y-4">
        {emergencyConsults.map(c => {
          const pat = patients.find(p => p.id === c.patient_id);
          const vit = vitalsList.find(v => v.id === c.vitals_id || v.patient_id === c.patient_id);
          const ai = aiSummaries.find(a => a.id === c.ai_summary_id || a.patient_id === c.patient_id);

          return (
            <div key={c.id} className="bg-slate-900 border-2 border-rose-500/60 rounded-2xl p-5 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rose-500/30 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-black text-lg text-white">{pat?.full_name}</h4>
                    <span className="text-xs font-mono text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/30">
                      {pat?.patient_code}
                    </span>
                    <span className="bg-rose-500/20 text-rose-300 border border-rose-500/50 px-2.5 py-0.5 rounded-full text-xs font-extrabold uppercase animate-pulse">
                      CRITICAL EMERGENCY
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Age: {pat?.age}y / {pat?.gender} • Village: <span className="text-slate-200 font-semibold">{pat?.village}</span> • Contact: <span className="text-rose-300">{pat?.emergency_contact_phone || pat?.contact_number}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href="tel:108"
                    className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Dispatch 108 Ambulance</span>
                  </a>
                </div>
              </div>

              {vit && (
                <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 space-y-2">
                  <div className="text-xs font-bold text-slate-400">Critical Vitals Logged:</div>
                  <div className="flex flex-wrap gap-2">
                    <VitalsBadge type="temp" value={vit.temperature_f || '--'} isWarning={(vit.temperature_f || 0) > 101} />
                    <VitalsBadge type="bp" value={`${vit.bp_systolic || '--'}/${vit.bp_diastolic || '--'}`} isWarning={(vit.bp_systolic || 0) >= 140} />
                    <VitalsBadge type="pulse" value={vit.pulse_rate || '--'} />
                    <VitalsBadge type="spo2" value={vit.spo2 || '--'} isEmergency={(vit.spo2 || 100) < 92} />
                  </div>
                  <div className="text-xs text-slate-300 pt-1">
                    <strong className="text-slate-400">Symptoms:</strong> "{vit.symptoms_text}"
                  </div>
                </div>
              )}

              {ai && (
                <div className="bg-rose-950/30 border border-rose-500/30 rounded-xl p-3.5 text-xs text-rose-200 space-y-1">
                  <div className="font-bold text-rose-300">AI Emergency Observation:</div>
                  <p>{ai.summary_text}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
