import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, AlertCircle, Sprout, ArrowLeft, ShieldCheck } from 'lucide-react';
import { supabase, isSupabaseAuthConfigured } from '../../lib/supabase.js';
import { useAuth } from '../../context/AuthContext.jsx';

const POST_AUTH_REDIRECT_KEY = 'agrisphere_post_auth_redirect';

const AuthCallbackPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { syncGoogleSessionWithBackend } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const completeGoogleCallback = async () => {
      const oauthError =
        searchParams.get('error_description') ||
        searchParams.get('error');

      if (oauthError) {
        if (!cancelled) {
          setError(decodeURIComponent(oauthError));
        }
        return;
      }

      if (!isSupabaseAuthConfigured || !supabase) {
        if (!cancelled) {
          setError('Supabase Google OAuth is not configured in client environment variables.');
        }
        return;
      }

      try {
        let session = null;
        const { data: initialData, error: initialErr } = await supabase.auth.getSession();
        if (initialErr) throw initialErr;
        session = initialData?.session || null;

        // If PKCE code is in URL and session wasn't exchanged automatically yet, exchange it now
        const authCode = searchParams.get('code');
        if (!session && authCode) {
          const { data: exchangeData, error: exchangeErr } =
            await supabase.auth.exchangeCodeForSession(authCode);
          if (exchangeErr) throw exchangeErr;
          session = exchangeData?.session || null;
        }

        if (!session?.access_token) {
          throw new Error(
            'Could not complete Google sign-in session. Please try continuing with Google again.'
          );
        }

        const result = await syncGoogleSessionWithBackend(session.access_token);
        if (!result.success) {
          await supabase.auth.signOut().catch(() => {});
          if (!cancelled) {
            setError(result.message || 'Account verification failed.');
          }
          return;
        }

        if (cancelled) return;

        if (result.needsCombinedOnboarding || result.needsOnboarding) {
          navigate('/onboarding', { replace: true });
          return;
        }

        if (!result.faceVerifiedForSession) {
          navigate('/face-verify', { replace: true });
          return;
        }

        if (Number(result.fieldCount || 0) === 0) {
          navigate('/field-registration', { replace: true });
          return;
        }

        // Mandatory field selection on every sign-in (unless already selected in this session)
        let sessionFieldId = null;
        try {
          sessionFieldId = sessionStorage.getItem('agrisphere_selected_field_id');
        } catch {
          // ignore
        }
        if (!sessionFieldId) {
          navigate('/select-field', { replace: true });
          return;
        }

        let target = '/dashboard';
        try {
          const savedRedirect = sessionStorage.getItem(POST_AUTH_REDIRECT_KEY);
          if (savedRedirect && savedRedirect.startsWith('/')) {
            target = savedRedirect;
          }
          sessionStorage.removeItem(POST_AUTH_REDIRECT_KEY);
        } catch {
          // ignore
        }

        navigate(target, { replace: true });
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || 'Google authentication failed. Please try again.');
        }
      }
    };

    completeGoogleCallback();

    return () => {
      cancelled = true;
    };
  }, [searchParams, navigate, syncGoogleSessionWithBackend]);

  return (
    <div className="min-h-screen bg-[#F8FAF6] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-lg p-8 text-center space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-[#14532D] text-emerald-300 flex items-center justify-center mx-auto shadow-sm">
          <Sprout className="w-6 h-6" />
        </div>

        {error ? (
          <>
            <div className="space-y-2">
              <h1 className="text-xl font-bold text-slate-900">Google Sign-In Interrupted</h1>
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2 text-left">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            </div>

            <Link
              to="/login"
              className="w-full py-3 px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Sign In</span>
            </Link>
          </>
        ) : (
          <>
            <div className="space-y-2">
              <Loader2 className="w-8 h-8 animate-spin text-[#15803D] mx-auto" />
              <h1 className="text-xl font-bold text-[#14532D]">Verifying Google Account</h1>
              <p className="text-xs text-[#64748B] leading-relaxed">
                Matching your verified Google email with your AgriSphere profile and preparing your workspace...
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#15803D] bg-[#DCFCE7] px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Secured via Supabase Auth</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AuthCallbackPage;
