import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import GenerateQuestions from './pages/GenerateQuestions';
import MockInterview from './pages/MockInterview';
import InterviewHistory from './pages/InterviewHistory';
import PerformanceReport from './pages/PerformanceReport';
import SkillGap from './pages/SkillGap';
import AdminDashboard from './pages/AdminDashboard';
import './index.css';

const PrivateRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  return user?.role === 'admin' ? children : <Navigate to="/dashboard" />;
};

function AppRoutes() {
  const [darkMode, setDarkMode] = useState(false);
  const toggleDark = () => {
    setDarkMode(!darkMode);
    document.documentElement.setAttribute('data-theme', !darkMode ? 'dark' : 'light');
  };
  return (
    <Router>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<PrivateRoute><Layout darkMode={darkMode} toggleDark={toggleDark} /></PrivateRoute>}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="questions" element={<GenerateQuestions />} />
          <Route path="mock-interview" element={<MockInterview />} />
          <Route path="history" element={<InterviewHistory />} />
          <Route path="report/:interviewId" element={<PerformanceReport />} />
          <Route path="skill-gap" element={<SkillGap />} />
          <Route path="admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        </Route>
      </Routes>
    </Router>
  );
}

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}
