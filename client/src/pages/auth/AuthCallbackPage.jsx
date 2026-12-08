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
      const hashParams = new URLSearchParams(
        window.location.hash ? window.location.hash.replace(/^#/, '') : ''
      );
      const oauthError =
        searchParams.get('error_description') ||
        searchParams.get('error') ||
        searchParams.get('error_code') ||
        hashParams.get('error_description') ||
        hashParams.get('error') ||
        hashParams.get('error_code');

      if (oauthError) {
        if (!cancelled) {
          setError(decodeURIComponent(oauthError.replace(/\+/g, ' ')));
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
        // Wait for Supabase's initial URL detection/exchange and preserve any initialization error,
        // because supabase.auth.getSession() swallows errors returned by initializePromise.
        const initResult = await supabase.auth.initialize().catch((err) => ({ error: err }));
        const initError = initResult?.error || null;

        let session = null;
        const { data: initialData, error: initialErr } = await supabase.auth.getSession();
        if (initialErr) throw initialErr;
        session = initialData?.session || null;

        // Recover implicit-grant hash tokens if they ever arrive without an active session
        const hashAccessToken = hashParams.get('access_token');
        const hashRefreshToken = hashParams.get('refresh_token');
        if (!session && hashAccessToken && hashRefreshToken) {
          const { data: hashSessionData, error: hashSessionErr } =
            await supabase.auth.setSession({
              access_token: hashAccessToken,
              refresh_token: hashRefreshToken,
            });
          if (hashSessionErr) throw hashSessionErr;
          session = hashSessionData?.session || null;
          if (session && window.location.hash) {
            window.history.replaceState(
              window.history.state,
              '',
              window.location.pathname + window.location.search
            );
          }
        }

        // If PKCE code is in URL and initialize() hasn't already failed exchanging it, exchange it now
        const authCode = searchParams.get('code');
        const flowId = searchParams.get('sb_flow_id');
        if (!session && authCode && !initError) {
          try {
            const { data: exchangeData, error: exchangeErr } =
              await supabase.auth.exchangeCodeForSession(
                authCode,
                flowId ? { flowId } : undefined
              );
            if (exchangeErr) throw exchangeErr;
            session = exchangeData?.session || null;
          } catch (exchangeErr) {
            // If Supabase's detectSessionInUrl exchanged the code concurrently, re-check session once
            const { data: retryData } = await supabase.auth.getSession();
            session = retryData?.session || null;
            if (!session) {
              throw exchangeErr;
            }
          }
        }

        if (!session && initError) {
          throw initError;
        }

        if (!session?.access_token) {
          throw new Error(
            'No active Google sign-in session or OAuth callback parameters were found. Please return to Sign In and try again.'
          );
        }

        const result = await syncGoogleSessionWithBackend(session.access_token);
        if (cancelled) return;

        if (!result.success) {
          await supabase.auth.signOut().catch(() => {});
          setError(result.message || 'Account verification failed.');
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

        let target = '/my-farm';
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
