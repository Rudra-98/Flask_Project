import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiHome,
  FiDroplet,
  FiHeart,
  FiClipboard,
  FiMessageSquare,
  FiMapPin,
  FiBell,
  FiLogOut,
  FiSettings,
  FiHelpCircle,
  FiPhone,
  FiChevronRight,
} from 'react-icons/fi';
import { useAuthStore } from '../stores';
import bloodLogo from '../assets/save_blood.webp';
import { RecipientRequestScreen } from './RecipientRequestScreen';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { logout, userName } = useAuthStore();
  const [activeMenu, setActiveMenu] = useState('Home');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const menuItems = [
    { icon: FiHome, label: 'Home', onClick: () => setActiveMenu('Home') },
    { icon: FiHeart, label: 'Request Blood', onClick: () => setActiveMenu('Request Blood') },
    { icon: FiDroplet, label: 'Become a Donor', onClick: () => navigate('/donor/dashboard') },
    { icon: FiClipboard, label: 'My Requests', onClick: () => setActiveMenu('My Requests') },
    { icon: FiMessageSquare, label: 'Donor Responses', onClick: () => setActiveMenu('Donor Responses') },
    { icon: FiMapPin, label: 'Saved Locations', onClick: () => setActiveMenu('Saved Locations') },
    { icon: FiBell, label: 'Notifications', onClick: () => setActiveMenu('Notifications'), badge: 3 },
    { icon: FiSettings, label: 'Settings', onClick: () => setActiveMenu('Settings') },
    { icon: FiHelpCircle, label: 'Help & Support', onClick: () => setActiveMenu('Help & Support') },
  ];

  const nearbyDonors = [
    { name: 'Rahul Sharma', blood: 'O+', distance: '2.1 km away', available: true },
    { name: 'Priya Patel', blood: 'O+', distance: '2.8 km away', available: true },
    { name: 'Amit Kumar', blood: 'O+', distance: '3.2 km away', available: true },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-screen z-30">
        {/* Logo */}
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🩸</span>
            <div>
              <div className="text-xl font-extrabold tracking-tight text-red-600">BloodMatch</div>
              <div className="text-xs text-gray-500">Connecting Donors. Saving Lives.</div>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeMenu === item.label;
              return (
                <button
                  key={item.label}
                  onClick={item.onClick}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg transition text-sm font-medium relative ${
                    isActive
                      ? 'bg-red-600 text-white'
                      : 'text-gray-600 hover:bg-red-50 hover:text-red-600'
                  }`}
                >
                  <Icon className="text-lg flex-shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.badge && (
                    <span className={`text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold ${
                      isActive ? 'bg-white text-red-600' : 'bg-red-600 text-white'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Be a Hero Card */}
        <div className="p-4 border-t border-gray-100">
          <div className="bg-red-50 rounded-xl p-4 text-center">
            <div className="text-3xl mb-2">❤️</div>
            <p className="font-bold text-gray-900 text-sm">Be a Hero</p>
            <p className="text-xs text-gray-500 mt-1 mb-3">Your one donation can save up to 3 lives.</p>
            <button
              onClick={() => navigate('/donor/dashboard')}
              className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition"
            >
              Become a Donor
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col ml-64">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              👋 {getGreeting()}, {userName || 'User'}!
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">Let's help someone today ❤️</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative p-2 hover:bg-gray-100 rounded-full transition">
              <FiBell className="text-xl text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full"></span>
            </button>
            <div className="relative">
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-2 hover:bg-gray-100 rounded-lg px-2 py-1 transition"
              >
                <div className="w-9 h-9 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {userName?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <span className="text-sm font-medium text-gray-700 hidden sm:block">{userName || 'User'}</span>
              </button>
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 z-50">
                  <div className="p-4 border-b border-gray-100">
                    <p className="text-sm font-semibold text-gray-900">{userName || 'User'}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition text-left text-sm"
                  >
                    <FiLogOut />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Main Scrollable Content */}
          <main className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">

              {/* Hero Banner */}
              <div className="bg-gradient-to-r from-red-50 via-rose-50 to-pink-50 rounded-2xl p-7 border border-red-100 flex items-center justify-between overflow-hidden relative">
                <div className="relative z-10">
                  <h1 className="text-3xl font-extrabold text-gray-900 mb-1">Every Drop Counts</h1>
                  <p className="text-red-600 font-medium mb-1">Find nearby blood donors in minutes.</p>
                  <p className="text-gray-500 text-sm mb-5">Connect donors with patients instantly.</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setActiveMenu('Request Blood')}
                      className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition inline-flex items-center gap-2 text-sm shadow"
                    >
                      🩸 Request Blood
                    </button>
                    <button
                      onClick={() => navigate('/donor/dashboard')}
                      className="px-5 py-2.5 bg-white hover:bg-gray-50 text-gray-700 rounded-lg font-semibold transition border border-gray-200 inline-flex items-center gap-2 text-sm shadow-sm"
                    >
                      👤 Become a Donor
                    </button>
                  </div>
                </div>
                <img src={bloodLogo} alt="Blood Donation" className="w-36 h-36 object-contain hidden md:block opacity-90" />
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { icon: '👥', label: 'Donors Nearby', value: '1,250', sub: 'Within 10 km', color: 'text-red-600', bg: 'bg-red-50' },
                  { icon: '📋', label: 'Active Requests', value: '85', sub: 'Needing help', color: 'text-amber-600', bg: 'bg-amber-50' },
                  { icon: '💚', label: 'Lives Helped', value: '670', sub: 'This month', color: 'text-green-600', bg: 'bg-green-50' },
                  { icon: '🏥', label: 'Hospitals', value: '24', sub: 'Connected', color: 'text-purple-600', bg: 'bg-purple-50' },
                ].map((stat) => (
                  <div key={stat.label} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className={`${stat.bg} rounded-lg p-2 text-xl`}>{stat.icon}</div>
                      <div>
                        <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
                        <p className={`text-2xl font-extrabold ${stat.color}`}>{stat.value}</p>
                        <p className="text-xs text-gray-400">{stat.sub}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-3">Quick Actions</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { icon: '🩸', label: 'Request Blood', desc: 'Create a new blood request', onClick: () => setActiveMenu('Request Blood') },
                    { icon: '❤️', label: 'Become a Donor', desc: 'Register as a blood donor', onClick: () => navigate('/donor/dashboard') },
                    { icon: '📋', label: 'My Requests', desc: 'View and manage your requests', onClick: () => setActiveMenu('My Requests') },
                    { icon: '📍', label: 'Find Donors', desc: 'Search nearby donors', onClick: () => setActiveMenu('Saved Locations') },
                  ].map((action) => (
                    <button
                      key={action.label}
                      onClick={action.onClick}
                      className="bg-white p-5 rounded-xl border border-gray-100 hover:border-red-200 hover:shadow-md transition text-left group shadow-sm"
                    >
                      <div className="text-2xl mb-3">{action.icon}</div>
                      <p className="font-semibold text-gray-900 text-sm mb-1">{action.label}</p>
                      <p className="text-xs text-gray-500">{action.desc}</p>
                      <div className="mt-3 text-red-500 group-hover:translate-x-1 transition-transform">
                        <FiChevronRight />
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Activity + Nearby Donors Map */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Activity */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="font-bold text-gray-900">Recent Activity</h2>
                    <button className="text-xs text-red-600 font-medium hover:underline">View all activity →</button>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {[
                      { emoji: '🩸', title: 'Blood request created', meta: 'O+ • Apollo Hospital, Delhi', status: 'Active', statusColor: 'bg-green-100 text-green-700', time: '2 hours ago' },
                      { emoji: '💬', title: 'Response received', meta: 'Rahul Sharma accepted your request', status: 'New', statusColor: 'bg-blue-100 text-blue-700', time: '3 hours ago' },
                      { emoji: '✅', title: 'Blood request fulfilled', meta: 'A+ • Fortis Hospital, Gurgaon', status: 'Completed', statusColor: 'bg-gray-100 text-gray-600', time: '1 day ago' },
                    ].map((activity, idx) => (
                      <div key={idx} className="px-5 py-4 flex items-start gap-4 hover:bg-gray-50 transition">
                        <div className="text-2xl mt-0.5">{activity.emoji}</div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-900 text-sm">{activity.title}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{activity.meta}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${activity.statusColor}`}>
                            {activity.status}
                          </span>
                          <p className="text-xs text-gray-400 mt-1">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Nearby Donors Map Placeholder */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="font-bold text-gray-900">Nearby Donors</h2>
                    <button className="text-xs text-red-600 font-medium hover:underline">View all</button>
                  </div>
                  <div className="relative bg-gray-100 h-48 flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-5xl mb-2">🗺️</div>
                        <p className="text-sm text-gray-600 font-medium">Interactive Map</p>
                        <p className="text-xs text-gray-400">Donors near your location</p>
                      </div>
                    </div>
                    {/* Map pin indicators */}
                    <div className="absolute top-8 left-16 w-6 h-6 bg-blue-500 rounded-full border-2 border-white shadow-md flex items-center justify-center text-xs text-white font-bold">●</div>
                    <div className="absolute top-12 right-20 w-5 h-5 bg-green-500 rounded-full border-2 border-white shadow-md"></div>
                    <div className="absolute bottom-12 left-24 w-5 h-5 bg-red-500 rounded-full border-2 border-white shadow-md"></div>
                    <div className="absolute bottom-8 right-12 w-5 h-5 bg-red-500 rounded-full border-2 border-white shadow-md"></div>
                    <div className="absolute top-16 left-1/2 w-5 h-5 bg-red-500 rounded-full border-2 border-white shadow-md"></div>
                  </div>
                  <div className="px-4 py-3 bg-gray-50 flex gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-blue-500 rounded-full inline-block"></span> You are here</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-green-500 rounded-full inline-block"></span> Available Donor</span>
                    <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-red-500 rounded-full inline-block"></span> Active Request</span>
                  </div>
                </div>
              </div>

            </div>
          </main>

          {/* Right Panel */}
          <div className="w-80 xl:w-96 bg-white border-l border-gray-100 flex flex-col overflow-hidden hidden lg:flex">
            {/* Request Blood Form */}
            <div className="border-b border-gray-100 px-5 py-4 flex items-center gap-2">
              <span className="text-red-600">🩸</span>
              <h3 className="text-base font-bold text-red-600">Request Blood</h3>
            </div>
            <div className="flex-1 overflow-y-auto">
              <div className="p-4">
                <RecipientRequestScreen onClose={() => {}} />
              </div>

              {/* Nearby Donors List */}
              <div className="border-t border-gray-100 px-5 py-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-gray-900 text-sm">Nearby Donors</h3>
                  <button className="text-xs text-red-600 font-medium hover:underline">View all</button>
                </div>
                <div className="space-y-3">
                  {nearbyDonors.map((donor) => (
                    <div key={donor.name} className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center text-sm font-bold text-gray-600 flex-shrink-0">
                        {donor.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900">{donor.name}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block"></span>
                          {donor.distance}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-xs bg-red-50 text-red-600 font-bold px-2 py-0.5 rounded-full border border-red-100">
                          {donor.blood}
                        </span>
                        <span className="text-xs bg-green-50 text-green-700 font-medium px-2 py-0.5 rounded-full border border-green-100">
                          Available
                        </span>
                        <button className="w-7 h-7 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center transition shadow-sm">
                          <FiPhone className="text-xs" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <button className="mt-4 w-full text-center text-xs text-gray-500 hover:text-red-600 transition flex items-center justify-center gap-1 font-medium">
                  View all donors <FiChevronRight className="text-xs" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
