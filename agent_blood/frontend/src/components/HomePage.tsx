import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiDroplet, FiHeart, FiLogOut } from 'react-icons/fi';
import { useAuthStore } from '../stores';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { logout, userName } = useAuthStore();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-red-600">🩸 BloodMatch</h1>
          <div className="space-x-4">
            <span className="text-gray-600 font-semibold">
              {userName ? `Welcome back, ${userName}!` : 'Welcome back!'}
            </span>
            <button
              onClick={handleLogout}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition font-semibold inline-flex items-center gap-2"
            >
              <FiLogOut size={18} /> Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-20 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Choose Your Role
          </h1>
          <p className="text-xl text-gray-600 mb-16 max-w-2xl mx-auto">
            Select whether you want to donate blood or request blood for someone in need
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Donor Card */}
            <div
              onClick={() => navigate('/donor/dashboard')}
              className="bg-white rounded-2xl shadow-2xl p-12 hover:shadow-3xl transition transform hover:scale-105 cursor-pointer"
            >
              <div className="text-6xl mb-6">🩸</div>
              <h2 className="text-3xl font-bold text-red-600 mb-4">Become a Donor</h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                Register as a blood donor and save lives. Get notified when patients near you need your blood type.
              </p>
              <button
                onClick={() => navigate('/donor/dashboard')}
                className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white rounded-lg transition font-bold text-lg inline-flex items-center gap-2 w-full justify-center"
              >
                <FiDroplet size={20} /> Donate Blood
              </button>
            </div>

            {/* Recipient Card */}
            <div
              onClick={() => navigate('/recipient/request')}
              className="bg-white rounded-2xl shadow-2xl p-12 hover:shadow-3xl transition transform hover:scale-105 cursor-pointer"
            >
              <div className="text-6xl mb-6">💙</div>
              <h2 className="text-3xl font-bold text-blue-600 mb-4">Request Blood</h2>
              <p className="text-gray-600 mb-8 leading-relaxed">
                Need blood for yourself or a patient? Create a request and find compatible donors instantly.
              </p>
              <button
                onClick={() => navigate('/recipient/request')}
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition font-bold text-lg inline-flex items-center gap-2 w-full justify-center"
              >
                <FiHeart size={20} /> Request Blood
              </button>
            </div>
          </div>

          {/* Info Section */}
          <div className="mt-20 bg-gradient-to-r from-red-50 to-blue-50 rounded-xl p-8 border-2 border-gray-200">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">🔐 Your Data is Safe</h3>
            <p className="text-gray-600">
              We use industry-standard encryption to protect your personal information. Your data is never shared without your consent.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
