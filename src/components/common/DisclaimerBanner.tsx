import React from 'react';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

interface DisclaimerBannerProps {
  compact?: boolean;
}

export const DisclaimerBanner: React.FC<DisclaimerBannerProps> = ({ compact = false }) => {
  if (compact) {
    return (
      <div className="bg-amber-950/40 border border-amber-500/30 rounded-lg px-3 py-2 text-xs text-amber-200/90 flex items-center gap-2">
        <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
        <span><strong>AI Notice:</strong> Preliminary summaries only. Qualified doctors make final medical decisions.</span>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-r from-amber-950/70 via-slate-900 to-amber-950/70 border border-amber-500/40 rounded-xl p-3 sm:p-4 text-xs sm:text-sm text-amber-200 flex items-start gap-3 shadow-lg">
      <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400 shrink-0 mt-0.5">
        <AlertTriangle className="w-5 h-5 animate-pulse" />
      </div>
      <div className="space-y-1">
        <div className="font-semibold text-amber-300 flex items-center gap-2">
          <span>Clinical Decision Support System - Safety & Compliance Notice</span>
        </div>
        <p className="text-amber-200/80 leading-relaxed">
          AI provides preliminary clinical summaries and risk scores for triaging assistance only. Qualified licensed doctors make all final diagnosis, treatment, prescription, and referral decisions.
        </p>
      </div>
    </div>
  );
};
