import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { BottomNav } from './components/layout/BottomNav';
import { useHouseholdStore } from './stores/householdStore';
import { useApplianceStore } from './stores/applianceStore';
import { useReadingStore } from './stores/readingStore';
import Dashboard from './pages/Dashboard';
import ReadingPage from './pages/ReadingPage';
import AppliancesPage from './pages/AppliancesPage';
import TipsPage from './pages/TipsPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import OnboardingPage from './pages/OnboardingPage';
import WhatIfPage from './pages/WhatIfPage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isOnboarded } = useHouseholdStore();
  if (!isOnboarded) return <Navigate to="/onboarding" replace />;
  return <>{children}</>;
};

const App: React.FC = () => {
  const { loadHousehold, household, connection, isOnboarded } = useHouseholdStore();
  const { loadAppliances } = useApplianceStore();
  const { loadReadings } = useReadingStore();

  useEffect(() => { loadHousehold(); }, [loadHousehold]);

  useEffect(() => {
    if (household) loadAppliances(household.id);
  }, [household, loadAppliances]);

  useEffect(() => {
    if (connection) loadReadings(connection.id);
  }, [connection, loadReadings]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: { borderRadius: '12px', padding: '12px 16px', fontSize: '14px' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
        }}
      />
      <div className="app-shell">
        <Routes>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/reading" element={<ProtectedRoute><ReadingPage /></ProtectedRoute>} />
          <Route path="/appliances" element={<ProtectedRoute><AppliancesPage /></ProtectedRoute>} />
          <Route path="/tips" element={<ProtectedRoute><TipsPage /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
          <Route path="/what-if" element={<ProtectedRoute><WhatIfPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        {isOnboarded && <BottomNav />}
      </div>
    </BrowserRouter>
  );
};

export default App;
