import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import MainLayout from './components/Layout/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Funds from './pages/Funds';
import FundDetail from './pages/FundDetail';
import FundEdit from './pages/FundEdit';
import Folders from './pages/Folders';
import FolderDetail from './pages/FolderDetail';
import FolderEdit from './pages/FolderEdit';
import Documents from './pages/Documents';
import DocumentsGeneral from './pages/DocumentsGeneral';
import AgentAnalyses from './pages/AgentAnalyses';
import AgentManagement from './pages/AgentManagement';

// Protected Route component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

// Public Route component (redirects to dashboard if authenticated)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return isAuthenticated ? <Navigate to="/" replace /> : <>{children}</>;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Public routes */}
            <Route 
              path="/login" 
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              } 
            />

            {/* Protected routes */}
            <Route 
              path="/*" 
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/funds" element={<Funds />} />
                      <Route path="/funds/:id" element={<FundDetail />} />
                      <Route path="/funds/:id/edit" element={<FundEdit />} />
                      <Route path="/folders" element={<Folders />} />
                      <Route path="/folders/:id" element={<FolderDetail />} />
                      <Route path="/folders/:id/edit" element={<FolderEdit />} />
                      <Route path="/folders/:folderId/documents" element={<Documents />} />
                      <Route path="/folders/:folderId/analyses" element={<AgentAnalyses />} />
                      <Route path="/folders/:folderId/agents" element={<AgentManagement />} />
                      <Route path="/documents" element={<DocumentsGeneral />} />
                      <Route path="/analyses" element={<div>Analyses Page</div>} />
                      <Route path="/settings" element={<div>Settings Page</div>} />
                    </Routes>
                  </MainLayout>
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;