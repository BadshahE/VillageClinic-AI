import React, { useState } from 'react';
import {
  UserPlus,
  BookOpen,
  AlertTriangle,
  Search,
  UserCheck,
  Stethoscope,
  Clock,
  Sparkles,
  Upload,
  FileCheck
} from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';
import { Patient, VitalsAndSymptoms, AISummary } from '../../lib/supabase';
import { PatientRegistrationModal } from './PatientRegistrationModal';
import { VitalsAndSymptomsForm } from './VitalsAndSymptomsForm';
import { AISummaryCard } from './AISummaryCard';
import { ConsultationRequestModal } from './ConsultationRequestModal';
import { FirstAidGuideModal } from './FirstAidGuideModal';
import { EmergencyAlertModal } from '../common/EmergencyAlertModal';
import { MedicalImageUploadModal } from '../common/MedicalImageUploadModal';

export const HealthWorkerDashboard: React.FC = () => {
  const { patients, consultations, vitalsList, aiSummaries, medicalReports } = useClinic();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(patients[0] || null);

  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isFirstAidOpen, setIsFirstAidOpen] = useState(false);
  const [isConsultModalOpen, setIsConsultModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [currentVitals, setCurrentVitals] = useState<VitalsAndSymptoms | null>(null);
  const [currentSummary, setCurrentSummary] = useState<AISummary | null>(null);
  const [emergencyAlertVitals, setEmergencyAlertVitals] = useState<VitalsAndSymptoms | null>(null);

  const filteredPatients = patients.filter(p =>
    p.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.patient_code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.village.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePatientSelect = (pat: Patient) => {
    setSelectedPatient(pat);
    const existingSummary = aiSummaries.find(a => a.patient_id === pat.id);
    const existingVit = vitalsList.find(v => v.patient_id === pat.id);
    setCurrentSummary(existingSummary || null);
    setCurrentVitals(existingVit || null);
  };

  const handleSummaryGenerated = (vitals: VitalsAndSymptoms, summary: AISummary) => {
    setCurrentVitals(vitals);
    setCurrentSummary(summary);
  };

  const handleEmergencyTriggered = (vitals: VitalsAndSymptoms) => {
    setEmergencyAlertVitals(vitals);
  };

  const patientReports = selectedPatient
    ? medicalReports.filter(r => r.patient_id === selectedPatient.id)
    : [];

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Quick Actions */}
      <div className="bg-gradient-to-r from-teal-950/60 via-slate-900 to-slate-900 border border-teal-500/30 rounded-2xl p-5 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-teal-500/20 text-teal-400 rounded-lg">
              <UserCheck className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-extrabold text-white">Rural Health Worker Console</h2>
          </div>
          <p className="text-xs text-slate-300 mt-1">Register village patients, record vitals, upload prescription images, and run AI OCR analysis.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setIsRegisterOpen(true)}
            className="px-4 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-teal-500/20 flex items-center gap-2 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>+ Register Patient</span>
          </button>

          {selectedPatient && (
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/20 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Prescription / OCR</span>
            </button>
          )}

          <button
            onClick={() => setIsFirstAidOpen(true)}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/30 font-bold text-xs rounded-xl flex items-center gap-2 transition-all cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>First-Aid Protocols</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Directory & Right Clinical Workflow */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Village Patient Selector */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Search className="w-4 h-4 text-teal-400" />
              <span>Village Patients Directory</span>
            </h3>
            <span className="text-xs text-slate-400 font-semibold">{patients.length} Registered</span>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by name, code, village..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
            />
          </div>

          {/* Patient Cards List */}
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {filteredPatients.map(pat => {
              const isSelected = selectedPatient?.id === pat.id;
              const consult = consultations.find(c => c.patient_id === pat.id);

              return (
                <button
                  key={pat.id}
                  onClick={() => handlePatientSelect(pat)}
                  className={`w-full text-left p-3 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-teal-500/15 border-teal-500/60 shadow-md'
                      : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-white">{pat.full_name}</span>
                    <span className="text-[10px] font-mono text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded border border-teal-500/30">
                      {pat.patient_code}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 flex items-center justify-between">
                    <span>{pat.age}y / {pat.gender} • {pat.village}</span>
                    {consult && (
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded capitalize ${
                        consult.urgency === 'emergency' ? 'bg-rose-500/20 text-rose-300' : 'bg-blue-500/20 text-blue-300'
                      }`}>
                        {consult.status.replace('_', ' ')}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right 2 Columns: Clinical Workflow Form & AI Results */}
        <div className="lg:col-span-2 space-y-6">
          {selectedPatient ? (
            <>
              {/* Selected Patient Banner */}
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 font-bold flex items-center justify-center border border-teal-500/40">
                    {selectedPatient.full_name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-white">{selectedPatient.full_name}</h3>
                    <p className="text-xs text-slate-400">
                      {selectedPatient.patient_code} • {selectedPatient.age} Yrs / {selectedPatient.gender} • Village: <span className="text-slate-200">{selectedPatient.village}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsUploadModalOpen(true)}
                    className="px-3 py-1.5 bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Prescription Image</span>
                  </button>

                  {currentSummary && (
                    <button
                      onClick={() => setIsConsultModalOpen(true)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Stethoscope className="w-3.5 h-3.5" />
                      <span>Request Consult</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Uploaded Reports Preview Row */}
              {patientReports.length > 0 && (
                <div className="bg-purple-950/20 border border-purple-500/30 rounded-2xl p-4 space-y-3">
                  <h4 className="text-xs font-extrabold text-purple-300 uppercase tracking-wider flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-purple-400" />
                    <span>Uploaded Medical Images & AI OCR Reports ({patientReports.length})</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {patientReports.map(rep => (
                      <div key={rep.id} className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center gap-3">
                        <img
                          src={rep.image_url}
                          alt="Report"
                          className="w-14 h-14 object-cover rounded-lg border border-purple-400 shrink-0"
                        />
                        <div className="space-y-1 overflow-hidden">
                          <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[9px] font-bold capitalize">
                            {rep.report_type.replace('_', ' ')}
                          </span>
                          <p className="text-xs font-bold text-white truncate">{rep.detected_medicines || 'OCR Processed'}</p>
                          <p className="text-[10px] text-slate-400 truncate">{rep.ai_analysis_notes}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Vitals Form */}
              <VitalsAndSymptomsForm
                patient={selectedPatient}
                onSummaryGenerated={handleSummaryGenerated}
                onEmergencyTriggered={handleEmergencyTriggered}
              />

              {/* AI Summary Card */}
              {currentSummary && (
                <AISummaryCard
                  summary={currentSummary}
                  patient={selectedPatient}
                  vitals={currentVitals || undefined}
                  onRequestConsultation={() => setIsConsultModalOpen(true)}
                />
              )}
            </>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <Sparkles className="w-10 h-10 text-teal-400 mx-auto animate-bounce" />
              <h3 className="text-lg font-bold text-white">Select a Patient to Begin</h3>
              <p className="text-xs text-slate-400">Choose a patient from the left directory or click "+ Register Patient" to create a new village record.</p>
            </div>
          )}
        </div>

      </div>

      {/* Modals */}
      <PatientRegistrationModal
        isOpen={isRegisterOpen}
        onClose={() => setIsRegisterOpen(false)}
        onPatientCreated={(id) => {
          const pat = patients.find(p => p.id === id);
          if (pat) setSelectedPatient(pat);
        }}
      />

      <FirstAidGuideModal
        isOpen={isFirstAidOpen}
        onClose={() => setIsFirstAidOpen(false)}
      />

      {selectedPatient && (
        <ConsultationRequestModal
          isOpen={isConsultModalOpen}
          onClose={() => setIsConsultModalOpen(false)}
          patient={selectedPatient}
          vitals={currentVitals || undefined}
          aiSummary={currentSummary || undefined}
        />
      )}

      {selectedPatient && (
        <MedicalImageUploadModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          patient={selectedPatient}
        />
      )}

      {emergencyAlertVitals && selectedPatient && (
        <EmergencyAlertModal
          patient={selectedPatient}
          vitals={emergencyAlertVitals}
          onClose={() => setEmergencyAlertVitals(null)}
          onRequestDoctor={() => {
            setEmergencyAlertVitals(null);
            setIsConsultModalOpen(true);
          }}
        />
      )}

    </div>
  );
};
