import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores';
import { FiLogOut, FiDroplet, FiMapPin } from 'react-icons/fi';

export const RecipientDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { logout, userName } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-blue-600">💧 Blood Recipient Dashboard</h1>
            {userName && <p className="text-sm text-gray-600 mt-1">Welcome back, {userName}! 👋</p>}
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
          >
            <FiLogOut /> Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* New Request Card */}
          <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
            <div className="flex items-center gap-4 mb-4">
              <FiDroplet className="text-5xl text-red-600" />
              <div>
                <h3 className="text-2xl font-semibold text-gray-800">New Blood Request</h3>
                <p className="text-gray-500">Find compatible donors quickly</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/recipient/request')}
              className="w-full mt-6 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition text-lg"
            >
              Create Request
            </button>
          </div>

          {/* My Requests Card */}
          <div className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition">
            <div className="flex items-center gap-4 mb-4">
              <FiMapPin className="text-5xl text-blue-600" />
              <div>
                <h3 className="text-2xl font-semibold text-gray-800">My Requests</h3>
                <p className="text-gray-500">View active requests and status</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/recipient/requests')}
              className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition text-lg"
            >
              View Requests
            </button>
          </div>
        </div>

        {/* Quick Start */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">How to Find Donors</h2>
          <div className="space-y-4">
            <div className="flex gap-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-md bg-blue-600 text-white font-bold">
                1
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Fill Request Details</h3>
                <p className="text-gray-600 text-sm">
                  Enter patient blood group, urgency, and hospital location
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-md bg-blue-600 text-white font-bold">
                2
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Browse Nearby Donors</h3>
                <p className="text-gray-600 text-sm">
                  See 15 nearest compatible donors sorted by distance and reliability
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-md bg-blue-600 text-white font-bold">
                3
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Notify Donors</h3>
                <p className="text-gray-600 text-sm">
                  Send WhatsApp notifications to donors with request details
                </p>
              </div>
            </div>
            <div className="flex gap-4 p-4 bg-blue-50 rounded-lg">
              <div className="flex-shrink-0 flex items-center justify-center h-10 w-10 rounded-md bg-blue-600 text-white font-bold">
                4
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Live Tracking</h3>
                <p className="text-gray-600 text-sm">
                  Track donor location in real-time after they accept the request
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
