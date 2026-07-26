import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  FiBell, FiChevronDown, FiLogIn, FiLogOut, FiUser, FiMenu, FiX,
  FiHome, FiDroplet, FiHeart, FiClipboard, FiMessageSquare,
  FiMapPin, FiSettings, FiHelpCircle,
} from 'react-icons/fi';
import { useAuthStore } from '../stores';

export interface AppHeaderProps {
  activeLabel?: string;
  showAuthAction?: boolean;
}

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
  requiresAuth?: boolean;
  badge?: number;
}

const NAV_ITEMS: NavItem[] = [
  { icon: FiHome,          label: 'Home',            path: '/' },
  { icon: FiDroplet,       label: 'Request Blood',   path: '/recipient/request',   requiresAuth: true },
  { icon: FiHeart,         label: 'Become a Donor',  path: '/donor/dashboard',     requiresAuth: true },
  { icon: FiClipboard,     label: 'My Requests',     path: '/recipient/dashboard', requiresAuth: true },
  { icon: FiMessageSquare, label: 'Donor Responses', path: '/recipient/dashboard', requiresAuth: true },
  { icon: FiMapPin,        label: 'Saved Locations', path: '/recipient/dashboard', requiresAuth: true },
  { icon: FiBell,          label: 'Notifications',   path: '/',                    requiresAuth: true, badge: 3 },
  { icon: FiSettings,      label: 'Settings',        path: '/' },
  { icon: FiHelpCircle,    label: 'Help & Support',  path: '/' },
];

const getActiveLabelFromPath = (pathname: string): string => {
  if (pathname.startsWith('/recipient/request')) return 'Request Blood';
  if (pathname.startsWith('/recipient')) return 'My Requests';
  if (pathname.startsWith('/donor')) return 'Become a Donor';
  return 'Home';
};

export const AppHeader: React.FC<AppHeaderProps> = ({
  activeLabel,
  showAuthAction = true,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef  = useRef<HTMLDivElement>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMobileMenu,  setShowMobileMenu]  = useState(false);
  const { logout, userId, userName } = useAuthStore();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated());

  /* Close all menus on route change */
  useEffect(() => {
    setShowProfileMenu(false);
    setShowMobileMenu(false);
  }, [location.pathname]);

  /* Close menus on outside click */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node))
        setShowProfileMenu(false);
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target as Node))
        setShowMobileMenu(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const currentActiveLabel = activeLabel ?? getActiveLabelFromPath(location.pathname);

  const handleNavClick = (item: NavItem) => {
    if (item.requiresAuth && !isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate(item.path);
  };

  const handleProfileClick = () => {
    if (userId) navigate(`/donor/profile/${userId}`);
  };

  const handleLogout = () => { logout(); navigate('/'); };

  /* Avatar initials — up to 2 letters from full name */
  const initials = userName
    ? userName.trim().split(/\s+/).map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <header className="sticky top-0 z-30 flex-shrink-0 bg-white border-b border-gray-100 shadow-sm">

      {/* ══ Single row: [Logo] [Nav — flex-1] [Profile] [Hamburger] ══ */}
      <div className="flex h-16 items-center gap-3 px-4 lg:px-6">

        {/* ── Logo — far-left, never moves ── */}
        <button
          onClick={() => navigate('/')}
          className="flex flex-shrink-0 items-center gap-2.5 rounded-lg text-left"
          aria-label="BloodMatch home"
        >
          <div className="w-9 h-9 bg-red-600 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
            <span className="text-[17px] leading-none">🩸</span>
          </div>
          <div className="hidden sm:block">
            <div className="text-[15px] font-bold text-red-600 leading-tight">BloodMatch</div>
            <div className="text-[10px] text-gray-400 leading-tight">Connecting Donors. Saving Lives.</div>
          </div>
        </button>

        {/* ── Nav — desktop only, scrollable, fills remaining space ── */}
        <nav className="hidden lg:flex flex-1 items-center overflow-x-auto gap-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {NAV_ITEMS.map((item) => {
            const isActive = currentActiveLabel === item.label;
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                onClick={() => handleNavClick(item)}
                className={`relative flex items-center gap-1.5 px-3 py-2 text-[12.5px] font-medium whitespace-nowrap rounded-lg transition-colors focus:outline-none ${
                  isActive
                    ? 'text-red-600 bg-red-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Icon className="text-[14px] flex-shrink-0" />
                <span>{item.label}</span>
                {item.badge !== undefined && (
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none ${
                    isActive ? 'bg-red-600 text-white' : 'bg-red-100 text-red-600'
                  }`}>
                    {item.badge}
                  </span>
                )}
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 bg-red-600 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Spacer — pushes profile to far-right on mobile */}
        <div className="flex-1 lg:hidden" />

        {/* ── Profile section — far-right, fixed ── */}
        {showAuthAction && (
          <div className="flex flex-shrink-0 items-center gap-2">
            {isAuthenticated ? (
              <>
                {/* Bell */}
                <button
                  className="relative w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition flex-shrink-0"
                  aria-label="Notifications"
                >
                  <FiBell className="text-[15px]" />
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[9px] font-bold text-white">3</span>
                </button>

                {/* Avatar + full name + chevron */}
                <div className="relative" ref={profileMenuRef}>
                  <button
                    onClick={() => setShowProfileMenu((p) => !p)}
                    className="flex items-center gap-2 h-9 pl-1 pr-2.5 rounded-full border border-gray-200 hover:bg-gray-50 transition"
                  >
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-red-400 to-red-600 text-[11px] font-bold text-white flex-shrink-0">
                      {initials}
                    </div>
                    {/* Full name — visible from md+ */}
                    <span className="hidden md:block text-[13px] font-medium text-gray-700 max-w-[160px] truncate">
                      {userName || 'User'}
                    </span>
                    <FiChevronDown className="text-gray-400 text-[11px] flex-shrink-0" />
                  </button>

                  {showProfileMenu && (
                    <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg z-50">
                      <div className="border-b border-gray-100 px-4 py-3">
                        <p className="text-[13px] font-semibold text-gray-900 truncate">{userName || 'User'}</p>
                        <p className="mt-0.5 text-[11px] text-gray-500">Manage your account</p>
                      </div>
                      <button
                        onClick={handleProfileClick}
                        className="flex h-11 w-full items-center gap-3 px-4 text-left text-sm text-gray-700 transition hover:bg-gray-50"
                      >
                        <FiUser />
                        <span>My Profile</span>
                      </button>
                      <button
                        onClick={handleLogout}
                        className="flex h-11 w-full items-center gap-3 px-4 text-left text-sm text-red-600 transition hover:bg-red-50"
                      >
                        <FiLogOut />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-gray-200 text-[13px] font-medium text-gray-700 hover:bg-gray-50 transition"
              >
                <FiLogIn className="text-base" />
                Login
              </button>
            )}
          </div>
        )}

        {/* ── Hamburger — mobile only ── */}
        <div className="relative lg:hidden" ref={mobileMenuRef}>
          <button
            onClick={() => setShowMobileMenu((p) => !p)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 text-gray-600 hover:bg-gray-50 transition"
            aria-label="Open navigation menu"
          >
            {showMobileMenu ? <FiX className="text-[17px]" /> : <FiMenu className="text-[17px]" />}
          </button>

          {showMobileMenu && (
            <div className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl z-50">
              {NAV_ITEMS.map((item) => {
                const isActive = currentActiveLabel === item.label;
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    onClick={() => handleNavClick(item)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-[13px] font-medium transition ${
                      isActive
                        ? 'bg-red-50 text-red-600'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className={`text-[15px] flex-shrink-0 ${isActive ? 'text-red-600' : 'text-gray-400'}`} />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge !== undefined && (
                      <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full ${
                        isActive ? 'bg-red-600 text-white' : 'bg-red-100 text-red-600'
                      }`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
