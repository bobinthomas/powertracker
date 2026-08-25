import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Settings, PenLine, Zap, AlertTriangle } from 'lucide-react';
import { PageLayout } from '../components/layout/PageLayout';
import { ProgressRing } from '../components/ui/ProgressRing';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ProjectionCard } from '../components/dashboard/ProjectionCard';
import { TopContributors } from '../components/dashboard/TopContributors';
import { TipOfDay } from '../components/dashboard/TipOfDay';
import { useHouseholdStore } from '../stores/householdStore';
import { useApplianceStore } from '../stores/applianceStore';
import { useProjection } from '../hooks/useProjection';
import { formatUnits, formatPercent } from '../utils/calculations';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { household, isOnboarded } = useHouseholdStore();
  const { getDailyUnits } = useApplianceStore();
  const { blendedProjection, unitsUsed, freeUnitLimit } = useProjection();

  useEffect(() => {
    if (!isOnboarded) {
      navigate('/onboarding');
    }
  }, [isOnboarded, navigate]);

  if (!isOnboarded || !household) return null;

  const projection = blendedProjection;
  const status = projection?.status ?? 'safe';
  const totalDaily = getDailyUnits();
  const activeApplianceCount = useApplianceStore.getState().getActiveAppliances().length;

  const header = (
    <div className="flex items-center justify-between">
      <div>
        <div className="text-[11px] font-mono text-text-tertiary uppercase tracking-[0.12em] mb-0.5">
          My Residence
        </div>
        <h1 className="text-[28px] font-bold text-text-primary tracking-[-0.03em] leading-none">
          Grid Overview
        </h1>
      </div>
      <div className="flex items-center gap-3">
        <StatusBadge status={status} />
        <button
          onClick={() => navigate('/settings')}
          className="w-9 h-9 rounded-full bg-bg-card shadow-[0_1px_3px_rgba(0,0,0,0.08)] flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
        >
          <Settings size={17} />
        </button>
      </div>
    </div>
  );

  const usedPct = projection ? projection.usedPercentage : 0;

  const statusStyles = {
    safe: { ring: '#0071e3', text: 'text-accent', pillBg: 'bg-accent/15' },
    warning: { ring: '#c2660c', text: 'text-warning', pillBg: 'bg-warning-bg' },
    danger: { ring: '#ff3b30', text: 'text-danger', pillBg: 'bg-danger-bg' },
  } as const;
  const ringStyle = statusStyles[status];

  return (
    <PageLayout header={header}>
      <div className="space-y-4 pb-6">
        {/* Hero Progress Ring Card */}
        <Card className="p-6 pt-8 pb-6 animate-fade-in">
          <div className="flex flex-col items-center">
            <ProgressRing percentage={usedPct} size={180} strokeWidth={14} color={ringStyle.ring}>
              <div className="text-center">
                <div className="text-[44px] font-bold text-text-primary leading-none tracking-tight font-mono">
                  {Math.round(unitsUsed).toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] font-mono text-text-tertiary uppercase tracking-wider mt-1">
                  of {freeUnitLimit} units
                </div>
                <div className="mt-2">
                  <span className={`text-[11px] font-mono font-semibold ${ringStyle.text} ${ringStyle.pillBg} px-2.5 py-1 rounded-full`}>
                    {formatPercent(usedPct)} used
                  </span>
                </div>
              </div>
            </ProgressRing>

            {status !== 'safe' && (
              <div className={`w-full flex items-start gap-2.5 mt-5 p-3.5 rounded-2xl ${ringStyle.pillBg}`}>
                <AlertTriangle size={17} className={`${ringStyle.text} flex-shrink-0 mt-0.5`} />
                <p className={`text-[13px] leading-relaxed ${ringStyle.text}`}>
                  {status === 'danger'
                    ? "You've gone over your free unit limit for this cycle."
                    : 'You\'re approaching your free unit limit — keep an eye on usage.'}
                </p>
              </div>
            )}

            {/* Log Reading Button */}
            <Button
              onClick={() => navigate('/reading')}
              fullWidth
              size="lg"
              className="mt-6 max-w-[280px]"
              icon={<PenLine size={17} strokeWidth={2} />}
            >
              Log Current Meter Reading
            </Button>
          </div>
        </Card>

        {/* Forecast Telemetry */}
        {projection && (
          <ProjectionCard
            projectedTotal={projection.projectedTotal}
            dailyAverage={projection.dailyAverage}
            remainingDays={projection.remainingDays}
            freeUnitLimit={freeUnitLimit}
          />
        )}

        {/* Appliances Row */}
        <Card onClick={() => navigate('/appliances')} className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/15 flex items-center justify-center">
              <Zap size={18} className="text-accent" />
            </div>
            <div className="text-left">
              <div className="text-[15px] font-semibold text-text-primary">
                {activeApplianceCount} appliances tracked
              </div>
              <div className="text-[12px] text-text-tertiary font-mono">
                ~{formatUnits(totalDaily)} est. units/day
              </div>
            </div>
          </div>
          <div className="text-text-tertiary">
            <svg width="8" height="14" viewBox="0 0 8 14" fill="none">
              <path d="M1 1L7 7L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </Card>

        {/* Top Consumers */}
        <TopContributors />

        {/* Tip of Day */}
        <TipOfDay />
      </div>
    </PageLayout>
  );
};

export default Dashboard;
