import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Lightbulb } from 'lucide-react';
import { Card } from '../ui/Card';
import { tips } from '../../data/tips';

export const TipOfDay: React.FC = () => {
  const navigate = useNavigate();

  // Pick a tip based on day of year for consistency within a day
  const dayOfYear = Math.floor(Date.now() / 86400000);
  const tip = tips[dayOfYear % tips.length];

  if (!tip) return null;

  return (
    <Card className="p-5 animate-slide-up stagger-6" onClick={() => navigate('/tips')}>
      <div className="flex items-center justify-between mb-3">
        <div className="section-header mb-0">Efficiency Engine</div>
        <span className="text-[10px] font-mono font-semibold tracking-wider text-accent bg-accent/15 px-2 py-1 rounded-md border border-accent/20">
          QUICK WIN
        </span>
      </div>

      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-warning-bg flex items-center justify-center flex-shrink-0">
          <Lightbulb size={18} className="text-warning" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[15px] font-semibold text-text-primary mb-1">
            {tip.title}
          </div>
          <p className="text-[13px] text-text-secondary leading-relaxed line-clamp-2">
            {tip.content}
          </p>
        </div>
        <ChevronRight size={16} className="text-text-tertiary flex-shrink-0 mt-1" />
      </div>
    </Card>
  );
};
