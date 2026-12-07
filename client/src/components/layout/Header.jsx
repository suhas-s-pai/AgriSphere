
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  MapPin,
  Bell,
  ChevronDown,
  X,
  Check,
  Navigation,
  Loader2,
  AlertTriangle,
  Globe,
  LogIn,
  LogOut,
  User,
  Trash2,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { useLocationContext } from '../../context/LocationContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { profileApi } from '../../services/api.js';

const routeTitles = {
  '/': 'Dashboard',
  '/dashboard': 'Dashboard',
  '/my-farm': 'My Farm',
  '/crops': 'Crop Information',
  '/weather': 'Weather',
  '/market-prices': 'Market Prices',
  '/diseases-pests': 'Diseases & Pests',
  '/soil-fertilizers': 'Soil & Fertilizers',
  '/farming-tools': 'Farming Tools & Maps',
  '/maps-nearby': 'Maps & Nearby Services',
  '/marketplace': 'Marketplace',
  '/government-schemes': 'Government Schemes',
  '/knowledge-hub': 'Knowledge Hub',
  '/ai-chatbot': 'AI Chatbot',
  '/notifications': 'Notifications',
  '/help-support': 'Help & Support',
};

// Global search data
const globalSearchItems = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    keywords: 'home overview main dashboard'
  },
  {
    title: 'My Farm',
    path: '/my-farm',
    keywords: 'farm profile land farmer'
  },
  {
    title: 'Crop Information',
    path: '/crops',
    keywords: 'crops crop seeds cultivation plants'
  },
  {
    title: 'Weather',
    path: '/weather',
    keywords: 'weather temperature rain rainfall forecast climate'
  },
  {
    title: 'Market Prices',
    path: '/market-prices',
    keywords: 'market prices rates mandi selling vegetables'
  },
  {
    title: 'Diseases & Pests',
    path: '/diseases-pests',
    keywords: 'disease pest insects crop health diagnosis'
  },
  {
    title: 'Soil & Fertilizers',
    path: '/soil-fertilizers',
    keywords: 'soil fertilizer manure nutrients ph calculator'
  },
  {
    title: 'Farming Tools & Maps',
    path: '/farming-tools',
    keywords: 'tools maps equipment machinery farming'
  },
  {
    title: 'Maps & Nearby Services',
    path: '/maps-nearby',
    keywords: 'nearby services location shops equipment rental'
  },
  {
    title: 'Marketplace',
    path: '/marketplace',
    keywords: 'marketplace buy sell products equipment'
  },
  {
    title: 'Government Schemes',
    path: '/government-schemes',
    keywords: 'government schemes subsidies benefits yojana'
  },
  {
    title: 'Knowledge Hub',
    path: '/knowledge-hub',
    keywords: 'knowledge learning guides articles farming tips'
  },
  {
    title: 'AI Chatbot',
    path: '/ai-chatbot',
    keywords: 'ai chatbot assistant questions help'
  },
  {
    title: 'Notifications',
    path: '/notifications',
    keywords: 'notifications alerts updates messages'
  },
  {
    title: 'Help & Support',
    path: '/help-support',
    keywords: 'help support contact assistance'
  }
];

const Header = ({ onToggleMobileSidebar }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    fields,
    activeField,
    hasActiveField,
    selectActiveField,
    formattedName,
    searchLocations,
    clearSessionLocation,
  } = useLocationContext();

  const {
    user,
    isAuthenticated,
    isFullyVerifiedFarmer,
    faceEnrolled,
    faceVerifiedForSession,
    needsCombinedOnboarding,
    needsFaceVerification,
    needsFieldRegistration,
    refreshAuthState,
    logout,
    deleteAccount,
  } = useAuth();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // Account Modals State
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileFullName, setProfileFullName] = useState('');
  const [profileMobile, setProfileMobile] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState('');

  const [showSignOutModal, setShowSignOutModal] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteAck, setDeleteAck] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [headerSearchQuery, setHeaderSearchQuery] = useState('');
  const [isHeaderSearchOpen, setIsHeaderSearchOpen] = useState(false);
  const [activeSearchIndex, setActiveSearchIndex] = useState(0);

  const [placeSearchQuery, setPlaceSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [placeSearchError, setPlaceSearchError] = useState('');

  const normalizedQuery = headerSearchQuery.trim().toLowerCase();

  const headerSearchResults = normalizedQuery.length === 0
    ? []
    : globalSearchItems
        .map((item) => {
          const titleMatch = item.title.toLowerCase().includes(normalizedQuery);

          const keywordMatch = item.keywords
            .toLowerCase()
            .split(/\s+/)
            .some((word) => word.startsWith(normalizedQuery));

          return {
            ...item,
            matches: titleMatch || keywordMatch,
            score: titleMatch ? 2 : keywordMatch ? 1 : 0
          };
        })
        .filter((item) => item.matches)
        .sort((a, b) => b.score - a.score)
        .slice(0, 7);

  const openSearchResult = (item) => {
    if (!item) return;

    navigate(item.path);
    setHeaderSearchQuery('');
    setIsHeaderSearchOpen(false);
    setActiveSearchIndex(0);
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === 'Escape') {
      setIsHeaderSearchOpen(false);
      return;
    }

    if (event.key === 'ArrowDown' && headerSearchResults.length > 0) {
      event.preventDefault();
      setActiveSearchIndex(
        (index) => (index + 1) % headerSearchResults.length
      );
    }

    if (event.key === 'ArrowUp' && headerSearchResults.length > 0) {
      event.preventDefault();
      setActiveSearchIndex(
        (index) =>
          (index - 1 + headerSearchResults.length) %
          headerSearchResults.length
      );
    }

    if (event.key === 'Enter' && headerSearchResults.length > 0) {
      event.preventDefault();
      openSearchResult(
        headerSearchResults[activeSearchIndex] ||
        headerSearchResults[0]
      );
    }
  };

  const normalizedPath = location.pathname.replace(/\/+$/, '') || '/';
  const currentTitle =
    routeTitles[normalizedPath] ||
    (normalizedPath.startsWith('/crops/')
      ? 'Crop Details'
      : normalizedPath.startsWith('/diseases-pests/')
      ? 'Disease & Pest Details'
      : 'AgriSphere');

  // Live place search with debounce (used inside Active Field dropdown for adding/locating fields)
  useEffect(() => {
    const q = placeSearchQuery.trim();

    if (q.length < 2) {
      setSearchResults([]);
      setIsSearchingPlaces(false);
      setPlaceSearchError('');
      return;
    }

    let cancelled = false;
    setIsSearchingPlaces(true);
    setPlaceSearchError('');

    const timer = setTimeout(async () => {
      try {
        const results = await searchLocations(q);
        if (!cancelled) {
          setSearchResults(Array.isArray(results) ? results : []);
        }
      } catch (err) {
        console.warn('Place search error:', err);
        if (!cancelled) {
          setSearchResults([]);
          setPlaceSearchError('Unable to search locations right now.');
        }
      } finally {
        if (!cancelled) {
          setIsSearchingPlaces(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [placeSearchQuery, searchLocations]);

  const handleSelectSearchedPlace = (place) => {
    setPlaceSearchQuery('');
    setSearchResults([]);
    setPlaceSearchError('');
    setIsLocationDropdownOpen(false);
    navigate('/field-registration', { state: { prefillPlace: place } });
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 shrink-0">

      {/* Left: Mobile Toggle + Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onToggleMobileSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h1 className="text-base sm:text-lg font-bold text-[#1F2937] truncate">
          {currentTitle}
        </h1>
      </div>

      {/* Center: Dynamic Global Search */}
      <div className="hidden md:flex items-center flex-1 max-w-sm mx-4">
        <div className="relative w-full">

          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />

          <input
            type="text"
            value={headerSearchQuery}
            onChange={(e) => {
              setHeaderSearchQuery(e.target.value);
              setActiveSearchIndex(0);
              setIsHeaderSearchOpen(true);
            }}
            onFocus={() => setIsHeaderSearchOpen(true)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search crops, prices, weather..."
            autoComplete="off"
            role="combobox"
            aria-expanded={isHeaderSearchOpen && headerSearchResults.length > 0}
            aria-controls="agrisphere-search-results"
            aria-autocomplete="list"
            className="w-full bg-[#F8FAF6] hover:bg-white focus:bg-white border border-slate-200 focus:border-[#15803D] rounded-lg pl-9 pr-8 py-1.5 text-sm text-[#1F2937] placeholder-slate-400 focus:outline-none transition-colors"
          />

          {headerSearchQuery && (
            <button
              type="button"
              onClick={() => {
                setHeaderSearchQuery('');
                setIsHeaderSearchOpen(false);
                setActiveSearchIndex(0);
              }}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {isHeaderSearchOpen && headerSearchQuery.trim() && (
            <div
              id="agrisphere-search-results"
              role="listbox"
              className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-[60]"
            >
              {headerSearchResults.length > 0 ? (
                <div className="py-1.5">
                  {headerSearchResults.map((item, index) => (
                    <button
                      key={item.path}
                      type="button"
                      role="option"
                      aria-selected={activeSearchIndex === index}
                      onMouseEnter={() => setActiveSearchIndex(index)}
                      onClick={() => openSearchResult(item)}
                      className={`w-full text-left px-3 py-2.5 transition-colors ${
                        activeSearchIndex === index
                          ? 'bg-[#F0FDF4]'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <span className="block text-xs font-semibold text-slate-800">
                        {item.title}
                      </span>

                      <span className="block mt-0.5 text-[10px] text-slate-500">
                        Open {item.title} in AgriSphere
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-3 py-3 text-xs text-slate-500">
                  No matching results found.
                  <span className="block mt-1 text-[10px]">
                    Try searching crops, weather, market prices,
                    fertilizer or farming equipment.
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Active Field Selector (Verified Farmers Only), Notifications, Farmer Profile */}
      <div className="flex items-center gap-3 shrink-0">

        {/* Active Field Selector — strictly shown only for verified farmers with registered fields */}
        {isFullyVerifiedFarmer && hasActiveField && (
          <div className="relative">
            <button
              onClick={() => setIsLocationDropdownOpen((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 bg-[#F8FAF6] text-xs font-semibold text-[#14532D] hover:bg-[#DCFCE7]/50 transition-colors cursor-pointer"
              title="Switch Active Agricultural Field"
            >
              <MapPin className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
              <span className="truncate max-w-[140px] sm:max-w-[200px]">
                {activeField?.field_name || formattedName}
              </span>
              <ChevronDown className="w-3 h-3 text-[#64748B]" />
            </button>

            {isLocationDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl border border-slate-200 shadow-xl p-2 z-50">
                <p className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Your Registered Fields ({fields.length})
                </p>

                <div className="space-y-1 max-h-56 overflow-y-auto my-1">
                  {fields.map((field) => {
                    const isSelected = activeField?.id === field.id;
                    return (
                      <button
                        key={field.id}
                        type="button"
                        onClick={async () => {
                          await selectActiveField(field.id);
                          setIsLocationDropdownOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#DCFCE7] text-[#14532D] font-bold'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <span className="block truncate">{field.field_name}</span>
                          <span className="block text-[10px] text-slate-500 truncate">
                            {field.district || field.city || field.address}
                          </span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-[#15803D] shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                <div className="my-1 border-t border-slate-100" />

                {/* Quick Location Search to Register a New Field */}
                <div className="px-1 py-1.5 space-y-1.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={placeSearchQuery}
                      onChange={(e) => setPlaceSearchQuery(e.target.value)}
                      placeholder="Search locality to add field..."
                      className="w-full bg-[#F8FAF6] border border-slate-200 focus:border-[#15803D] rounded-md pl-8 pr-7 py-1.5 text-xs text-slate-800 placeholder-slate-400 outline-none"
                    />
                    {placeSearchQuery && (
                      <button
                        type="button"
                        onClick={() => {
                          setPlaceSearchQuery('');
                          setSearchResults([]);
                          setPlaceSearchError('');
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {isSearchingPlaces && (
                    <div className="py-1.5 text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                      <Loader2 className="w-3 h-3 animate-spin text-[#15803D]" />
                      <span>Searching places...</span>
                    </div>
                  )}

                  {placeSearchError && (
                    <p className="text-[11px] text-rose-600 px-1">{placeSearchError}</p>
                  )}

                  {!isSearchingPlaces && !placeSearchError && placeSearchQuery.trim().length >= 2 && searchResults.length === 0 && (
                    <p className="text-[11px] text-slate-500 px-1">No matching locations found.</p>
                  )}

                  {searchResults.length > 0 && (
                    <div className="max-h-32 overflow-y-auto space-y-0.5 border border-slate-100 rounded-md p-1 bg-slate-50/70">
                      {searchResults.map((place) => (
                        <button
                          key={place.id}
                          type="button"
                          onClick={() => handleSelectSearchedPlace(place)}
                          className="w-full text-left px-2 py-1.5 rounded text-xs hover:bg-[#DCFCE7] text-slate-800 hover:text-[#14532D] truncate block cursor-pointer transition-colors"
                          title={place.displayName || place.formattedName}
                        >
                          <span className="font-semibold">{place.formattedName}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <Link
                  to="/field-registration"
                  onClick={() => setIsLocationDropdownOpen(false)}
                  className="block w-full text-center px-3 py-2 rounded-lg bg-[#F8FAF6] hover:bg-[#DCFCE7] text-[#15803D] text-xs font-bold transition-colors"
                >
                  + Add / Manage Fields
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Notifications (Authenticated & Verified only) */}
        {isFullyVerifiedFarmer && (
          <Link
            to="/notifications"
            className="relative p-2 rounded-lg text-[#64748B] hover:text-[#15803D] hover:bg-slate-50 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
          </Link>
        )}

        {/* Resume Setup Shortcut if Authenticated but Incomplete */}
        {isAuthenticated && !isFullyVerifiedFarmer && (
          <Link
            to={
              needsCombinedOnboarding
                ? '/onboarding'
                : needsFaceVerification
                ? '/face-verify'
                : '/field-registration'
            }
            className="px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold hover:bg-amber-100 transition-colors"
          >
            {needsCombinedOnboarding
              ? 'Complete Setup'
              : needsFaceVerification
              ? 'Verify Face'
              : 'Add Field'}
          </Link>
        )}

        {/* Farmer Profile / Google Authentication Controls */}
        {isAuthenticated && user ? (
          <div className="relative">
            <button
              onClick={() => setIsProfileMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 pl-2 border-l border-slate-200 hover:opacity-90 transition-opacity cursor-pointer"
              title="Account Profile"
            >
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.full_name || 'Google Profile'}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover border border-emerald-200 shadow-xs shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#15803D] text-white font-bold text-xs flex items-center justify-center shadow-xs shrink-0">
                  {user.full_name
                    ? user.full_name
                        .split(' ')
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase()
                    : 'FP'}
                </div>
              )}

              <div className="hidden sm:block text-left">
                <span className="text-xs font-bold text-[#1F2937] block leading-tight truncate max-w-[130px]">
                  {user.full_name || 'Farmer'}
                </span>
                <span className="text-[10px] text-[#64748B] capitalize block leading-none">
                  {user.role || 'Farmer'}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {isProfileMenuOpen && (
              <div
                className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 text-xs animate-in fade-in slide-in-from-top-1"
                onClick={() => setIsProfileMenuOpen(false)}
              >
                <div className="px-3.5 py-2.5 border-b border-slate-100 bg-slate-50/60 rounded-t-xl flex items-center gap-2.5">
                  {user.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.full_name || 'Profile'}
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover border border-emerald-200 shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-[#15803D] text-white font-bold text-xs flex items-center justify-center shrink-0">
                      {(user.full_name || 'A')[0].toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 truncate">{user.full_name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email || user.mobile_number}</p>
                    <span className="inline-block mt-1 text-[9px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded">
                      {user.role || 'Farmer'} Account
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileFullName(user.full_name || '');
                    setProfileMobile(user.mobile_number || '');
                    setProfileFeedback('');
                    setShowProfileModal(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-slate-700 hover:bg-slate-50 hover:text-[#15803D] transition font-medium text-left cursor-pointer"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span>My Profile</span>
                </button>
                <Link
                  to="/select-field"
                  className="flex items-center gap-2.5 px-3.5 py-2.5 text-slate-700 hover:bg-slate-50 hover:text-[#15803D] transition font-medium"
                >
                  <MapPin className="w-4 h-4 text-slate-400" />
                  <span>My Fields</span>
                </Link>
                <div className="border-t border-slate-100 my-1" />
                <button
                  type="button"
                  onClick={() => setShowSignOutModal(true)}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 hover:bg-slate-50 hover:text-amber-700 transition font-medium text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-slate-400" />
                  <span>Sign Out</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeleteConfirmText('');
                    setDeleteAck(false);
                    setDeleteError('');
                    setShowDeleteAccountModal(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2 text-red-600 hover:bg-red-50 transition font-medium text-left cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Account</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center pl-2 border-l border-slate-200">
            <Link
              to="/login"
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold transition shadow-xs"
              title="Continue with Google"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
          </div>
        )}
      </div>

      {/* My Profile Modal */}
      {showProfileModal && user && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => !profileSaving && setShowProfileModal(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#14532D]">My Farmer Profile</h3>
                <p className="text-xs text-[#64748B]">Manage your AgriSphere account details</p>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileFullName}
                  onChange={(e) => setProfileFullName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#15803D]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Google Email (Read-Only)</label>
                <input
                  type="email"
                  readOnly
                  value={user.email || ''}
                  className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mobile Number</label>
                <input
                  type="text"
                  value={profileMobile}
                  onChange={(e) => setProfileMobile(e.target.value)}
                  placeholder="+91 ..."
                  className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#15803D]"
                />
              </div>
              <div className="p-3 rounded-xl bg-[#F8FAF6] border border-slate-200 flex items-center justify-between">
                <span className="font-semibold text-slate-700 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                  Face Authentication
                </span>
                <span className={`font-bold ${faceEnrolled ? 'text-[#15803D]' : 'text-amber-600'}`}>
                  {faceEnrolled ? 'Enrolled & Active' : 'Not Enrolled'}
                </span>
              </div>
              {profileFeedback && (
                <p className="text-xs font-semibold text-[#15803D]">{profileFeedback}</p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                disabled={profileSaving || profileFullName.trim().length < 2}
                onClick={async () => {
                  setProfileSaving(true);
                  setProfileFeedback('');
                  try {
                    await profileApi.updateProfile({
                      fullName: profileFullName.trim(),
                      mobileNumber: profileMobile.trim() || undefined,
                    });
                    await refreshAuthState();
                    setProfileFeedback('Profile updated successfully.');
                  } catch (err) {
                    setProfileFeedback(err?.response?.data?.message || 'Update failed.');
                  } finally {
                    setProfileSaving(false);
                  }
                }}
                className="px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {profileSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sign Out Confirmation Modal */}
      {showSignOutModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => !signingOut && setShowSignOutModal(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 text-[#14532D]">
              <LogOut className="w-5 h-5 text-[#15803D]" />
              <h3 className="text-base font-bold">Confirm Sign Out</h3>
            </div>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Are you sure you want to sign out? Your profile, registered fields, and farm records will remain safely saved for your next sign-in.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={signingOut}
                onClick={() => setShowSignOutModal(false)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={signingOut}
                onClick={async () => {
                  setSigningOut(true);
                  clearSessionLocation();
                  await logout();
                  setSigningOut(false);
                  setShowSignOutModal(false);
                  navigate('/', { replace: true });
                }}
                className="px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {signingOut ? 'Signing Out...' : 'Sign Out'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Permanent Delete Account Modal */}
      {showDeleteAccountModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => !deletingAccount && setShowDeleteAccountModal(false)}
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl border border-rose-200 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5 text-rose-600">
                <Trash2 className="w-5 h-5" />
                <h3 className="text-base font-bold text-slate-900">Delete AgriSphere Account</h3>
              </div>
              <button
                type="button"
                disabled={deletingAccount}
                onClick={() => setShowDeleteAccountModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1.5">
              <p className="font-bold">Warning: This action is permanent and cannot be undone.</p>
              <p className="leading-relaxed">
                Deleting your account permanently removes your farmer profile, all registered agricultural fields, and your encrypted face-authentication enrollment. Any completed marketplace orders/payments are anonymized and retained for legal accounting records.
              </p>
            </div>

            {!faceVerifiedForSession ? (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-2">
                <p className="font-bold flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                  Identity Verification Required
                </p>
                <p>You must complete face verification for this session before deleting your account.</p>
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteAccountModal(false);
                    navigate('/face-verify');
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#15803D] text-white font-bold text-xs cursor-pointer"
                >
                  Verify Face Now
                </button>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <label className="flex items-start gap-2 cursor-pointer text-slate-700">
                  <input
                    type="checkbox"
                    checked={deleteAck}
                    onChange={(e) => setDeleteAck(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-rose-600"
                  />
                  <span>I understand my profile, fields, and biometric enrollment will be permanently deleted.</span>
                </label>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Type <span className="text-rose-600">DELETE</span> to confirm
                  </label>
                  <input
                    type="text"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="DELETE"
                    className="w-full rounded-lg border border-slate-200 bg-[#F8FAF6] px-3 py-2 text-sm text-slate-800 outline-none focus:border-rose-500"
                  />
                </div>

                {deleteError && (
                  <p className="text-xs font-semibold text-rose-600">{deleteError}</p>
                )}

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={deletingAccount}
                    onClick={() => setShowDeleteAccountModal(false)}
                    className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deletingAccount || !deleteAck || deleteConfirmText.trim() !== 'DELETE'}
                    onClick={async () => {
                      setDeletingAccount(true);
                      setDeleteError('');
                      const res = await deleteAccount('DELETE');
                      setDeletingAccount(false);
                      if (!res.success) {
                        setDeleteError(res.message || 'Failed to delete account.');
                        return;
                      }
                      clearSessionLocation();
                      setShowDeleteAccountModal(false);
                      navigate('/', { replace: true });
                    }}
                    className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    {deletingAccount ? 'Deleting Account...' : 'Permanently Delete Account'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
