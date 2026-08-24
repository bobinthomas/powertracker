import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Card } from '../ui/Card';
import { useApplianceStore } from '../../stores/applianceStore';
import { getCategoryStyle } from '../../utils/categoryStyle';

export const TopContributors: React.FC = () => {
  const navigate = useNavigate();
  const { getContributions, getActiveAppliances } = useApplianceStore();

  const contributions = getContributions();
  const activeAppliances = getActiveAppliances();
  const totalDaily = activeAppliances.reduce((sum, a) => {
    return sum + (a.wattage * a.dailyHours * a.quantity) / 1000;
  }, 0);

  const sorted = contributions.slice(0, 5);

  return (
    <Card className="p-5 animate-slide-up stagger-5">
      <div className="flex items-center justify-between mb-1">
        <div className="section-header mb-0">Top Consumers</div>
        <span className="text-[11px] font-mono text-text-tertiary">
          {activeAppliances.length} active
        </span>
      </div>
      <div className="text-xs text-text-tertiary font-mono mb-4">
        Total: ~{totalDaily.toFixed(1)} est. units/day
      </div>

      <div className="space-y-0">
        {sorted.map((item, index) => {
          const { appliance, monthlyUnits, percentage } = item;
          const { icon: CategoryIcon, color } = getCategoryStyle(appliance.category);

          return (
            <div key={appliance.id}>
              <div className="flex items-center gap-3 py-3">
                <div
                  className="w-8 h-8 rounded-[9px] flex items-center justify-center flex-shrink-0"
                  style={{ background: `${color}26` }}
                >
                  <CategoryIcon size={14} style={{ color }} strokeWidth={2} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-text-primary truncate">
                    {appliance.name}
                  </div>
                  <div className="h-1 rounded-full bg-bg-card-alt mt-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${percentage}%`, background: color }}
                    />
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-sm font-mono font-semibold text-text-primary">
                    ~{monthlyUnits.toFixed(1)}
                    <span className="text-[10px] font-normal text-text-tertiary ml-0.5">/mo</span>
                  </div>
                </div>
              </div>
              {index < sorted.length - 1 && (
                <div className="border-b border-border/60" />
              )}
            </div>
          );
        })}
      </div>

      {activeAppliances.length > 5 && (
        <button
          onClick={() => navigate('/appliances')}
          className="flex items-center justify-center gap-1 w-full mt-3 py-2.5 text-xs text-text-secondary hover:text-accent transition-colors"
        >
          View all appliances
          <ChevronRight size={14} />
        </button>
      )}
    </Card>
  );
};
