import React from 'react';
import { AlertOctagon, PhoneCall, Stethoscope, X } from 'lucide-react';
import { Patient, VitalsAndSymptoms } from '../../lib/supabase';

interface EmergencyAlertModalProps {
  patient?: Patient;
  vitals?: VitalsAndSymptoms;
  onClose: () => void;
  onRequestDoctor: () => void;
}

export const EmergencyAlertModal: React.FC<EmergencyAlertModalProps> = ({
  patient,
  vitals,
  onClose,
  onRequestDoctor
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border-2 border-rose-500 rounded-2xl p-6 shadow-2xl glow-rose animate-pulse-emergency">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 text-rose-500 mb-4">
          <div className="p-3 bg-rose-500/20 rounded-xl">
            <AlertOctagon className="w-8 h-8 animate-bounce" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold text-white uppercase tracking-wider">
              CRITICAL EMERGENCY ALERT
            </h3>
            <p className="text-xs text-rose-400 font-semibold">Immediate Triage Protocol Triggered</p>
          </div>
        </div>

        <div className="bg-rose-950/40 border border-rose-500/40 rounded-xl p-4 mb-5 space-y-2">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-300 font-medium">Patient:</span>
            <span className="font-bold text-white text-base">{patient?.full_name || 'Patient'} ({patient?.age}y / {patient?.gender})</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-300 font-medium">Village:</span>
            <span className="text-rose-200 font-semibold">{patient?.village || 'Local Village'}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-rose-500/30 text-xs">
            <div className="bg-slate-900/90 p-2 rounded-lg border border-rose-500/40">
              <span className="text-slate-400 block">SpO2 Level:</span>
              <span className={`text-lg font-black ${vitals?.spo2 && vitals.spo2 < 92 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {vitals?.spo2 || '--'}%
              </span>
            </div>
            <div className="bg-slate-900/90 p-2 rounded-lg border border-rose-500/40">
              <span className="text-slate-400 block">Blood Pressure:</span>
              <span className="text-lg font-black text-rose-300">
                {vitals?.bp_systolic || '--'}/{vitals?.bp_diastolic || '--'}
              </span>
            </div>
            <div className="bg-slate-900/90 p-2 rounded-lg border border-rose-500/40">
              <span className="text-slate-400 block">Temperature:</span>
              <span className="text-lg font-black text-amber-300">
                {vitals?.temperature_f || '--'}°F
              </span>
            </div>
            <div className="bg-slate-900/90 p-2 rounded-lg border border-rose-500/40">
              <span className="text-slate-400 block">Pulse Rate:</span>
              <span className="text-lg font-black text-teal-300">
                {vitals?.pulse_rate || '--'} bpm
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => {
              onRequestDoctor();
              onClose();
            }}
            className="w-full py-3 px-4 bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 text-sm uppercase tracking-wide transition-all"
          >
            <Stethoscope className="w-5 h-5" />
            <span>Escalate & Request Immediate Doctor Review</span>
          </button>

          <a
            href="tel:108"
            className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 font-semibold rounded-xl flex items-center justify-center gap-2 text-xs transition-all"
          >
            <PhoneCall className="w-4 h-4 text-emerald-400" />
            <span>Call Emergency Ambulance Hotline (108 / 112)</span>
          </a>
        </div>
      </div>
    </div>
  );
};
