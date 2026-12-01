import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

/**
 * State-based route guard enforcing:
 * 1. Google authentication
 * 2. Combined farmer profile + face enrollment
 * 3. Active login session face verification
 * 4. Registered agricultural field (unless allowWithoutFields is true for /field-registration)
 */
const ProtectedRoute = ({ children, allowWithoutFields = false }) => {
  const location = useLocation();
  const {
    isAuthenticated,
    isInitializing,
    needsCombinedOnboarding,
    needsFaceVerification,
    needsFieldRegistration,
  } = useAuth();

  if (isInitializing) {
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

  return children;
};

export default ProtectedRoute;
