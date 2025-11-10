// main app routes + auth guard
// token check via localStorage (simple client-side lock)

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import PatientDetail from './components/PatientDetail';
import EditPatient from './components/EditPatient';
import Navbar from './components/Navbar';

// modules
import ProvidersList from "./components/ProvidersList";
import AddProvider from "./components/AddProvider";
import ProviderDetail from "./components/ProviderDetail";
import EditProvider from './components/EditProvider';
import Appointments from './components/Appointments';

// dumb guard, just checks token
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

export default function App() {
  const [isAuth, setIsAuth] = useState(!!localStorage.getItem('token'));

  // sync across tabs
  useEffect(() => {
    const onStorage = () => setIsAuth(!!localStorage.getItem('token'));
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <Router>
      {isAuth && (
        <Navbar
          onLogout={() => {
            localStorage.removeItem('token');
            setIsAuth(false);
          }}
        />
      )}

      <Routes>
        <Route path="/" element={<Navigate to={isAuth ? '/dashboard' : '/login'} />} />
        <Route path="/login" element={<Login onLogin={() => setIsAuth(true)} />} />
        <Route path="/register" element={<Register />} />

        {/* dashboard */}
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />

        {/* patients */}
        <Route path="/patients/:id" element={<PrivateRoute><PatientDetail /></PrivateRoute>} />
        <Route path="/patients/edit/:id" element={<PrivateRoute><EditPatient /></PrivateRoute>} />

        {/* providers */}
        <Route path="/providers" element={<PrivateRoute><ProvidersList /></PrivateRoute>} />
        <Route path="/providers/new" element={<PrivateRoute><AddProvider /></PrivateRoute>} />
        <Route path="/providers/:id" element={<PrivateRoute><ProviderDetail /></PrivateRoute>} />
        <Route path="/providers/edit/:id" element={<PrivateRoute><EditProvider /></PrivateRoute>} />

        {/* appointments */}
        <Route path="/appointments" element={<PrivateRoute><Appointments /></PrivateRoute>} />
      </Routes>
    </Router>
  );
}
