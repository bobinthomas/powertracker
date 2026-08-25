import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Card } from '../ui/Card';
import { formatUnits } from '../../utils/calculations';

interface ProjectionCardProps {
  projectedTotal: number;
  dailyAverage: number;
  remainingDays: number;
  freeUnitLimit: number;
}

export const ProjectionCard: React.FC<ProjectionCardProps> = ({
  projectedTotal,
  dailyAverage,
  remainingDays,
  freeUnitLimit,
}) => {
  const willExceed = projectedTotal > freeUnitLimit;
  const excess = projectedTotal - freeUnitLimit;

  return (
    <Card className="p-5 animate-slide-up stagger-3">
      <div className="section-header mb-4">This Month's Forecast</div>

      <div className="grid grid-cols-2 gap-6 mb-4">
        <div>
          <div className="text-[11px] font-mono text-text-tertiary uppercase tracking-wide mb-1">
            Projected Total
          </div>
          <div className="text-2xl font-bold text-text-primary font-mono tracking-tight">
            {formatUnits(projectedTotal)}
          </div>
          <div className="text-xs text-text-tertiary font-mono mt-0.5">
            ~{formatUnits(dailyAverage)} units/day
          </div>
        </div>
        <div>
          <div className="text-[11px] font-mono text-text-tertiary uppercase tracking-wide mb-1">
            Cycle Remaining
          </div>
          <div className="text-2xl font-bold text-text-primary font-mono tracking-tight">
            {remainingDays} Days
          </div>
          <div className="text-xs text-text-tertiary mt-0.5">
            until reset
          </div>
        </div>
      </div>

      {willExceed && (
        <div className="flex items-start gap-3 bg-warning-bg rounded-2xl p-3.5">
          <AlertTriangle size={18} className="text-warning flex-shrink-0 mt-0.5" />
          <p className="text-sm text-warning leading-relaxed">
            Forecasted to exceed your free limit by ~{formatUnits(excess)} units this cycle.
          </p>
        </div>
      )}
    </Card>
  );
};
