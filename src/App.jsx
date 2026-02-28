import { Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import BuyerLogin from './pages/BuyerLogin';
import RetailerLogin from './pages/RetailerLogin';
import BuyerDashboard from './pages/BuyerDashboard';
import RetailerDashboard from './pages/RetailerDashboard';
import { AuthProvider } from './context/AuthContext';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/buyer/auth" element={<BuyerLogin />} />
          <Route path="/retailer/auth" element={<RetailerLogin />} />
          <Route path="/buyer" element={<BuyerDashboard />} />
          <Route path="/retailer" element={<RetailerDashboard />} />
        </Routes>
      </div>
    </AuthProvider>
  );
}

export default App;
