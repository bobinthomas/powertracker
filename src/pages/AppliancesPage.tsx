import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Minus, Zap, Calculator, ChevronRight } from 'lucide-react';
import { PageLayout } from '../components/layout/PageLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { useApplianceStore } from '../stores/applianceStore';
import { appliancePresets, categoryNames } from '../data/presets';
import { getCategoryStyle } from '../utils/categoryStyle';
import type { ApplianceCategory } from '../types';

const AppliancesPage: React.FC = () => {
  const navigate = useNavigate();
  const { appliances, addAppliance, updateAppliance, toggleActive, getDailyUnits } = useApplianceStore();
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newWattage, setNewWattage] = useState('');
  const [newHours, setNewHours] = useState('8');
  const [newQuantity, setNewQuantity] = useState('1');

  const categories = [...new Set(appliances.map(a => a.category))];
  const totalDaily = getDailyUnits();

  const handleAddPreset = (preset: typeof appliancePresets[0]) => {
    addAppliance({
      name: preset.name,
      presetId: preset.id,
      category: preset.category,
      wattage: preset.defaultWattage,
      dailyHours: preset.defaultDailyHours,
      quantity: 1,
      seasonal: false,
      active: true,
      icon: preset.icon,
    });
  };

  const handleAddCustom = () => {
    if (!newName || !newWattage) return;
    addAppliance({
      name: newName,
      category: 'other' as ApplianceCategory,
      wattage: parseInt(newWattage),
      dailyHours: parseFloat(newHours),
      quantity: parseInt(newQuantity),
      seasonal: false,
      active: true,
      icon: '⚡',
    });
    setNewName('');
    setNewWattage('');
    setNewHours('8');
    setNewQuantity('1');
    setShowAdd(false);
  };

  const handleUpdateQuantity = (id: string, delta: number) => {
    const appliance = appliances.find(a => a.id === id);
    if (appliance) {
      const newQty = Math.max(1, appliance.quantity + delta);
      updateAppliance(id, { quantity: newQty });
    }
  };

  const header = (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-[28px] font-bold text-text-primary tracking-[-0.03em]">
          Appliances
        </h1>
        <p className="text-[12px] text-text-tertiary font-mono mt-0.5">
          ~{totalDaily.toFixed(1)} est. units/day
        </p>
      </div>
      <button
        onClick={() => setShowAdd(true)}
        className="w-9 h-9 rounded-full bg-accent/15 border border-accent/25 flex items-center justify-center text-accent hover:bg-accent/25 transition-colors"
      >
        <Plus size={18} />
      </button>
    </div>
  );

  return (
    <PageLayout header={header}>
      <div className="space-y-4 pb-6">
        {appliances.length > 0 && (
          <Card
            onClick={() => navigate('/what-if')}
            className="flex items-center gap-3 p-4 !bg-accent/[0.06] border border-accent/20 !shadow-none"
          >
            <div className="w-[38px] h-[38px] rounded-xl bg-accent/15 flex items-center justify-center flex-shrink-0">
              <Calculator size={18} className="text-accent" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[14px] font-semibold text-text-primary">What-If Calculator</div>
              <div className="text-[12px] text-text-secondary">See how much you'd save by cutting usage</div>
            </div>
            <ChevronRight size={15} className="text-text-tertiary" />
          </Card>
        )}

        {categories.map(category => (
          <div key={category} className="animate-fade-in">
            <div className="section-header capitalize mb-2">{categoryNames[category] || category}</div>
            <Card className="divide-y divide-border/60 overflow-hidden">
              {appliances
                .filter(a => a.category === category)
                .map(appliance => {
                  const { icon: CategoryIcon, color } = getCategoryStyle(appliance.category);
                  return (
                  <div key={appliance.id} className="flex items-center gap-3 p-4">
                    <div
                      className="w-9 h-9 rounded-[11px] flex items-center justify-center flex-shrink-0"
                      style={{ background: `${color}26` }}
                    >
                      <CategoryIcon size={16} style={{ color }} strokeWidth={2} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-medium text-text-primary truncate">
                        {appliance.name}
                      </div>
                      <div className="text-[11px] text-text-tertiary font-mono">
                        ~{((appliance.wattage * appliance.dailyHours * appliance.quantity) / 1000).toFixed(1)} units/day
                      </div>
                    </div>

                    {/* Quantity stepper */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleUpdateQuantity(appliance.id, -1)}
                        className="stepper-btn"
                        style={{ width: 24, height: 24 }}
                      >
                        <Minus size={11} />
                      </button>
                      <span className="text-sm font-mono font-semibold text-text-primary w-5 text-center">
                        {appliance.quantity}
                      </span>
                      <button
                        onClick={() => handleUpdateQuantity(appliance.id, 1)}
                        className="stepper-btn"
                        style={{ width: 24, height: 24 }}
                      >
                        <Plus size={11} />
                      </button>
                    </div>

                    {/* Toggle */}
                    <button
                      onClick={() => toggleActive(appliance.id)}
                      className={`toggle-track ${appliance.active ? 'active' : ''}`}
                    >
                      <div className="toggle-thumb" />
                    </button>
                  </div>
                  );
                })}
            </Card>
          </div>
        ))}

        {appliances.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_rgba(0,0,0,0.05)] flex items-center justify-center mx-auto mb-4">
              <Zap size={28} className="text-text-tertiary" />
            </div>
            <h3 className="text-lg font-semibold text-text-primary mb-1">No appliances yet</h3>
            <p className="text-sm text-text-secondary mb-6">Add your home appliances to track their energy usage</p>
            <Button onClick={() => setShowAdd(true)} variant="secondary">
              <Plus size={16} /> Add First Appliance
            </Button>
          </div>
        )}
      </div>

      {/* Add Appliance Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Appliance">
        <div className="space-y-4">
          <div>
            <div className="section-header mb-2">Quick Add from Presets</div>
            <div className="grid grid-cols-3 gap-2">
              {appliancePresets.slice(0, 9).map(preset => {
                const { icon: CategoryIcon, color } = getCategoryStyle(preset.category);
                return (
                <button
                  key={preset.id}
                  onClick={() => { handleAddPreset(preset); setShowAdd(false); }}
                  className="p-3 rounded-2xl bg-bg-card border border-border text-center hover:border-accent/40 transition-colors"
                >
                  <div
                    className="w-[26px] h-[26px] rounded-[8px] mx-auto mb-1.5 flex items-center justify-center"
                    style={{ background: `${color}26` }}
                  >
                    <CategoryIcon size={13} style={{ color }} strokeWidth={2.2} />
                  </div>
                  <div className="text-[11px] font-medium text-text-primary leading-tight">{preset.name}</div>
                </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-border/30 pt-4">
            <div className="section-header mb-3">Or Add Custom</div>
            <div className="space-y-3">
              <Input label="Name" value={newName} onChange={setNewName} placeholder="e.g. Table Fan" />
              <div className="grid grid-cols-2 gap-3">
                <Input label="Wattage" value={newWattage} onChange={setNewWattage} type="number" suffix="W" />
                <Input label="Hours/Day" value={newHours} onChange={setNewHours} type="number" suffix="h" />
              </div>
              <Input label="Quantity" value={newQuantity} onChange={setNewQuantity} type="number" />
              <Button onClick={handleAddCustom} fullWidth disabled={!newName || !newWattage}>
                Add Appliance
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    </PageLayout>
  );
};

export default AppliancesPage;
