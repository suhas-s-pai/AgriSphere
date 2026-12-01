import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Sprout,
  ArrowLeft,
  TrendingUp,
  MapPin,
  CloudSun,
  ShoppingCart,
  ShieldCheck,
  AlertCircle,
  Loader2,
  Sparkles,
  CheckCircle2,
  Wheat,
} from 'lucide-react';
import farmlandHero from '../../assets/farmland-hero.png';
import { useAuth } from '../../context/AuthContext.jsx';

const GoogleMark = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    signInWithGoogle,
    isAuthenticated,
    needsCombinedOnboarding,
    needsFaceVerification,
    needsFieldRegistration,
    user,
    loading,
    isSupabaseAuthConfigured,
  } = useAuth();

  const [errorMessage, setErrorMessage] = useState('');
  const [isRedirecting, setIsRedirecting] = useState(false);

  const fromPath = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated && user) {
      if (needsCombinedOnboarding) {
        navigate('/onboarding', { replace: true });
      } else if (needsFaceVerification) {
        navigate('/face-verify', { replace: true });
      } else if (needsFieldRegistration) {
        navigate('/field-registration', { replace: true });
      } else {
        navigate(fromPath, { replace: true });
      }
    }
  }, [
    isAuthenticated,
    user,
    needsCombinedOnboarding,
    needsFaceVerification,
    needsFieldRegistration,
    navigate,
    fromPath,
  ]);

  const handleGoogleContinue = async () => {
    setErrorMessage('');
    setIsRedirecting(true);
    try {
      const res = await signInWithGoogle({ redirectToPath: fromPath });
      if (!res.success) {
        setErrorMessage(res.message || 'Could not start Google Sign-In.');
        setIsRedirecting(false);
      }
    } catch {
      setErrorMessage('Unable to reach Google Sign-In. Please check your connection.');
      setIsRedirecting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-[#FAF9F5] text-[#1F2937] antialiased">
      {/* LEFT SECTION: Full-Height Premium Agricultural Hero */}
      <div className="hidden lg:flex lg:w-[54%] xl:w-[56%] relative flex-col justify-between p-10 xl:p-14 text-white overflow-hidden bg-[#072414]">
        {/* Farmland Sunset Background Image */}
        <img
          src={farmlandHero}
          alt="Golden sunset over lush green agricultural fields"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
        />

        {/* Deep Forest & Emerald Gradient Overlay */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(155deg, rgba(6, 35, 20, 0.90) 0%, rgba(13, 56, 33, 0.80) 48%, rgba(20, 83, 45, 0.72) 100%)',
          }}
        />

        {/* Animated Warm Gold Ambient Sun Glow */}
        <div className="absolute -top-20 -right-16 w-80 h-80 rounded-full bg-[#EAB308]/20 blur-3xl animate-agri-glow pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-96 h-96 rounded-full bg-emerald-400/15 blur-3xl pointer-events-none" />

        {/* Subtle Animated Botanical Wheat Stalks (Bottom-Right Decorative) */}
        <svg
          className="absolute bottom-0 right-6 w-52 h-52 text-[#F5D06B]/20 pointer-events-none animate-agri-sway"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <path d="M100 195 C100 140 105 90 120 25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="94" cy="70" rx="9" ry="18" transform="rotate(-25 94 70)" fill="currentColor" />
          <ellipse cx="122" cy="64" rx="9" ry="18" transform="rotate(22 122 64)" fill="currentColor" />
          <ellipse cx="89" cy="102" rx="10" ry="20" transform="rotate(-28 89 102)" fill="currentColor" />
          <ellipse cx="120" cy="96" rx="10" ry="20" transform="rotate(24 120 96)" fill="currentColor" />
          <ellipse cx="86" cy="134" rx="10" ry="19" transform="rotate(-25 86 134)" fill="currentColor" />
          <ellipse cx="117" cy="128" rx="10" ry="19" transform="rotate(25 117 128)" fill="currentColor" />
        </svg>

        {/* Top Branding */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-3.5 group">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-[#F5D06B]/40 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <Sprout className="w-6 h-6 text-[#F5D06B]" />
            </div>
            <div>
              <span className="text-2xl font-extrabold tracking-tight text-white block leading-none">
                AgriSphere
              </span>
              <span className="text-[11px] font-semibold text-[#F5D06B] tracking-[0.18em] uppercase mt-1 block">
                Precision Agritech Platform
              </span>
            </div>
          </Link>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-emerald-100">
            <span className="w-2 h-2 rounded-full bg-[#F5D06B] animate-pulse" />
            <span>Kisan Digital Network</span>
          </div>
        </div>

        {/* Center Hero Headline & Animated Feature Cards */}
        <div className="relative z-10 my-auto py-8 space-y-6 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#14532D]/80 border border-[#D4A843]/40 text-[#FDE68A] text-xs font-semibold shadow-sm backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-[#F5D06B]" />
            <span>Trusted Digital Companion for Modern Farming</span>
          </div>

          <h1 className="text-4xl xl:text-5xl font-black leading-[1.12] tracking-tight text-white">
            Grow Smarter.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#DCFCE7] via-[#FDE68A] to-[#D4A843]">
              Harvest Better.
            </span>
          </h1>

          <p className="text-base xl:text-lg text-emerald-50/90 leading-relaxed font-normal">
            One intelligent platform connecting farmers with technology, knowledge and better market opportunities.
          </p>

          {/* Animated Glassmorphic Agricultural Highlights */}
          <div className="grid grid-cols-2 gap-3.5 pt-3">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-start gap-3 shadow-lg animate-agri-float">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/25 border border-emerald-300/30 flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4 text-[#FDE68A]" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">Live APMC Mandis</h3>
                <p className="text-[11px] text-emerald-100/80 mt-0.5 leading-snug">
                  Daily price comparison &amp; net-profit buyer discovery
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-start gap-3 shadow-lg animate-agri-float-delayed">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/25 border border-emerald-300/30 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-[#FDE68A]" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">Polygon Land Mapping</h3>
                <p className="text-[11px] text-emerald-100/80 mt-0.5 leading-snug">
                  Geodesic boundary area in acres, hectares &amp; m²
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-start gap-3 shadow-lg">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/25 border border-emerald-300/30 flex items-center justify-center shrink-0">
                <ShoppingCart className="w-4 h-4 text-[#FDE68A]" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">Direct Marketplace</h3>
                <p className="text-[11px] text-emerald-100/80 mt-0.5 leading-snug">
                  Certified seeds, inputs &amp; farm-gate produce sales
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-start gap-3 shadow-lg">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/25 border border-emerald-300/30 flex items-center justify-center shrink-0">
                <CloudSun className="w-4 h-4 text-[#FDE68A]" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white">Weather &amp; Crop Care</h3>
                <p className="text-[11px] text-emerald-100/80 mt-0.5 leading-snug">
                  Hyperlocal forecasts, soil health &amp; govt schemes
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Trust Strip */}
        <div className="relative z-10 pt-4 border-t border-white/15 flex items-center justify-between text-xs text-emerald-100/85">
          <div className="flex items-center gap-2">
            <Wheat className="w-4 h-4 text-[#F5D06B]" />
            <span>Built for Indian Farmers, FPOs &amp; Agri Buyers</span>
          </div>
          <span className="font-semibold text-[#FDE68A]">Google OAuth Protected</span>
        </div>
      </div>

      {/* RIGHT SECTION: Clean Warm Off-White Google Auth Panel */}
      <div className="w-full lg:w-[46%] xl:w-[44%] flex flex-col justify-between p-5 sm:p-8 lg:p-12 relative overflow-y-auto">
        {/* Subtle Sage & Gold Ambient Tint */}
        <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-[#DCFCE7]/50 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[#FEF3C7]/40 blur-3xl pointer-events-none" />

        {/* Top Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200/90 text-xs font-bold text-slate-700 hover:text-[#15803D] hover:border-emerald-300 transition shadow-2xs group"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-slate-500 group-hover:-translate-x-0.5 group-hover:text-[#15803D] transition-transform" />
            <span>Back to Dashboard</span>
          </Link>

          {/* Mobile Brand Mark */}
          <Link to="/" className="lg:hidden flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#14532D] text-[#F5D06B] flex items-center justify-center shadow-xs">
              <Sprout className="w-4 h-4" />
            </div>
            <span className="text-base font-extrabold text-[#14532D]">AgriSphere</span>
          </Link>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-bold text-[#14532D] bg-[#DCFCE7] border border-emerald-200/80 px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Google Sign-In</span>
          </span>
        </div>

        {/* Mobile Hero Summary Banner (only visible below lg) */}
        <div className="lg:hidden relative z-10 mt-6 rounded-2xl overflow-hidden border border-emerald-900/15 shadow-sm">
          <div className="relative p-5 text-white bg-[#14532D]">
            <img
              src={farmlandHero}
              alt="Farmland sunset"
              className="absolute inset-0 w-full h-full object-cover opacity-35"
            />
            <div className="relative z-10 space-y-1.5">
              <h2 className="text-xl font-black leading-tight">
                Grow Smarter. <span className="text-[#FDE68A]">Harvest Better.</span>
              </h2>
              <p className="text-xs text-emerald-100/90 leading-relaxed">
                One intelligent platform connecting farmers with technology, knowledge and better market opportunities.
              </p>
            </div>
          </div>
        </div>

        {/* Centered Unified Google Auth Card */}
        <div className="relative z-10 mx-auto w-full max-w-md my-auto py-8">
          <div className="bg-white rounded-3xl border border-emerald-900/10 shadow-[0_20px_50px_-15px_rgba(20,83,45,0.12)] p-7 sm:p-9 space-y-6">
            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9A6B11] bg-[#FEF3C7]/70 border border-[#EAB308]/30 px-2.5 py-1 rounded-md">
                <Sparkles className="w-3 h-3 text-[#CA8A04]" />
                <span>Unified Farmer Access</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-[#14532D] tracking-tight">
                Sign in to AgriSphere
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                Continue with your Google account to sign in or automatically set up your new AgriSphere profile.
              </p>
            </div>

            {!isSupabaseAuthConfigured && (
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-2.5 text-xs">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Google OAuth Configuration Required</p>
                  <p className="mt-0.5 text-[11px] text-amber-800">
                    Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in{' '}
                    <code>client/.env</code> with Google provider enabled in Supabase Auth.
                  </p>
                </div>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-2.5 text-xs"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Single Prominent Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogleContinue}
              disabled={loading || isRedirecting}
              className="w-full py-3.5 px-5 rounded-2xl bg-white hover:bg-[#F8FAF6] active:scale-[0.99] border-2 border-slate-200 hover:border-[#15803D] text-[#1F2937] font-bold text-sm shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading || isRedirecting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-[#15803D]" />
                  <span>Connecting to Google...</span>
                </>
              ) : (
                <>
                  <GoogleMark />
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            {/* Clear Seamless Compatibility & Security Info */}
            <div className="rounded-2xl bg-[#F8FAF6] border border-slate-200/80 p-4 space-y-2.5 text-xs text-slate-600">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">Existing AgriSphere users:</strong>{' '}
                  Sign in with your matching Google email to keep your farm records, listings, and orders.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate-800">New to AgriSphere?</strong>{' '}
                  Your profile is created automatically — choose Farmer, Buyer, Shop, or FPO in one quick step.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[#64748B] pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
              <span>Authenticated via official Google OAuth &amp; Supabase Auth</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 pt-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B]">
          <p>© {new Date().getFullYear()} AgriSphere. Made for Indian Agriculture.</p>
          <div className="flex items-center gap-4 font-medium">
            <Link to="/help-support" className="hover:text-[#15803D] transition">
              Help &amp; Support
            </Link>
            <span>•</span>
            <Link to="/government-schemes" className="hover:text-[#15803D] transition">
              Farmer Schemes
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
