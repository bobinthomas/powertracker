import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Minus, Zap, Calculator, ChevronRight, Trash2, Star } from 'lucide-react';
import { PageLayout } from '../components/layout/PageLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { useApplianceStore } from '../stores/applianceStore';
import { appliancePresets, categoryNames } from '../data/presets';
import { getCategoryStyle } from '../utils/categoryStyle';
import { wattageForStarRating, DEFAULT_STAR_RATING } from '../utils/starRating';
import type { ApplianceCategory } from '../types';

const HOUR_PRESETS = [
  { label: 'Quarter day', sub: '6h', hours: 6 },
  { label: 'Half day', sub: '12h', hours: 12 },
  { label: 'Most of day', sub: '18h', hours: 18 },
  { label: 'All day', sub: '24h', hours: 24 },
];

const formatHours = (h: number) => (h % 1 === 0 ? h.toString() : h.toFixed(1));

const HoursPicker: React.FC<{ value: number; onChange: (h: number) => void }> = ({ value, onChange }) => (
  <div>
    <div className="flex items-center justify-between mb-2">
      <label className="text-xs font-medium tracking-wide text-text-secondary uppercase">Hours per day</label>
      <span className="text-sm font-mono font-semibold text-accent">{formatHours(value)}h</span>
    </div>
    <div className="grid grid-cols-4 gap-1.5 mb-3">
      {HOUR_PRESETS.map(p => (
        <button
          key={p.hours}
          type="button"
          onClick={() => onChange(p.hours)}
          className={`py-2 rounded-xl text-center border transition-colors ${
            value === p.hours
              ? 'bg-accent/15 border-accent/40 text-accent'
              : 'bg-bg-card-alt border-transparent text-text-secondary'
          }`}
        >
          <div className="text-[11px] font-semibold">{p.sub}</div>
        </button>
      ))}
    </div>
    <input
      type="range"
      min={0}
      max={24}
      step={0.5}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
    />
  </div>
);

const StarRatingPicker: React.FC<{ value: number; onChange: (star: number) => void }> = ({ value, onChange }) => (
  <div>
    <div className="flex items-center justify-between mb-2">
      <label className="text-xs font-medium tracking-wide text-text-secondary uppercase">BEE star rating</label>
      <span className="text-sm font-mono font-semibold text-warning">{value}★</span>
    </div>
    <div className="flex items-center gap-1.5 bg-bg-card-alt rounded-2xl px-3 py-3">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          className="flex-1 flex items-center justify-center py-1 transition-transform active:scale-90"
          aria-label={`${star} star`}
        >
          <Star
            size={22}
            className={star <= value ? 'text-warning' : 'text-border'}
            fill={star <= value ? 'currentColor' : 'none'}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
    <p className="text-[11px] text-text-tertiary mt-1.5 leading-relaxed">
      Estimated wattage based on typical Indian BEE ratings — adjust below if you know the exact figure.
    </p>
  </div>
);

const AppliancesPage: React.FC = () => {
  const navigate = useNavigate();
  const { appliances, addAppliance, updateAppliance, deleteAppliance, toggleActive, getDailyUnits } = useApplianceStore();
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newWattage, setNewWattage] = useState('');
  const [newHours, setNewHours] = useState(8);
  const [newQuantity, setNewQuantity] = useState('1');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editWattage, setEditWattage] = useState('');
  const [editHours, setEditHours] = useState(8);
  const [editQuantity, setEditQuantity] = useState(1);
  const [editStarRating, setEditStarRating] = useState<number | undefined>(undefined);

  const categories = [...new Set(appliances.map(a => a.category))];
  const totalDaily = getDailyUnits();

  const handleAddPreset = (preset: typeof appliancePresets[0]) => {
    const starRating = preset.hasStarRating ? DEFAULT_STAR_RATING : undefined;
    addAppliance({
      name: preset.name,
      presetId: preset.id,
      category: preset.category,
      wattage: starRating ? wattageForStarRating(preset.defaultWattage, starRating) : preset.defaultWattage,
      starRating,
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
      dailyHours: newHours,
      quantity: parseInt(newQuantity),
      seasonal: false,
      active: true,
      icon: '⚡',
    });
    setNewName('');
    setNewWattage('');
    setNewHours(8);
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

  const [editBaseWattage, setEditBaseWattage] = useState<number | null>(null);

  const openEdit = (id: string) => {
    const appliance = appliances.find(a => a.id === id);
    if (!appliance) return;
    setEditingId(id);
    setEditWattage(appliance.wattage.toString());
    setEditHours(appliance.dailyHours);
    setEditQuantity(appliance.quantity);
    setEditStarRating(appliance.starRating);
    const preset = appliancePresets.find(p => p.id === appliance.presetId);
    setEditBaseWattage(preset?.hasStarRating ? preset.defaultWattage : null);
  };

  const closeEdit = () => setEditingId(null);

  const handleStarChange = (star: number) => {
    setEditStarRating(star);
    if (editBaseWattage != null) {
      setEditWattage(wattageForStarRating(editBaseWattage, star).toString());
    }
  };

  const handleSaveEdit = () => {
    if (!editingId) return;
    updateAppliance(editingId, {
      wattage: parseFloat(editWattage) || 0,
      starRating: editStarRating,
      dailyHours: editHours,
      quantity: Math.max(1, editQuantity),
    });
    closeEdit();
  };

  const handleDeleteEdit = () => {
    if (!editingId) return;
    deleteAppliance(editingId);
    closeEdit();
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
        aria-label="Add appliance"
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
                    <button
                      type="button"
                      onClick={() => openEdit(appliance.id)}
                      className="flex items-center gap-3 flex-1 min-w-0 text-left pressable"
                    >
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
                          {appliance.starRating ? `${appliance.starRating}★ · ` : ''}{formatHours(appliance.dailyHours)}h/day · ~{((appliance.wattage * appliance.dailyHours * appliance.quantity) / 1000).toFixed(1)} units/day
                        </div>
                      </div>
                    </button>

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
              {appliancePresets.map(preset => {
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
                <Input label="Quantity" value={newQuantity} onChange={setNewQuantity} type="number" />
              </div>
              <HoursPicker value={newHours} onChange={setNewHours} />
              <Button onClick={handleAddCustom} fullWidth disabled={!newName || !newWattage}>
                Add Appliance
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* Edit Appliance Modal */}
      <Modal isOpen={!!editingId} onClose={closeEdit} title={appliances.find(a => a.id === editingId)?.name}>
        <div className="space-y-4">
          {editBaseWattage != null && (
            <StarRatingPicker value={editStarRating ?? DEFAULT_STAR_RATING} onChange={handleStarChange} />
          )}
          <HoursPicker value={editHours} onChange={setEditHours} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Wattage" value={editWattage} onChange={setEditWattage} type="number" suffix="W" />
            <div>
              <label className="block text-xs font-mono font-medium tracking-wide text-text-secondary uppercase mb-2">
                Quantity
              </label>
              <div className="flex items-center gap-3 h-[52px]">
                <button
                  type="button"
                  onClick={() => setEditQuantity(q => Math.max(1, q - 1))}
                  className="stepper-btn"
                >
                  <Minus size={13} />
                </button>
                <span className="text-base font-mono font-semibold text-text-primary flex-1 text-center">
                  {editQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => setEditQuantity(q => q + 1)}
                  className="stepper-btn"
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button
              onClick={handleDeleteEdit}
              className="w-12 h-12 rounded-full bg-danger-bg text-danger flex items-center justify-center flex-shrink-0 transition-transform active:scale-[0.94]"
              aria-label="Delete appliance"
            >
              <Trash2 size={18} />
            </button>
            <Button onClick={handleSaveEdit} fullWidth size="lg" disabled={!editWattage}>
              Save Changes
            </Button>
          </div>
        </div>
      </Modal>
    </PageLayout>
  );
};

export default AppliancesPage;
