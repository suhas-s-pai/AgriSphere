import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sprout,
  User,
  ShoppingBag,
  Store,
  Users,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  MapPin,
  Building2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';
import { INDIAN_STATES, getDistrictsForState } from '../../utils/indianLocations.js';

const ACCOUNT_TYPES = [
  {
    id: 'farmer',
    title: 'Farmer / Producer',
    description: 'Measure farm land polygons, manage crops, and sell harvested produce directly.',
    icon: User,
    badgeBg: 'bg-emerald-50 text-[#15803D] border-emerald-200',
  },
  {
    id: 'buyer',
    title: 'Buyer / Consumer',
    description: 'Browse verified farm produce, seeds, and agricultural inputs from local sellers.',
    icon: ShoppingBag,
    badgeBg: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  {
    id: 'shop',
    title: 'Agri Shop / Supplier',
    description: 'List certified seeds, fertilizers, irrigation gear, and farming tools.',
    icon: Store,
    badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    id: 'fpo',
    title: 'Farmer Co-op (FPO)',
    description: 'Manage Farmer Producer Organization listings, bulk lots, and buyer enquiries.',
    icon: Users,
    badgeBg: 'bg-violet-50 text-violet-700 border-violet-200',
  },
];

const POST_AUTH_REDIRECT_KEY = 'agrisphere_post_auth_redirect';
const PREFERRED_ROLE_KEY = 'agrisphere_preferred_role';

const OnboardingPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, isInitializing, needsOnboarding, completeOnboarding } = useAuth();
  const { district: locDistrict, state: locState } = useLocationContext();

  const [accountType, setAccountType] = useState(() => {
    try {
      const pref = sessionStorage.getItem(PREFERRED_ROLE_KEY);
      if (pref && ['farmer', 'buyer', 'shop', 'fpo'].includes(pref)) return pref;
    } catch {
      // ignore
    }
    return 'farmer';
  });

  const [stateName, setStateName] = useState(
    locState && INDIAN_STATES.includes(locState) ? locState : 'Karnataka'
  );
  const [districtName, setDistrictName] = useState(locDistrict || 'Belagavi');
  const [businessName, setBusinessName] = useState('');
  const [address, setAddress] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isInitializing) return;
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
      return;
    }
    if (user && !needsOnboarding) {
      navigate('/dashboard', { replace: true });
    }
  }, [isInitializing, isAuthenticated, user, needsOnboarding, navigate]);

  const districts = getDistrictsForState(stateName);
  const isSellerRole = ['farmer', 'shop', 'fpo'].includes(accountType);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await completeOnboarding({
        accountType,
        state: stateName,
        district: districtName,
        mobile_number: mobileNumber.trim() || undefined,
        business_name: isSellerRole ? businessName.trim() || undefined : undefined,
        address: isSellerRole ? address.trim() || undefined : undefined,
      });

      if (!res.success) {
        setError(res.message || 'Unable to complete account setup.');
        return;
      }

      let target = '/dashboard';
      try {
        const saved = sessionStorage.getItem(POST_AUTH_REDIRECT_KEY);
        if (saved && saved.startsWith('/')) target = saved;
        sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY);
        sessionStorage.removeItem(PREFERRED_ROLE_KEY);
      } catch {
        // ignore
      }

      navigate(target, { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  if (isInitializing || !user) {
    return (
      <div className="min-h-screen bg-[#F8FAF6] flex items-center justify-center p-4">
        <Loader2 className="w-7 h-7 animate-spin text-[#15803D]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAF6] py-10 px-4 flex items-center justify-center">
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
        {/* Header with Google Profile Preview */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#14532D] text-emerald-300 flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#14532D]">
                Complete Your AgriSphere Profile
              </h1>
              <p className="text-xs text-[#64748B]">
                Select your role once to personalize your farm & marketplace tools.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-[#F8FAF6] border border-slate-200 rounded-xl px-3 py-2 self-start sm:self-auto">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.full_name}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-emerald-200"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#15803D] text-white text-xs font-bold flex items-center justify-center">
                {(user.full_name || 'A')[0].toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate max-w-[150px]">
                {user.full_name}
              </p>
              <p className="text-[10px] text-slate-500 truncate max-w-[150px]">
                {user.email}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          {/* Account Type Grid */}
          <div className="space-y-2">
            <label className="block font-bold text-slate-800 text-sm">
              Choose Account Type <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ACCOUNT_TYPES.map((item) => {
                const Icon = item.icon;
                const selected = accountType === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAccountType(item.id)}
                    className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-2.5 ${
                      selected
                        ? 'border-[#15803D] bg-[#F0FDF4] ring-2 ring-[#15803D]/20 shadow-xs'
                        : 'border-slate-200 bg-[#F8FAF6] hover:bg-white hover:border-emerald-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-9 h-9 rounded-lg border flex items-center justify-center ${item.badgeBg}`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      {selected && <CheckCircle2 className="w-4 h-4 text-[#15803D]" />}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{item.title}</p>
                      <p className="text-[11px] text-[#64748B] mt-0.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Location Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">State</label>
              <div className="relative">
                <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={stateName}
                  onChange={(e) => {
                    const nextState = e.target.value;
                    setStateName(nextState);
                    const nextDistricts = getDistrictsForState(nextState);
                    setDistrictName(nextDistricts[0] || '');
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-[#F8FAF6] pl-8 pr-3 py-2.5 text-xs font-semibold outline-none focus:border-[#15803D]"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">District</label>
              <select
                value={districtName}
                onChange={(e) => setDistrictName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAF6] px-3 py-2.5 text-xs font-semibold outline-none focus:border-[#15803D]"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Contact Phone (Optional)
              </label>
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="+91 98455 XXXXX"
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAF6] px-3 py-2.5 text-xs outline-none focus:border-[#15803D] focus:bg-white"
              />
            </div>
          </div>

          {isSellerRole && (
            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-3">
              <div className="flex items-center gap-2 text-[#14532D] font-bold">
                <Building2 className="w-4 h-4 text-[#15803D]" />
                <span>Seller Profile Details (Optional — editable later)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder={
                    accountType === 'farmer'
                      ? `${user.full_name}'s Farm`
                      : accountType === 'fpo'
                      ? 'FPO Name'
                      : 'Agri Shop / Depot Name'
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#15803D]"
                />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Village / APMC / Street Address"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#15803D]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Setting Up Your Account...</span>
              </>
            ) : (
              <>
                <span>Continue to AgriSphere Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OnboardingPage;
