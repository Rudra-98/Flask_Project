import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import { FiMapPin, FiHeart, FiStar, FiBell } from 'react-icons/fi';
import { AppHeader } from './AppHeader';

interface Donor {
  id: string;
  name: string;
  blood_group: string;
  distance_km: number;
  reliability_score: number;
  times_accepted: number;
  times_showed_up: number;
  phone: string;
}

export const DonorListScreen: React.FC = () => {
  const { requestId } = useParams<{ requestId: string }>();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notifiedDonors, setNotifiedDonors] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchDonors();
  }, [requestId]);

  const fetchDonors = async () => {
    try {
      const response = await api.get(`/api/requests/${requestId}/donors`);
      setDonors(response.data.donors);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch donors');
    } finally {
      setLoading(false);
    }
  };

  const handleNotifyDonor = async (donorId: string) => {
    try {
      await api.post(`/api/requests/${requestId}/notify`, { donor_id: donorId });
      setNotifiedDonors((prev) => new Set([...prev, donorId]));
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to notify donor');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading compatible donors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <AppHeader activeLabel="My Requests" />
      <div className="max-w-4xl mx-auto p-4 pt-8">
        <h1 className="text-3xl font-bold text-blue-600 mb-2">Compatible Donors</h1>
        <p className="text-gray-600 mb-6">Select and notify donors in your area</p>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {donors.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <p className="text-gray-500 text-lg">No compatible donors found in your area</p>
          </div>
        ) : (
          <div className="space-y-4">
            {donors.map((donor, index) => (
              <div
                key={donor.id}
                className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition duration-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">#{index + 1} {donor.name}</h3>
                    <p className="text-sm text-gray-500">{donor.phone}</p>
                  </div>
                  <div className="text-right">
                    <div className="inline-block bg-red-100 text-red-600 px-3 py-1 rounded-full font-bold">
                      {donor.blood_group}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <FiMapPin className="text-blue-500" />
                    <div>
                      <p className="text-xs text-gray-500">Distance</p>
                      <p className="font-semibold">{donor.distance_km.toFixed(1)} km</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <FiStar className="text-yellow-500" />
                    <div>
                      <p className="text-xs text-gray-500">Reliability</p>
                      <p className="font-semibold">{(donor.reliability_score * 100).toFixed(0)}%</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <FiHeart className="text-red-500" />
                    <div>
                      <p className="text-xs text-gray-500">Accepted</p>
                      <p className="font-semibold">{donor.times_accepted}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <FiHeart className="text-green-500" />
                    <div>
                      <p className="text-xs text-gray-500">Showed Up</p>
                      <p className="font-semibold">{donor.times_showed_up}</p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleNotifyDonor(donor.id)}
                  disabled={notifiedDonors.has(donor.id)}
                  className={`w-full py-2 px-4 rounded-lg font-semibold transition duration-200 flex items-center justify-center gap-2 ${
                    notifiedDonors.has(donor.id)
                      ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white'
                  }`}
                >
                  <FiBell /> {notifiedDonors.has(donor.id) ? 'Notified' : 'Notify Donor'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
