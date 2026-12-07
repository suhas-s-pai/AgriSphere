import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Camera,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Sun,
  UserCheck,
} from 'lucide-react';
import { analyzeVideoFrame, loadFaceModels } from '../../services/faceRecognitionService.js';
import { faceApi } from '../../services/api.js';

const CHALLENGE_LABELS = {
  look_left: 'Slowly turn your head to the LEFT',
  look_right: 'Slowly turn your head to the RIGHT',
};

/**
 * Reusable live camera + @vladmandic/face-api detection + server-issued liveness challenge component.
 * Used in both Combined Onboarding (enroll) and Returning Session Verification (verify).
 */
const FaceCameraCapture = ({
  mode = 'enroll', // 'enroll' | 'verify'
  disabled = false,
  disabledReason = '',
  buttonLabel = 'Start Face Enrollment',
  onCaptureComplete,
}) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);
  const activeChallengeRef = useRef(null);
  const baselineRef = useRef(null);
  const samplesRef = useRef([]);
  const startTimeRef = useRef(0);
  const isSubmittingRef = useRef(false);

  const [phase, setPhase] = useState('idle'); // 'idle' | 'loading_models' | 'requesting_camera' | 'positioning' | 'challenge' | 'submitting' | 'success' | 'error'
  const [statusMessage, setStatusMessage] = useState('Position your face inside the frame when ready.');
  const [errorMessage, setErrorMessage] = useState('');
  const [faceDetectedOk, setFaceDetectedOk] = useState(false);
  const [challengeType, setChallengeType] = useState(null);
  const [progressPct, setProgressPct] = useState(0);

  const stopCamera = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const startSession = async () => {
    if (disabled) {
      setErrorMessage(disabledReason || 'Please complete the required fields above first.');
      return;
    }

    setErrorMessage('');
    setFaceDetectedOk(false);
    setProgressPct(10);
    baselineRef.current = null;
    samplesRef.current = [];
    activeChallengeRef.current = null;
    isSubmittingRef.current = false;

    try {
      setPhase('loading_models');
      setStatusMessage('Loading local face recognition models...');
      await loadFaceModels();
      setProgressPct(25);

      setPhase('requesting_camera');
      setStatusMessage('Requesting camera permission...');
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Camera access is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      // Request unpredictable single-use challenge from backend
      const challengeRes = await faceApi.requestChallenge();
      const ch = challengeRes?.data?.data;
      if (!ch?.challengeId || !ch?.challengeType) {
        throw new Error('Unable to obtain a server liveness challenge.');
      }

      activeChallengeRef.current = ch;
      setChallengeType(ch.challengeType);
      setPhase('positioning');
      setProgressPct(40);
      setStatusMessage('Position your face inside the frame and look directly at the camera.');

      // Detection loop every 300ms
      let centeredFrames = 0;
      intervalRef.current = setInterval(async () => {
        if (!videoRef.current || isSubmittingRef.current) return;

        try {
          const analysis = await analyzeVideoFrame(videoRef.current);

          if (analysis.status === 'no_face') {
            setFaceDetectedOk(false);
            centeredFrames = 0;
            setStatusMessage('Position your face inside the frame.');
            return;
          }

          if (analysis.status === 'multiple_faces') {
            setFaceDetectedOk(false);
            centeredFrames = 0;
            setStatusMessage('Multiple faces detected. Ensure only you are in the frame.');
            return;
          }

          if (analysis.status === 'too_far') {
            setFaceDetectedOk(false);
            centeredFrames = 0;
            setStatusMessage(analysis.message);
            return;
          }

          if (analysis.status !== 'ok') return;

          setFaceDetectedOk(true);

          // Step 1: Capture stable frontal baseline (3 consecutive centered frames)
          if (!baselineRef.current) {
            centeredFrames += 1;
            setStatusMessage('Keep your face clearly visible and look straight ahead...');
            if (centeredFrames >= 3) {
              baselineRef.current = {
                yawRatio: analysis.yawRatio,
                descriptor: analysis.descriptor,
                score: analysis.score,
              };
              startTimeRef.current = Date.now();
              samplesRef.current = [analysis.yawRatio];
              setPhase('challenge');
              setProgressPct(65);
              setStatusMessage(CHALLENGE_LABELS[ch.challengeType] || 'Follow the head movement prompt.');
            }
            return;
          }

          // Step 2: Track head movement for server-issued challenge
          samplesRef.current.push(analysis.yawRatio);
          const baseYaw = baselineRef.current.yawRatio;
          const delta = analysis.yawRatio - baseYaw;
          const requiredShift = 0.08;

          const passedDirection =
            (ch.challengeType === 'look_left' && delta >= requiredShift) ||
            (ch.challengeType === 'look_right' && delta <= -requiredShift);

          if (passedDirection && samplesRef.current.length >= 3) {
            isSubmittingRef.current = true;
            clearInterval(intervalRef.current);
            intervalRef.current = null;

            const durationMs = Math.max(300, Date.now() - startTimeRef.current);
            const peakYaw =
              ch.challengeType === 'look_left'
                ? Math.max(...samplesRef.current)
                : Math.min(...samplesRef.current);

            setPhase('submitting');
            setProgressPct(85);
            setStatusMessage(
              mode === 'enroll'
                ? 'Encrypting and saving your face template...'
                : 'Verifying your identity...'
            );

            try {
              await onCaptureComplete({
                challengeId: ch.challengeId,
                challengeType: ch.challengeType,
                descriptor: baselineRef.current.descriptor,
                qualityScore: baselineRef.current.score,
                livenessEvidence: {
                  baselineYaw: baseYaw,
                  peakYaw,
                  samplesCount: samplesRef.current.length,
                  durationMs,
                  faceCountSeries: samplesRef.current.map(() => 1),
                },
              });
              setPhase('success');
              setProgressPct(100);
              setStatusMessage(
                mode === 'enroll'
                  ? 'Face enrollment completed successfully!'
                  : 'Face verification successful!'
              );
              stopCamera();
            } catch (submitErr) {
              const msg =
                submitErr?.response?.data?.message ||
                submitErr?.message ||
                'Face authentication failed. Please retry.';
              setPhase('error');
              setErrorMessage(msg);
              setStatusMessage(msg);
              stopCamera();
            }
          }
        } catch (frameErr) {
          console.warn('Frame analysis error:', frameErr);
        }
      }, 300);
    } catch (err) {
      stopCamera();
      let msg = err?.response?.data?.message || err?.message || 'Unable to access camera.';
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        msg = 'Camera permission is required. Please allow camera access in your browser settings and try again.';
      } else if (err?.name === 'NotFoundError') {
        msg = 'No camera device was found on this device.';
      }
      setPhase('error');
      setErrorMessage(msg);
      setStatusMessage(msg);
    }
  };

  return (
    <div className="space-y-4">
      {/* Camera Viewport + Overlay */}
      <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 aspect-[4/3] max-h-[340px] w-full flex items-center justify-center">
        <video
          ref={videoRef}
          muted
          playsInline
          className={`w-full h-full object-cover scale-x-[-1] ${
            phase === 'idle' || phase === 'error' || phase === 'success' ? 'opacity-25' : 'opacity-100'
          }`}
        />

        {/* Oval Face Guide Frame */}
        {(phase === 'positioning' || phase === 'challenge' || phase === 'submitting') && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div
              className={`w-48 h-60 sm:w-52 sm:h-64 rounded-full border-4 transition-colors duration-300 ${
                faceDetectedOk ? 'border-emerald-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]' : 'border-amber-300/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]'
              }`}
            />
          </div>
        )}

        {/* Challenge Direction Overlay */}
        {phase === 'challenge' && challengeType && (
          <div className="absolute top-3 inset-x-3 flex justify-center pointer-events-none">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#14532D]/95 text-white text-xs sm:text-sm font-bold shadow-lg border border-emerald-400/50 animate-pulse">
              {challengeType === 'look_left' ? (
                <>
                  <ArrowLeft className="w-4 h-4 text-emerald-300" />
                  <span>Look Left</span>
                </>
              ) : (
                <>
                  <span>Look Right</span>
                  <ArrowRight className="w-4 h-4 text-emerald-300" />
                </>
              )}
            </div>
          </div>
        )}

        {/* Idle / Success / Error Center Overlay */}
        {(phase === 'idle' || phase === 'loading_models' || phase === 'requesting_camera' || phase === 'success' || phase === 'error') && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center text-white bg-slate-950/60">
            {phase === 'success' ? (
              <div className="space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                <p className="text-sm font-bold text-emerald-200">{statusMessage}</p>
              </div>
            ) : phase === 'error' ? (
              <div className="space-y-3 max-w-sm">
                <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
                <p className="text-xs sm:text-sm font-semibold text-rose-200">{errorMessage}</p>
                <button
                  type="button"
                  onClick={startSession}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry Camera Check
                </button>
              </div>
            ) : phase === 'loading_models' || phase === 'requesting_camera' ? (
              <div className="space-y-2">
                <Loader2 className="w-9 h-9 text-emerald-400 animate-spin mx-auto" />
                <p className="text-xs sm:text-sm font-medium">{statusMessage}</p>
              </div>
            ) : (
              <div className="space-y-3 max-w-xs">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center mx-auto">
                  <Camera className="w-6 h-6 text-emerald-300" />
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Click below to enable your camera and complete a quick live face check.
                </p>
                <button
                  type="button"
                  onClick={startSession}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold shadow-md transition-colors cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" />
                  {buttonLabel}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Live Status + Progress Bar */}
      <div className="bg-[#F8FAF6] border border-slate-200 rounded-xl p-3.5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#14532D] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
            <span>{statusMessage}</span>
          </span>
          <span className="text-[11px] font-bold text-[#15803D]">{progressPct}%</span>
        </div>
        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#15803D] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Lighting & Positioning Instructions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#64748B]">
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
          <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>Ensure bright, even lighting on your face</span>
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
          <UserCheck className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
          <span>Keep only one face centered inside the frame</span>
        </div>
      </div>
    </div>
  );
};

export default FaceCameraCapture;
