import React from 'react';
import { Cpu, Zap, ShieldAlert, BarChart3, Database } from 'lucide-react';
import { useAI } from '../../context/AIContext';
import { useClinic } from '../../context/ClinicContext';

export const AITokenUsageTab: React.FC = () => {
  const { totalTokensUsedToday, tokenLogs, isTokenLimitReached } = useAI();
  const { systemSettings } = useClinic();

  const tokenPercent = Math.min(100, Math.round((totalTokensUsedToday / systemSettings.daily_token_limit) * 100));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-500/20 text-purple-400 rounded-xl">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg text-white">AI Token Usage & Limits Analytics</h3>
            <p className="text-xs text-slate-400">Monitor token consumption per feature, model invocations, and daily caps</p>
          </div>
        </div>

        <span className="px-3 py-1 bg-purple-500/20 text-purple-300 border border-purple-500/40 rounded-full text-xs font-mono font-bold">
          Model: {systemSettings.ai_model_name}
        </span>
      </div>

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Tokens Used Today</span>
            <Zap className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-3xl font-black text-white">{totalTokensUsedToday.toLocaleString()}</div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${isTokenLimitReached ? 'bg-rose-500' : 'bg-purple-500'}`}
              style={{ width: `${tokenPercent}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-400 flex justify-between">
            <span>Limit: {systemSettings.daily_token_limit.toLocaleString()}</span>
            <span className="text-purple-300 font-bold">{tokenPercent}% Used</span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Monthly Token Limit</span>
            <BarChart3 className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-3xl font-black text-white">{systemSettings.monthly_token_limit.toLocaleString()}</div>
          <p className="text-[11px] text-teal-400 font-medium">Configured by Medical Bureau Administrator</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Status & Limit Guard</span>
            <ShieldAlert className="w-4 h-4 text-emerald-400" />
          </div>
          <div className={`text-xl font-extrabold ${isTokenLimitReached ? 'text-rose-400' : 'text-emerald-400'}`}>
            {isTokenLimitReached ? 'Daily Limit Exceeded' : 'Usage Within Limits'}
          </div>
          <p className="text-[11px] text-slate-400">Automatic throttling protects API quotas and prevents budget overruns.</p>
        </div>

      </div>

      {/* Logs Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h4 className="font-bold text-sm text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-purple-400" />
            <span>AI Token Invocations History</span>
          </h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] font-extrabold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Feature Executed</th>
                <th className="p-3.5">Tokens Count</th>
                <th className="p-3.5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {tokenLogs.map(log => (
                <tr key={log.id} className="hover:bg-slate-800/50 transition-colors">
                  <td className="p-3.5 font-bold text-white">{log.feature_used}</td>
                  <td className="p-3.5 font-mono text-purple-300 font-bold">{log.tokens_count} tokens</td>
                  <td className="p-3.5 text-slate-500 text-[10px]">{new Date(log.created_at || Date.now()).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
