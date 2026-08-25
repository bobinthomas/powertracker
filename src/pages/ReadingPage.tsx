import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Keyboard, ArrowRight, Check, ArrowLeft, Upload } from 'lucide-react';
import { PageLayout } from '../components/layout/PageLayout';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useReadingStore } from '../stores/readingStore';

const ReadingPage: React.FC = () => {
  const navigate = useNavigate();
  const { readings, addReading } = useReadingStore();
  const [mode, setMode] = useState<'select' | 'manual' | 'camera'>('select');
  const [readingValue, setReadingValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const lastReading = readings.length > 0
    ? [...readings].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0]
    : null;

  // Auto-return to Dashboard after a successful save — cleared on unmount so
  // navigating away early doesn't leave a stale timer to yank the user back
  // to Dashboard later from wherever they've since navigated.
  useEffect(() => {
    if (!showSuccess) return;
    const timer = setTimeout(() => navigate('/'), 1500);
    return () => clearTimeout(timer);
  }, [showSuccess, navigate]);

  // Simulated OCR processing — same cleanup guarantee as above.
  useEffect(() => {
    if (!isProcessing) return;
    const timer = setTimeout(() => {
      const mockReading = lastReading ? lastReading.units + Math.floor(Math.random() * 15) + 3 : Math.floor(Math.random() * 100) + 50;
      setReadingValue(mockReading.toString());
      setIsProcessing(false);
    }, 2000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isProcessing]);

  const handleManualSubmit = async () => {
    const value = parseFloat(readingValue);
    if (isNaN(value) || value < 0) return;

    await addReading(value, 'manual');
    setShowSuccess(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setMode('camera');
  };

  if (showSuccess) {
    return (
      <div className="h-full bg-bg-primary flex items-center justify-center">
        <div className="text-center animate-scale-in">
          <div className="w-16 h-16 rounded-full bg-safe/15 flex items-center justify-center mx-auto mb-4">
            <Check size={28} className="text-safe" strokeWidth={2.4} />
          </div>
          <h2 className="text-xl font-bold text-text-primary mb-1">Reading Saved!</h2>
          <p className="text-sm text-text-secondary">{readingValue} units logged</p>
        </div>
      </div>
    );
  }

  const header = (
    <div className="flex items-center justify-between">
      <h1 className="text-[28px] font-bold text-text-primary tracking-[-0.03em]">
        Log Reading
      </h1>
    </div>
  );

  return (
    <PageLayout header={header}>
      <div className="space-y-4 pb-6">
        {/* Last Reading Info */}
        {lastReading && (
          <Card className="p-4 animate-fade-in">
            <div className="text-[11px] font-mono text-text-tertiary uppercase tracking-wider mb-1">Last Reading</div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-text-primary">{lastReading.units}</span>
              <span className="text-sm text-text-tertiary">units</span>
            </div>
            <div className="text-xs text-text-tertiary font-mono mt-1">
              {lastReading.createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </div>
          </Card>
        )}

        {mode === 'select' && (
          <>
            <div className="section-header mt-2">Choose Input Method</div>

            <Card
              onClick={() => setMode('manual')}
              className="p-5 flex items-center gap-4 animate-slide-up stagger-1"
            >
              <div className="w-12 h-12 rounded-2xl bg-accent/15 flex items-center justify-center flex-shrink-0">
                <Keyboard size={22} className="text-accent" />
              </div>
              <div className="text-left flex-1">
                <div className="text-[15px] font-semibold text-text-primary">Manual Entry</div>
                <div className="text-[13px] text-text-secondary mt-0.5">Type your meter reading directly</div>
              </div>
              <ArrowRight size={18} className="text-text-tertiary" />
            </Card>

            <Card
              onClick={() => fileInputRef.current?.click()}
              className="p-5 flex items-center gap-4 animate-slide-up stagger-2"
            >
              <div className="w-12 h-12 rounded-2xl bg-accent/15 flex items-center justify-center flex-shrink-0">
                <Camera size={22} className="text-accent" />
              </div>
              <div className="text-left flex-1">
                <div className="text-[15px] font-semibold text-text-primary">Camera / Photo</div>
                <div className="text-[13px] text-text-secondary mt-0.5">Upload a photo of your meter</div>
              </div>
              <ArrowRight size={18} className="text-text-tertiary" />
            </Card>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageUpload}
              className="hidden"
            />
          </>
        )}

        {mode === 'manual' && (
          <div className="animate-slide-up">
            <button
              onClick={() => setMode('select')}
              className="flex items-center gap-1 text-text-secondary text-sm mb-4 hover:text-text-primary transition-colors"
            >
              <ArrowLeft size={16} /> Back
            </button>

            <Card className="p-5">
              <div className="text-center mb-6">
                <div className="text-[11px] font-mono text-text-tertiary uppercase tracking-wider mb-2">Current Meter Reading</div>
                <div className="text-[11px] text-text-tertiary">
                  Check the number on your electricity meter
                </div>
              </div>

              <input
                type="number"
                value={readingValue}
                onChange={(e) => setReadingValue(e.target.value)}
                placeholder="0"
                className="w-full text-center text-[48px] font-bold font-mono text-text-primary bg-transparent border-b-2 border-border focus:border-accent outline-none py-4 mb-6 transition-colors"
              />

              <Button onClick={handleManualSubmit} fullWidth size="lg" disabled={!readingValue}>
                Save Reading
                <Check size={18} />
              </Button>
            </Card>
          </div>
        )}

        {mode === 'camera' && (
          <div className="animate-slide-up">
            <button
              onClick={() => { setMode('select'); setReadingValue(''); setIsProcessing(false); }}
              className="flex items-center gap-1 text-text-secondary text-sm mb-4 hover:text-text-primary transition-colors"
            >
              <ArrowLeft size={16} /> Back
            </button>

            <Card className="p-5">
              {isProcessing ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 rounded-full bg-accent/15 flex items-center justify-center mx-auto mb-4 animate-pulse">
                    <Upload size={22} className="text-accent" />
                  </div>
                  <h3 className="text-lg font-semibold text-text-primary mb-1">Processing Image...</h3>
                  <p className="text-sm text-text-secondary">Reading meter value from photo</p>
                </div>
              ) : readingValue ? (
                <div>
                  <div className="text-center mb-6">
                    <div className="text-[11px] font-mono text-text-tertiary uppercase tracking-wider mb-2">Detected Reading</div>
                    <div className="text-[11px] text-accent">Please verify the value below</div>
                  </div>
                  <input
                    type="number"
                    value={readingValue}
                    onChange={(e) => setReadingValue(e.target.value)}
                    className="w-full text-center text-[48px] font-bold font-mono text-text-primary bg-transparent border-b-2 border-accent outline-none py-4 mb-6 transition-colors"
                  />
                  <Button onClick={handleManualSubmit} fullWidth size="lg">
                    Confirm & Save
                    <Check size={18} />
                  </Button>
                </div>
              ) : null}
            </Card>
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default ReadingPage;
