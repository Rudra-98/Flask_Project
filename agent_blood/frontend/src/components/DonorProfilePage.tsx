import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuthStore } from '../stores';
import { api } from '../api';
import {
  FiUser, FiEdit2, FiMapPin, FiPhone, FiMail,
  FiCalendar, FiDroplet, FiShield, FiHeart,
  FiChevronRight, FiCamera, FiTrash2, FiSave
} from 'react-icons/fi';
import { AppHeader } from './AppHeader';

interface DonorProfile {
  user_id: string;
  name: string;
  email: string;
  phone: string;
  blood_group: string | null;
  city: string | null;
  state: string | null;
  date_of_birth: string | null;
  gender: string | null;
  emergency_contact_name: string | null;
  emergency_contact_number: string | null;
  is_available: boolean;
  available_to_donate: boolean | null;
  last_donated: string | null;
  total_donations: number;
  times_accepted: number;
  times_showed_up: number;
  reliability_score: number;
  created_at: string;
}

const addDays = (dateStr: string, days: number): string => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatDate = (dateStr: string | null): string => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const calcAge = (dob: string | null): string => {
  if (!dob) return '—';
  const birth = new Date(dob);
  const now = new Date();
  const age = now.getFullYear() - birth.getFullYear();
  return `${age} yrs`;
};

export const DonorProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { userId: paramUserId } = useParams<{ userId: string }>();
  const { logout, userId: authUserId } = useAuthStore();
  const [profile, setProfile] = useState<DonorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [availability, setAvailability] = useState(true);
  const [privacySettings, setPrivacySettings] = useState({
    showPhone: true,
    shareLocation: true,
    emailNotifications: true,
    smsNotifications: true,
  });

  const userId = paramUserId || authUserId;

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userId) return;
      try {
        setLoading(true);
        const res = await api.get(`/api/donors/profile/${userId}`);
        setProfile(res.data);
        setAvailability(res.data.is_available ?? true);
      } catch (err: any) {
        setError(err.response?.data?.detail || 'Failed to load profile');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [userId]);

  const handleAvailabilityToggle = async () => {
    if (!userId) return;
    const newVal = !availability;
    try {
      await api.patch(`/api/donors/${userId}/availability`, { is_available: newVal });
      setAvailability(newVal);
    } catch {
      // revert on error
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const completionFields = profile
    ? [
        !!profile.blood_group,
        !!profile.date_of_birth,
        !!profile.gender,
        !!profile.city,
        !!profile.state,
        !!profile.emergency_contact_name,
        !!profile.emergency_contact_number,
        profile.available_to_donate !== null && profile.available_to_donate !== undefined,
      ]
    : [];
  const completionPct = completionFields.length
    ? Math.round((completionFields.filter(Boolean).length / completionFields.length) * 100)
    : 0;
  const canManageAvailability = Boolean(profile?.blood_group && profile?.city);

  const eligibleDate = profile?.last_donated ? addDays(profile.last_donated, 90) : '—';

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AppHeader activeLabel="Become a Donor" />
        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-gray-50">
        <AppHeader activeLabel="Become a Donor" />
        <div className="flex items-center justify-center py-24">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error || 'Profile not found'}</p>
            <button
              onClick={() => navigate('/donor/dashboard')}
              className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AppHeader activeLabel="Become a Donor" />

      <div className="max-w-7xl mx-auto px-6 py-6">
          {/* Breadcrumb + Edit */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <button onClick={() => navigate('/donor/dashboard')} className="hover:text-red-600">Dashboard</button>
              <FiChevronRight className="text-gray-400" />
              <span className="text-gray-800 font-medium">My Profile</span>
            </div>
            <button
              onClick={() => navigate('/donor/profile/complete')}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm transition"
            >
              <FiEdit2 /> Edit Profile
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[2fr,1fr] gap-5 mb-5">
            <div className="bg-white rounded-xl shadow-sm p-5">
              <div className="flex items-center justify-between gap-4 mb-3">
                <div>
                  <p className="text-sm font-semibold text-gray-800">Profile Completion</p>
                  <p className="text-2xl font-bold text-red-600">{completionPct}% Complete</p>
                </div>
                <button
                  onClick={() => navigate('/donor/profile/complete')}
                  className="text-sm bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
                >
                  Complete Profile
                </button>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5 mb-3">
                <div
                  className="bg-red-500 h-2.5 rounded-full transition-all"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                {[
                  { label: 'Phone Number', done: !!profile.phone },
                  { label: 'Blood Group', done: !!profile.blood_group },
                  { label: 'Address', done: !!profile.city },
                  { label: 'Emergency Contact', done: !!profile.emergency_contact_name },
                  { label: 'Date of Birth', done: !!profile.date_of_birth },
                ].map((f) => (
                  <div key={f.label} className="flex items-center gap-2 text-xs text-gray-600">
                    <span className={f.done ? 'text-green-500' : 'text-gray-300'}>●</span>
                    {f.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-5">
              <p className="text-sm font-semibold text-gray-800 mb-1">Need Help?</p>
              <p className="text-sm text-gray-500 mb-4">We're here to help you complete your donor profile.</p>
              <button className="text-sm border border-red-400 text-red-600 px-4 py-2 rounded-lg hover:bg-red-50 transition">
                Contact Support
              </button>
            </div>
          </div>

          {/* Profile Header Card */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-5">
            <div className="flex items-start gap-6">
              {/* Avatar */}
              <div className="relative shrink-0">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center text-4xl font-bold text-red-600">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
                <button className="absolute bottom-0 right-0 bg-white border border-gray-200 rounded-full p-1.5 shadow hover:bg-gray-50">
                  <FiCamera className="text-gray-600 text-xs" />
                </button>
              </div>

              {/* Name + contact */}
              <div className="flex-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
                  <span className={`px-3 py-0.5 rounded-full text-xs font-semibold ${canManageAvailability && availability ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {canManageAvailability ? (availability ? 'Active Donor' : 'Inactive') : 'Profile Incomplete'}
                  </span>
                </div>
                <div className="flex items-center gap-6 mt-2 flex-wrap">
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <FiMail className="text-gray-400" /> {profile.email}
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-gray-600">
                    <FiPhone className="text-gray-400" /> {profile.phone}
                  </div>
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-red-600 mb-0.5">
                      <FiDroplet className="text-sm" />
                      <span className="text-xs text-gray-500 font-medium">Blood Group</span>
                    </div>
                    <p className="text-lg font-bold text-gray-800">{profile.blood_group || '—'}</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-orange-500 mb-0.5">
                      <FiCalendar className="text-sm" />
                      <span className="text-xs text-gray-500 font-medium">Last Donation</span>
                    </div>
                    <p className="text-sm font-bold text-gray-800">{formatDate(profile.last_donated)}</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-green-600 mb-0.5">
                      <FiShield className="text-sm" />
                      <span className="text-xs text-gray-500 font-medium">Eligible Again</span>
                    </div>
                    <p className="text-sm font-bold text-gray-800">{eligibleDate}</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-red-500 mb-0.5">
                      <FiHeart className="text-sm" />
                      <span className="text-xs text-gray-500 font-medium">Total Donations</span>
                    </div>
                    <p className="text-lg font-bold text-red-600">{profile.total_donations} times</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Two-column grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
            {/* Personal Information */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-4">
                <FiUser className="text-red-500" /> Personal Information
              </h2>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-gray-50">
                  {[
                    ['Full Name', profile.name],
                    ['Date of Birth', profile.date_of_birth ? `${formatDate(profile.date_of_birth)} (${calcAge(profile.date_of_birth)})` : '—'],
                    ['Gender', profile.gender ? profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1) : '—'],
                    ['Email', profile.email],
                    ['Phone Number', profile.phone],
                  ].map(([label, value]) => (
                    <tr key={label}>
                      <td className="py-2.5 text-gray-500 w-2/5">{label}</td>
                      <td className="py-2.5 text-gray-800 font-medium">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Location */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-4">
                <FiMapPin className="text-red-500" /> Location
              </h2>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-gray-50">
                  {[
                    ['City', profile.city || '—'],
                    ['State', profile.state || '—'],
                    ['Address', profile.city && profile.state ? `${profile.city}, ${profile.state}` : profile.city || '—'],
                  ].map(([label, value]) => (
                    <tr key={label}>
                      <td className="py-2.5 text-gray-500 w-2/5">{label}</td>
                      <td className="py-2.5 text-gray-800 font-medium">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button
                onClick={() => navigate('/donor/profile/complete')}
                className="mt-4 flex items-center gap-2 text-sm text-red-600 border border-red-200 rounded-lg px-3 py-2 hover:bg-red-50 transition"
              >
                <FiMapPin /> Update Location
              </button>
            </div>

            {/* Medical Information */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-4">
                <FiHeart className="text-red-500" /> Medical Information
              </h2>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-gray-50">
                  {[
                    ['Blood Group', profile.blood_group || '—'],
                    ['Allergies', '—'],
                    ['Chronic Diseases', '—'],
                    ['Current Medication', '—'],
                    ['Hemoglobin', '—'],
                    ['Smoker', '—'],
                    ['Alcohol', '—'],
                  ].map(([label, value]) => (
                    <tr key={label}>
                      <td className="py-2.5 text-gray-500 w-2/5">{label}</td>
                      <td className="py-2.5 text-gray-800 font-medium">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Emergency Contact */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-4">
                <FiPhone className="text-red-500" /> Emergency Contact
              </h2>
              {profile.emergency_contact_name || profile.emergency_contact_number ? (
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-gray-50">
                    {[
                      ['Name', profile.emergency_contact_name || '—'],
                      ['Relationship', '—'],
                      ['Phone Number', profile.emergency_contact_number || '—'],
                    ].map(([label, value]) => (
                      <tr key={label}>
                        <td className="py-2.5 text-gray-500 w-2/5">{label}</td>
                        <td className="py-2.5 text-gray-800 font-medium">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-6">
                  <p className="text-gray-500 text-sm mb-3">No emergency contact added</p>
                  <button
                    onClick={() => navigate('/donor/profile/complete')}
                    className="text-sm bg-red-50 text-red-600 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-100 transition"
                  >
                    Add Emergency Contact
                  </button>
                </div>
              )}
            </div>

            {/* Donation Status */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-4">
                <FiDroplet className="text-red-500" /> Donation Status
              </h2>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-gray-50">
                  {[
                    ['Last Donation', formatDate(profile.last_donated)],
                    ['Total Donations', `${profile.total_donations} times`],
                    ['Availability', null],
                    ['Next Eligible Date', eligibleDate],
                  ].map(([label, value]) => (
                    <tr key={label as string}>
                      <td className="py-2.5 text-gray-500 w-2/5">{label}</td>
                      <td className="py-2.5 font-medium">
                        {label === 'Availability' ? (
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${availability ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                            {availability ? 'Available' : 'Unavailable'}
                          </span>
                        ) : (
                          <span className="text-gray-800">{value}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Achievements */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-4">
                🏆 Achievements
              </h2>
              <div className="flex gap-4 flex-wrap">
                {[
                  { emoji: '🩸', label: 'First Donation', earned: profile.total_donations >= 1 },
                  { emoji: '5️⃣', label: '5 Donations', earned: profile.total_donations >= 5 },
                  { emoji: '🌟', label: '10 Donations', earned: profile.total_donations >= 10 },
                  { emoji: '❤️', label: 'Life Saver', earned: profile.total_donations >= 20 },
                ].map((badge) => (
                  <div key={badge.label} className="flex flex-col items-center gap-1">
                    <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl shadow ${badge.earned ? 'bg-yellow-50 border-2 border-yellow-300' : 'bg-gray-100 grayscale opacity-50'}`}>
                      {badge.emoji}
                    </div>
                    <span className="text-xs text-gray-600 text-center max-w-16">{badge.label}</span>
                  </div>
                ))}
              </div>
              <button className="mt-4 text-sm text-red-600 hover:underline flex items-center gap-1">
                View all achievements <FiChevronRight />
              </button>
            </div>
          </div>

          {/* Availability + Privacy */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
            {/* Availability Toggle */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-1">
                <span className="w-3 h-3 rounded-full bg-green-500 inline-block" /> Availability
              </h2>
              <p className="text-sm text-gray-500 mb-4">
                {canManageAvailability
                  ? (availability ? 'You are currently available to donate blood.' : 'You are currently unavailable.')
                  : 'Complete your profile to manage donation availability.'}
              </p>
              <div className={`flex items-center justify-between rounded-lg px-4 py-3 ${canManageAvailability && availability ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
                <span className="text-sm font-medium text-gray-700">Available to Donate</span>
                <button
                  onClick={handleAvailabilityToggle}
                  disabled={!canManageAvailability}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${canManageAvailability && availability ? 'bg-green-500' : 'bg-gray-300'} ${!canManageAvailability ? 'cursor-not-allowed opacity-60' : ''}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${canManageAvailability && availability ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                {canManageAvailability
                  ? 'We will show your profile to people who need your blood.'
                  : 'Add your blood group and location from Edit Profile first.'}
              </p>
            </div>

            {/* Privacy Settings */}
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-4">
                <FiShield className="text-red-500" /> Privacy Settings
              </h2>
              <div className="space-y-3">
                {[
                  { key: 'showPhone', label: 'Show my phone number after accepting request' },
                  { key: 'shareLocation', label: 'Share my location only when needed' },
                  { key: 'emailNotifications', label: 'Allow email notifications' },
                  { key: 'smsNotifications', label: 'Allow SMS notifications' },
                ].map(({ key, label }) => (
                  <div key={key} className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">{label}</span>
                    <button
                      onClick={() => setPrivacySettings((p) => ({ ...p, [key]: !p[key as keyof typeof p] }))}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${privacySettings[key as keyof typeof privacySettings] ? 'bg-green-500' : 'bg-gray-300'}`}
                    >
                      <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${privacySettings[key as keyof typeof privacySettings] ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Donations */}
          <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-gray-800 mb-4">
              <FiDroplet className="text-red-500" /> Recent Donations
            </h2>
            {profile.total_donations === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-2">🩸</div>
                <p className="text-gray-500 text-sm">No donations recorded yet.</p>
                <p className="text-gray-400 text-xs mt-1">Your donation history will appear here.</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-500 border-b border-gray-100">
                        <th className="pb-2 font-medium">Date</th>
                        <th className="pb-2 font-medium">Hospital / Organization</th>
                        <th className="pb-2 font-medium">Blood Group</th>
                        <th className="pb-2 font-medium">Type</th>
                        <th className="pb-2 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {profile.last_donated && (
                        <tr>
                          <td className="py-3">{formatDate(profile.last_donated)}</td>
                          <td className="py-3 text-gray-600">—</td>
                          <td className="py-3">{profile.blood_group}</td>
                          <td className="py-3">Whole Blood</td>
                          <td className="py-3">
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">Completed</span>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <button className="mt-3 text-sm text-red-600 hover:underline flex items-center gap-1">
                  View Full Donation History <FiChevronRight />
                </button>
              </>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center gap-4 flex-wrap">
            <button className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium transition">
              <FiSave /> Save Changes
            </button>
            <button
              onClick={() => navigate('/donor/profile/complete')}
              className="flex items-center gap-2 border border-gray-300 hover:border-red-400 text-gray-700 hover:text-red-600 px-6 py-2.5 rounded-lg text-sm font-medium transition"
            >
              <FiEdit2 /> Edit Profile
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 border border-red-200 hover:border-red-400 text-red-600 px-6 py-2.5 rounded-lg text-sm font-medium transition hover:bg-red-50"
            >
              <FiTrash2 /> Delete Account
            </button>
          </div>
      </div>
    </div>
  );
};
