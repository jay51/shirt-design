import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import Navigation from './components/layout/Navigation';
import Dashboard from './components/dashboard/Dashboard';
import DesignStudio from './components/design/DesignStudio';

// Main App Component
const App = () => {
  const [authMode, setAuthMode] = useState('login');
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [selectedDesign, setSelectedDesign] = useState(null);

  return (
    <AuthProvider>
      <AppContent 
        authMode={authMode}
        setAuthMode={setAuthMode}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        selectedDesign={selectedDesign}
        setSelectedDesign={setSelectedDesign}
      />
    </AuthProvider>
  );
};

const AppContent = ({ authMode, setAuthMode, currentPage, setCurrentPage, selectedDesign, setSelectedDesign }) => {
  const { user, logout, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        {authMode === 'login' ? (
          <LoginForm onToggle={setAuthMode} />
        ) : (
          <RegisterForm onToggle={setAuthMode} />
        )}
      </div>
    );
  }

  // Handler to view a design in the studio
  const handleViewDesign = (design) => {
    setSelectedDesign(design);
    setCurrentPage('studio');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navigation
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        user={user}
        onLogout={logout}
      />
      
      <main>
        {currentPage === 'dashboard' && (
          <Dashboard onNavigate={setCurrentPage} onViewDesign={handleViewDesign} />
        )}
        {currentPage === 'studio' && (
          <DesignStudio selectedDesign={selectedDesign} clearSelectedDesign={() => setSelectedDesign(null)} />
        )}
        {currentPage === 'gallery' && (
          <div className="max-w-7xl mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Design Gallery</h1>
            <p className="text-gray-600">Gallery feature coming soon...</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;