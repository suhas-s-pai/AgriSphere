import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Sprout,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  Loader2,
} from 'lucide-react';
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
        let sessionFieldId = null;
        try {
          sessionFieldId = sessionStorage.getItem('agrisphere_selected_field_id');
        } catch {
          // ignore
        }
        navigate(sessionFieldId ? fromPath : '/select-field', { replace: true });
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
        setErrorMessage(res.message || 'Could not start Google Sign-In. Please try again.');
        setIsRedirecting(false);
      }
    } catch {
      setErrorMessage('Unable to reach Google Sign-In. Please check your connection.');
      setIsRedirecting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF9F5] text-[#1F2937] flex flex-col items-center justify-center p-4 sm:p-6 antialiased">
      <div className="w-full max-w-md space-y-6">
        {/* Centered Brand Identity */}
        <div className="flex flex-col items-center text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-11 h-11 rounded-xl bg-[#15803D] text-white flex items-center justify-center shadow-sm group-hover:bg-[#14532D] transition-colors">
              <Sprout className="w-6 h-6" />
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-[#14532D]">
              AgriSphere
            </span>
          </Link>
          <p className="text-xs font-semibold tracking-wide text-[#15803D] uppercase">
            Smart Farming. Better Decisions.
          </p>
        </div>

        {/* Clean Centered Sign-In Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-lg p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#14532D] tracking-tight">
              Welcome to AgriSphere
            </h1>
            <p className="text-sm text-[#64748B]">
              Your farm, your information, all in one place.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleContinue}
            disabled={loading || isRedirecting}
            className="w-full py-3 px-4 rounded-xl bg-white hover:bg-[#F8FAF6] border border-slate-300 hover:border-[#15803D] text-slate-800 font-bold text-sm flex items-center justify-center gap-3 shadow-xs transition-all disabled:opacity-60 cursor-pointer"
          >
            {loading || isRedirecting ? (
              <Loader2 className="w-5 h-5 animate-spin text-[#15803D]" />
            ) : (
              <GoogleMark />
            )}
            <span>
              {loading || isRedirecting ? 'Connecting to Google...' : 'Continue with Google'}
            </span>
          </button>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-[#64748B]">
            <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
            <span>Protected by Google Sign-In &amp; encrypted face verification</span>
          </div>
        </div>

        {/* Back to Dashboard Link */}
        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#15803D] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
