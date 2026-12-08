import { Router } from 'express';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth.js';
import { requireFaceVerifiedSession } from '../middleware/faceSession.js';
import marketplaceStore from '../db/marketplaceStore.js';
import { getSupabaseClientForRequest } from '../config/supabase.js';
import {
  activateFieldForFarmer,
  createFieldForFarmer,
  deleteFieldForFarmer,
  getFieldByIdForFarmer,
  listFieldsForFarmer,
  updateFieldForFarmer,
} from '../services/fieldRepository.js';
import { getFarmAndPlotsForUser, deletePlotForUser } from '../services/farmRepository.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function ensureFarmerRoleForFieldOwner(user, accessToken = null) {
  if (!user || (user.role && user.role !== 'buyer')) return user;
  const now = new Date().toISOString();
  user.role = 'farmer';
  user.updated_at = now;
  marketplaceStore.persist();

  const dbClient = getSupabaseClientForRequest(accessToken);
  if (dbClient && UUID_REGEX.test(String(user.id || ''))) {
    try {
      await dbClient
        .from('profiles')
        .update({ role: 'farmer', updated_at: now })
        .eq('id', user.id);
    } catch {
      // non-critical profile role sync fallback
    }
  }
  return user;
}

const router = Router();

// All field endpoints require authenticated user + completed face verification for the session
router.use(authenticateToken);
router.use(requireFaceVerifiedSession);

const createFieldSchema = z.object({
  fieldName: z.string({ required_error: 'Field name is required.' }).trim().min(2, 'Field name must be at least 2 characters.').max(150),
  address: z.string({ required_error: 'Field address or locality is required.' }).trim().min(3, 'Address or locality is required.').max(500),
  latitude: z.number({ required_error: 'Latitude is required.' }).min(-90).max(90),
  longitude: z.number({ required_error: 'Longitude is required.' }).min(-180).max(180),
  city: z.string().trim().max(120).nullable().optional(),
  district: z.string().trim().max(100).nullable().optional(),
  state: z.string().trim().max(100).nullable().optional(),
  pincode: z.string().trim().max(10).nullable().optional(),
  cropName: z.string().trim().max(120).nullable().optional(),
  areaAcres: z.number().positive().max(100000).nullable().optional(),
  isActive: z.boolean().optional(),
});

const updateFieldSchema = createFieldSchema.partial();

/**
 * GET /api/v1/fields
 * List all registered agricultural fields belonging strictly to the authenticated farmer.
 */
router.get('/', async (req, res) => {
  try {
    const fields = await listFieldsForFarmer(req.user.id, req.supabaseAccessToken);
    const activeField = fields.find((f) => f.is_active) || null;
    return res.status(200).json({
      status: 'success',
      data: {
        fields,
        activeField,
      },
    });
  } catch (error) {
    console.error('[LIST FIELDS ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to load agricultural fields.',
    });
  }
});

/**
 * POST /api/v1/fields
 * Register a new agricultural field for the authenticated farmer.
 */
router.post('/', async (req, res) => {
  try {
    const parsed = createFieldSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: parsed.error.issues[0]?.message || 'Invalid field registration details.',
      });
    }

    const field = await createFieldForFarmer(req.user.id, parsed.data, req.supabaseAccessToken, {
      ...req.user,
      supabaseAuthUid: req.supabaseAuthUid || null,
    });
    await ensureFarmerRoleForFieldOwner(req.user, req.supabaseAccessToken);
    const fields = await listFieldsForFarmer(req.user.id, req.supabaseAccessToken);
    const activeField = fields.find((f) => f.is_active) || field;

    return res.status(201).json({
      status: 'success',
      message: 'Agricultural field registered successfully.',
      data: {
        field,
        fields,
        activeField,
        userRole: req.user.role,
      },
    });
  } catch (error) {
    console.error('[CREATE FIELD ERROR]', error?.code || '', error?.message || error);
    return res.status(error?.statusCode || 500).json({
      status: 'error',
      code: error?.code || 'CREATE_FIELD_ERROR',
      message: error?.message || 'Failed to register agricultural field.',
    });
  }
});

/**
 * GET /api/v1/fields/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const field = await getFieldByIdForFarmer(req.params.id, req.user.id, req.supabaseAccessToken);
    if (!field) {
      return res.status(404).json({
        status: 'error',
        message: 'Agricultural field not found.',
      });
    }
    return res.status(200).json({
      status: 'success',
      data: { field },
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      status: 'error',
      message: error.statusCode ? error.message : 'Failed to retrieve field.',
    });
  }
});

/**
 * PUT /api/v1/fields/:id
 */
router.put('/:id', async (req, res) => {
  try {
    const parsed = updateFieldSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: parsed.error.issues[0]?.message || 'Invalid field update details.',
      });
    }

    const field = await updateFieldForFarmer(req.params.id, req.user.id, parsed.data, req.supabaseAccessToken);
    const fields = await listFieldsForFarmer(req.user.id, req.supabaseAccessToken);
    const activeField = fields.find((f) => f.is_active) || fields[0] || null;

    return res.status(200).json({
      status: 'success',
      message: 'Field updated successfully.',
      data: {
        field,
        fields,
        activeField,
      },
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      status: 'error',
      message: error.statusCode ? error.message : 'Failed to update field.',
    });
  }
});

/**
 * DELETE /api/v1/fields/:id
 */
router.delete('/:id', async (req, res) => {
  try {
    const delResult = await deleteFieldForFarmer(req.params.id, req.user.id, req.supabaseAccessToken);
    // Clean up any boundary polygon linked to this deleted field
    try {
      const farmState = await getFarmAndPlotsForUser(req.user.id, req.supabaseAccessToken);
      const linkedPlot = (farmState?.plots || []).find((p) => p.field_id === req.params.id);
      if (linkedPlot) {
        await deletePlotForUser(req.user.id, linkedPlot.id, req.supabaseAccessToken);
      }
    } catch {
      // ignore non-critical plot cleanup error
    }
    const fields = await listFieldsForFarmer(req.user.id, req.supabaseAccessToken);
    const activeField = fields.find((f) => f.is_active) || null;

    return res.status(200).json({
      status: 'success',
      message: 'Field deleted successfully.',
      data: {
        deletedId: delResult.deletedId,
        wasActive: delResult.wasActive,
        fields,
        activeField,
      },
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      status: 'error',
      message: error.statusCode ? error.message : 'Failed to delete field.',
    });
  }
});

/**
 * POST /api/v1/fields/:id/activate
 */
router.post('/:id/activate', async (req, res) => {
  try {
    const activeField = await activateFieldForFarmer(req.params.id, req.user.id, req.supabaseAccessToken);
    const fields = await listFieldsForFarmer(req.user.id, req.supabaseAccessToken);

    return res.status(200).json({
      status: 'success',
      message: `Switched active field to ${activeField.field_name}.`,
      data: {
        activeField,
        fields,
      },
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      status: 'error',
      message: error.statusCode ? error.message : 'Failed to switch active field.',
    });
  }
});

export default router;
