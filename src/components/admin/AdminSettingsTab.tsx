import React, { useState } from 'react';
import { Settings, Save, ShieldCheck, Cpu, Sliders } from 'lucide-react';
import { useClinic } from '../../context/ClinicContext';

export const AdminSettingsTab: React.FC = () => {
  const { systemSettings, updateSystemSettings } = useClinic();

  const [dailyLimit, setDailyLimit] = useState(systemSettings.daily_token_limit);
  const [monthlyLimit, setMonthlyLimit] = useState(systemSettings.monthly_token_limit);
  const [autoFlag, setAutoFlag] = useState(systemSettings.emergency_auto_flag);
  const [modelName, setModelName] = useState(systemSettings.ai_model_name);

  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSystemSettings({
      daily_token_limit: Number(dailyLimit),
      monthly_token_limit: Number(monthlyLimit),
      emergency_auto_flag: autoFlag,
      ai_model_name: modelName
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="p-2.5 bg-purple-500/20 text-purple-400 rounded-xl">
          <Settings className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-bold text-lg text-white">System & AI Token Limits Configuration</h3>
          <p className="text-xs text-slate-400">Configure global AI parameters, daily caps, and automated emergency rules</p>
        </div>
      </div>

      {isSaved && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-xs text-emerald-300 font-bold flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>System settings successfully updated and saved to Supabase!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        
        <div className="space-y-4">
          <h4 className="text-xs font-extrabold text-purple-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
            <Cpu className="w-4 h-4" /> AI Token Consumption Caps
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Daily Token Limit (per day)</label>
              <input
                type="number"
                required
                value={dailyLimit}
                onChange={(e) => setDailyLimit(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2 text-sm font-bold text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Monthly Token Limit (per month)</label>
              <input
                type="number"
                required
                value={monthlyLimit}
                onChange={(e) => setMonthlyLimit(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2 text-sm font-bold text-white focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-2">
          <h4 className="text-xs font-extrabold text-teal-400 uppercase tracking-wider flex items-center gap-2 border-b border-slate-800 pb-2">
            <Sliders className="w-4 h-4" /> Clinical Automation Rules
          </h4>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">AI Clinical Model Engine</label>
            <select
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2 text-xs font-bold text-white focus:outline-none focus:border-teal-500"
            >
              <option value="Gemini-3.6-Flash-Medical">Gemini-3.6-Flash-Medical (High Performance)</option>
              <option value="Gemini-3-Pro-Clinical">Gemini-3-Pro-Clinical (Deep Diagnostic)</option>
              <option value="Village-Health-Local-LLM">Village-Health-Local-LLM (Offline Mode)</option>
            </select>
          </div>

          <div className="flex items-center justify-between p-4 bg-slate-950/80 border border-slate-800 rounded-xl">
            <div>
              <div className="text-xs font-bold text-white">Automated Emergency Vitals Trigger</div>
              <div className="text-[11px] text-slate-400">Automatically flag patients as Emergency Triage if SpO2 &lt; 92% or Temp &gt; 103.5°F</div>
            </div>
            <input
              type="checkbox"
              checked={autoFlag}
              onChange={(e) => setAutoFlag(e.target.checked)}
              className="w-5 h-5 accent-teal-500 cursor-pointer"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-800">
          <button
            type="submit"
            className="px-6 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/20 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save System Settings</span>
          </button>
        </div>

      </form>

    </div>
  );
};
