import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores';
import { api } from '../api';
import { FiArrowLeft, FiAlertCircle, FiMapPin } from 'react-icons/fi';
import { LocationPicker } from './LocationPicker';
import { BLOOD_GROUPS } from '../config';
import { AppHeader } from './AppHeader';

export const ProfileCompletionForm: React.FC = () => {
  const navigate = useNavigate();
  const { userId } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);

  const [formData, setFormData] = useState({
    bloodGroup: '',
    dateOfBirth: '',
    gender: '',
    city: '',
    state: '',
    latitude: 28.6139,
    longitude: 77.2090,
    emergencyContactName: '',
    emergencyContactNumber: '',
    availableToDonate: 'yes',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLocationSelect = (lat: number, lon: number) => {
    setFormData((prev) => ({ ...prev, latitude: lat, longitude: lon }));
  };

  const handleSkip = () => {
    navigate('/donor/dashboard');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (currentStep === 1) {
      if (!formData.bloodGroup) {
        setError('Please select your blood group');
        return;
      }
      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      if (!formData.dateOfBirth || !formData.gender) {
        setError('Please fill in all required fields');
        return;
      }
      setCurrentStep(3);
      return;
    }

    if (currentStep === 3) {
      if (!formData.city || !formData.state) {
        setError('Please fill in all required fields');
        return;
      }
      setCurrentStep(4);
      return;
    }

    if (currentStep === 4) {
      if (!formData.emergencyContactName || !formData.emergencyContactNumber) {
        setError('Please fill in all required fields');
        return;
      }
      // Final step - submit all data
      setLoading(true);
      try {
        await api.patch(`/api/donors/${userId}/profile`, {
          blood_group: formData.bloodGroup,
          date_of_birth: formData.dateOfBirth,
          gender: formData.gender,
          city: formData.city,
          state: formData.state,
          latitude: formData.latitude,
          longitude: formData.longitude,
          emergency_contact_name: formData.emergencyContactName,
          emergency_contact_number: formData.emergencyContactNumber,
          available_to_donate: formData.availableToDonate === 'yes',
        });
        navigate('/donor/dashboard');
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to save profile. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setError('');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <AppHeader activeLabel="Become a Donor" />
      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Header */}
        <button
          onClick={() => navigate('/donor/dashboard')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8 font-semibold"
        >
          <FiArrowLeft /> Back to Dashboard
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {/* Progress Indicator */}
          <div className="mb-8">
            <div className="flex justify-between mb-4">
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="flex-1">
                  <div
                    className={`h-2 rounded-full mx-2 transition-all ${
                      step <= currentStep ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  ></div>
                  <p className="text-center text-xs text-gray-600 mt-2">Step {step}</p>
                </div>
              ))}
            </div>
            <p className="text-center text-sm text-gray-500">
              Step {currentStep} of 4 - Complete Your Profile ({Math.round((currentStep / 4) * 100)}% Complete)
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3">
              <FiAlertCircle className="text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Blood Group */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">Blood Group</h2>
                  <p className="text-gray-600 mb-6">
                    Select your blood group to help patients find compatible donors
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    Blood Group *
                  </label>
                  <div className="grid grid-cols-4 gap-3">
                    {BLOOD_GROUPS.map((bg) => (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => setFormData((prev) => ({ ...prev, bloodGroup: bg }))}
                        className={`py-3 px-3 rounded-lg font-semibold text-sm transition-all ${
                          formData.bloodGroup === bg
                            ? 'bg-red-600 text-white ring-2 ring-red-400'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Personal Information */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">Personal Information</h2>
                  <p className="text-gray-600 mb-6">
                    Help us get to know you better
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Gender *
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            )}

            {/* Step 3: Location Information */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">Location Information</h2>
                  <p className="text-gray-600 mb-6">
                    Help donors in your area find you quickly
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      City *
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="Enter your city"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={loading}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      State *
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleInputChange}
                      placeholder="Enter your state"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={loading}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <FiMapPin size={16} /> Select Your Current Location (Optional)
                  </label>
                  <LocationPicker onLocationSelect={handleLocationSelect} />
                  <p className="text-xs text-gray-500 mt-2">
                    Current coordinates: {formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}
                  </p>
                </div>
              </div>
            )}

            {/* Step 4: Emergency Contact & Availability */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">Emergency & Availability</h2>
                  <p className="text-gray-600 mb-6">
                    Final details to complete your profile
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Emergency Contact Name *
                  </label>
                  <input
                    type="text"
                    name="emergencyContactName"
                    value={formData.emergencyContactName}
                    onChange={handleInputChange}
                    placeholder="Name of emergency contact"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Emergency Contact Number *
                  </label>
                  <input
                    type="tel"
                    name="emergencyContactNumber"
                    value={formData.emergencyContactNumber}
                    onChange={handleInputChange}
                    placeholder="10-digit mobile number"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Available to Donate *
                  </label>
                  <select
                    name="availableToDonate"
                    value={formData.availableToDonate}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    disabled={loading}
                  >
                    <option value="yes">Yes, I'm available to donate</option>
                    <option value="no">No, I'm not available right now</option>
                  </select>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-3 pt-6 border-t border-gray-200">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={loading}
                  className="flex-1 py-2.5 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Previous
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSkip}
                  disabled={loading}
                  className="flex-1 py-2.5 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Skip for Now
                </button>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg transition"
              >
                {loading ? 'Saving...' : currentStep === 4 ? 'Complete Profile' : 'Next'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
