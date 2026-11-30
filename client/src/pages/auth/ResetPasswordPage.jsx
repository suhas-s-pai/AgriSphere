import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sprout,
  ShieldCheck,
  KeyRound,
} from 'lucide-react';
import AuthLayout from '../../components/auth/AuthLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = (searchParams.get('token') || '').trim();
  const { validateResetToken, resetPassword } = useAuth();

  const [checkingToken, setCheckingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const verifyToken = async () => {
      if (!token) {
        if (!cancelled) {
          setTokenValid(false);
          setTokenError('No password reset token was provided in the link.');
          setCheckingToken(false);
        }
        return;
      }

      setCheckingToken(true);
      const result = await validateResetToken(token);
      if (!cancelled) {
        if (result.valid) {
          setTokenValid(true);
          setTokenError('');
        } else {
          setTokenValid(false);
          setTokenError(
            result.message || 'This password reset link is invalid, expired, or already used.'
          );
        }
        setCheckingToken(false);
      }
    };

    verifyToken();
    return () => {
      cancelled = true;
    };
  }, [token, validateResetToken]);

  const validateForm = () => {
    const errors = {};
    if (!password) {
      errors.password = 'New password is required.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    } else if (password.length > 128) {
      errors.password = 'Password must not exceed 128 characters.';
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const res = await resetPassword({
        token,
        password,
        confirmPassword,
      });

      if (res.success) {
        setResetSuccess(true);
      } else {
        setServerError(
          res.message || 'Unable to reset password. Please request a new reset link.'
        );
        if (
          res.code === 'TOKEN_EXPIRED' ||
          res.code === 'TOKEN_ALREADY_USED' ||
          res.code === 'INVALID_TOKEN'
        ) {
          setTokenValid(false);
          setTokenError(res.message);
        }
      }
    } catch {
      setServerError('Network error while resetting password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Set New Password"
      subtitle="Create a strong, secure password for your AgriSphere account."
      badgeText="Password Reset"
    >
      {/* Branding Header */}
      <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-slate-100">
        <div className="w-9 h-9 rounded-xl bg-[#15803D] text-white flex items-center justify-center shadow-xs">
          <Sprout className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-[#14532D] leading-tight">
            AgriSphere Security
          </h2>
          <p className="text-[11px] text-[#64748B]">
            Single-use verified password recovery
          </p>
        </div>
      </div>

      {checkingToken ? (
        <div className="py-10 text-center space-y-3 text-xs">
          <Loader2 className="w-8 h-8 text-[#15803D] animate-spin mx-auto" />
          <p className="font-semibold text-slate-700">
            Verifying your password reset link...
          </p>
          <p className="text-[11px] text-slate-500">
            Please wait a moment while we check token validity.
          </p>
        </div>
      ) : resetSuccess ? (
        <div className="space-y-5 text-xs text-center py-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center shadow-xs border border-emerald-200">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-lg font-black text-[#14532D]">
              Password Updated
            </h3>
            <p className="text-slate-600 max-w-sm mx-auto leading-relaxed">
              Your AgriSphere password has been updated securely and this reset link has been invalidated.
            </p>
          </div>

          <div className="pt-2">
            <Link
              to="/login"
              className="w-full py-3 px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              <span>Sign In With New Password</span>
            </Link>
          </div>
        </div>
      ) : !tokenValid ? (
        <div className="space-y-5 text-xs text-center py-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center border border-red-200">
            <AlertCircle className="w-8 h-8" />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-lg font-black text-slate-900">
              Reset Link Unavailable
            </h3>
            <p className="text-slate-600 max-w-sm mx-auto leading-relaxed">
              {tokenError || 'This password reset link is invalid, expired, or has already been used.'}
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <Link
              to="/forgot-password"
              className="w-full py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white font-bold text-xs shadow-xs transition flex items-center justify-center gap-2"
            >
              <span>Request a New Reset Link</span>
            </Link>

            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#15803D] transition pt-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {serverError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 flex items-start gap-2 text-xs">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{serverError}</span>
            </div>
          )}

          {/* New Password */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              New Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: '' });
                  if (serverError) setServerError('');
                }}
                placeholder="At least 6 characters"
                className={`w-full bg-[#F8FAF6] hover:bg-white focus:bg-white border rounded-xl pl-10 pr-10 py-2.5 text-xs text-[#1F2937] placeholder-slate-400 focus:outline-none transition-all ${
                  fieldErrors.password
                    ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                    : 'border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-[#15803D]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 focus:outline-none"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="text-[11px] text-red-600 font-medium flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                <span>{fieldErrors.password}</span>
              </p>
            )}
          </div>

          {/* Confirm New Password */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Confirm New Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword) {
                    setFieldErrors({ ...fieldErrors, confirmPassword: '' });
                  }
                  if (serverError) setServerError('');
                }}
                placeholder="Re-enter your new password"
                className={`w-full bg-[#F8FAF6] hover:bg-white focus:bg-white border rounded-xl pl-10 pr-10 py-2.5 text-xs text-[#1F2937] placeholder-slate-400 focus:outline-none transition-all ${
                  fieldErrors.confirmPassword
                    ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                    : 'border-slate-200 focus:ring-2 focus:ring-emerald-200 focus:border-[#15803D]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 focus:outline-none"
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {fieldErrors.confirmPassword && (
              <p className="text-[11px] text-red-600 font-medium flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                <span>{fieldErrors.confirmPassword}</span>
              </p>
            )}
          </div>

          <div className="p-3 rounded-xl bg-[#F8FAF6] border border-slate-200/80 flex items-center gap-2 text-[11px] text-slate-600">
            <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
            <span>Your reset link will be invalidated immediately after saving your new password.</span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] active:scale-[0.99] text-white font-bold text-xs shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating Password...</span>
              </>
            ) : (
              <>
                <KeyRound className="w-4 h-4" />
                <span>Update Password</span>
              </>
            )}
          </button>

          <div className="pt-4 border-t border-slate-200 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#15803D] transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};

export default ResetPasswordPage;
