import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores';
import api from '../api';

import { BLOOD_GROUPS, URGENCY_LEVELS } from '../config';
import { EnhancedLocationSelector } from './EnhancedLocationSelector';
import { FiMapPin, FiDroplet, FiAlertTriangle } from 'react-icons/fi';
import { AppHeader } from './AppHeader';

interface RecipientRequestScreenProps {
  onClose?: () => void;
}

export const RecipientRequestScreen: React.FC<RecipientRequestScreenProps> = ({ onClose }) => {
  const navigate = useNavigate();
  const { userId } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    hospital_name: '',
    blood_group_needed: 'O+',
    latitude: 28.6139,
    longitude: 77.2090,
    urgency: 'urgent',
    radius_km: 5,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLocationSelect = (lat: number, lon: number, address?: string) => {
    setFormData((prev) => ({ ...prev, latitude: lat, longitude: lon }));
  };

  const validatePhone = (phone: string): boolean => {
    // Remove all non-digit characters and check if at least 10 digits
    const digitsOnly = phone.replace(/\D/g, '');
    return digitsOnly.length >= 10;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validate form
    if (!formData.name.trim()) {
      setError('Patient name is required');
      return;
    }
    if (!formData.phone.trim()) {
      setError('Phone number is required');
      return;
    }
    if (!validatePhone(formData.phone)) {
      setError('Phone number must contain at least 10 digits');
      return;
    }
    if (!formData.hospital_name.trim()) {
      setError('Hospital name is required');
      return;
    }
    
    setLoading(true);

    try {
      // Step 1: Create the blood request
      const requestResponse = await api.post(`/api/requests/${userId}/create`, {
        blood_group_needed: formData.blood_group_needed,
        latitude: formData.latitude,
        longitude: formData.longitude,
        hospital_name: formData.hospital_name,
        urgency: formData.urgency,
        radius_km: formData.radius_km,
      });

      // Close panel if used as panel, otherwise navigate
      if (onClose) {
        onClose();
      }
      
      // Navigate to donor list
      navigate(`/recipient/donors/${requestResponse.data.id}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create request');
    } finally {
      setLoading(false);
    }
  };

  const urgencyColors = {
    critical: 'bg-red-100 border-red-300',
    urgent: 'bg-orange-100 border-orange-300',
    planned: 'bg-blue-100 border-blue-300',
  };

  // Compact form for use as a panel
  if (onClose) {
    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Patient Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
              placeholder="Patient name"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Contact Phone *</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
              placeholder="+91 XXXXXXXXXX"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Hospital Name *</label>
            <input
              type="text"
              name="hospital_name"
              value={formData.hospital_name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
              placeholder="Hospital name"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Blood Group *</label>
              <select
                name="blood_group_needed"
                value={formData.blood_group_needed}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
              >
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>{bg}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Urgency</label>
              <select
                name="urgency"
                value={formData.urgency}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
              >
                {URGENCY_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Search Radius (km)</label>
            <input
              type="number"
              name="radius_km"
              value={formData.radius_km}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-sm"
              min="1"
              max="50"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Select Location *</label>
            <EnhancedLocationSelector
              onLocationSelect={handleLocationSelect}
              initialLocation={{
                address: 'Delhi, India',
                latitude: formData.latitude,
                longitude: formData.longitude,
              }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition disabled:opacity-50 text-sm"
        >
          {loading ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>
    );
  }

  // Full page version
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <AppHeader activeLabel="Request Blood" />
      <div className="max-w-2xl mx-auto p-4 pt-8">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-blue-600 mb-2 flex items-center gap-2">
            <FiDroplet className="text-4xl" /> Blood Request
          </h1>
          <p className="text-gray-600 mb-6">Request blood for a patient in need</p>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Patient Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Patient Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Patient name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="+91 XXXXXXXXXX"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hospital Name</label>
                <input
                  type="text"
                  name="hospital_name"
                  value={formData.hospital_name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Hospital name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Blood Group Needed</label>
                <select
                  name="blood_group_needed"
                  value={formData.blood_group_needed}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <FiAlertTriangle /> Urgency Level
                </label>
                <select
                  name="urgency"
                  value={formData.urgency}
                  onChange={handleInputChange}
                  className={`w-full px-4 py-2 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${urgencyColors[formData.urgency as keyof typeof urgencyColors]}`}
                  required
                >
                  {URGENCY_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Search Radius (km)</label>
                <input
                  type="number"
                  name="radius_km"
                  value={formData.radius_km}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1"
                  max="50"
                  required
                />
              </div>
            </div>

            {/* Enhanced Location Selector */}
            <EnhancedLocationSelector
              onLocationSelect={handleLocationSelect}
              initialLocation={{
                address: 'Delhi, India',
                latitude: formData.latitude,
                longitude: formData.longitude,
              }}
            />

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition duration-200 disabled:opacity-50"
            >
              {loading ? 'Creating Request...' : 'Find Donors'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
