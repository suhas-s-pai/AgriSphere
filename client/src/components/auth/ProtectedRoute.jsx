import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';

/**
 * State-based route guard enforcing:
 * 1. Google authentication
 * 2. Combined farmer profile + face enrollment
 * 3. Active login session face verification
 * 4. Registered agricultural field (unless allowWithoutFields is true for /field-registration)
 * 5. Active field selection (automatically restored or defaulted to first field)
 */
const ProtectedRoute = ({
  children,
  allowWithoutFields = false,
  allowWithoutSelectedField = false,
}) => {
  const location = useLocation();
  const {
    isAuthenticated,
    isInitializing,
    needsCombinedOnboarding,
    needsFaceVerification,
    needsFieldRegistration,
  } = useAuth();
  const {
    fields,
    hasActiveField,
    fieldsLoading,
    fieldsInitialized,
    fieldsError,
    reloadFields,
  } = useLocationContext();

  const waitingForFields = Boolean(
    isAuthenticated &&
      !needsCombinedOnboarding &&
      !needsFaceVerification &&
      (fieldsLoading || !fieldsInitialized)
  );

  if (isInitializing || waitingForFields) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <Loader2 className="w-7 h-7 animate-spin text-[#15803D]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (needsCombinedOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  if (needsFaceVerification) {
    return <Navigate to="/face-verify" state={{ from: location }} replace />;
  }

  if (fieldsError && fields.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-xl border border-rose-200 p-6 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
          <h2 className="text-base font-bold text-rose-900">Unable to load registered fields</h2>
          <p className="text-xs text-rose-800 leading-relaxed">{fieldsError}</p>
          <button
            type="button"
            onClick={reloadFields}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Loading Fields</span>
          </button>
        </div>
      </div>
    );
  }

  if (!allowWithoutFields && needsFieldRegistration && fields.length === 0) {
    return <Navigate to="/field-registration" replace />;
  }

  if (!allowWithoutFields && !allowWithoutSelectedField && !hasActiveField) {
    return <Navigate to="/select-field" replace />;
  }

  return children;
};

export default ProtectedRoute;
