import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores';
import { ProfileCompletionCard } from './ProfileCompletionCard';
import { FiLogOut, FiUser } from 'react-icons/fi';

export const DonorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { logout, userId } = useAuthStore();
  const [showProfileCompletion, setShowProfileCompletion] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleStartProfileCompletion = () => {
    navigate('/donor/profile/complete');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-red-600">🩸 Blood Donor Dashboard</h1>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
          >
            <FiLogOut /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Profile Completion Card */}
        {showProfileCompletion && (
          <ProfileCompletionCard
            completionPercentage={25}
            onStartCompletion={handleStartProfileCompletion}
            onDismiss={() => setShowProfileCompletion(false)}
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Profile Card */}
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center gap-4 mb-4">
              <FiUser className="text-4xl text-red-600" />
              <div>
                <h3 className="text-lg font-semibold text-gray-800">My Profile</h3>
                <p className="text-sm text-gray-500">View your donor profile</p>
              </div>
            </div>
            <button
              onClick={() => navigate(`/donor/profile/${userId}`)}
              className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg transition"
            >
              View Profile
            </button>
          </div>

          {/* Availability Card */}
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center gap-4 mb-4">
              <div className="text-4xl">🔔</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Availability</h3>
                <p className="text-sm text-gray-500">Toggle your availability</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/donor/settings')}
              className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition"
            >
              Update Status
            </button>
          </div>

          {/* Donations Card */}
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center gap-4 mb-4">
              <div className="text-4xl">❤️</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800">Donations</h3>
                <p className="text-sm text-gray-500">Track your donations</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/donor/history')}
              className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg transition"
            >
              View History
            </button>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex gap-4">
              <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-md bg-red-600 text-white font-bold">
                1
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Stay Available</h3>
                <p className="text-gray-600 text-sm mt-1">
                  Keep your profile available so we can contact you
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-md bg-red-600 text-white font-bold">
                2
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Get Notified</h3>
                <p className="text-gray-600 text-sm mt-1">
                  Receive WhatsApp alerts when someone needs your blood
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-md bg-red-600 text-white font-bold">
                3
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Save Lives</h3>
                <p className="text-gray-600 text-sm mt-1">
                  Donate blood and help patients in need
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
