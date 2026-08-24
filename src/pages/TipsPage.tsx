import React, { useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { PageLayout } from '../components/layout/PageLayout';
import { Card } from '../components/ui/Card';
import { tips } from '../data/tips';
import { useApplianceStore } from '../stores/applianceStore';

const TipsPage: React.FC = () => {
  const { appliances } = useApplianceStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = ['all', ...new Set(tips.map(t => t.category))];
  const activeAppliancePresetIds = appliances.filter(a => a.active).map(a => a.presetId).filter(Boolean);

  const filteredTips = tips.filter(tip => {
    if (selectedCategory !== 'all' && tip.category !== selectedCategory) return false;
    return true;
  }).sort((a, b) => {
    const aMatches = activeAppliancePresetIds.some(id => a.applicableAppliances.includes(id!));
    const bMatches = activeAppliancePresetIds.some(id => b.applicableAppliances.includes(id!));
    if (aMatches && !bMatches) return -1;
    if (!aMatches && bMatches) return 1;
    const savingsOrder = { high: 3, medium: 2, low: 1 };
    return (savingsOrder[b.savingsPotential] || 0) - (savingsOrder[a.savingsPotential] || 0);
  });

  return (
    <PageLayout header={
      <h1 className="text-[28px] font-bold text-text-primary tracking-[-0.03em]">
        Tips
      </h1>
    }>
      <div className="space-y-4 pb-6">
        {/* Category chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`flex-shrink-0 px-3.5 py-2 rounded-full text-[12px] font-semibold tracking-wide border transition-all capitalize ${
                selectedCategory === cat
                  ? 'bg-accent/15 border-accent/30 text-accent'
                  : 'bg-bg-card-alt border-transparent text-text-secondary hover:border-border'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Tips list */}
        <div className="space-y-3">
          {filteredTips.map((tip, index) => {
            const isMatch = activeAppliancePresetIds.some(id =>
              tip.applicableAppliances.includes(id!)
            );

            return (
              <Card key={tip.id} className="p-4 animate-slide-up" style={{ animationDelay: `${index * 0.05}s` }}>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-warning-bg flex items-center justify-center flex-shrink-0">
                    <Lightbulb size={18} className="text-warning" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h3 className="text-[15px] font-semibold text-text-primary">{tip.title}</h3>
                      {tip.savingsPotential === 'high' && (
                        <span className="text-[9px] font-mono font-semibold tracking-wider text-warning bg-warning-bg px-1.5 py-0.5 rounded">
                          HIGH SAVINGS
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-text-secondary leading-relaxed mb-2">
                      {tip.content}
                    </p>
                    <div className="flex items-center gap-2">
                      {isMatch && (
                        <span className="text-[10px] font-mono text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                          Matches your appliances
                        </span>
                      )}
                      <span className="text-[10px] font-mono text-text-tertiary capitalize">
                        {tip.category}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </PageLayout>
  );
};

export default TipsPage;
