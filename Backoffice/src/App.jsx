import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Layout Components
import DashboardLayout from './components/layout/DashboardLayout';

// Page Components
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Members from './pages/Members';
import Courses from './pages/Courses';
import Bookings from './pages/Bookings';
import Messages from './pages/Messages';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Login from './pages/Login';
import News from './pages/News';
import Events from './pages/Events';
import CoachRequests from './pages/CoachRequests';
import WorkoutPlans from './pages/WorkoutPlans';
import DietPlans from './pages/DietPlans';

// Auth Hook
import { useAuth } from './hooks/useAuth';

// Context Providers
import { ThemeProvider } from './contexts/ThemeContext';
import { NotificationProvider } from './contexts/NotificationContext';

function App() {
  // Always call hooks at the top level
  const { user, loading } = useAuth();
  
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        {loading ? (
          <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-300 text-lg">Loading...</p>
            </div>
          </div>
        ) : !user ? (
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
              <Toaster position="top-right" />
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
              </Routes>
            </div>
          </Router>
        ) : (
          <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <NotificationProvider>
              <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <Toaster 
                  position="top-right"
                  toastOptions={{
                    duration: 4000,
                    style: {
                      background: 'var(--toast-bg)',
                      color: 'var(--toast-color)',
                      boxShadow: '0 4px 25px 0 rgba(104, 67, 254, 0.15)',
                      borderRadius: '0.75rem',
                    },
                    success: {
                      iconTheme: {
                        primary: '#10b981',
                        secondary: '#fff',
                      },
                    },
                    error: {
                      iconTheme: {
                        primary: '#ef4444',
                        secondary: '#fff',
                      },
                    },
                  }}
                />
                
                <DashboardLayout>
                  <Routes>
                    <Route path="/" element={<Navigate to="/dashboard" replace />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/users" element={<Users />} />
                    <Route path="/members" element={<Members />} />
                    <Route path="/courses" element={<Courses />} />
                    <Route path="/events" element={<Events />} />
                    <Route path="/news" element={<News />} />
                    <Route path="/workout-plans" element={<WorkoutPlans />} />
                    <Route path="/diet-plans" element={<DietPlans />} />
                    <Route path="/coach-requests" element={<CoachRequests />} />
                    <Route path="/bookings" element={<Bookings />} />
                    <Route path="/messages" element={<Messages />} />
                    <Route path="/reports" element={<Reports />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/login" element={<Navigate to="/dashboard" replace />} />
                    <Route path="*" element={<Navigate to="/dashboard" replace />} />
                  </Routes>
                </DashboardLayout>
              </div>
            </NotificationProvider>
          </Router>
        )}
      </div>
    </ThemeProvider>
  );
}

export default App;
