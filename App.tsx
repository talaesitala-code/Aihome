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
import { AIAssistant } from './components/AIAssistant';

// Protected Route Component
const ProtectedRoute = () => {
  const { isAuthenticated } = useApp();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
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

const App = () => {
  return (
    <AppProvider>
      <Router>
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route element={<ProtectedRoute />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/finance" element={<Finance />} />
                <Route path="/tasks" element={<Tasks />} />
                <Route path="/shopping" element={<Shopping />} />
                <Route path="/chat" element={<Chat />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/members" element={<Members />} />
            </Route>
        </Routes>
      </Router>
    </AppProvider>
  );
};

export default App;