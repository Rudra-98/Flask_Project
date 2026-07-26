import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from './components/HomePage';
import { LandingPage } from './components/LandingPage';
import { LoginScreen } from './components/LoginScreen';
import { DonorDashboard } from './components/DonorDashboard';
import { ProfileCompletionForm } from './components/ProfileCompletionForm';
import { DonorProfilePage } from './components/DonorProfilePage';
import { DonorAlertScreen } from './components/DonorAlertScreen';
import { LiveTrackingScreen } from './components/LiveTrackingScreen';
import { RecipientRequestScreen } from './components/RecipientRequestScreen';
import { RecipientDashboard } from './components/RecipientDashboard';
import { DonorListScreen } from './components/DonorListScreen';
import { useAuthStore } from './stores';

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

  // Component to handle home route - shows landing page or dashboard based on auth
  const HomeRoute = () => {
    return isAuthenticated ? <HomePage /> : <LandingPage />;
  };

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomeRoute />} />
        <Route path="/login" element={<LoginScreen />} />
        
        {/* Donor Routes */}
        <Route path="/donor/dashboard" element={<DonorDashboard />} />
        <Route path="/donor/profile/:userId" element={<DonorProfilePage />} />
        <Route path="/donor/profile/complete" element={<ProfileCompletionForm />} />
        <Route path="/donor/alert/:requestId/:donorId" element={<DonorAlertScreen />} />
        <Route path="/donor/tracking/:requestId" element={<LiveTrackingScreen />} />
        
        {/* Recipient Routes */}
        <Route path="/recipient/request" element={<RecipientRequestScreen />} />
        <Route path="/recipient/dashboard" element={<RecipientDashboard />} />
        <Route path="/recipient/donors/:requestId" element={<DonorListScreen />} />
        
        {/* Catch all - redirect to home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
