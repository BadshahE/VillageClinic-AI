import React, { useState } from 'react';
import { X, Building2, Send, AlertTriangle } from 'lucide-react';
import { Patient, Consultation } from '../../lib/supabase';
import { useClinic } from '../../context/ClinicContext';

interface HospitalReferralModalProps {
  isOpen: boolean;
  onClose: () => void;
  consultation: Consultation;
  patient?: Patient;
}

export const HospitalReferralModal: React.FC<HospitalReferralModalProps> = ({
  isOpen,
  onClose,
  consultation,
  patient
}) => {
  const { updateConsultation } = useClinic();

  const [hospital, setHospital] = useState('District Civil Hospital (ICU Unit)');
  const [reason, setReason] = useState('Requires advanced respiratory support & intensive care monitoring.');
  const [transport, setTransport] = useState('Emergency Ambulance 108 Dispatched');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await updateConsultation(consultation.id, {
        status: 'referred',
        referral_hospital: hospital,
        referral_reason: `${reason} | Transport: ${transport}`
      });
      onClose();
    } catch (err) {
      console.error('Referral error', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-slate-900 border border-rose-500/50 rounded-2xl shadow-2xl p-6">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-rose-500/20 text-rose-400 rounded-xl">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Hospital Referral Transfer</h3>
              <p className="text-xs text-rose-400 font-semibold">Escalate patient to higher tertiary hospital</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          
          <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-slate-400">Patient:</span>
              <span className="font-bold text-white">{patient?.full_name} ({patient?.patient_code})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Current Clinic:</span>
              <span className="text-slate-200">{patient?.village || 'Rural Sub-Centre'}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Destination Referral Hospital *</label>
            <select
              value={hospital}
              onChange={(e) => setHospital(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-rose-500"
            >
              <option value="District Civil Hospital (ICU Unit)">District Civil Hospital (ICU Unit)</option>
              <option value="Regional Medical College & Hospital">Regional Medical College & Hospital</option>
              <option value="Sub-Divisional General Hospital">Sub-Divisional General Hospital</option>
              <option value="Apex Cardiology & Trauma Institute">Apex Cardiology & Trauma Institute</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Referral Medical Reason *</label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Detail clinical rationale for transfer..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Arranged Transport Mode</label>
            <input
              type="text"
              value={transport}
              onChange={(e) => setTransport(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
            />
          </div>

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
              className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-600/25 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'Referral Sending...' : 'Confirm Hospital Referral'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
