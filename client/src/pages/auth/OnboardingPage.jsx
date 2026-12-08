import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sprout,
  User,
  Mail,
  ShieldCheck,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Lock,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { faceApi } from '../../services/api.js';
import FaceCameraCapture from '../../components/auth/FaceCameraCapture.jsx';

const OnboardingPage = () => {
  const navigate = useNavigate();
  const {
    user,
    isAuthenticated,
    isInitializing,
    needsCombinedOnboarding,
    needsFaceVerification,
    needsFieldRegistration,
    setFaceSessionToken,
    refreshAuthState,
    logout,
  } = useAuth();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (user?.full_name && !fullName) {
      setFullName(user.full_name);
    }
  }, [user?.full_name, fullName]);

  useEffect(() => {
    if (isInitializing) return;
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
      return;
    }
    if (!needsCombinedOnboarding) {
      if (needsFaceVerification) {
        navigate('/face-verify', { replace: true });
      } else if (needsFieldRegistration) {
        navigate('/field-registration', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [
    isInitializing,
    isAuthenticated,
    needsCombinedOnboarding,
    needsFaceVerification,
    needsFieldRegistration,
    navigate,
  ]);

  const handleFaceEnrollCapture = async ({
    challengeId,
    descriptor,
    livenessEvidence,
    qualityScore,
  }) => {
    setError('');
    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      throw new Error('Please enter your full name (at least 2 characters) in Section A first.');
    }
    if (!consentAccepted) {
      throw new Error('Please accept the biometric enrollment consent checkbox before enrolling.');
    }

    let res;
    try {
      res = await faceApi.enroll({
        fullName: trimmedName,
        challengeId,
        descriptor,
        livenessEvidence,
        qualityScore,
        consentAccepted: true,
      });
    } catch (err) {
      if (err?.response?.data?.code === 'FACE_ALREADY_ENROLLED') {
        await refreshAuthState();
        navigate('/face-verify', { replace: true });
        return;
      }
      throw err;
    }

    const data = res?.data?.data;
    if (!data?.faceSessionToken) {
      throw new Error('Enrollment succeeded but session token was missing.');
    }

    setCompleted(true);
    setFaceSessionToken(data.faceSessionToken, data.user || { ...user, full_name: trimmedName });
    setTimeout(() => {
      navigate('/field-registration', { replace: true });
    }, 900);
  };

  if (isInitializing || !user) {
    return (
      <div className="min-h-screen bg-[#F8FAF6] flex items-center justify-center p-4">
        <Loader2 className="w-7 h-7 animate-spin text-[#15803D]" />
      </div>
    );
  }

  const nameValid = fullName.trim().length >= 2;
  const readyForCamera = nameValid && consentAccepted;

  return (
    <div className="min-h-screen bg-[#F8FAF6] py-8 px-4 flex items-center justify-center">
      <div className="w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-7">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#14532D] text-emerald-300 flex items-center justify-center shrink-0">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#14532D]">
                Complete Your Farmer Profile
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B]">
                Set up your AgriSphere account and secure it with face authentication.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 self-start sm:self-auto cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {completed && (
          <div className="p-4 rounded-xl bg-[#DCFCE7] border border-emerald-200 text-xs sm:text-sm text-[#14532D] flex items-center gap-2.5 font-semibold">
            <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
            <span>Profile saved and face enrolled! Redirecting to register your agricultural field...</span>
          </div>
        )}

        {/* SECTION A: Basic Farmer Information */}
        <section className="rounded-xl border border-slate-200 bg-[#F8FAF6]/60 p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <div className="w-7 h-7 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center text-xs font-extrabold">
              A
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-[#14532D]">
                Basic Farmer Information
              </h2>
              <p className="text-xs text-[#64748B]">
                Verify your identity details from your Google account.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.full_name || 'Farmer'}
                className="w-14 h-14 rounded-full border-2 border-emerald-200 object-cover shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold text-lg shrink-0">
                {(fullName || user.email || 'F').charAt(0).toUpperCase()}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 w-full">
              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Farmer Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-[#1F2937] focus:border-[#15803D] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Google Email (Verified & Read-Only)
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    readOnly
                    value={user.email || ''}
                    className="w-full rounded-lg border border-slate-200 bg-slate-100 pl-9 pr-3 py-2 text-sm text-slate-600 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION B: Face Authentication Enrollment */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center text-xs font-extrabold">
                B
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[#14532D]">
                  Face Authentication Enrollment
                </h2>
                <p className="text-xs text-[#64748B]">
                  Protects your registered agricultural fields and farm records from unauthorized access.
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] bg-[#DCFCE7] px-2.5 py-1 rounded-full">
              <Lock className="w-3 h-3" />
              AES-256-GCM Encrypted
            </span>
          </div>

          {/* Biometric Privacy & Consent */}
          <label className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F8FAF6] border border-slate-200 cursor-pointer text-xs text-slate-700 leading-relaxed">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-0.5 rounded border-slate-300 text-[#15803D] focus:ring-[#15803D]"
            />
            <span>
              <strong className="text-[#14532D]">Biometric Enrollment Consent: </strong>
              I consent to AgriSphere extracting a mathematical facial descriptor (no raw photos are stored) and encrypting it securely on the backend to verify my identity on future logins.
            </span>
          </label>

          {/* Live Camera Enrollment */}
          <FaceCameraCapture
            mode="enroll"
            disabled={!readyForCamera}
            disabledReason={
              !nameValid
                ? 'Please enter your full name in Section A first.'
                : 'Please check the Biometric Enrollment Consent box above.'
            }
            buttonLabel="Start Face Enrollment"
            onCaptureComplete={handleFaceEnrollCapture}
          />
        </section>

        <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
            Both your name and live face enrollment are required before registering your field.
          </span>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
