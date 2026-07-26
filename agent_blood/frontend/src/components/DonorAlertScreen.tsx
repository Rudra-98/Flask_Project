import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { FiPhone, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { AppHeader } from './AppHeader';

interface RequestDetails {
  id: string;
  hospital_name: string;
  blood_group_needed: string;
  urgency: string;
  recipient_phone: string;
}

export const DonorAlertScreen: React.FC = () => {
  const { requestId, donorId } = useParams<{ requestId: string; donorId: string }>();
  const navigate = useNavigate();
  const [request, setRequest] = useState<RequestDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [status, setStatus] = useState<'pending' | 'accepted' | 'declined'>('pending');

  useEffect(() => {
    fetchRequestDetails();
  }, [requestId]);

  const fetchRequestDetails = async () => {
    try {
      const response = await api.get(`/api/requests/${requestId}`);
      setRequest(response.data);
    } catch (err: any) {
      setError('Failed to load request details');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async () => {
    setActionLoading(true);
    try {
      await api.post(`/api/donors/${donorId}/accept/${requestId}`);
      setStatus('accepted');
      setTimeout(() => {
        navigate(`/donor/tracking/${requestId}`);
      }, 1500);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to accept request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDecline = async () => {
    setActionLoading(true);
    try {
      await api.post(`/api/donors/${donorId}/decline/${requestId}`);
      setStatus('declined');
      setTimeout(() => {
        navigate('/donor/dashboard');
      }, 1500);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to decline request');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading request...</p>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50">
        <div className="text-center">{error || 'Request not found'}</div>
      </div>
    );
  }

  const urgencyColors = {
    critical: { bg: 'bg-red-600', text: 'text-white', badge: 'bg-red-100 text-red-600' },
    urgent: { bg: 'bg-orange-600', text: 'text-white', badge: 'bg-orange-100 text-orange-600' },
    planned: { bg: 'bg-blue-600', text: 'text-white', badge: 'bg-blue-100 text-blue-600' },
  };

  const urgency = request.urgency as keyof typeof urgencyColors;
  const colors = urgencyColors[urgency];

  return (
    <div className={`min-h-screen ${colors.bg} ${colors.text}`}>
      <AppHeader activeLabel="Become a Donor" />
      <div className="max-w-md w-full mx-auto p-4 min-h-[calc(100vh-73px)] flex items-center justify-center">
        {status === 'pending' && (
          <div className="bg-white rounded-lg shadow-2xl overflow-hidden">
            {/* Header */}
            <div className={`${colors.bg} ${colors.text} p-6 text-center`}>
              <div className="text-6xl mb-2">🅾️</div>
              <h1 className="text-2xl font-bold">Blood Request Alert</h1>
              <p className={`text-sm mt-2 px-3 py-1 rounded-full inline-block ${colors.badge}`}>
                {urgency.toUpperCase()}
              </p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              <div>
                <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Hospital</p>
                <p className="text-xl font-bold text-gray-800">{request.hospital_name}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-red-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Blood Group</p>
                  <p className="text-2xl font-bold text-red-600">{request.blood_group_needed}</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Contact</p>
                  <p className="text-sm font-semibold text-gray-800 flex items-center gap-1">
                    <FiPhone className="text-blue-600" /> {request.recipient_phone}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-4">
                <button
                  onClick={handleAccept}
                  disabled={actionLoading}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <FiCheckCircle className="text-lg" /> Accept Request
                </button>

                <button
                  onClick={handleDecline}
                  disabled={actionLoading}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <FiXCircle className="text-lg" /> Decline Request
                </button>
              </div>
            </div>
          </div>
        )}

        {status === 'accepted' && (
          <div className="bg-white rounded-lg shadow-2xl p-8 text-center">
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-bold text-green-600 mb-2">Thank You!</h2>
            <p className="text-gray-600 mb-6">Your donation could save a life. Please proceed to the hospital.</p>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Redirecting to navigation...</p>
            </div>
          </div>
        )}

        {status === 'declined' && (
          <div className="bg-white rounded-lg shadow-2xl p-8 text-center">
            <div className="text-6xl mb-4">👋</div>
            <h2 className="text-2xl font-bold text-gray-600 mb-2">Request Declined</h2>
            <p className="text-gray-600">Your response has been recorded. Redirecting...</p>
          </div>
        )}
      </div>
    </div>
  );
};
