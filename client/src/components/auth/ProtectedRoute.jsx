import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useLocationContext } from '../../context/LocationContext.jsx';

/**
 * State-based route guard enforcing:
 * 1. Google authentication
 * 2. Combined farmer profile + face enrollment
 * 3. Active login session face verification
 * 4. Registered agricultural field (unless allowWithoutFields is true for /field-registration)
 * 5. Mandatory active field selection for the current session (unless allowWithoutSelectedField is true)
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
  const { hasActiveField, fieldsLoading } = useLocationContext();

  if (isInitializing || (isAuthenticated && !needsCombinedOnboarding && !needsFaceVerification && fieldsLoading)) {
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

  if (!allowWithoutFields && needsFieldRegistration) {
    return <Navigate to="/field-registration" replace />;
  }

  if (!allowWithoutFields && !allowWithoutSelectedField && !hasActiveField) {
    return <Navigate to="/select-field" replace />;
  }

  return children;
};

export default ProtectedRoute;
