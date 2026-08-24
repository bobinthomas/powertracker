import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell, BellOff, Download, Trash2, Home, Zap, ChevronRight } from 'lucide-react';
import { PageLayout } from '../components/layout/PageLayout';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { useHouseholdStore } from '../stores/householdStore';
import { useReadingStore } from '../stores/readingStore';
import { useApplianceStore } from '../stores/applianceStore';
import { escomNames } from '../data/presets';

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { household, connection, updateHousehold, reset } = useHouseholdStore();
  const { readings } = useReadingStore();
  const { appliances } = useApplianceStore();

  const [editName, setEditName] = useState(household?.name || '');
  const [editMembers, setEditMembers] = useState(household?.members?.toString() || '3');
  const [notifications, setNotifications] = useState(true);
  const [showClearData, setShowClearData] = useState(false);

  useEffect(() => {
    if (household) {
      setEditName(household.name);
      setEditMembers(household.members.toString());
    }
  }, [household]);

  const handleSaveProfile = async () => {
    await updateHousehold({
      name: editName,
      members: parseInt(editMembers) || 3,
    });
  };

  const handleClearData = async () => {
    await reset();
    navigate('/onboarding');
  };

  const handleExportData = () => {
    const data = {
      household,
      connection,
      readings,
      appliances,
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `powertracker-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const header = (
    <div className="flex items-center gap-3">
      <button
        onClick={() => navigate(-1)}
        className="w-9 h-9 rounded-full bg-bg-card shadow-[0_1px_3px_rgba(0,0,0,0.08)] flex items-center justify-center text-text-secondary hover:text-text-primary transition-colors"
      >
        <ArrowLeft size={17} />
      </button>
      <h1 className="text-[28px] font-bold text-text-primary tracking-[-0.03em]">
        Settings
      </h1>
    </div>
  );

  return (
    <PageLayout header={header}>
      <div className="space-y-5 pb-6">
        {/* Profile Section */}
        <div>
          <div className="section-header mb-2">Profile</div>
          <Card className="divide-y divide-border/60 overflow-hidden">
            <div className="p-4">
              <Input label="Name" value={editName} onChange={setEditName} placeholder="Your name" />
            </div>
            <div className="p-4">
              <Input label="Family Size" value={editMembers} onChange={setEditMembers} type="number" />
            </div>
            <button
              onClick={handleSaveProfile}
              className="w-full p-4 text-left text-accent text-sm font-semibold hover:bg-accent/5 transition-colors"
            >
              Save Changes
            </button>
          </Card>
        </div>

        {/* House Info */}
        <div>
          <div className="section-header mb-2">House Details</div>
          <Card className="divide-y divide-border/60 overflow-hidden">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Home size={16} className="text-text-tertiary" />
                <span className="text-sm text-text-secondary">ESCOM</span>
              </div>
              <span className="text-sm font-medium text-text-primary">
                {connection?.escom ? (escomNames[connection.escom] || connection.escom) : 'Not set'}
              </span>
            </div>
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Zap size={16} className="text-text-tertiary" />
                <span className="text-sm text-text-secondary">Consumer ID</span>
              </div>
              <span className="text-sm font-mono font-medium text-text-primary">{connection?.consumerId || 'Not set'}</span>
            </div>
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Zap size={16} className="text-text-tertiary" />
                <span className="text-sm text-text-secondary">Free Unit Limit</span>
              </div>
              <span className="text-sm font-mono font-medium text-text-primary">{connection?.freeUnitLimit || 200} units</span>
            </div>
          </Card>
        </div>

        {/* Notifications */}
        <div>
          <div className="section-header mb-2">Notifications</div>
          <Card className="divide-y divide-border/60 overflow-hidden">
            <button
              onClick={() => setNotifications(!notifications)}
              className="w-full flex items-center justify-between p-4 hover:bg-bg-card-hover/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                {notifications ? (
                  <Bell size={16} className="text-accent" />
                ) : (
                  <BellOff size={16} className="text-text-tertiary" />
                )}
                <span className="text-sm text-text-primary">Usage Alerts</span>
              </div>
              <div className={`toggle-track ${notifications ? 'active' : ''}`}>
                <div className="toggle-thumb" />
              </div>
            </button>
            {notifications && (
              <>
                <div className="flex items-center justify-between p-4 pl-12">
                  <span className="text-sm text-text-secondary">70% warning</span>
                  <span className="text-xs font-mono text-text-tertiary">140 units</span>
                </div>
                <div className="flex items-center justify-between p-4 pl-12">
                  <span className="text-sm text-text-secondary">85% alert</span>
                  <span className="text-xs font-mono text-text-tertiary">170 units</span>
                </div>
                <div className="flex items-center justify-between p-4 pl-12">
                  <span className="text-sm text-text-secondary">95% critical</span>
                  <span className="text-xs font-mono text-text-tertiary">190 units</span>
                </div>
              </>
            )}
          </Card>
        </div>

        {/* Data */}
        <div>
          <div className="section-header mb-2">Data</div>
          <Card className="divide-y divide-border/60 overflow-hidden">
            <button
              onClick={handleExportData}
              className="w-full flex items-center justify-between p-4 hover:bg-bg-card-hover/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Download size={16} className="text-text-tertiary" />
                <span className="text-sm text-text-primary">Export Data</span>
              </div>
              <ChevronRight size={16} className="text-text-tertiary" />
            </button>
            <button
              onClick={() => setShowClearData(true)}
              className="w-full flex items-center justify-between p-4 hover:bg-danger/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Trash2 size={16} className="text-danger" />
                <span className="text-sm text-danger">Clear All Data</span>
              </div>
              <ChevronRight size={16} className="text-danger/50" />
            </button>
          </Card>
        </div>

        {/* About */}
        <div className="text-center pt-4">
          <p className="text-[11px] font-mono text-text-tertiary">PowerTracker v1.0.0</p>
          <p className="text-[10px] text-text-muted mt-0.5">Gruha Jyothi Electricity Tracker</p>
        </div>
      </div>

      {/* Clear Data Confirmation */}
      <Modal isOpen={showClearData} onClose={() => setShowClearData(false)} title="Clear All Data?">
        <p className="text-sm text-text-secondary mb-6 leading-relaxed">
          This will permanently delete all your readings, appliances, and settings. This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setShowClearData(false)} className="flex-1">
            Cancel
          </Button>
          <Button variant="danger" onClick={handleClearData} className="flex-1">
            Clear Everything
          </Button>
        </div>
      </Modal>
    </PageLayout>
  );
};

export default SettingsPage;
