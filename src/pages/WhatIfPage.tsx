import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calculator, TrendingDown } from 'lucide-react';
import { PageLayout } from '../components/layout/PageLayout';
import { Card } from '../components/ui/Card';
import { useApplianceStore } from '../stores/applianceStore';

const WhatIfPage: React.FC = () => {
  const navigate = useNavigate();
  const { getActiveAppliances } = useApplianceStore();
  const [reductions, setReductions] = useState<Record<string, number>>({});

  const activeAppliances = getActiveAppliances();

  const results = useMemo(() => {
    let currentDaily = 0;
    let reducedDaily = 0;

    activeAppliances.forEach(a => {
      const baseDaily = (a.wattage * a.dailyHours * a.quantity) / 1000;
      currentDaily += baseDaily;

      const reductionPercent = reductions[a.id] || 0;
      const reducedHours = a.dailyHours * (1 - reductionPercent / 100);
      const reducedUnits = (a.wattage * reducedHours * a.quantity) / 1000;
      reducedDaily += reducedUnits;
    });

    const savedDaily = currentDaily - reducedDaily;
    const savedMonthly = savedDaily * 30;
    const savedCost = savedMonthly * 5.50;

    return {
      currentDaily,
      reducedDaily,
      savedDaily,
      savedMonthly,
      savedCost,
    };
  }, [activeAppliances, reductions]);

  const header = (
    <div className="flex items-center gap-3">
      <button
        onClick={() => navigate(-1)}
        className="w-9 h-9 rounded-full bg-bg-card shadow-[0_1px_3px_rgba(0,0,0,0.08)] flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
      >
        <ArrowLeft size={17} />
      </button>
      <h1 className="text-[28px] font-bold text-text-primary tracking-[-0.03em]">
        What-If
      </h1>
    </div>
  );

  return (
    <PageLayout header={header}>
      <div className="space-y-4 pb-6">
        <p className="text-sm text-text-secondary -mt-1">
          See how reducing appliance hours can lower your consumption
        </p>

        {/* Savings Preview */}
        {results.savedDaily > 0 && (
          <div className="bg-accent/10 border border-accent/20 rounded-2xl p-4 animate-fade-in">
            <div className="section-header text-accent mb-3">Projected Savings</div>
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center">
                <div className="text-xl font-bold font-mono text-accent">
                  {results.savedDaily.toFixed(1)}
                </div>
                <div className="text-[10px] font-mono text-text-tertiary">units/day</div>
              </div>
              <div className="text-center border-x border-accent/15">
                <div className="text-xl font-bold font-mono text-accent">
                  {results.savedMonthly.toFixed(0)}
                </div>
                <div className="text-[10px] font-mono text-text-tertiary">units/month</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold font-mono text-accent">
                  ₹{results.savedCost.toFixed(0)}
                </div>
                <div className="text-[10px] font-mono text-text-tertiary">saved/month</div>
              </div>
            </div>
          </div>
        )}

        {/* Appliance Sliders */}
        <div className="section-header">Adjust Usage</div>

        <div className="space-y-3">
          {activeAppliances.map((appliance, index) => {
            const baseDaily = (appliance.wattage * appliance.dailyHours * appliance.quantity) / 1000;
            const reduction = reductions[appliance.id] || 0;
            const reducedHours = appliance.dailyHours * (1 - reduction / 100);
            const savedUnits = baseDaily - (appliance.wattage * reducedHours * appliance.quantity) / 1000;

            return (
              <Card key={appliance.id} className="p-4 animate-slide-up" style={{ animationDelay: `${index * 0.03}s` }}>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-[14px] font-medium text-text-primary">{appliance.name}</div>
                  <div className="text-[11px] font-mono text-text-tertiary">
                    {appliance.dailyHours}h → {reducedHours.toFixed(1)}h
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={reduction}
                    onChange={(e) => setReductions(prev => ({
                      ...prev,
                      [appliance.id]: parseInt(e.target.value),
                    }))}
                    className="flex-1"
                  />
                  <div className="w-14 text-right">
                    <span className={`text-sm font-mono font-semibold ${reduction > 0 ? 'text-accent' : 'text-text-secondary'}`}>
                      -{reduction}%
                    </span>
                  </div>
                </div>
                {reduction > 0 && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <TrendingDown size={12} className="text-accent" />
                    <span className="text-[11px] font-mono text-accent">
                      Save ~{savedUnits.toFixed(1)} units/day
                    </span>
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        {activeAppliances.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_rgba(0,0,0,0.05)] flex items-center justify-center mx-auto mb-4">
              <Calculator size={28} className="text-text-tertiary" />
            </div>
            <h3 className="text-lg font-semibold text-text-primary mb-1">No appliances to compare</h3>
            <p className="text-sm text-text-secondary">Add appliances first to see what-if scenarios</p>
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default WhatIfPage;
