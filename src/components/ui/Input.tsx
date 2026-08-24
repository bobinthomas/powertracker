import React from 'react';

interface InputProps {
  label?: string;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  suffix?: string;
  helper?: string;
  error?: string;
  className?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  suffix,
  helper,
  error,
  className = '',
}) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-mono font-medium tracking-wide text-text-secondary uppercase mb-2">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`
            w-full bg-bg-card-alt border rounded-[14px] px-4 py-3.5
            text-text-primary text-base font-medium
            placeholder:text-text-tertiary
            outline-none transition-all duration-200
            focus:border-accent/50 focus:bg-bg-card focus:ring-1 focus:ring-accent/20
            ${error ? 'border-danger/50' : 'border-transparent'}
          `}
        />
        {suffix && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-text-tertiary font-mono">
            {suffix}
          </span>
        )}
      </div>
      {helper && !error && (
        <p className="mt-1.5 text-xs text-text-tertiary">{helper}</p>
      )}
      {error && (
        <p className="mt-1.5 text-xs text-danger">{error}</p>
      )}
    </div>
  );
};
