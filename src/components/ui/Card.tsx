import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: 'default' | 'highlighted' | 'warning' | 'inset';
  style?: React.CSSProperties;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  onClick,
  variant = 'default',
  style,
}) => {
  const variants = {
    default: 'bg-bg-card rounded-[20px] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_rgba(0,0,0,0.05)]',
    highlighted: 'bg-bg-card border border-accent/20 rounded-[20px] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_rgba(0,0,0,0.05)]',
    warning: 'bg-warning-bg/60 border border-warning/20 rounded-[20px]',
    inset: 'bg-bg-card-alt rounded-2xl',
  };

  return (
    <div
      className={`${variants[variant]} ${onClick ? 'pressable cursor-pointer' : ''} ${className}`}
      onClick={onClick}
      style={style}
    >
      {children}
    </div>
  );
};
