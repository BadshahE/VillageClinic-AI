import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ClinicProvider } from './context/ClinicContext';
import { AIProvider } from './context/AIContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';

// Health Worker
import { HealthWorkerDashboard } from './components/health_worker/HealthWorkerDashboard';
import { PatientRegistrationModal } from './components/health_worker/PatientRegistrationModal';
import { FirstAidGuideModal } from './components/health_worker/FirstAidGuideModal';

// Doctor
import { DoctorDashboard } from './components/doctor/DoctorDashboard';

// Admin
import { AdminDashboard } from './components/admin/AdminDashboard';
import { ManagePatientsTab } from './components/admin/ManagePatientsTab';
import { ManageDoctorsTab } from './components/admin/ManageDoctorsTab';
import { ManageHealthWorkersTab } from './components/admin/ManageHealthWorkersTab';
import { ManageHealthCentresTab } from './components/admin/ManageHealthCentresTab';
import { AppointmentsTab } from './components/admin/AppointmentsTab';
import { EmergencyCasesTab } from './components/admin/EmergencyCasesTab';
import { AITokenUsageTab } from './components/admin/AITokenUsageTab';
import { AdminSettingsTab } from './components/admin/AdminSettingsTab';
import { FirstAidProtocolsTab } from './components/admin/FirstAidProtocolsTab';

const AppContent: React.FC = () => {
  const { activeRole } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('hw_dashboard');

  // Sync default tab when role changes
  useEffect(() => {
    if (activeRole === 'admin') {
      setActiveTab('dashboard');
    } else if (activeRole === 'doctor') {
      setActiveTab('doc_dashboard');
    } else {
      setActiveTab('hw_dashboard');
    }
  }, [activeRole]);

  const renderContent = () => {
    // Health Worker Panel Views
    if (activeRole === 'health_worker') {
      switch (activeTab) {
        case 'hw_register':
          return (
            <PatientRegistrationModal
              isOpen={true}
              onClose={() => setActiveTab('hw_dashboard')}
              onPatientCreated={() => setActiveTab('hw_dashboard')}
            />
          );
        case 'hw_first_aid':
          return (
            <FirstAidGuideModal
              isOpen={true}
              onClose={() => setActiveTab('hw_dashboard')}
            />
          );
        case 'hw_consultations':
        case 'hw_dashboard':
        default:
          return <HealthWorkerDashboard />;
      }
    }

    // Doctor Panel Views
    if (activeRole === 'doctor') {
      switch (activeTab) {
        case 'doc_emergencies':
          return <DoctorDashboard />;
        case 'doc_history':
          return <DoctorDashboard />;
        case 'doc_dashboard':
        default:
          return <DoctorDashboard />;
      }
    }

    // Admin Panel Views
    if (activeRole === 'admin') {
      switch (activeTab) {
        case 'patients':
          return <ManagePatientsTab />;
        case 'doctors':
          return <ManageDoctorsTab />;
        case 'health_workers':
          return <ManageHealthWorkersTab />;
        case 'health_centres':
          return <ManageHealthCentresTab />;
        case 'appointments':
          return <AppointmentsTab />;
        case 'emergency_cases':
          return <EmergencyCasesTab />;
        case 'ai_usage':
          return <AITokenUsageTab />;
        case 'settings':
          return <AdminSettingsTab />;
        case 'first_aid':
          return <FirstAidProtocolsTab />;
        case 'dashboard':
        default:
          return <AdminDashboard onNavigateTab={setActiveTab} />;
      }
    }

    return <HealthWorkerDashboard />;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      <Navbar />

      <div className="flex-1 flex max-w-[1600px] w-full mx-auto">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export function App() {
  return (
    <AuthProvider>
      <ClinicProvider>
        <AIProvider>
          <AppContent />
        </AIProvider>
      </ClinicProvider>
    </AuthProvider>
  );
}

export default App;
