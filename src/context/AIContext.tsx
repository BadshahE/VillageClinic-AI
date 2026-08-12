import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, AITokenUsage } from '../lib/supabase';
import { useClinic } from './ClinicContext';

interface AIServiceResult {
  summary_text: string;
  risk_level: 'Low' | 'Moderate' | 'High' | 'Emergency';
  preliminary_recommendations: string;
  suggested_triage: string;
  tokens_used: number;
}

interface AIContextType {
  totalTokensUsedToday: number;
  isTokenLimitReached: boolean;
  tokenLogs: AITokenUsage[];
  generateAISummary: (patientName: string, age: number, gender: string, symptoms: string, duration?: string, history?: string, vitals?: { temp?: number; bpSys?: number; bpDia?: number; pulse?: number; spo2?: number }) => Promise<AIServiceResult>;
  evaluateVitalsStatus: (temp?: number, bpSys?: number, bpDia?: number, pulse?: number, spo2?: number) => 'normal' | 'warning' | 'emergency';
}

const AIContext = createContext<AIContextType | undefined>(undefined);

export const AIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { systemSettings } = useClinic();
  const [totalTokensUsedToday, setTotalTokensUsedToday] = useState<number>(536);
  const [tokenLogs, setTokenLogs] = useState<AITokenUsage[]>([]);

  useEffect(() => {
    fetchTokenUsage();
  }, []);

  const fetchTokenUsage = async () => {
    try {
      const { data } = await supabase.from('ai_token_usage').select('*').order('created_at', { ascending: false });
      if (data) {
        setTokenLogs(data as AITokenUsage[]);
        const sum = data.reduce((acc, item) => acc + (item.tokens_count || 0), 0);
        setTotalTokensUsedToday(sum > 0 ? sum : 536);
      }
    } catch (e) {
      console.warn('Using cached token count', e);
    }
  };

  const evaluateVitalsStatus = (temp?: number, bpSys?: number, bpDia?: number, pulse?: number, spo2?: number): 'normal' | 'warning' | 'emergency' => {
    // Critical Emergency rules
    if ((spo2 && spo2 < 92) || (temp && temp >= 103.5) || (bpSys && bpSys >= 160) || (pulse && (pulse > 125 || pulse < 45))) {
      return 'emergency';
    }
    // Warning rules
    if ((spo2 && spo2 < 95) || (temp && temp >= 100.5) || (bpSys && bpSys >= 135) || (bpDia && bpDia >= 88) || (pulse && pulse > 100)) {
      return 'warning';
    }
    return 'normal';
  };

  const isTokenLimitReached = totalTokensUsedToday >= systemSettings.daily_token_limit;

  const generateAISummary = async (
    patientName: string,
    age: number,
    gender: string,
    symptoms: string,
    duration: string = 'Recent',
    history: string = 'None',
    vitals?: { temp?: number; bpSys?: number; bpDia?: number; pulse?: number; spo2?: number }
  ): Promise<AIServiceResult> => {
    if (isTokenLimitReached) {
      throw new Error(`Daily AI token limit reached (${systemSettings.daily_token_limit} tokens). Please contact system administrator.`);
    }

    const vitalsStatus = evaluateVitalsStatus(vitals?.temp, vitals?.bpSys, vitals?.bpDia, vitals?.pulse, vitals?.spo2);

    let riskLevel: 'Low' | 'Moderate' | 'High' | 'Emergency' = 'Low';
    if (vitalsStatus === 'emergency' || (vitals?.spo2 && vitals.spo2 < 92)) {
      riskLevel = 'Emergency';
    } else if (vitalsStatus === 'warning' || (vitals?.temp && vitals.temp > 101.5)) {
      riskLevel = 'High';
    } else if (symptoms.toLowerCase().includes('pain') || symptoms.toLowerCase().includes('fever')) {
      riskLevel = 'Moderate';
    }

    let summaryText = `Patient ${patientName} (${age}y/${gender}) presented with: "${symptoms}" lasting ${duration}. `;
    if (vitals) {
      summaryText += `Vitals logged: Temp: ${vitals.temp || 'N/A'}°F, BP: ${vitals.bpSys || '--'}/${vitals.bpDia || '--'} mmHg, Pulse: ${vitals.pulse || 'N/A'} bpm, SpO2: ${vitals.spo2 || 'N/A'}%. `;
    }

    if (riskLevel === 'Emergency') {
      summaryText += `CRITICAL OBSERVED: Hypoxia/vitals distress detected. High risk of clinical deterioration requiring immediate medical intervention.`;
    } else if (riskLevel === 'High') {
      summaryText += `Clinical flags present. Requires urgent doctor tele-consultation and close vitals monitoring.`;
    } else {
      summaryText += `Vitals are stable. Presentation indicates routine outpatient care with primary symptom relief.`;
    }

    let recommendations = '';
    if (riskLevel === 'Emergency') {
      recommendations = `1. Provide high-flow oxygen support if SpO2 < 92%.\n2. Keep patient seated upright in semi-Fowler position.\n3. Request priority tele-consultation with on-call Doctor immediately.\n4. Prepare ambulance dispatch for hospital transfer if oxygen saturations drop below 88%.`;
    } else if (riskLevel === 'High') {
      recommendations = `1. Administer antipyretics (Paracetamol) if temperature > 101°F.\n2. Hydrate with Oral Rehydration Salts (ORS).\n3. Keep patient under observation at health centre.\n4. Request Doctor tele-consultation.`;
    } else {
      recommendations = `1. Ensure adequate fluid intake and rest.\n2. Basic symptomatic relief as per village health protocol.\n3. Re-check vitals in 4 hours if fever persists.`;
    }

    const suggestedTriage = riskLevel === 'Emergency'
      ? 'Emergency Red Priority'
      : riskLevel === 'High'
      ? 'Urgent Yellow Priority'
      : 'Green Routine Queue';

    const tokensUsed = Math.floor(140 + Math.random() * 50);

    // Track token usage
    setTotalTokensUsedToday(prev => prev + tokensUsed);
    const newLog: AITokenUsage = {
      id: crypto.randomUUID ? crypto.randomUUID() : `log-${Date.now()}`,
      user_id: '20000000-0000-0000-0000-000000000001',
      tokens_count: tokensUsed,
      feature_used: 'AI Patient Clinical Summary',
      created_at: new Date().toISOString()
    };
    setTokenLogs(prev => [newLog, ...prev]);

    try {
      await supabase.from('ai_token_usage').insert([newLog]);
    } catch (e) {
      console.warn('Supabase token log insert skipped in demo', e);
    }

    return {
      summary_text: summaryText,
      risk_level: riskLevel,
      preliminary_recommendations: recommendations,
      suggested_triage: suggestedTriage,
      tokens_used: tokensUsed
    };
  };

  return (
    <AIContext.Provider
      value={{
        totalTokensUsedToday,
        isTokenLimitReached,
        tokenLogs,
        generateAISummary,
        evaluateVitalsStatus
      }}
    >
      {children}
    </AIContext.Provider>
  );
};

export const useAI = () => {
  const context = useContext(AIContext);
  if (!context) {
    throw new Error('useAI must be used within an AIProvider');
  }
  return context;
};
