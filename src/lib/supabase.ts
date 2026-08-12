import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ppaoivjapdlkiuuggnex.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBwYW9pdmphcGRsa2l1dWdnbmV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY1MjM0NTIsImV4cCI6MjEwMjA5OTQ1Mn0.NH2mcWwJRJ17-MA7M00eVNB6sUcoAXAn0rx7zQ57nDg';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export interface HealthCentre {
  id: string;
  name: string;
  village_name: string;
  district: string;
  state: string;
  contact_number: string;
  created_at?: string;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: 'health_worker' | 'doctor' | 'admin';
  phone?: string;
  health_centre_id?: string;
  specialization?: string;
  avatar_url?: string;
  created_at?: string;
}

export interface Patient {
  id: string;
  patient_code: string;
  full_name: string;
  age: number;
  gender: string;
  village: string;
  contact_number?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  blood_group?: string;
  registered_by?: string;
  health_centre_id?: string;
  created_at?: string;
}

export interface VitalsAndSymptoms {
  id: string;
  patient_id: string;
  recorded_by?: string;
  temperature_f?: number;
  bp_systolic?: number;
  bp_diastolic?: number;
  pulse_rate?: number;
  spo2?: number;
  symptoms_text: string;
  symptom_duration?: string;
  medical_history?: string;
  allergies?: string;
  vitals_status: 'normal' | 'warning' | 'emergency';
  created_at?: string;
}

export interface AISummary {
  id: string;
  patient_id: string;
  vitals_id?: string;
  summary_text: string;
  risk_level: 'Low' | 'Moderate' | 'High' | 'Emergency';
  preliminary_recommendations?: string;
  suggested_triage?: string;
  tokens_used?: number;
  generated_at?: string;
}

export interface Consultation {
  id: string;
  patient_id: string;
  vitals_id?: string;
  ai_summary_id?: string;
  requested_by?: string;
  doctor_id?: string;
  health_centre_id?: string;
  status: 'pending' | 'in_consultation' | 'completed' | 'referred';
  urgency: 'normal' | 'urgent' | 'emergency';
  doctor_notes?: string;
  approved_recommendations?: string;
  prescribed_medicines?: string;
  referral_hospital?: string;
  referral_reason?: string;
  created_at?: string;
  updated_at?: string;
  patient?: Patient;
  vitals?: VitalsAndSymptoms;
  ai_summary?: AISummary;
  doctor?: Profile;
  health_worker?: Profile;
  health_centre?: HealthCentre;
}

export interface FirstAidProtocol {
  id: string;
  title: string;
  category: string;
  symptoms_keywords: string;
  immediate_steps: string;
  warnings?: string;
  created_at?: string;
}

export interface AITokenUsage {
  id: string;
  user_id: string;
  tokens_count: number;
  feature_used: string;
  created_at?: string;
}

export interface AISystemSettings {
  id: string;
  daily_token_limit: number;
  monthly_token_limit: number;
  emergency_auto_flag: boolean;
  ai_model_name: string;
  updated_at?: string;
}

export interface MedicalReport {
  id: string;
  patient_id: string;
  uploaded_by?: string;
  report_type: 'prescription' | 'lab_report' | 'symptom_photo' | 'other';
  image_url: string;
  ocr_extracted_text?: string;
  ai_analysis_notes?: string;
  detected_medicines?: string;
  created_at?: string;
}
