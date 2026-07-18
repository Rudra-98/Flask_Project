import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiDroplet, FiHeart, FiMapPin, FiZap, FiMessageCircle, FiArrowRight, FiUser } from 'react-icons/fi';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-blue-50">
      {/* Navigation */}
      <nav className="bg-white shadow sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-red-600">🩸 BloodMatch</h1>
          <button
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-red-600 transition font-semibold"
          >
            <FiUser className="text-xl" />
            Login
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
            Connect Donors with <span className="text-red-600">Recipients</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Real-time blood donation matching platform connecting donors and patients in need. Save lives through smart, instant connections.
          </p>
          <button
            onClick={() => navigate('/login')}
            className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white rounded-lg transition font-bold text-lg inline-flex items-center gap-3 shadow-lg hover:shadow-xl"
          >
            Get Started <FiArrowRight size={20} />
          </button>
        </div>

        {/* Key Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 my-20">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center hover:shadow-2xl transition transform hover:-translate-y-1">
            <div className="text-5xl mb-4 inline-block p-4 bg-red-100 rounded-full">
              <FiMapPin className="text-red-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Smart Matching</h3>
            <p className="text-gray-600 leading-relaxed">
              Find compatible donors based on blood group and proximity using advanced algorithms
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8 text-center hover:shadow-2xl transition transform hover:-translate-y-1">
            <div className="text-5xl mb-4 inline-block p-4 bg-blue-100 rounded-full">
              <FiZap className="text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Real-time Updates</h3>
            <p className="text-gray-600 leading-relaxed">
              Get instant notifications and live tracking of donors heading to the hospital
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-8 text-center hover:shadow-2xl transition transform hover:-translate-y-1">
            <div className="text-5xl mb-4 inline-block p-4 bg-green-100 rounded-full">
              <FiMessageCircle className="text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-3">Direct Communication</h3>
            <p className="text-gray-600 leading-relaxed">
              Connect directly with donors and recipients through instant messaging
            </p>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white rounded-xl shadow-xl p-12 my-20">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">How It Works</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            {/* For Donors */}
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-red-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">1</div>
                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-2">Sign Up as Donor</h4>
                  <p className="text-gray-600">Create your profile with your blood type and location</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-red-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">2</div>
                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-2">Get Notified</h4>
                  <p className="text-gray-600">Receive alerts when patients near you need your blood type</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-red-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">3</div>
                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-2">Save Lives</h4>
                  <p className="text-gray-600">Connect with recipients and donate blood to save lives</p>
                </div>
              </div>
            </div>

            {/* For Recipients */}
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">1</div>
                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-2">Create Request</h4>
                  <p className="text-gray-600">Post a blood request with urgency level and location</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">2</div>
                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-2">Find Donors</h4>
                  <p className="text-gray-600">Get matched with available donors in your area instantly</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0">3</div>
                <div>
                  <h4 className="text-xl font-bold text-gray-800 mb-2">Track Donors</h4>
                  <p className="text-gray-600">Track donor location in real-time until they arrive</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-gradient-to-r from-red-600 to-red-700 rounded-xl shadow-xl p-12 my-20 text-white">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold mb-2">1000+</div>
              <p className="text-red-100">Active Donors</p>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">500+</div>
              <p className="text-red-100">Lives Saved</p>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">15</div>
              <p className="text-red-100">Cities</p>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <p className="text-red-100">Support</p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mb-20">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">Ready to Make a Difference?</h2>
          <p className="text-xl text-gray-600 mb-8">Join thousands of donors saving lives every day</p>
          <button
            onClick={() => navigate('/login')}
            className="px-10 py-5 bg-red-600 hover:bg-red-700 text-white rounded-lg transition font-bold text-lg inline-flex items-center gap-3 shadow-lg hover:shadow-xl"
          >
            Sign Up Now <FiArrowRight size={22} />
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="text-white font-bold mb-4">BloodMatch</h4>
              <p className="text-sm">Connecting donors with recipients to save lives</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">About</a></li>
                <li><a href="#" className="hover:text-white">FAQ</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Privacy</a></li>
                <li><a href="#" className="hover:text-white">Terms</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Follow Us</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Twitter</a></li>
                <li><a href="#" className="hover:text-white">Facebook</a></li>
                <li><a href="#" className="hover:text-white">Instagram</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2024 BloodMatch. All rights reserved. Saving lives through technology.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
