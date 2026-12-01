import { Router } from 'express';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth.js';
import { checkFaceSessionStatus } from '../middleware/faceSession.js';
import { getEnrollmentByFarmerId } from '../services/faceAuthRepository.js';
import { listFieldsForFarmer } from '../services/fieldRepository.js';
import marketplaceStore from '../db/marketplaceStore.js';
import { supabase, isConfigured, hasServiceRoleKey } from '../config/supabase.js';

const router = Router();
router.use(authenticateToken);

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(100),
  mobileNumber: z.string().trim().max(20).optional(),
});

async function buildProfileSummary(req) {
  const enrollment = await getEnrollmentByFarmerId(req.user.id);
  const fields = await listFieldsForFarmer(req.user.id);
  const faceEnrolled = Boolean(enrollment);
  const profileCompleted = Boolean(
    req.user.profile_completed || (req.user.full_name && req.user.full_name.trim().length >= 2 && faceEnrolled)
  );
  const faceVerifiedForSession = checkFaceSessionStatus(req);
  const fieldCount = fields.length;

  let nextStep = 'dashboard';
  if (!profileCompleted || !faceEnrolled) {
    nextStep = 'onboarding';
  } else if (!faceVerifiedForSession) {
    nextStep = 'face-verify';
  } else if (fieldCount === 0) {
    nextStep = 'field-registration';
  }

  return {
    profile: {
      id: req.user.id,
      full_name: req.user.full_name,
      email: req.user.email,
      avatar_url: req.user.avatar_url || null,
      role: req.user.role || 'farmer',
      mobile_number: req.user.mobile_number || null,
      profile_completed: profileCompleted,
      face_enrolled: faceEnrolled,
      onboarding_completed: Boolean(req.user.onboarding_completed),
    },
    faceEnrolled,
    profileCompleted,
    fieldCount,
    faceVerifiedForSession,
    nextStep,
  };
}

/**
 * GET /api/v1/profile
 */
router.get('/', async (req, res) => {
  try {
    const summary = await buildProfileSummary(req);
    return res.status(200).json({
      status: 'success',
      data: summary,
    });
  } catch (error) {
    console.error('[GET PROFILE ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to load farmer profile.',
    });
  }
});

/**
 * POST /api/v1/profile and PUT /api/v1/profile
 */
async function handleProfileUpsert(req, res) {
  try {
    const parsed = profileUpdateSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: parsed.error.issues[0]?.message || 'Invalid profile data.',
      });
    }

    const { fullName, mobileNumber } = parsed.data;
    const now = new Date().toISOString();

    req.user.full_name = fullName;
    if (mobileNumber !== undefined) {
      req.user.mobile_number = mobileNumber || null;
    }
    req.user.updated_at = now;
    marketplaceStore.persist();

    if (isConfigured && hasServiceRoleKey && supabase && UUID_REGEX.test(String(req.user.id))) {
      await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          updated_at: now,
        })
        .eq('id', req.user.id)
        .catch(() => {});
    }

    const summary = await buildProfileSummary(req);
    return res.status(200).json({
      status: 'success',
      message: 'Farmer profile updated.',
      data: summary,
    });
  } catch (error) {
    console.error('[UPDATE PROFILE ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to update farmer profile.',
    });
  }
}

router.post('/', handleProfileUpsert);
router.put('/', handleProfileUpsert);

export default router;
