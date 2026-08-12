import React from 'react';
import { Thermometer, Heart, Activity, Wind } from 'lucide-react';

interface VitalsBadgeProps {
  type: 'temp' | 'bp' | 'pulse' | 'spo2';
  value: string | number;
  unit?: string;
  isEmergency?: boolean;
  isWarning?: boolean;
}

export const VitalsBadge: React.FC<VitalsBadgeProps> = ({ type, value, unit, isEmergency, isWarning }) => {
  const getIcon = () => {
    switch (type) {
      case 'temp':
        return <Thermometer className="w-4 h-4" />;
      case 'bp':
        return <Activity className="w-4 h-4" />;
      case 'pulse':
        return <Heart className="w-4 h-4" />;
      case 'spo2':
        return <Wind className="w-4 h-4" />;
    }
  };

  const getLabel = () => {
    switch (type) {
      case 'temp': return 'Temp';
      case 'bp': return 'BP';
      case 'pulse': return 'Pulse';
      case 'spo2': return 'SpO2';
    }
  };

  const getDefaultUnit = () => {
    switch (type) {
      case 'temp': return '°F';
      case 'bp': return 'mmHg';
      case 'pulse': return 'bpm';
      case 'spo2': return '%';
    }
  };

  let bgClasses = 'bg-slate-800/80 border-slate-700 text-slate-200';
  let iconColor = 'text-teal-400';

  if (isEmergency) {
    bgClasses = 'bg-rose-950/80 border-rose-500/60 text-rose-200 animate-pulse';
    iconColor = 'text-rose-400';
  } else if (isWarning) {
    bgClasses = 'bg-amber-950/80 border-amber-500/60 text-amber-200';
    iconColor = 'text-amber-400';
  }

  return (
    <div className={`inline-flex items-center gap-2 border px-3 py-1.5 rounded-lg text-xs font-medium ${bgClasses}`}>
      <span className={iconColor}>{getIcon()}</span>
      <span className="text-slate-400">{getLabel()}:</span>
      <span className="font-bold text-white">{value}</span>
      <span className="text-slate-400 text-[10px]">{unit || getDefaultUnit()}</span>
    </div>
  );
};
