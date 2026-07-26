import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPhone, FiChevronRight } from 'react-icons/fi';
import bloodLogo from '../assets/save_blood.webp';
import { RecipientRequestScreen } from './RecipientRequestScreen';
import { AppHeader } from './AppHeader';

/* ─── Static data ─────────────────────────────────────────── */

const STATS = [
  { icon: '👥', label: 'Donors Nearby',   value: '1,250', sub: 'Within 10 km',  color: 'text-red-600',    bg: 'bg-red-50'    },
  { icon: '📋', label: 'Active Requests', value: '85',    sub: 'Needing help',  color: 'text-amber-600',  bg: 'bg-amber-50'  },
  { icon: '💚', label: 'Lives Helped',    value: '670',   sub: 'This month',    color: 'text-green-600',  bg: 'bg-green-50'  },
  { icon: '🏥', label: 'Hospitals',       value: '24',    sub: 'Connected',     color: 'text-purple-600', bg: 'bg-purple-50' },
];

const QUICK_ACTIONS = [
  { icon: '🩸', label: 'Request Blood',    desc: 'Create a new blood request',       path: '/recipient/request'  },
  { icon: '❤️', label: 'Become a Donor',  desc: 'Register as a blood donor',        path: '/donor/dashboard'    },
  { icon: '📋', label: 'My Requests',      desc: 'View and manage your requests',    path: '/recipient/dashboard'},
  { icon: '📍', label: 'Find Donors',      desc: 'Search nearby donors',             path: '/recipient/dashboard'},
];

const ACTIVITIES = [
  { emoji: '🩸', title: 'Blood request created',   meta: 'O+ • Apollo Hospital, Delhi',          status: 'Active',    statusColor: 'bg-green-100 text-green-700', time: '2 hours ago' },
  { emoji: '💬', title: 'Response received',        meta: 'Rahul Sharma accepted your request',   status: 'New',       statusColor: 'bg-blue-100 text-blue-700',   time: '3 hours ago' },
  { emoji: '✅', title: 'Blood request fulfilled',  meta: 'A+ • Fortis Hospital, Gurgaon',        status: 'Completed', statusColor: 'bg-gray-100 text-gray-600',   time: '1 day ago'   },
];

const NEARBY_DONORS = [
  { name: 'Rahul Sharma', blood: 'O+', distance: '2.1 km away' },
  { name: 'Priya Patel',  blood: 'O+', distance: '2.8 km away' },
  { name: 'Amit Kumar',   blood: 'O+', distance: '3.2 km away' },
];

/* ─── Component ───────────────────────────────────────────── */
export const HomePage: React.FC = () => {
  const navigate = useNavigate();

  /* ── render ── */
  return (
    <div className="flex flex-col h-screen bg-[#f8fafc] overflow-hidden">

      {/* ════════════════════════════════════
          TOP NAVIGATION BAR
      ════════════════════════════════════ */}
      <AppHeader activeLabel="Home" />

      {/* ── Content row (main + right panel) ── */}
      <div className="flex-1 flex overflow-hidden">

      {/* ── Main scrollable ── */}
      <main className="flex-1 overflow-y-auto p-5 space-y-5">

            {/* Hero Banner */}
            <div className="bg-gradient-to-r from-red-50 via-rose-50 to-pink-50 rounded-2xl px-7 py-6 border border-red-100 flex items-center justify-between gap-4 overflow-hidden">
              <div>
                <h2 className="text-2xl font-extrabold text-gray-900 mb-1">Every Drop Counts</h2>
                <p className="text-red-600 font-semibold text-sm">Find nearby blood donors in minutes.</p>
                <p className="text-gray-500 text-[13px] mb-5">Connect donors with patients instantly.</p>
                <div className="flex gap-3 flex-wrap">
                  <button
                    onClick={() => navigate('/recipient/request')}
                    className="h-10 px-5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm transition inline-flex items-center gap-2 shadow-sm"
                  >
                    🩸 Request Blood
                  </button>
                  <button
                    onClick={() => navigate('/donor/dashboard')}
                    className="h-10 px-5 bg-white hover:bg-gray-50 text-gray-700 rounded-lg font-semibold text-sm transition border border-gray-200 inline-flex items-center gap-2 shadow-sm"
                  >
                    👤 Become a Donor
                  </button>
                </div>
              </div>
              <img
                src={bloodLogo}
                alt="Blood Donation"
                className="w-28 h-28 xl:w-32 xl:h-32 object-contain hidden md:block mix-blend-multiply flex-shrink-0"
              />
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              {STATS.map((s) => (
                <div key={s.label} className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm flex items-center gap-3">
                  <div className={`${s.bg} w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0`}>
                    {s.icon}
                  </div>
                  <div>
                    <p className="text-[11px] text-gray-500 font-medium leading-none">{s.label}</p>
                    <p className={`text-xl font-extrabold leading-tight mt-0.5 ${s.color}`}>{s.value}</p>
                    <p className="text-[11px] text-gray-400">{s.sub}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <section>
              <h2 className="text-[13px] font-bold text-gray-700 uppercase tracking-wide mb-3">Quick Actions</h2>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                {QUICK_ACTIONS.map((a) => (
                  <button
                    key={a.label}
                    onClick={() => navigate(a.path)}
                    className="bg-white p-4 rounded-xl border border-gray-100 hover:border-red-200 hover:shadow-md transition text-left group shadow-sm"
                  >
                    <div className="text-2xl mb-2.5">{a.icon}</div>
                    <p className="font-semibold text-gray-900 text-[13px] mb-0.5">{a.label}</p>
                    <p className="text-[11px] text-gray-500 leading-snug">{a.desc}</p>
                    <div className="mt-3 text-red-500 group-hover:translate-x-1 transition-transform inline-block">
                      <FiChevronRight className="text-[13px]" />
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Recent Activity + Map */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 pb-4">

              {/* Recent Activity */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                  <h2 className="text-[13px] font-bold text-gray-900">Recent Activity</h2>
                  <button className="text-[11px] text-red-600 font-semibold hover:underline">View all →</button>
                </div>
                <div className="divide-y divide-gray-50">
                  {ACTIVITIES.map((a, i) => (
                    <div key={i} className="px-5 py-3.5 flex items-start gap-3 hover:bg-gray-50 transition cursor-pointer">
                      <span className="text-lg mt-0.5 flex-shrink-0">{a.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-gray-900 leading-tight">{a.title}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5">{a.meta}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${a.statusColor}`}>{a.status}</span>
                        <p className="text-[11px] text-gray-400 mt-1">{a.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Nearby Donors Map */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
                  <h2 className="text-[13px] font-bold text-gray-900">Nearby Donors</h2>
                  <button onClick={() => navigate('/recipient/dashboard')} className="text-[11px] text-red-600 font-semibold hover:underline">View all</button>
                </div>
                <div className="relative h-44 bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center select-none">
                  <div className="text-center">
                    <div className="text-4xl mb-1">🗺️</div>
                    <p className="text-[13px] text-gray-600 font-medium">Interactive Map</p>
                    <p className="text-[11px] text-gray-400">Donors near your location</p>
                  </div>
                  {/* Decorative map pins */}
                  <span className="absolute top-8  left-16  w-5 h-5 bg-blue-500  rounded-full border-2 border-white shadow-md block" />
                  <span className="absolute top-10  right-20 w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-md block" />
                  <span className="absolute bottom-10 left-24 w-4 h-4 bg-red-500   rounded-full border-2 border-white shadow-md block" />
                  <span className="absolute bottom-8 right-10 w-4 h-4 bg-red-500   rounded-full border-2 border-white shadow-md block" />
                  <span className="absolute top-14 left-1/2  w-4 h-4 bg-red-500   rounded-full border-2 border-white shadow-md block" />
                </div>
                <div className="px-5 py-2.5 bg-gray-50 flex gap-4 text-[11px] text-gray-500">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-blue-500  rounded-full inline-block" /> You are here</span>
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-green-500 rounded-full inline-block" /> Available Donor</span>
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 bg-red-500   rounded-full inline-block" /> Active Request</span>
                </div>
              </div>
            </div>
          </main>

          {/* ════════════════════════════════════
              RIGHT PANEL
          ════════════════════════════════════ */}
          <aside className="hidden lg:flex w-72 xl:w-80 flex-col bg-white border-l border-gray-100 flex-shrink-0 shadow-sm">

            {/* Request Blood header */}
            <div className="h-14 px-5 border-b border-gray-100 flex items-center gap-2 flex-shrink-0">
              <span className="text-base">🩸</span>
              <h3 className="text-[14px] font-bold text-red-600">Request Blood</h3>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto">
              <div className="px-4 py-4">
                <RecipientRequestScreen onClose={() => {}} />
              </div>

              {/* Nearby Donors list */}
              <div className="border-t border-gray-100 px-5 pb-6 pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[13px] font-bold text-gray-900">Nearby Donors</h3>
                  <button onClick={() => navigate('/recipient/dashboard')} className="text-[11px] text-red-600 font-semibold hover:underline">View all</button>
                </div>

                <div className="space-y-3">
                  {NEARBY_DONORS.map((d) => (
                    <div key={d.name} className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-sm font-bold text-gray-600 flex-shrink-0">
                        {d.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-gray-900 leading-tight">{d.name}</p>
                        <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block" />
                          {d.distance}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span className="text-[10px] bg-red-50 text-red-600 font-bold px-2 py-0.5 rounded-full border border-red-100">{d.blood}</span>
                        <span className="text-[10px] bg-green-50 text-green-700 font-medium px-2 py-0.5 rounded-full border border-green-100">Available</span>
                        <button className="w-7 h-7 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center transition shadow-sm flex-shrink-0">
                          <FiPhone className="text-[11px]" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => navigate('/recipient/dashboard')}
                  className="mt-4 w-full text-center text-[11px] text-gray-500 hover:text-red-600 transition flex items-center justify-center gap-1 font-medium"
                >
                  View all donors <FiChevronRight className="text-[11px]" />
                </button>
              </div>
            </div>
          </aside>

      </div>{/* end content row */}
    </div>
  );
};

