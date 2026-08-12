import React, { useState } from 'react';
import {
  X,
  Stethoscope,
  CheckCircle2,
  Building2,
  FileText,
  Pill,
  Sparkles,
  Upload
} from 'lucide-react';
import { Consultation, Patient, VitalsAndSymptoms, AISummary } from '../../lib/supabase';
import { useClinic } from '../../context/ClinicContext';
import { DisclaimerBanner } from '../common/DisclaimerBanner';
import { VitalsBadge } from '../common/VitalsBadge';
import { HospitalReferralModal } from './HospitalReferralModal';
import { MedicalImageUploadModal } from '../common/MedicalImageUploadModal';

interface ConsultationReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  consultation: Consultation;
  patient?: Patient;
  vitals?: VitalsAndSymptoms;
  aiSummary?: AISummary;
}

export const ConsultationReviewModal: React.FC<ConsultationReviewModalProps> = ({
  isOpen,
  onClose,
  consultation,
  patient,
  vitals,
  aiSummary
}) => {
  const { updateConsultation } = useClinic();

  const [doctorNotes, setDoctorNotes] = useState(
    consultation.doctor_notes || 'Patient reviewed via rural video/tele-link. Clinical presentation aligns with respiratory viral tract infection.'
  );
  const [approvedRecommendations, setApprovedRecommendations] = useState(
    consultation.approved_recommendations || aiSummary?.preliminary_recommendations || '1. Supplementary oxygen as needed.\n2. Hydration & bed rest.'
  );
  const [prescribedMedicines, setPrescribedMedicines] = useState(
    consultation.prescribed_medicines || 'Tab Paracetamol 500mg TDS x 3 days\nTab Azithromycin 500mg OD x 3 days\nORS Sachets x 5'
  );

  const [isReferralOpen, setIsReferralOpen] = useState(false);
  const [isImageUploadOpen, setIsImageUploadOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleApproveAndComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await updateConsultation(consultation.id, {
        status: 'completed',
        doctor_notes: doctorNotes,
        approved_recommendations: approvedRecommendations,
        prescribed_medicines: prescribedMedicines
      });
      onClose();
    } catch (err) {
      console.error('Error updating consultation', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAutoFillFromOCR = (medicines: string, notes: string) => {
    setPrescribedMedicines(medicines);
    if (notes) {
      setDoctorNotes(prev => `${prev}\n\n[OCR Vision Note]: ${notes}`);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
        <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 max-h-[92vh] flex flex-col overflow-hidden">
          
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-blue-500/20 text-blue-400 rounded-xl">
                <Stethoscope className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-white">Doctor Clinical Tele-Review</h3>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    consultation.urgency === 'emergency' ? 'bg-rose-500/20 text-rose-300 animate-pulse' : 'bg-blue-500/20 text-blue-300'
                  }`}>
                    {consultation.urgency} Urgency
                  </span>
                </div>
                <p className="text-xs text-slate-400">Patient: <span className="text-white font-semibold">{patient?.full_name}</span> ({patient?.patient_code})</p>
              </div>
            </div>

            <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="overflow-y-auto space-y-5 my-4 pr-1 flex-1">
            
            <DisclaimerBanner compact />

            {/* Upload Prescription OCR Banner CTA */}
            {patient && (
              <div className="bg-gradient-to-r from-purple-950/60 via-slate-950 to-slate-950 border border-purple-500/40 p-3.5 rounded-xl flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span>Upload Prescription / Lab Report Image (OCR Vision)</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Scan paper prescription to auto-fill medicines into doctor notes.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsImageUploadOpen(true)}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5 shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload & Analyze Image</span>
                </button>
              </div>
            )}

            {/* Vitals Summary Grid */}
            {vitals && (
              <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Logged Patient Vitals</h4>
                <div className="flex flex-wrap gap-2">
                  <VitalsBadge type="temp" value={vitals.temperature_f || '--'} isWarning={(vitals.temperature_f || 0) > 101} />
                  <VitalsBadge type="bp" value={`${vitals.bp_systolic || '--'}/${vitals.bp_diastolic || '--'}`} isWarning={(vitals.bp_systolic || 0) >= 140} />
                  <VitalsBadge type="pulse" value={vitals.pulse_rate || '--'} />
                  <VitalsBadge type="spo2" value={vitals.spo2 || '--'} isEmergency={(vitals.spo2 || 100) < 92} />
                </div>
                <div className="text-xs text-slate-300 pt-2 border-t border-slate-800">
                  <strong className="text-slate-400">Symptoms:</strong> "{vitals.symptoms_text}" ({vitals.symptom_duration || 'Duration unknown'})
                </div>
              </div>
            )}

            {/* AI Preliminary Summary Review */}
            {aiSummary && (
              <div className="bg-purple-950/20 border border-purple-500/30 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-purple-300">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span>AI Decision Support Insights</span>
                  </div>
                  <span className="text-[10px] text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded font-bold">
                    {aiSummary.risk_level} Risk Level
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{aiSummary.summary_text}</p>
              </div>
            )}

            {/* Doctor Inputs Form */}
            <form id="doc-review-form" onSubmit={handleApproveAndComplete} className="space-y-4">
              
              {/* Doctor Clinical Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-blue-400" /> Doctor Clinical Notes & Diagnosis *
                </label>
                <textarea
                  required
                  rows={3}
                  value={doctorNotes}
                  onChange={(e) => setDoctorNotes(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Approved / Modified Recommendations */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Approved Clinical Recommendations & Care Plan
                </label>
                <textarea
                  rows={3}
                  value={approvedRecommendations}
                  onChange={(e) => setApprovedRecommendations(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Prescribed Medicines */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Pill className="w-4 h-4 text-rose-400" /> Prescribed Medications & Dosage
                  </label>
                  {patient && (
                    <button
                      type="button"
                      onClick={() => setIsImageUploadOpen(true)}
                      className="text-[11px] font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1"
                    >
                      <Upload className="w-3 h-3" /> Auto-fill from Prescription Image
                    </button>
                  )}
                </div>
                <textarea
                  rows={3}
                  value={prescribedMedicines}
                  onChange={(e) => setPrescribedMedicines(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700/80 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500 font-mono"
                />
              </div>

            </form>

          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800 shrink-0">
            <button
              type="button"
              onClick={() => setIsReferralOpen(true)}
              className="px-4 py-2 bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-300 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Building2 className="w-4 h-4" />
              <span>Refer Patient to Hospital</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-xl hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="doc-review-form"
                disabled={isSubmitting}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 flex items-center gap-2 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? 'Saving Review...' : 'Approve & Complete Consultation'}</span>
              </button>
            </div>
          </div>

        </div>

        <HospitalReferralModal
          isOpen={isReferralOpen}
          onClose={() => setIsReferralOpen(false)}
          consultation={consultation}
          patient={patient}
        />
      </div>

      {patient && (
        <MedicalImageUploadModal
          isOpen={isImageUploadOpen}
          onClose={() => setIsImageUploadOpen(false)}
          patient={patient}
          onAutoFillMedicines={handleAutoFillFromOCR}
        />
      )}
    </>
  );
};
