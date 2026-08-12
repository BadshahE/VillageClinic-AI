import React, { useState } from 'react';
import { X, Send, Stethoscope, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { useAuth } from '../../context/AuthContext';
import { Patient, VitalsAndSymptoms, AISummary } from '../../lib/supabase';

interface ConsultationRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  vitals?: VitalsAndSymptoms;
  aiSummary?: AISummary;
  onSuccess?: () => void;
}

export const ConsultationRequestModal: React.FC<ConsultationRequestModalProps> = ({
  isOpen,
  onClose,
  patient,
  vitals,
  aiSummary,
  onSuccess
}) => {
  const { doctors, requestConsultation } = useClinic();
  const { currentUser } = useAuth();

  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(doctors[0]?.id || '');
  const [urgency, setUrgency] = useState<'normal' | 'urgent' | 'emergency'>('normal');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await requestConsultation({
        patient_id: patient.id,
        vitals_id: vitals?.id,
        ai_summary_id: aiSummary?.id,
        requested_by: currentUser?.id,
        doctor_id: selectedDoctorId || doctors[0]?.id,
        health_centre_id: patient.health_centre_id,
        status: 'pending',
        urgency
      });

      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error('Request consult error', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-500/20 text-blue-400 rounded-xl">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Request Doctor Consultation</h3>
              <p className="text-xs text-slate-400">Transmit patient case file to tele-consultation queue</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Patient Summary Preview */}
        <div className="bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 mt-4 space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Patient:</span>
            <span className="font-bold text-white">{patient.full_name} ({patient.patient_code})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Village:</span>
            <span className="text-slate-200">{patient.village}</span>
          </div>
          {aiSummary && (
            <div className="flex justify-between pt-1 border-t border-slate-800/80">
              <span className="text-slate-400">AI Risk Tier:</span>
              <span className={`font-extrabold ${aiSummary.risk_level === 'Emergency' ? 'text-rose-400' : 'text-amber-400'}`}>
                {aiSummary.risk_level} Risk
              </span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          
          {/* Select Doctor */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Select Available Doctor *</label>
            <select
              required
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              {doctors.map(doc => (
                <option key={doc.id} value={doc.id}>
                  {doc.full_name} {doc.specialization ? `(${doc.specialization})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Urgency Level Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Consultation Urgency Level *</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setUrgency('normal')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  urgency === 'normal'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Normal
              </button>

              <button
                type="button"
                onClick={() => setUrgency('urgent')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  urgency === 'urgent'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" /> Urgent
              </button>

              <button
                type="button"
                onClick={() => setUrgency('emergency')}
                className={`py-2 px-3 rounded-xl border text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                  urgency === 'emergency'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500 animate-pulse'
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Emergency
              </button>
            </div>
          </div>

          {/* Action Footer */}
          <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-xl hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Sending Request...' : 'Send Request to Doctor'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
