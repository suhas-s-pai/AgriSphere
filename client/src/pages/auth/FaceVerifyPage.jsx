import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sprout,
  ShieldCheck,
  AlertCircle,
  Loader2,
  LogOut,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { faceApi } from '../../services/api.js';
import FaceCameraCapture from '../../components/auth/FaceCameraCapture.jsx';

const FaceVerifyPage = () => {
  const navigate = useNavigate();
  const {
    user,
    isAuthenticated,
    isInitializing,
    needsCombinedOnboarding,
    needsFaceVerification,
    needsFieldRegistration,
    setFaceSessionToken,
    logout,
  } = useAuth();

  const [error, setError] = useState('');
  const [showRecoveryInfo, setShowRecoveryInfo] = useState(false);

  useEffect(() => {
    if (isInitializing) return;
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
      return;
    }
    if (needsCombinedOnboarding) {
      navigate('/onboarding', { replace: true });
      return;
    }
    if (!needsFaceVerification) {
      if (needsFieldRegistration) {
        navigate('/field-registration', { replace: true });
      } else {
        navigate('/select-field', { replace: true });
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

  const handleVerifyCapture = async ({ challengeId, descriptor, livenessEvidence }) => {
    setError('');
    // Step 1: Verify descriptor & liveness against encrypted backend template -> receive 90s single-use token
    const verifyRes = await faceApi.verify({
      challengeId,
      descriptor,
      livenessEvidence,
    });

    const verificationToken = verifyRes?.data?.data?.verificationToken;
    if (!verificationToken) {
      throw new Error('Verification succeeded but single-use token was missing.');
    }

    // Step 2: Immediately consume the single-use 90s token to activate session proof
    const consumeRes = await faceApi.consumeToken(verificationToken);
    const sessionToken = consumeRes?.data?.data?.faceSessionToken;
    if (!sessionToken) {
      throw new Error('Failed to activate verified session.');
    }

    setFaceSessionToken(sessionToken);
    if (needsFieldRegistration) {
      navigate('/field-registration', { replace: true });
    } else {
      navigate('/select-field', { replace: true });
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
      <div className="w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-lg p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#14532D] text-emerald-300 flex items-center justify-center shrink-0">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#14532D]">
                Verify Your Identity
              </h1>
              <p className="text-xs text-[#64748B]">
                Welcome back, <span className="font-semibold text-slate-800">{user.full_name || user.email}</span>. Complete a quick face check to unlock your farm dashboard.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 cursor-pointer shrink-0"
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

        <FaceCameraCapture
          mode="verify"
          buttonLabel="Start Face Verification"
          onCaptureComplete={handleVerifyCapture}
        />

        {/* Safe Recovery Option */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#64748B] flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
              Protected by single-use challenge & 90s verification token
            </span>
            <button
              type="button"
              onClick={() => setShowRecoveryInfo((prev) => !prev)}
              className="inline-flex items-center gap-1 text-[#15803D] font-semibold hover:underline cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Camera / Device Help
            </button>
          </div>

          {showRecoveryInfo && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5">
              <p className="font-bold">Changed devices or having trouble with lighting?</p>
              <p className="leading-relaxed">
                Ensure bright front lighting, remove dark sunglasses, and hold the camera steady at eye level. Your Google account ({user.email}) remains your primary recovery identity—if you need to re-enroll on a new device, contact AgriSphere Support from your verified Google email.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FaceVerifyPage;
