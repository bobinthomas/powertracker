import React, { useState, useMemo } from 'react';
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react';
import { PageLayout } from '../components/layout/PageLayout';
import { Card } from '../components/ui/Card';
import { useReadingStore } from '../stores/readingStore';
import { useHouseholdStore } from '../stores/householdStore';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid } from 'recharts';

const HistoryPage: React.FC = () => {
  const { readings } = useReadingStore();
  const { connection } = useHouseholdStore();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter'>('month');

  const chartData = useMemo(() => {
    if (readings.length < 2) return [];

    const sorted = [...readings].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    const data = [];

    const now = new Date();
    const ranges = { week: 7, month: 30, quarter: 90 };
    const days = ranges[timeRange];
    const startDate = new Date(now.getTime() - days * 86400000);

    for (let i = 1; i < sorted.length; i++) {
      const prev = sorted[i - 1];
      const curr = sorted[i];

      if (curr.createdAt < startDate) continue;

      const daysDiff = Math.max(1, Math.ceil((curr.createdAt.getTime() - prev.createdAt.getTime()) / 86400000));
      const dailyUnits = (curr.units - prev.units) / daysDiff;

      data.push({
        date: curr.createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        units: Math.max(0, dailyUnits),
      });
    }

    return data.slice(-days);
  }, [readings, timeRange]);

  const stats = useMemo(() => {
    if (chartData.length === 0) return null;
    const units = chartData.map(d => d.units);
    const avg = units.reduce((a, b) => a + b, 0) / units.length;
    const max = Math.max(...units);
    const min = Math.min(...units);

    const mid = Math.floor(units.length / 2);
    const firstHalf = units.slice(0, mid).reduce((a, b) => a + b, 0) / Math.max(1, mid);
    const secondHalf = units.slice(mid).reduce((a, b) => a + b, 0) / Math.max(1, units.length - mid);
    const trend = secondHalf > firstHalf ? 'up' : 'down';

    return { avg, max, min, trend };
  }, [chartData]);

  const freeUnitLimit = connection?.freeUnitLimit ?? 200;
  const dailyLimit = freeUnitLimit / 30;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="custom-tooltip">
        <p className="text-xs text-text-tertiary font-mono mb-1">{label}</p>
        <p className="text-sm font-bold text-text-primary">{payload[0].value.toFixed(1)} units/day</p>
      </div>
    );
  };

  const header = (
    <h1 className="text-[28px] font-bold text-text-primary tracking-[-0.03em]">
      History
    </h1>
  );

  return (
    <PageLayout header={header}>
      <div className="space-y-4 pb-6">
        {/* Time Range Selector */}
        <div className="segmented-control">
          {(['week', 'month', 'quarter'] as const).map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={timeRange === range ? 'active' : ''}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>

        {/* Chart */}
        {chartData.length > 0 ? (
          <>
            <Card className="p-4 animate-fade-in">
              <div className="section-header mb-3">Daily Consumption</div>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e5ea" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 10, fill: '#8e8e93' }}
                      axisLine={{ stroke: '#e5e5ea' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#8e8e93' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine
                      y={dailyLimit}
                      stroke="#c2660c"
                      strokeDasharray="4 4"
                      strokeWidth={1}
                    />
                    <Bar
                      dataKey="units"
                      fill="#0071e3"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-1 mt-2">
                <div className="w-2 h-2 rounded-sm bg-accent" />
                <span className="text-[10px] text-text-tertiary font-mono">Daily units</span>
                <div className="w-2 h-0.5 bg-warning rounded ml-2" />
                <span className="text-[10px] text-text-tertiary font-mono">Daily limit (~{dailyLimit.toFixed(1)})</span>
              </div>
            </Card>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <Card className="p-3 text-center animate-slide-up stagger-1">
                <div className="text-[10px] font-mono text-text-tertiary uppercase tracking-wider mb-1">Average</div>
                <div className="text-lg font-bold font-mono text-text-primary">{stats?.avg.toFixed(1)}</div>
                <div className="text-[10px] text-text-tertiary font-mono">units/day</div>
              </Card>
              <Card className="p-3 text-center animate-slide-up stagger-2">
                <div className="text-[10px] font-mono text-text-tertiary uppercase tracking-wider mb-1">Peak</div>
                <div className="text-lg font-bold font-mono text-text-primary">{stats?.max.toFixed(1)}</div>
                <div className="text-[10px] text-text-tertiary font-mono">units/day</div>
              </Card>
              <Card className="p-3 text-center animate-slide-up stagger-3">
                <div className="text-[10px] font-mono text-text-tertiary uppercase tracking-wider mb-1">Trend</div>
                <div className="flex items-center justify-center gap-1 mt-1">
                  {stats?.trend === 'up' ? (
                    <TrendingUp size={16} className="text-danger" />
                  ) : (
                    <TrendingDown size={16} className="text-safe" />
                  )}
                </div>
                <div className={`text-[10px] font-mono font-semibold ${stats?.trend === 'up' ? 'text-danger' : 'text-safe'}`}>
                  {stats?.trend === 'up' ? 'Increasing' : 'Decreasing'}
                </div>
              </Card>
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_rgba(0,0,0,0.05)] flex items-center justify-center mx-auto mb-4">
              <BarChart3 size={28} className="text-text-tertiary" />
            </div>
            <h3 className="text-lg font-semibold text-text-primary mb-1">No history yet</h3>
            <p className="text-sm text-text-secondary">Log at least 2 meter readings to see your consumption chart</p>
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default HistoryPage;
