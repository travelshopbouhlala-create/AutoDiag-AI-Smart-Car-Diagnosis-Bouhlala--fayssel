import React from 'react';
import { AlertTriangle, Info, AlertOctagon, CheckCircle } from 'lucide-react';
import { Severity } from '../types';

interface Props {
  level: string; // Using string because AI might translate the enum value
}

export const SeverityBadge: React.FC<Props> = ({ level }) => {
  // Normalize checking
  const normalizedLevel = level.toLowerCase();
  
  let colorClass = 'bg-slate-500';
  let Icon = Info;
  let textClass = 'text-white';

  if (normalizedLevel.includes('crit') || normalizedLevel.includes('خطير') || normalizedLevel.includes('krit')) {
    colorClass = 'bg-red-600';
    Icon = AlertOctagon;
  } else if (normalizedLevel.includes('high') || normalizedLevel.includes('viele') || normalizedLevel.includes('alto') || normalizedLevel.includes('عالي')) {
    colorClass = 'bg-orange-500';
    Icon = AlertTriangle;
  } else if (normalizedLevel.includes('med') || normalizedLevel.includes('mittel') || normalizedLevel.includes('medio') || normalizedLevel.includes('متوسط')) {
    colorClass = 'bg-yellow-500';
    textClass = 'text-black';
    Icon = AlertTriangle;
  } else {
    colorClass = 'bg-green-600';
    Icon = CheckCircle;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${colorClass} ${textClass}`}>
      <Icon className="w-3 h-3" />
      {level}
    </span>
  );
};