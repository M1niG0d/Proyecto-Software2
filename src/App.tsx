/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Toaster } from 'react-hot-toast';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Login } from './screens/Login';
import { Register } from './screens/Register';
import { Home } from './screens/Home';
import { Booking } from './screens/Booking';
import { MyAppointments } from './screens/MyAppointments';
import { AdminDashboard } from './screens/AdminDashboard';
import { StaffDashboard } from './screens/StaffDashboard';
import { Profile } from './screens/Profile';
import { StaffProfile } from './screens/StaffProfile';
import { ManageProfile } from './screens/ManageProfile';
import { Navbar } from './components/Navbar';
import { SplashScreen } from './components/SplashScreen';
import { useState, useEffect } from 'react';

const queryClient = new QueryClient();

export default function App() {
  const [user, setUser] = useState<any>(JSON.parse(localStorage.getItem('user') || 'null'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate initial load for splash screen
    const timer = setTimeout(() => setLoading(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) return <SplashScreen />;

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Toaster position="top-center" reverseOrder={false} />
        <div className="h-screen w-screen bg-gray-50 flex flex-col max-w-md mx-auto shadow-2xl overflow-hidden relative selection:bg-purple-100">
          <div className="flex-1 flex flex-col overflow-hidden relative">
            <Routes>
              <Route path="/login" element={<Login setUser={setUser} />} />
              <Route path="/register" element={<Register />} />
              
              <Route path="/" element={user ? <Home user={user} /> : <Navigate to="/login" />} />
              <Route path="/book" element={user ? <Booking /> : <Navigate to="/login" />} />
              <Route path="/my-appointments" element={user ? <MyAppointments user={user} /> : <Navigate to="/login" />} />
              <Route path="/profile" element={user ? <Profile user={user} logout={logout} /> : <Navigate to="/login" />} />
              <Route path="/staff-profile/:id" element={user ? <StaffProfile /> : <Navigate to="/login" />} />
              <Route path="/manage-profile" element={(user?.role === 'EMPLOYEE' || user?.role === 'ADMIN') ? <ManageProfile user={user} /> : <Navigate to="/" />} />
              
              <Route path="/admin" element={user?.role === 'ADMIN' ? <AdminDashboard /> : <Navigate to="/" />} />
              <Route path="/staff" element={user?.role === 'EMPLOYEE' ? <StaffDashboard user={user} /> : <Navigate to="/" />} />
            </Routes>
          </div>
          
          {user && <Navbar logout={logout} role={user.role} />}
        </div>
      </Router>
    </QueryClientProvider>
  );
}


