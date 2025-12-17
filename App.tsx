import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './pages/Dashboard';
import { Finance } from './pages/Finance';
import { Tasks } from './pages/Tasks';
import { Shopping } from './pages/Shopping';
import { Chat } from './pages/Chat';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Settings } from './pages/Settings';
import { Members } from './pages/Members';
import { Landing } from './pages/Landing';
import { SuperAdmin } from './pages/SuperAdmin';
import { Calendar } from './pages/Calendar';
import { DiceGame } from './pages/DiceGame';
import { AIAssistant } from './components/AIAssistant';
import { UserRole } from './types';

// Protected Route for Family App
const ProtectedAppRoute = () => {
  const { isAuthenticated, currentUser } = useApp();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If Super Admin tries to access App, redirect to Admin Panel
  if (currentUser.role === UserRole.SUPER_ADMIN) {
      return <Navigate to="/admin" replace />;
  }

  return (
    <div className="flex min-h-screen bg-gray-100 font-sans">
        <Sidebar />
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-4 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <Outlet />
            </div>
            </main>
        </div>
        <AIAssistant />
    </div>
  );
};

// Protected Route for Super Admin
const ProtectedAdminRoute = () => {
    const { isAuthenticated, currentUser } = useApp();
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    if (currentUser.role !== UserRole.SUPER_ADMIN) return <Navigate to="/app" replace />;
    
    return <Outlet />;
};

const App = () => {
  return (
    <AppProvider>
      <Router>
        <Routes>
            {/* Public Landing Page */}
            <Route path="/" element={<Landing />} />
            
            {/* Auth Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Family App Routes - Moved under /app */}
            <Route path="/app" element={<ProtectedAppRoute />}>
                <Route index element={<Dashboard />} />
                <Route path="finance" element={<Finance />} />
                <Route path="tasks" element={<Tasks />} />
                <Route path="shopping" element={<Shopping />} />
                <Route path="chat" element={<Chat />} />
                <Route path="dice-game" element={<DiceGame />} />
                <Route path="settings" element={<Settings />} />
                <Route path="members" element={<Members />} />
                <Route path="calendar" element={<Calendar />} />
            </Route>

            {/* Super Admin Routes */}
            <Route path="/admin" element={<ProtectedAdminRoute />}>
                <Route index element={<SuperAdmin />} />
            </Route>
        </Routes>
      </Router>
    </AppProvider>
  );
};

export default App;