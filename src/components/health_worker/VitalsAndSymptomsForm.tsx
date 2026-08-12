import React, { useState } from 'react';
import {
  Thermometer,
  Activity,
  Heart,
  Wind,
  Stethoscope,
  Sparkles,
  AlertTriangle,
  Clock,
  FileText
} from 'lucide-react';
import { Patient, VitalsAndSymptoms, AISummary } from '../../lib/supabase';
import { useClinic } from '../../context/ClinicContext';
import { useAI } from '../../context/AIContext';
import { useAuth } from '../../context/AuthContext';
import { SpeechToTextButton } from '../common/SpeechToTextButton';

interface VitalsAndSymptomsFormProps {
  patient: Patient;
  onSummaryGenerated?: (vitals: VitalsAndSymptoms, aiSummary: AISummary) => void;
  onEmergencyTriggered?: (vitals: VitalsAndSymptoms) => void;
}

export const VitalsAndSymptomsForm: React.FC<VitalsAndSymptomsFormProps> = ({
  patient,
  onSummaryGenerated,
  onEmergencyTriggered
}) => {
  const { recordVitalsAndSymptoms, addAISummary } = useClinic();
  const { generateAISummary, evaluateVitalsStatus } = useAI();
  const { currentUser } = useAuth();

  const [temp, setTemp] = useState<number | ''>(98.6);
  const [bpSys, setBpSys] = useState<number | ''>(120);
  const [bpDia, setBpDia] = useState<number | ''>(80);
  const [pulse, setPulse] = useState<number | ''>(76);
  const [spo2, setSpo2] = useState<number | ''>(97);

  const [symptoms, setSymptoms] = useState('');
  const [duration, setDuration] = useState('2 days');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [allergies, setAllergies] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Live status evaluation
  const currentStatus = evaluateVitalsStatus(
    typeof temp === 'number' ? temp : undefined,
    typeof bpSys === 'number' ? bpSys : undefined,
    typeof bpDia === 'number' ? bpDia : undefined,
    typeof pulse === 'number' ? pulse : undefined,
    typeof spo2 === 'number' ? spo2 : undefined
  );

  const handleVoiceTranscript = (text: string) => {
    setSymptoms(prev => (prev ? `${prev}. ${text}` : text));
  };

  const handleGenerateAISummary = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) {
      setErrorMsg('Please describe patient symptoms or use voice speech-to-text.');
      return;
    }

    setErrorMsg(null);
    setIsGenerating(true);

    try {
      // 1. Record vitals in DB
      const vitalsRecord = await recordVitalsAndSymptoms({
        patient_id: patient.id,
        recorded_by: currentUser?.id,
        temperature_f: typeof temp === 'number' ? temp : undefined,
        bp_systolic: typeof bpSys === 'number' ? bpSys : undefined,
        bp_diastolic: typeof bpDia === 'number' ? bpDia : undefined,
        pulse_rate: typeof pulse === 'number' ? pulse : undefined,
        spo2: typeof spo2 === 'number' ? spo2 : undefined,
        symptoms_text: symptoms,
        symptom_duration: duration,
        medical_history: medicalHistory || undefined,
        allergies: allergies || undefined,
        vitals_status: currentStatus
      });

      // 2. Trigger Emergency Callback if Critical
      if (currentStatus === 'emergency' && onEmergencyTriggered) {
        onEmergencyTriggered(vitalsRecord);
      }

      // 3. Call AI engine
      const aiResult = await generateAISummary(
        patient.full_name,
        patient.age,
        patient.gender,
        symptoms,
        duration,
        medicalHistory,
        {
          temp: typeof temp === 'number' ? temp : undefined,
          bpSys: typeof bpSys === 'number' ? bpSys : undefined,
          bpDia: typeof bpDia === 'number' ? bpDia : undefined,
          pulse: typeof pulse === 'number' ? pulse : undefined,
          spo2: typeof spo2 === 'number' ? spo2 : undefined
        }
      );

      // 4. Save AI Summary to DB
      const savedSummary = await addAISummary({
        patient_id: patient.id,
        vitals_id: vitalsRecord.id,
        summary_text: aiResult.summary_text,
        risk_level: aiResult.risk_level,
        preliminary_recommendations: aiResult.preliminary_recommendations,
        suggested_triage: aiResult.suggested_triage,
        tokens_used: aiResult.tokens_used
      });

      if (onSummaryGenerated) {
        onSummaryGenerated(vitalsRecord, savedSummary);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error running AI clinical summary.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <form onSubmit={handleGenerateAISummary} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Stethoscope className="w-5 h-5 text-teal-400" />
            <h3 className="font-bold text-base text-white">Vitals & Symptoms Logging</h3>
          </div>
          <p className="text-xs text-slate-400">Patient: <span className="text-teal-300 font-semibold">{patient.full_name}</span> ({patient.patient_code})</p>
        </div>

        {/* Live Vitals Status Badge */}
        <div className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 uppercase ${
          currentStatus === 'emergency'
            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50 animate-pulse'
            : currentStatus === 'warning'
            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
        }`}>
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{currentStatus} Triage Status</span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-950/60 border border-rose-500/50 rounded-xl text-xs text-rose-200">
          {errorMsg}
        </div>
      )}

      {/* Vitals Input Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        
        {/* Temperature */}
        <div className={`p-3 rounded-xl border transition-all ${
          typeof temp === 'number' && temp >= 101 ? 'bg-amber-950/30 border-amber-500/50' : 'bg-slate-950/60 border-slate-800'
        }`}>
          <label className="text-xs text-slate-400 flex items-center justify-between font-semibold mb-1">
            <span className="flex items-center gap-1"><Thermometer className="w-3.5 h-3.5 text-amber-400" /> Temp (°F)</span>
            {typeof temp === 'number' && temp > 99.5 && <span className="text-[10px] text-amber-400 font-bold">Fever</span>}
          </label>
          <input
            type="number"
            step="0.1"
            value={temp}
            onChange={(e) => setTemp(e.target.value ? Number(e.target.value) : '')}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-sm font-bold text-white focus:outline-none focus:border-teal-500"
            placeholder="98.6"
          />
        </div>

        {/* BP (Sys / Dia) */}
        <div className={`p-3 rounded-xl border transition-all ${
          typeof bpSys === 'number' && bpSys >= 140 ? 'bg-rose-950/30 border-rose-500/50' : 'bg-slate-950/60 border-slate-800'
        }`}>
          <label className="text-xs text-slate-400 flex items-center justify-between font-semibold mb-1">
            <span className="flex items-center gap-1"><Activity className="w-3.5 h-3.5 text-blue-400" /> BP (mmHg)</span>
          </label>
          <div className="flex gap-1">
            <input
              type="number"
              value={bpSys}
              onChange={(e) => setBpSys(e.target.value ? Number(e.target.value) : '')}
              className="w-1/2 bg-slate-900 border border-slate-700/80 rounded-lg px-2 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-teal-500"
              placeholder="Sys 120"
            />
            <span className="text-slate-500 self-center">/</span>
            <input
              type="number"
              value={bpDia}
              onChange={(e) => setBpDia(e.target.value ? Number(e.target.value) : '')}
              className="w-1/2 bg-slate-900 border border-slate-700/80 rounded-lg px-2 py-1.5 text-xs font-bold text-white focus:outline-none focus:border-teal-500"
              placeholder="Dia 80"
            />
          </div>
        </div>

        {/* Pulse Rate */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <label className="text-xs text-slate-400 flex items-center justify-between font-semibold mb-1">
            <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-rose-400" /> Pulse (bpm)</span>
          </label>
          <input
            type="number"
            value={pulse}
            onChange={(e) => setPulse(e.target.value ? Number(e.target.value) : '')}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-sm font-bold text-white focus:outline-none focus:border-teal-500"
            placeholder="72"
          />
        </div>

        {/* SpO2 */}
        <div className={`p-3 rounded-xl border transition-all ${
          typeof spo2 === 'number' && spo2 < 92 ? 'bg-rose-950/40 border-rose-500/70 animate-pulse' : 'bg-slate-950/60 border-slate-800'
        }`}>
          <label className="text-xs text-slate-400 flex items-center justify-between font-semibold mb-1">
            <span className="flex items-center gap-1"><Wind className="w-3.5 h-3.5 text-teal-400" /> SpO2 (%)</span>
            {typeof spo2 === 'number' && spo2 < 92 && <span className="text-[10px] text-rose-400 font-black">LOW SPO2</span>}
          </label>
          <input
            type="number"
            value={spo2}
            onChange={(e) => setSpo2(e.target.value ? Number(e.target.value) : '')}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5 text-sm font-bold text-white focus:outline-none focus:border-teal-500"
            placeholder="98"
          />
        </div>

      </div>

      {/* Symptoms Text Area & Voice STT */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-teal-400" />
            <span>Symptoms Description *</span>
          </label>
          <SpeechToTextButton onTranscript={handleVoiceTranscript} />
        </div>
        <textarea
          required
          rows={3}
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          placeholder="Describe symptoms (e.g. High fever, shortness of breath, continuous dry cough, chest tightness)... Or use Voice Input."
          className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl p-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
        />
      </div>

      {/* Additional Details */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-teal-400" /> Symptom Duration
          </label>
          <input
            type="text"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            placeholder="e.g. 3 days"
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-teal-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">Medical History</label>
          <input
            type="text"
            value={medicalHistory}
            onChange={(e) => setMedicalHistory(e.target.value)}
            placeholder="e.g. Diabetes, Asthma"
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-teal-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">Allergies</label>
          <input
            type="text"
            value={allergies}
            onChange={(e) => setAllergies(e.target.value)}
            placeholder="e.g. Penicillin, Dust"
            className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-teal-500"
          />
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={isGenerating}
          className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-black text-sm rounded-xl shadow-lg shadow-teal-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
          <span>{isGenerating ? 'Analyzing Vitals with AI...' : 'Generate AI Preliminary Summary'}</span>
        </button>
      </div>

    </form>
  );
};
