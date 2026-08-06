import React from 'react';
import { LeadStatus } from '../../types';
import { LEAD_STATUS_META } from '../../constants/leadStatus';
import { ALL_OPTION } from '../../utils/leadFilters';

interface LeadStatusSelectProps {
  value: LeadStatus;
  onChange: (status: LeadStatus) => void;
  className?: string;
  /** 'emoji' renders "🔵 Novo Lead", 'move' renders "Mover: Novo" */
  variant?: 'emoji' | 'move';
}

export const LeadStatusSelect: React.FC<LeadStatusSelectProps> = ({
  value,
  onChange,
  className,
  variant = 'emoji'
}) => (
  <select value={value} onChange={(e) => onChange(e.target.value as LeadStatus)} className={className}>
    {LEAD_STATUS_META.map((meta) => (
      <option key={meta.id} value={meta.id}>
        {variant === 'emoji' ? `${meta.emoji} ${meta.label}` : `Mover: ${meta.shortLabel}`}
      </option>
    ))}
  </select>
);

interface LeadStatusFilterSelectProps {
  value: string;
  onChange: (status: string) => void;
  className?: string;
}

export const LeadStatusFilterSelect: React.FC<LeadStatusFilterSelectProps> = ({
  value,
  onChange,
  className
}) => (
  <select value={value} onChange={(e) => onChange(e.target.value)} className={className}>
    <option value={ALL_OPTION}>Status: Todos</option>
    {LEAD_STATUS_META.map((meta) => (
      <option key={meta.id} value={meta.id}>
        {meta.filterLabel}
      </option>
    ))}
  </select>
);
