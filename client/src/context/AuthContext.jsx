import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { authApi, profileApi, sellerApi } from '../services/api.js';
import { supabase, isSupabaseAuthConfigured } from '../lib/supabase.js';

const AuthContext = createContext(null);

const TOKEN_KEY = 'agrisphere_auth_token';
const USER_KEY = 'agrisphere_auth_user';
const SELLER_KEY = 'agrisphere_auth_seller';
const FACE_SESSION_KEY = 'agrisphere_face_session';
const POST_AUTH_REDIRECT_KEY = 'agrisphere_post_auth_redirect';
const PREFERRED_ROLE_KEY = 'agrisphere_preferred_role';

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) || null;
    } catch {
      return null;
    }
  });

  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [sellerProfile, setSellerProfile] = useState(() => {
    try {
      const saved = localStorage.getItem(SELLER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [profileCompleted, setProfileCompleted] = useState(false);
  const [faceEnrolled, setFaceEnrolled] = useState(false);
  const [fieldCount, setFieldCount] = useState(0);
  const [faceVerifiedForSession, setFaceVerifiedForSession] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authModalState, setAuthModalState] = useState({
    isOpen: false,
    initialRole: 'farmer',
  });
  const inFlightSyncRef = useRef({ token: null, promise: null });
  const lastSuccessSyncRef = useRef({ token: null, result: null, at: 0 });

  const clearAuthError = useCallback(() => setAuthError(''), []);

  const persistSessionData = useCallback((accessToken, nextUser, nextSeller, meta = {}) => {
    const onboardingFlag = typeof meta === 'boolean' ? meta : Boolean(meta?.needsOnboarding);
    setToken(accessToken || null);
    setUser(nextUser || null);
    setSellerProfile(nextSeller || null);
    setNeedsOnboarding(onboardingFlag);

    if (typeof meta === 'object' && meta !== null) {
      if (meta.profileCompleted !== undefined) setProfileCompleted(Boolean(meta.profileCompleted));
      if (meta.faceEnrolled !== undefined) setFaceEnrolled(Boolean(meta.faceEnrolled));
      if (meta.fieldCount !== undefined) setFieldCount(Number(meta.fieldCount || 0));
      if (meta.faceVerifiedForSession !== undefined) {
        setFaceVerifiedForSession(Boolean(meta.faceVerifiedForSession));
      }
    }

    try {
      if (accessToken) localStorage.setItem(TOKEN_KEY, accessToken);
      else localStorage.removeItem(TOKEN_KEY);

      if (nextUser) localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      else localStorage.removeItem(USER_KEY);

      if (nextSeller) localStorage.setItem(SELLER_KEY, JSON.stringify(nextSeller));
      else localStorage.removeItem(SELLER_KEY);
    } catch {
      // ignore storage write failures
    }
  }, []);

  const clearLocalSession = useCallback(() => {
    lastSuccessSyncRef.current = { token: null, result: null, at: 0 };
    setProfileCompleted(false);
    setFaceEnrolled(false);
    setFieldCount(0);
    setFaceVerifiedForSession(false);
    try {
      sessionStorage.removeItem(FACE_SESSION_KEY);
      sessionStorage.removeItem('agrisphere_selected_field_id');
      localStorage.removeItem('agrisphere_registered_farm_v1');
      localStorage.removeItem('agrisphere_soil_test_v1');
    } catch {
      // ignore
    }
    persistSessionData(null, null, null, {
      needsOnboarding: false,
      profileCompleted: false,
      faceEnrolled: false,
      fieldCount: 0,
      faceVerifiedForSession: false,
    });
  }, [persistSessionData]);

  const syncGoogleSessionWithBackend = useCallback(
    async (accessToken) => {
      if (!accessToken) {
        clearLocalSession();
        return { success: false, message: 'No active Google session found.' };
      }

      if (
        lastSuccessSyncRef.current.token === accessToken &&
        lastSuccessSyncRef.current.result &&
        Date.now() - lastSuccessSyncRef.current.at < 5000
      ) {
        return lastSuccessSyncRef.current.result;
      }

      if (
        inFlightSyncRef.current.token === accessToken &&
        inFlightSyncRef.current.promise
      ) {
        return inFlightSyncRef.current.promise;
      }

      const syncPromise = (async () => {
        try {
          const res = await authApi.syncGoogleSession(accessToken);
          const payload = res?.data?.data;
          if (!payload?.user) {
            throw new Error('Invalid authentication response from server.');
          }

          persistSessionData(
            accessToken,
            payload.user,
            payload.sellerProfile || null,
            {
              needsOnboarding: Boolean(payload.needsOnboarding),
              profileCompleted: Boolean(payload.profileCompleted),
              faceEnrolled: Boolean(payload.faceEnrolled),
              fieldCount: Number(payload.fieldCount || 0),
              faceVerifiedForSession: Boolean(payload.faceVerifiedForSession),
            }
          );
          setAuthError('');

          const successResult = {
            success: true,
            user: payload.user,
            sellerProfile: payload.sellerProfile || null,
            needsOnboarding: Boolean(payload.needsOnboarding),
            needsCombinedOnboarding: Boolean(payload.needsCombinedOnboarding),
            profileCompleted: Boolean(payload.profileCompleted),
            faceEnrolled: Boolean(payload.faceEnrolled),
            fieldCount: Number(payload.fieldCount || 0),
            faceVerifiedForSession: Boolean(payload.faceVerifiedForSession),
          };
          lastSuccessSyncRef.current = {
            token: accessToken,
            result: successResult,
            at: Date.now(),
          };
          return successResult;
        } catch (error) {
          let msg =
            error?.response?.data?.message ||
            error?.response?.data?.error?.message;
          let code =
            error?.response?.data?.code ||
            error?.response?.data?.error?.code ||
            'GOOGLE_SESSION_SYNC_FAILED';
          if (!msg) {
            if (error?.code === 'ECONNABORTED') {
              code = 'BACKEND_TIMEOUT';
              msg = 'AgriSphere backend verification timed out. Please ensure the backend server is running and try again.';
            } else if (!error?.response) {
              code = 'BACKEND_UNREACHABLE';
              msg = 'Cannot connect to the AgriSphere backend server. Please make sure the backend server is running on port 5000 and try again.';
            } else {
              msg = `AgriSphere backend verification failed (HTTP ${error.response.status}). Please check the backend server logs and try again.`;
            }
          }
          setAuthError(msg);
          clearLocalSession();
          return {
            success: false,
            code,
            message: msg,
          };
        } finally {
          if (inFlightSyncRef.current.token === accessToken) {
            inFlightSyncRef.current = { token: null, promise: null };
          }
        }
      })();

      inFlightSyncRef.current = { token: accessToken, promise: syncPromise };
      return syncPromise;
    },
    [clearLocalSession, persistSessionData]
  );

  // Restore Supabase OAuth session & listen for token refreshes / sign-out
  useEffect(() => {
    let mounted = true;

    const bootstrapSession = async () => {
      try {
        if (window.location.pathname === '/auth/callback') {
          if (mounted) setIsInitializing(false);
          return;
        }

        if (supabase) {
          const { data, error } = await supabase.auth.getSession();
          if (!error && data?.session?.access_token) {
            await syncGoogleSessionWithBackend(data.session.access_token);
            if (mounted) setIsInitializing(false);
            return;
          }
        }

        // Fallback check if an existing session token is stored during migration
        const savedToken = localStorage.getItem(TOKEN_KEY);
        if (savedToken) {
          try {
            const res = await authApi.getMe();
            const payload = res?.data?.data;
            if (mounted && payload?.user) {
              persistSessionData(
                savedToken,
                payload.user,
                payload.sellerProfile || null,
                {
                  needsOnboarding: Boolean(payload.needsOnboarding),
                  profileCompleted: Boolean(payload.profileCompleted),
                  faceEnrolled: Boolean(payload.faceEnrolled),
                  fieldCount: Number(payload.fieldCount || 0),
                  faceVerifiedForSession: Boolean(payload.faceVerifiedForSession),
                }
              );
            }
          } catch {
            if (mounted) clearLocalSession();
          }
        }
      } finally {
        if (mounted) setIsInitializing(false);
      }
    };

    bootstrapSession();

    let subscription = null;
    if (supabase) {
      const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (!mounted) return;
        if (event === 'SIGNED_OUT') {
          clearLocalSession();
          return;
        }
        if (
          (event === 'TOKEN_REFRESHED' ||
            (event === 'SIGNED_IN' && window.location.pathname !== '/auth/callback')) &&
          session?.access_token
        ) {
          await syncGoogleSessionWithBackend(session.access_token);
        }
      });
      subscription = data?.subscription || null;
    }

    return () => {
      mounted = false;
      if (subscription) subscription.unsubscribe();
    };
  }, [clearLocalSession, persistSessionData, syncGoogleSessionWithBackend]);

  const signInWithGoogle = async ({ redirectToPath = '/dashboard', preferredRole = null } = {}) => {
    if (!isSupabaseAuthConfigured || !supabase) {
      const msg =
        'Google Sign-In is not configured yet. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your client environment.';
      setAuthError(msg);
      return {
        success: false,
        message: msg,
      };
    }

    setAuthError('');
    setLoading(true);
    try {
      try {
        sessionStorage.setItem(POST_AUTH_REDIRECT_KEY, redirectToPath || '/dashboard');
        if (preferredRole) {
          sessionStorage.setItem(PREFERRED_ROLE_KEY, preferredRole);
        } else {
          sessionStorage.removeItem(PREFERRED_ROLE_KEY);
        }
      } catch {
        // ignore sessionStorage errors
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: 'offline',
            prompt: 'select_account',
          },
        },
      });

      if (error) {
        return {
          success: false,
          message: error.message || 'Unable to start Google authentication.',
        };
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error?.message || 'Google authentication failed to initialize.',
      };
    } finally {
      setLoading(false);
    }
  };

  const completeOnboarding = async (onboardingData) => {
    setLoading(true);
    try {
      const res = await authApi.completeOnboarding(onboardingData);
      const payload = res?.data?.data;
      if (payload?.user) {
        persistSessionData(
          token,
          payload.user,
          payload.sellerProfile || null,
          false
        );
      }
      return {
        success: true,
        user: payload?.user,
        sellerProfile: payload?.sellerProfile || null,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error?.response?.data?.message || 'Unable to complete account setup.',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setAuthError('');
    setLoading(true);
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
      await authApi.logout().catch(() => {});
    } finally {
      clearLocalSession();
      setLoading(false);
    }
  };

  const deleteAccount = async (confirmationText) => {
    setLoading(true);
    try {
      const res = await profileApi.deleteAccount(confirmationText);
      if (supabase) {
        await supabase.auth.signOut().catch(() => {});
      }
      clearLocalSession();
      return {
        success: true,
        message: res?.data?.message || 'Account deleted successfully.',
      };
    } catch (error) {
      return {
        success: false,
        code: error?.response?.data?.code || 'DELETE_ACCOUNT_FAILED',
        message: error?.response?.data?.message || 'Unable to delete account.',
      };
    } finally {
      setLoading(false);
    }
  };

  const upgradeToSeller = async (sellerData) => {
    setLoading(true);
    try {
      const res = await authApi.upgradeToSeller(sellerData);
      const { user: updatedUser, sellerProfile: newSeller } = res.data.data;
      persistSessionData(token, updatedUser, newSeller, false);
      return { success: true, sellerProfile: newSeller };
    } catch (error) {
      const msg = error?.response?.data?.message || 'Failed to create seller profile.';
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const updateSellerProfile = async (updates) => {
    setLoading(true);
    try {
      const res = await sellerApi.updateProfile(updates);
      const updatedSeller = res.data.data;
      setSellerProfile(updatedSeller);
      localStorage.setItem(SELLER_KEY, JSON.stringify(updatedSeller));
      return { success: true, sellerProfile: updatedSeller };
    } catch (error) {
      const msg = error?.response?.data?.message || 'Failed to update seller profile.';
      return { success: false, message: msg };
    } finally {
      setLoading(false);
    }
  };

  const submitDocument = async (docData) => {
    try {
      const res = await sellerApi.uploadDocument(docData);
      return { success: true, document: res.data.data };
    } catch (error) {
      return {
        success: false,
        message: error?.response?.data?.message || 'Document submission failed.',
      };
    }
  };

  const openAuthModal = useCallback((_mode = 'login', initialRole = 'farmer') => {
    setAuthModalState({
      isOpen: true,
      initialRole,
    });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalState((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const setFaceSessionToken = useCallback((sessionToken, updatedUser = null) => {
    try {
      if (sessionToken) {
        sessionStorage.setItem(FACE_SESSION_KEY, sessionToken);
      } else {
        sessionStorage.removeItem(FACE_SESSION_KEY);
      }
    } catch {
      // ignore
    }
    setFaceVerifiedForSession(Boolean(sessionToken));
    if (sessionToken) {
      setFaceEnrolled(true);
      setProfileCompleted(true);
      setNeedsOnboarding(false);
    }
    if (updatedUser) {
      setUser(updatedUser);
      try {
        localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
      } catch {
        // ignore
      }
    }
  }, []);

  const refreshAuthState = useCallback(async () => {
    try {
      const res = await authApi.getMe();
      const payload = res?.data?.data;
      if (payload?.user) {
        persistSessionData(token, payload.user, payload.sellerProfile || null, {
          needsOnboarding: Boolean(payload.needsOnboarding),
          profileCompleted: Boolean(payload.profileCompleted),
          faceEnrolled: Boolean(payload.faceEnrolled),
          fieldCount: Number(payload.fieldCount || 0),
          faceVerifiedForSession: Boolean(payload.faceVerifiedForSession),
        });
      }
      return payload || null;
    } catch {
      return null;
    }
  }, [persistSessionData, token]);

  const isSeller = Boolean(user && ['farmer', 'shop', 'fpo', 'supplier'].includes(user.role));
  const isVerifiedSeller = Boolean(
    sellerProfile &&
      sellerProfile.verification_status === 'approved' &&
      sellerProfile.is_verified_badge
  );
  const isAuthenticated = Boolean(token && user);
  const needsCombinedOnboarding = Boolean(isAuthenticated && (!profileCompleted || !faceEnrolled));
  const needsFaceVerification = Boolean(
    isAuthenticated && profileCompleted && faceEnrolled && !faceVerifiedForSession
  );
  const needsFieldRegistration = Boolean(
    isAuthenticated && profileCompleted && faceEnrolled && faceVerifiedForSession && fieldCount === 0
  );
  const isFullyVerifiedFarmer = Boolean(
    isAuthenticated && profileCompleted && faceEnrolled && faceVerifiedForSession && fieldCount > 0
  );

  const value = {
    user,
    sellerProfile,
    token,
    isAuthenticated,
    isInitializing,
    needsOnboarding,
    profileCompleted,
    faceEnrolled,
    fieldCount,
    setFieldCount,
    faceVerifiedForSession,
    needsCombinedOnboarding,
    needsFaceVerification,
    needsFieldRegistration,
    isFullyVerifiedFarmer,
    isSeller,
    isVerifiedSeller,
    isSupabaseAuthConfigured,
    role: user?.role || 'guest',
    loading,
    authError,
    clearAuthError,
    authModalState,
    openAuthModal,
    closeAuthModal,
    signInWithGoogle,
    syncGoogleSessionWithBackend,
    completeOnboarding,
    setFaceSessionToken,
    refreshAuthState,
    logout,
    deleteAccount,
    upgradeToSeller,
    updateSellerProfile,
    submitDocument,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
