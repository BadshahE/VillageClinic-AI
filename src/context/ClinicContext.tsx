import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  supabase,
  Patient,
  VitalsAndSymptoms,
  AISummary,
  Consultation,
  HealthCentre,
  FirstAidProtocol,
  Profile,
  AISystemSettings,
  MedicalReport
} from '../lib/supabase';

interface ClinicContextType {
  patients: Patient[];
  vitalsList: VitalsAndSymptoms[];
  aiSummaries: AISummary[];
  consultations: Consultation[];
  healthCentres: HealthCentre[];
  firstAidProtocols: FirstAidProtocol[];
  doctors: Profile[];
  healthWorkers: Profile[];
  systemSettings: AISystemSettings;
  medicalReports: MedicalReport[];
  isLoading: boolean;

  // Actions
  registerPatient: (patient: Omit<Patient, 'id' | 'patient_code' | 'created_at'>) => Promise<Patient>;
  recordVitalsAndSymptoms: (vitals: Omit<VitalsAndSymptoms, 'id' | 'created_at'>) => Promise<VitalsAndSymptoms>;
  addAISummary: (summary: Omit<AISummary, 'id' | 'generated_at'>) => Promise<AISummary>;
  requestConsultation: (consult: Omit<Consultation, 'id' | 'created_at' | 'updated_at'>) => Promise<Consultation>;
  updateConsultation: (id: string, updates: Partial<Consultation>) => Promise<void>;
  addMedicalReport: (report: Omit<MedicalReport, 'id' | 'created_at'>) => Promise<MedicalReport>;

  // Admin Actions
  addHealthCentre: (centre: Omit<HealthCentre, 'id' | 'created_at'>) => Promise<void>;
  addFirstAidProtocol: (protocol: Omit<FirstAidProtocol, 'id' | 'created_at'>) => Promise<void>;
  addDoctor: (profile: Omit<Profile, 'id' | 'created_at'>) => Promise<void>;
  addHealthWorker: (profile: Omit<Profile, 'id' | 'created_at'>) => Promise<void>;
  updateSystemSettings: (settings: Partial<AISystemSettings>) => Promise<void>;
  refreshData: () => Promise<void>;
}

const DEFAULT_SETTINGS: AISystemSettings = {
  id: '80000000-0000-0000-0000-000000000001',
  daily_token_limit: 50000,
  monthly_token_limit: 1500000,
  emergency_auto_flag: true,
  ai_model_name: 'Gemini-3.6-Flash-Medical'
};

const ClinicContext = createContext<ClinicContextType | undefined>(undefined);

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [vitalsList, setVitalsList] = useState<VitalsAndSymptoms[]>([]);
  const [aiSummaries, setAiSummaries] = useState<AISummary[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [healthCentres, setHealthCentres] = useState<HealthCentre[]>([]);
  const [firstAidProtocols, setFirstAidProtocols] = useState<FirstAidProtocol[]>([]);
  const [doctors, setDoctors] = useState<Profile[]>([]);
  const [healthWorkers, setHealthWorkers] = useState<Profile[]>([]);
  const [medicalReports, setMedicalReports] = useState<MedicalReport[]>([]);
  const [systemSettings, setSystemSettings] = useState<AISystemSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = async () => {
    setIsLoading(true);
    try {
      const { data: hcData } = await supabase.from('health_centres').select('*').order('name');
      if (hcData) setHealthCentres(hcData as HealthCentre[]);

      const { data: profData } = await supabase.from('profiles').select('*');
      if (profData) {
        setDoctors((profData as Profile[]).filter(p => p.role === 'doctor'));
        setHealthWorkers((profData as Profile[]).filter(p => p.role === 'health_worker'));
      }

      const { data: patData } = await supabase.from('patients').select('*').order('created_at', { ascending: false });
      if (patData) setPatients(patData as Patient[]);

      const { data: vitData } = await supabase.from('vitals_and_symptoms').select('*').order('created_at', { ascending: false });
      if (vitData) setVitalsList(vitData as VitalsAndSymptoms[]);

      const { data: aiData } = await supabase.from('ai_summaries').select('*').order('generated_at', { ascending: false });
      if (aiData) setAiSummaries(aiData as AISummary[]);

      const { data: conData } = await supabase.from('consultations').select('*').order('created_at', { ascending: false });
      if (conData) setConsultations(conData as Consultation[]);

      const { data: faData } = await supabase.from('first_aid_protocols').select('*').order('title');
      if (faData) setFirstAidProtocols(faData as FirstAidProtocol[]);

      const { data: repData } = await supabase.from('medical_reports').select('*').order('created_at', { ascending: false });
      if (repData) setMedicalReports(repData as MedicalReport[]);

      const { data: setDb } = await supabase.from('ai_system_settings').select('*').single();
      if (setDb) setSystemSettings(setDb as AISystemSettings);

    } catch (err) {
      console.warn('Data fetch error, using local cached data', err);
    } finally {
      setIsLoading(false);
    }
  };

  const registerPatient = async (patientData: Omit<Patient, 'id' | 'patient_code' | 'created_at'>): Promise<Patient> => {
    const codeNum = Math.floor(1000 + Math.random() * 9000);
    const newPatient: Patient = {
      ...patientData,
      id: crypto.randomUUID ? crypto.randomUUID() : `p-${Date.now()}`,
      patient_code: `PAT-${codeNum}`,
      created_at: new Date().toISOString()
    };

    try {
      const { data, error } = await supabase.from('patients').insert([newPatient]).select().single();
      if (!error && data) {
        setPatients(prev => [data as Patient, ...prev]);
        return data as Patient;
      }
    } catch (e) {
      console.error('Supabase patient insert fallback', e);
    }

    setPatients(prev => [newPatient, ...prev]);
    return newPatient;
  };

  const recordVitalsAndSymptoms = async (vitalsData: Omit<VitalsAndSymptoms, 'id' | 'created_at'>): Promise<VitalsAndSymptoms> => {
    const newVitals: VitalsAndSymptoms = {
      ...vitalsData,
      id: crypto.randomUUID ? crypto.randomUUID() : `v-${Date.now()}`,
      created_at: new Date().toISOString()
    };

    try {
      const { data, error } = await supabase.from('vitals_and_symptoms').insert([newVitals]).select().single();
      if (!error && data) {
        setVitalsList(prev => [data as VitalsAndSymptoms, ...prev]);
        return data as VitalsAndSymptoms;
      }
    } catch (e) {
      console.error('Supabase vitals insert fallback', e);
    }

    setVitalsList(prev => [newVitals, ...prev]);
    return newVitals;
  };

  const addAISummary = async (summaryData: Omit<AISummary, 'id' | 'generated_at'>): Promise<AISummary> => {
    const newSummary: AISummary = {
      ...summaryData,
      id: crypto.randomUUID ? crypto.randomUUID() : `ai-${Date.now()}`,
      generated_at: new Date().toISOString()
    };

    try {
      const { data, error } = await supabase.from('ai_summaries').insert([newSummary]).select().single();
      if (!error && data) {
        setAiSummaries(prev => [data as AISummary, ...prev]);
        return data as AISummary;
      }
    } catch (e) {
      console.error('Supabase summary insert fallback', e);
    }

    setAiSummaries(prev => [newSummary, ...prev]);
    return newSummary;
  };

  const requestConsultation = async (consultData: Omit<Consultation, 'id' | 'created_at' | 'updated_at'>): Promise<Consultation> => {
    const newConsult: Consultation = {
      ...consultData,
      id: crypto.randomUUID ? crypto.randomUUID() : `con-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    try {
      const { data, error } = await supabase.from('consultations').insert([newConsult]).select().single();
      if (!error && data) {
        setConsultations(prev => [data as Consultation, ...prev]);
        return data as Consultation;
      }
    } catch (e) {
      console.error('Supabase consultation insert fallback', e);
    }

    setConsultations(prev => [newConsult, ...prev]);
    return newConsult;
  };

  const updateConsultation = async (id: string, updates: Partial<Consultation>) => {
    setConsultations(prev =>
      prev.map(c => (c.id === id ? { ...c, ...updates, updated_at: new Date().toISOString() } : c))
    );

    try {
      await supabase
        .from('consultations')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id);
    } catch (e) {
      console.error('Supabase consult update fallback', e);
    }
  };

  const addMedicalReport = async (reportData: Omit<MedicalReport, 'id' | 'created_at'>): Promise<MedicalReport> => {
    const newReport: MedicalReport = {
      ...reportData,
      id: crypto.randomUUID ? crypto.randomUUID() : `rep-${Date.now()}`,
      created_at: new Date().toISOString()
    };

    try {
      const { data, error } = await supabase.from('medical_reports').insert([newReport]).select().single();
      if (!error && data) {
        setMedicalReports(prev => [data as MedicalReport, ...prev]);
        return data as MedicalReport;
      }
    } catch (e) {
      console.error('Supabase medical report insert error', e);
    }

    setMedicalReports(prev => [newReport, ...prev]);
    return newReport;
  };

  const addHealthCentre = async (centreData: Omit<HealthCentre, 'id' | 'created_at'>) => {
    const newCentre: HealthCentre = {
      ...centreData,
      id: crypto.randomUUID ? crypto.randomUUID() : `hc-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    try {
      const { data } = await supabase.from('health_centres').insert([newCentre]).select().single();
      if (data) {
        setHealthCentres(prev => [...prev, data as HealthCentre]);
        return;
      }
    } catch (e) {
      console.error('Supabase health centre error', e);
    }
    setHealthCentres(prev => [...prev, newCentre]);
  };

  const addFirstAidProtocol = async (protoData: Omit<FirstAidProtocol, 'id' | 'created_at'>) => {
    const newProto: FirstAidProtocol = {
      ...protoData,
      id: crypto.randomUUID ? crypto.randomUUID() : `fa-${Date.now()}`,
      created_at: new Date().toISOString()
    };
    try {
      const { data } = await supabase.from('first_aid_protocols').insert([newProto]).select().single();
      if (data) {
        setFirstAidProtocols(prev => [...prev, data as FirstAidProtocol]);
        return;
      }
    } catch (e) {
      console.error('Supabase protocol insert error', e);
    }
    setFirstAidProtocols(prev => [...prev, newProto]);
  };

  const addDoctor = async (profData: Omit<Profile, 'id' | 'created_at'>) => {
    const newDoctor: Profile = {
      ...profData,
      id: crypto.randomUUID ? crypto.randomUUID() : `doc-${Date.now()}`,
      role: 'doctor',
      created_at: new Date().toISOString()
    };
    try {
      const { data } = await supabase.from('profiles').insert([newDoctor]).select().single();
      if (data) {
        setDoctors(prev => [...prev, data as Profile]);
        return;
      }
    } catch (e) {
      console.error('Supabase add doctor error', e);
    }
    setDoctors(prev => [...prev, newDoctor]);
  };

  const addHealthWorker = async (profData: Omit<Profile, 'id' | 'created_at'>) => {
    const newWorker: Profile = {
      ...profData,
      id: crypto.randomUUID ? crypto.randomUUID() : `hw-${Date.now()}`,
      role: 'health_worker',
      created_at: new Date().toISOString()
    };
    try {
      const { data } = await supabase.from('profiles').insert([newWorker]).select().single();
      if (data) {
        setHealthWorkers(prev => [...prev, data as Profile]);
        return;
      }
    } catch (e) {
      console.error('Supabase add worker error', e);
    }
    setHealthWorkers(prev => [...prev, newWorker]);
  };

  const updateSystemSettings = async (updates: Partial<AISystemSettings>) => {
    setSystemSettings(prev => ({ ...prev, ...updates }));
    try {
      await supabase.from('ai_system_settings').update(updates).eq('id', systemSettings.id);
    } catch (e) {
      console.error('Supabase settings update error', e);
    }
  };

  return (
    <ClinicContext.Provider
      value={{
        patients,
        vitalsList,
        aiSummaries,
        consultations,
        healthCentres,
        firstAidProtocols,
        doctors,
        healthWorkers,
        systemSettings,
        medicalReports,
        isLoading,
        registerPatient,
        recordVitalsAndSymptoms,
        addAISummary,
        requestConsultation,
        updateConsultation,
        addMedicalReport,
        addHealthCentre,
        addFirstAidProtocol,
        addDoctor,
        addHealthWorker,
        updateSystemSettings,
        refreshData
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

export const useClinic = () => {
  const context = useContext(ClinicContext);
  if (!context) {
    throw new Error('useClinic must be used within a ClinicProvider');
  }
  return context;
};
