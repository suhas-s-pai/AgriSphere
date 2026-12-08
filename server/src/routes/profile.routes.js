import { Router } from 'express';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth.js';
import { checkFaceSessionStatus, requireFaceVerifiedSession } from '../middleware/faceSession.js';
import { getEnrollmentByFarmerId, logAuditEvent } from '../services/faceAuthRepository.js';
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
      try {
        await supabase
          .from('profiles')
          .update({
            full_name: fullName,
            updated_at: now,
          })
          .eq('id', req.user.id);
      } catch {
        // non-critical profile update fallback
      }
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

const deleteAccountSchema = z.object({
  confirmationText: z.literal('DELETE', {
    errorMap: () => ({ message: 'Please type DELETE to confirm permanent account deletion.' }),
  }),
});

/**
 * DELETE /api/v1/profile/account
 * Permanently deletes the authenticated & face-verified farmer's account via Supabase Admin API,
 * removes personal/biometric/field records, and anonymizes legal/business order & payment records.
 */
router.delete('/account', requireFaceVerifiedSession, async (req, res) => {
  try {
    const parsed = deleteAccountSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: parsed.error.issues[0]?.message || 'Confirmation text "DELETE" is required.',
      });
    }

    const userId = req.user.id;
    let supabaseAuthDeleted = false;

    if (isConfigured && hasServiceRoleKey && supabase && UUID_REGEX.test(String(userId))) {
      try {
        // 1. Delete farmer's personal fields, biometric templates, sessions, and farm records
        await supabase.from('farmer_fields').delete().eq('farmer_id', userId);
        await supabase.from('face_enrollments').delete().eq('farmer_id', userId);
        await supabase.from('face_verification_sessions').delete().eq('farmer_id', userId);
        await supabase
          .from('face_auth_audit_logs')
          .update({ farmer_id: null })
          .eq('farmer_id', userId);
        await supabase.from('farm_plots').delete().eq('user_id', userId);
        await supabase.from('farms').delete().eq('user_id', userId);
        await supabase.from('crop_tasks').delete().eq('user_id', userId);
        await supabase.from('soil_records').delete().eq('user_id', userId);

        // 2. Delete profile row
        await supabase.from('profiles').delete().eq('id', userId);

        // 3. Delete Supabase Auth user via Admin API (service_role only)
        const { error: adminErr } = await supabase.auth.admin.deleteUser(userId);
        if (adminErr) {
          console.warn('[SUPABASE ADMIN DELETE USER WARNING]', adminErr.message);
        } else {
          supabaseAuthDeleted = true;
        }
      } catch (sbErr) {
        console.warn('[SUPABASE DELETE ACCOUNT WARNING]', sbErr?.message || sbErr);
      }
    }

    // Clean up local persistent store while preserving anonymized order/payment ledger
    const data = marketplaceStore.data;
    if (Array.isArray(data.farmer_fields)) {
      data.farmer_fields = data.farmer_fields.filter((f) => f.farmer_id !== userId);
    }
    if (Array.isArray(data.face_enrollments)) {
      data.face_enrollments = data.face_enrollments.filter((e) => e.farmer_id !== userId);
    }
    if (Array.isArray(data.face_verification_sessions)) {
      data.face_verification_sessions = data.face_verification_sessions.filter((s) => s.farmer_id !== userId);
    }
    if (Array.isArray(data.face_auth_audit_logs)) {
      data.face_auth_audit_logs.forEach((log) => {
        if (log.farmer_id === userId) log.farmer_id = null;
      });
    }
    if (Array.isArray(data.farm_plots)) {
      data.farm_plots = data.farm_plots.filter((p) => p.user_id !== userId);
    }
    if (Array.isArray(data.farms)) {
      data.farms = data.farms.filter((f) => f.user_id !== userId);
    }
    if (Array.isArray(data.seller_profiles)) {
      data.seller_profiles = data.seller_profiles.filter((s) => s.user_id !== userId);
    }
    if (Array.isArray(data.carts)) {
      data.carts = data.carts.filter((c) => c.user_id !== userId);
    }
    if (Array.isArray(data.orders)) {
      data.orders.forEach((order) => {
        if (order.buyer_id === userId) {
          order.buyer_id = 'deleted-account';
          order.buyer_name = 'Deleted User';
          order.buyer_email = null;
          order.buyer_phone = null;
          order.shipping_address = 'Redacted';
        }
      });
    }
    if (Array.isArray(data.users)) {
      data.users = data.users.filter((u) => u.id !== userId);
    }
    marketplaceStore.persist();

    await logAuditEvent({
      farmerId: null,
      eventType: 'account_deleted',
      result: 'success',
      metadata: { supabaseAuthDeleted },
    });

    return res.status(200).json({
      status: 'success',
      message: 'Your AgriSphere account and personal biometric/field records have been permanently deleted.',
      data: {
        deleted: true,
        supabaseAuthDeleted,
      },
    });
  } catch (error) {
    console.error('[DELETE ACCOUNT ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to delete account. Please try again.',
    });
  }
});

export default router;
