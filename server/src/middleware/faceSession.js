import { getFaceAuthConfig } from '../config/faceConfig.js';
import { verifyFaceSessionToken } from '../services/faceCryptoService.js';
import { getEnrollmentByFarmerId } from '../services/faceAuthRepository.js';

/**
 * Check if the current request carries a valid X-Face-Session token for req.user.id.
 * Attaches req.faceVerifiedForSession = boolean.
 */
export function checkFaceSessionStatus(req) {
  const cfg = getFaceAuthConfig();
  const headerToken = req.headers['x-face-session'];
  if (!cfg.isConfigured || !headerToken || !req.user?.id) {
    return false;
  }

  try {
    verifyFaceSessionToken(String(headerToken).trim(), {
      expectedFarmerId: req.user.id,
      secret: cfg.tokenSecret,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Middleware: Requires that the authenticated user has completed face enrollment
 * AND holds a valid server-signed face session token for this login session.
 */
export async function requireFaceVerifiedSession(req, res, next) {
  if (!req.user?.id) {
    return res.status(401).json({
      status: 'error',
      code: 'AUTH_REQUIRED',
      message: 'Authentication required.',
    });
  }

  const enrollment = await getEnrollmentByFarmerId(req.user.id);
  if (!enrollment) {
    return res.status(403).json({
      status: 'error',
      code: 'FACE_ENROLLMENT_REQUIRED',
      message: 'Complete your farmer profile and face enrollment before accessing farm records.',
    });
  }

  const isVerified = checkFaceSessionStatus(req);
  if (!isVerified) {
    return res.status(403).json({
      status: 'error',
      code: 'FACE_VERIFICATION_REQUIRED',
      message: 'Face verification is required for this login session before accessing protected farm data.',
    });
  }

  req.faceVerifiedForSession = true;
  return next();
}
