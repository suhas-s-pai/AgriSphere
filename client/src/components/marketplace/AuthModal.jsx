import React, { useState } from 'react';
import { X, Sprout, ShieldCheck, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';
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

const AuthModal = () => {
  const { authModalState, closeAuthModal, signInWithGoogle, loading } = useAuth();
  const [errorMsg, setErrorMsg] = useState('');
  const [isRedirecting, setIsRedirecting] = useState(false);

  if (!authModalState.isOpen) return null;

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setIsRedirecting(true);
    try {
      const currentPath =
        typeof window !== 'undefined' ? window.location.pathname || '/dashboard' : '/dashboard';
      const res = await signInWithGoogle({
        redirectToPath: currentPath,
        preferredRole: authModalState.initialRole || null,
      });
      if (!res.success) {
        setErrorMsg(res.message || 'Unable to start Google sign-in.');
        setIsRedirecting(false);
      }
    } catch {
      setErrorMsg('Failed to connect to Google Sign-In.');
      setIsRedirecting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      onClick={closeAuthModal}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-8 relative text-[#1F2937] space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Close sign in dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#14532D] text-[#F5D06B] flex items-center justify-center shadow-xs shrink-0">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#14532D] leading-tight">
              Continue to AgriSphere
            </h2>
            <p className="text-xs text-[#64748B]">
              Sign in with Google to access marketplace, orders, and farm records.
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading || isRedirecting}
          className="w-full py-3 px-4 rounded-2xl bg-white hover:bg-[#F8FAF6] border-2 border-slate-200 hover:border-[#15803D] text-[#1F2937] font-bold text-sm shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-60"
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

        <div className="rounded-xl bg-[#F8FAF6] border border-slate-200/80 p-3.5 space-y-2 text-[11px] text-slate-600">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
            <span>No password required — one click with your verified Google account.</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
            <span>Existing sellers &amp; buyers retain all listings and orders automatically.</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;
