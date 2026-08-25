import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, Zap, Shield, BarChart3, Lightbulb, Check, ArrowLeft, Minus, Plus } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useHouseholdStore } from '../stores/householdStore';
import { useApplianceStore } from '../stores/applianceStore';
import { appliancePresets, escomNames } from '../data/presets';
import { getCategoryStyle } from '../utils/categoryStyle';
import { wattageForStarRating, DEFAULT_STAR_RATING } from '../utils/starRating';
import type { Escom } from '../types';

const steps = ['welcome', 'phone', 'otp', 'consumerId', 'escom', 'profile', 'appliances', 'done'];

const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { createHousehold } = useHouseholdStore();
  const { addAppliance } = useApplianceStore();
  const [currentStep, setCurrentStep] = useState(0);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [consumerId, setConsumerId] = useState('');
  const [selectedEscom, setSelectedEscom] = useState<Escom | ''>('');
  const [name, setName] = useState('');
  const [members, setMembers] = useState(3);
  const [selectedPresets, setSelectedPresets] = useState<string[]>([]);

  const step = steps[currentStep];

  const goNext = () => setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
  const goBack = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const togglePreset = (presetId: string) => {
    setSelectedPresets(prev =>
      prev.includes(presetId)
        ? prev.filter(id => id !== presetId)
        : [...prev, presetId]
    );
  };

  const handleComplete = async () => {
    await createHousehold({
      name,
      members,
      billingCycleStart: 1,
      consumerId,
      escom: (selectedEscom as Escom) || 'BESCOM',
      freeUnitLimit: 200,
    });

    for (const presetId of selectedPresets) {
      const preset = appliancePresets.find(p => p.id === presetId);
      if (preset) {
        const starRating = preset.hasStarRating ? DEFAULT_STAR_RATING : undefined;
        await addAppliance({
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
      }
    }

    navigate('/');
  };

  const renderStep = () => {
    switch (step) {
      case 'welcome':
        return (
          <div className="min-h-full flex flex-col items-center justify-center px-6 text-center">
            <div className="w-20 h-20 rounded-[26px] bg-accent/15 flex items-center justify-center mb-6 animate-scale-in">
              <Zap size={36} className="text-accent" />
            </div>
            <h1 className="text-[32px] font-bold text-text-primary tracking-[-0.02em] leading-tight mb-3 animate-fade-in">
              Welcome to<br />PowerTracker
            </h1>
            <p className="text-[15px] text-text-secondary leading-relaxed max-w-[280px] mb-10 animate-fade-in stagger-2">
              Track your electricity usage under the Gruha Jyothi scheme and stay within your free 200-unit limit.
            </p>
            <div className="w-full max-w-[300px] space-y-2.5 mb-8">
              {[
                { icon: BarChart3, text: 'Track daily consumption in real-time' },
                { icon: Shield, text: 'Get alerts before exceeding your limit' },
                { icon: Lightbulb, text: 'Personalized energy-saving tips' },
              ].map((item, i) => (
                <div key={i} className={`flex items-center gap-3 bg-bg-card border border-border rounded-2xl px-4 py-3 animate-slide-up stagger-${i + 3}`}>
                  <item.icon size={18} className="text-accent flex-shrink-0" />
                  <span className="text-sm text-text-secondary">{item.text}</span>
                </div>
              ))}
            </div>
            <Button onClick={goNext} fullWidth size="lg" className="max-w-[300px]">
              Get Started
              <ChevronRight size={18} />
            </Button>
          </div>
        );

      case 'phone':
        return (
          <div className="min-h-full flex flex-col justify-center px-6">
            <h2 className="text-[26px] font-bold text-text-primary tracking-[-0.02em] mb-2">Enter your mobile number</h2>
            <p className="text-sm text-text-secondary mb-8">We'll send you an OTP to verify</p>
            <Input
              label="Mobile Number"
              value={phone}
              onChange={setPhone}
              placeholder="98765 43210"
              type="tel"
            />
            <div className="mt-8">
              <Button onClick={goNext} fullWidth size="lg" disabled={phone.length < 10}>
                Send OTP
                <ChevronRight size={18} />
              </Button>
            </div>
          </div>
        );

      case 'otp':
        return (
          <div className="min-h-full flex flex-col justify-center px-6">
            <button onClick={goBack} className="flex items-center gap-1 text-text-secondary text-sm mb-6 hover:text-text-primary transition-colors">
              <ArrowLeft size={16} /> Back
            </button>
            <h2 className="text-[26px] font-bold text-text-primary tracking-[-0.02em] mb-2">Verify OTP</h2>
            <p className="text-sm text-text-secondary mb-8">Enter the 6-digit code sent to {phone}</p>
            <label className="block text-xs font-medium tracking-wide text-text-secondary uppercase mb-2">OTP Code</label>
            <input
              type="text"
              inputMode="numeric"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              className="w-full bg-bg-card-alt border border-transparent focus:border-accent/50 focus:bg-bg-card focus:ring-1 focus:ring-accent/20 rounded-[14px] px-4 py-4 text-[22px] font-semibold text-center tracking-[0.5em] text-text-primary placeholder:text-text-tertiary outline-none transition-all duration-200"
            />
            <p className="mt-2 text-xs text-text-tertiary">Demo: use 123456</p>
            <div className="mt-8">
              <Button onClick={goNext} fullWidth size="lg" disabled={otp.length < 6}>
                Verify
                <ChevronRight size={18} />
              </Button>
            </div>
          </div>
        );

      case 'consumerId':
        return (
          <div className="min-h-full flex flex-col justify-center px-6">
            <button onClick={goBack} className="flex items-center gap-1 text-text-secondary text-sm mb-6 hover:text-text-primary transition-colors">
              <ArrowLeft size={16} /> Back
            </button>
            <h2 className="text-[26px] font-bold text-text-primary tracking-[-0.02em] mb-2">Consumer ID</h2>
            <p className="text-sm text-text-secondary mb-8">Found on your electricity bill</p>
            <Input
              label="Consumer ID"
              value={consumerId}
              onChange={setConsumerId}
              placeholder="e.g. 09040123456"
            />
            <div className="mt-8">
              <Button onClick={goNext} fullWidth size="lg" disabled={!consumerId}>
                Continue
                <ChevronRight size={18} />
              </Button>
            </div>
          </div>
        );

      case 'escom':
        return (
          <div className="min-h-full flex flex-col justify-center px-6">
            <button onClick={goBack} className="flex items-center gap-1 text-text-secondary text-sm mb-6 hover:text-text-primary transition-colors">
              <ArrowLeft size={16} /> Back
            </button>
            <h2 className="text-[26px] font-bold text-text-primary tracking-[-0.02em] mb-2">Select your ESCOM</h2>
            <p className="text-sm text-text-secondary mb-6">Your electricity supply company</p>
            <div className="space-y-2">
              {Object.entries(escomNames).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setSelectedEscom(key as Escom)}
                  className={`w-full text-left px-4 py-3.5 rounded-2xl border transition-all text-sm font-semibold ${
                    selectedEscom === key
                      ? 'bg-accent/15 border-accent/30 text-accent'
                      : 'bg-bg-card border-transparent text-text-secondary hover:border-border'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="mt-6">
              <Button onClick={goNext} fullWidth size="lg" disabled={!selectedEscom}>
                Continue
                <ChevronRight size={18} />
              </Button>
            </div>
          </div>
        );

      case 'profile':
        return (
          <div className="min-h-full flex flex-col justify-center px-6">
            <button onClick={goBack} className="flex items-center gap-1 text-text-secondary text-sm mb-6 hover:text-text-primary transition-colors">
              <ArrowLeft size={16} /> Back
            </button>
            <h2 className="text-[26px] font-bold text-text-primary tracking-[-0.02em] mb-2">Household Details</h2>
            <p className="text-sm text-text-secondary mb-8">Help us personalize your experience</p>
            <div className="space-y-6">
              <Input label="Your Name" value={name} onChange={setName} placeholder="e.g. Lakshmi" />
              <div>
                <label className="block text-xs font-medium tracking-wide text-text-secondary uppercase mb-3">Family Members</label>
                <div className="flex items-center gap-5">
                  <button
                    onClick={() => setMembers(m => Math.max(1, m - 1))}
                    className="stepper-btn"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="text-xl font-bold text-text-primary w-7 text-center font-mono">{members}</span>
                  <button
                    onClick={() => setMembers(m => Math.min(10, m + 1))}
                    className="stepper-btn"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-8">
              <Button onClick={goNext} fullWidth size="lg" disabled={!name}>
                Continue
                <ChevronRight size={18} />
              </Button>
            </div>
          </div>
        );

      case 'appliances':
        return (
          <div className="min-h-full flex flex-col px-0">
            <div className="px-6 mb-4">
              <button onClick={goBack} className="flex items-center gap-1 text-text-secondary text-sm mb-4 hover:text-text-primary transition-colors">
                <ArrowLeft size={16} /> Back
              </button>
              <h2 className="text-[26px] font-bold text-text-primary tracking-[-0.02em] mb-1">Your Appliances</h2>
              <p className="text-sm text-text-secondary">Select what you have at home</p>
            </div>
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              <div className="grid grid-cols-2 gap-2.5">
                {appliancePresets.map(preset => {
                  const isSelected = selectedPresets.includes(preset.id);
                  const { icon: CategoryIcon, color } = getCategoryStyle(preset.category);
                  return (
                    <button
                      key={preset.id}
                      onClick={() => togglePreset(preset.id)}
                      className={`text-left p-3.5 rounded-2xl border-[1.5px] transition-all text-sm ${
                        isSelected
                          ? 'border-accent bg-accent/[0.06]'
                          : 'border-border bg-bg-card hover:border-text-tertiary'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className="w-8 h-8 rounded-[10px] flex items-center justify-center"
                          style={{ background: `${color}26` }}
                        >
                          <CategoryIcon size={15} style={{ color }} strokeWidth={2} />
                        </div>
                        {isSelected && <Check size={16} className="text-accent" strokeWidth={2.5} />}
                      </div>
                      <div className="font-semibold text-text-primary text-[13px] leading-tight">{preset.name}</div>
                      <div className="text-[11px] text-text-tertiary font-mono mt-0.5">
                        {preset.defaultWattage}W{preset.hasStarRating ? ' · 3★' : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-border bg-bg-card">
              <Button onClick={goNext} fullWidth size="lg">
                Continue with {selectedPresets.length} appliances
                <ChevronRight size={18} />
              </Button>
            </div>
          </div>
        );

      case 'done':
        return (
          <div className="min-h-full flex flex-col items-center justify-center px-6 text-center">
            <div className="w-20 h-20 rounded-full bg-safe/15 flex items-center justify-center mb-6 animate-scale-in">
              <Check size={36} className="text-safe" strokeWidth={2.4} />
            </div>
            <h2 className="text-[28px] font-bold text-text-primary tracking-[-0.02em] mb-3">You're all set!</h2>
            <p className="text-[15px] text-text-secondary leading-relaxed max-w-[280px] mb-10">
              Start logging your meter readings to track your electricity usage and stay within the free limit.
            </p>
            <Button onClick={handleComplete} fullWidth size="lg" className="max-w-[300px]">
              Go to Dashboard
            </Button>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="h-full bg-bg-card flex flex-col overflow-hidden">
      {/* Progress bar */}
      {step !== 'welcome' && step !== 'done' && (
        <div className="flex-shrink-0 px-6 pt-4 pb-2">
          <div className="h-1 bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-500"
              style={{ width: `${((currentStep) / (steps.length - 2)) * 100}%` }}
            />
          </div>
        </div>
      )}
      <div className="flex-1 overflow-y-auto">
        {renderStep()}
      </div>
    </div>
  );
};

export default OnboardingPage;
