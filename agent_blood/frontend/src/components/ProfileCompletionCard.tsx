import React, { useState } from 'react';
import { FiX, FiCheckCircle, FiArrowRight } from 'react-icons/fi';

interface ProfileCompletionCardProps {
  completionPercentage?: number;
  onStartCompletion: () => void;
  onDismiss: () => void;
}

export const ProfileCompletionCard: React.FC<ProfileCompletionCardProps> = ({
  completionPercentage = 25,
  onStartCompletion,
  onDismiss,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);

  const handleDismiss = () => {
    setIsDismissed(true);
    onDismiss();
  };

  if (isDismissed) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-600 rounded-lg p-6 mb-8 relative">
      <button
        onClick={handleDismiss}
        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
      >
        <FiX size={20} />
      </button>

      <div className="pr-8">
        <div className="flex items-start gap-4">
          <div className="text-3xl mt-1">📝</div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-800 mb-2">
              Complete Your Profile
            </h3>
            <p className="text-gray-600 mb-4">
              You're {completionPercentage}% done! Complete your profile to help us match you with blood requests faster.
            </p>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="w-full bg-gray-300 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${completionPercentage}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">{completionPercentage}% Complete</p>
            </div>

            {/* What will be collected */}
            <div className="mb-4">
              <p className="text-sm font-semibold text-gray-700 mb-2">We'll collect:</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FiCheckCircle size={16} className="text-green-500" />
                  Blood Group
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FiCheckCircle size={16} className="text-green-500" />
                  Date of Birth
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FiCheckCircle size={16} className="text-green-500" />
                  Gender
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FiCheckCircle size={16} className="text-green-500" />
                  City & State
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FiCheckCircle size={16} className="text-green-500" />
                  Current Location
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FiCheckCircle size={16} className="text-green-500" />
                  Emergency Contact
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FiCheckCircle size={16} className="text-green-500" />
                  Availability
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex gap-3">
              <button
                onClick={onStartCompletion}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition"
              >
                Complete Now <FiArrowRight size={18} />
              </button>
              <button
                onClick={handleDismiss}
                className="px-6 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-lg transition"
              >
                Skip for Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
