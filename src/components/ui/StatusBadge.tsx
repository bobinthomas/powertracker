import React from 'react';

interface StatusBadgeProps {
  status: 'safe' | 'warning' | 'danger';
  percentage?: number;
  className?: string;
}

const statusConfig = {
  safe: {
    label: 'ON TRACK',
    bg: 'bg-safe/15',
    border: 'border-safe/30',
    text: 'text-safe',
  },
  warning: {
    label: 'AT RISK',
    bg: 'bg-warning/15',
    border: 'border-warning/30',
    text: 'text-warning',
  },
  danger: {
    label: 'OVER LIMIT',
    bg: 'bg-danger/15',
    border: 'border-danger/30',
    text: 'text-danger',
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className = '' }) => {
  const config = statusConfig[status];

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full
        font-mono text-[10px] font-semibold tracking-[0.1em] uppercase
        ${config.bg} ${config.border} ${config.text}
        border
        ${className}
      `}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${
        status === 'safe' ? 'bg-safe' :
        status === 'warning' ? 'bg-warning' : 'bg-danger'
      }`} />
      {config.label}
    </span>
  );
};
