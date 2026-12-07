import { Router } from 'express';
import { z } from 'zod';
import { authenticateToken } from '../middleware/auth.js';
import {
  createPlotForUser,
  deletePlotForUser,
  getFarmAndPlotsForUser,
  updatePlotForUser,
  upsertFarmForUser,
} from '../services/farmRepository.js';

const router = Router();

router.use(authenticateToken);

const coordinateSchema = z.union([
  z.tuple([z.number().min(-90).max(90), z.number().min(-180).max(180)]),
  z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
]);

const farmProfileSchema = z.object({
  farmName: z.string().trim().min(2, 'Farm name must be at least 2 characters.').max(150),
  surveyNumber: z.string().trim().max(100).nullable().optional(),
  village: z.string().trim().max(120).nullable().optional(),
  district: z.string().trim().max(100).nullable().optional(),
  state: z.string().trim().max(100).nullable().optional(),
  pincode: z.string().trim().max(10).nullable().optional(),
  fullAddress: z.string().trim().max(500).nullable().optional(),
  centerLatitude: z.number().min(-90).max(90).nullable().optional(),
  centerLongitude: z.number().min(-180).max(180).nullable().optional(),
  waterSource: z.string().trim().max(120).nullable().optional(),
  soilType: z.string().trim().max(120).nullable().optional(),
});

const createPlotSchema = z.object({
  fieldId: z.string().trim().max(100).nullable().optional(),
  plotName: z.string({ required_error: 'Plot name is required.' }).trim().min(2, 'Plot name must be at least 2 characters.').max(150),
  cropName: z.string({ required_error: 'Crop name is required.' }).trim().min(2, 'Crop name is required.').max(120),
  soilType: z.string({ required_error: 'Soil type is required.' }).trim().min(2, 'Soil type is required.').max(100),
  irrigationMethod: z.string({ required_error: 'Irrigation method is required.' }).trim().min(2, 'Irrigation method is required.').max(100),
  growthStage: z.string().trim().max(120).nullable().optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
  boundaryCoordinates: z
    .array(coordinateSchema, { required_error: 'Farm plot polygon boundary is required.' })
    .min(3, 'A farm boundary polygon must have at least 3 points.'),
  locationInfo: z
    .object({
      city: z.string().nullable().optional(),
      village: z.string().nullable().optional(),
      district: z.string().nullable().optional(),
      state: z.string().nullable().optional(),
      pincode: z.string().nullable().optional(),
      fullAddress: z.string().nullable().optional(),
    })
    .optional(),
});

const updatePlotSchema = z.object({
  fieldId: z.string().trim().max(100).nullable().optional(),
  plotName: z.string().trim().min(2, 'Plot name must be at least 2 characters.').max(150).optional(),
  cropName: z.string().trim().min(2, 'Crop name must be at least 2 characters.').max(120).optional(),
  soilType: z.string().trim().min(2, 'Soil type is required.').max(100).optional(),
  irrigationMethod: z.string().trim().min(2, 'Irrigation method is required.').max(100).optional(),
  growthStage: z.string().trim().max(120).nullable().optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
  boundaryCoordinates: z
    .array(coordinateSchema)
    .min(3, 'A farm boundary polygon must have at least 3 points.')
    .optional(),
});

/**
 * GET /api/v1/farms/me
 * Get the authenticated farmer's farm profile, plots, and calculated total area
 */
router.get('/me', async (req, res) => {
  try {
    const result = await getFarmAndPlotsForUser(req.user.id, req.supabaseAccessToken);
    return res.status(200).json({
      status: 'success',
      data: result,
    });
  } catch (error) {
    console.error('[GET FARM ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to load farm records.',
    });
  }
});

/**
 * PUT /api/v1/farms/me
 * Create or update the authenticated farmer's farm holding details
 */
router.put('/me', async (req, res) => {
  try {
    const parsed = farmProfileSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: parsed.error.issues[0]?.message || 'Invalid farm profile data.',
      });
    }

    const result = await upsertFarmForUser(req.user.id, req.user, parsed.data, req.supabaseAccessToken);
    return res.status(200).json({
      status: 'success',
      message: 'Farm profile saved successfully.',
      data: result,
    });
  } catch (error) {
    console.error('[UPDATE FARM ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to save farm profile.',
    });
  }
});

/**
 * POST /api/v1/farms/plots
 * Create a new measured plot with polygon coordinates & server-verified geodesic area
 */
router.post('/plots', async (req, res) => {
  try {
    const parsed = createPlotSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: parsed.error.issues[0]?.message || 'Invalid plot details or polygon boundary.',
      });
    }

    const result = await createPlotForUser(req.user.id, req.user, parsed.data, req.supabaseAccessToken);
    return res.status(201).json({
      status: 'success',
      message: 'Plot boundary saved and area measured successfully.',
      data: result,
    });
  } catch (error) {
    console.error('[CREATE PLOT ERROR]', error);
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      status: 'error',
      message: error.statusCode ? error.message : 'Failed to save plot boundary.',
    });
  }
});

/**
 * PUT /api/v1/farms/plots/:plotId
 * Update a plot's details and/or polygon boundary (strictly scoped to owner)
 */
router.put('/plots/:plotId', async (req, res) => {
  try {
    const parsed = updatePlotSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({
        status: 'error',
        message: parsed.error.issues[0]?.message || 'Invalid plot update data.',
      });
    }

    const result = await updatePlotForUser(req.user.id, req.params.plotId, parsed.data, req.supabaseAccessToken);
    if (!result) {
      return res.status(404).json({
        status: 'error',
        message: 'Plot not found or you do not have permission to edit it.',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Plot updated successfully.',
      data: result,
    });
  } catch (error) {
    console.error('[UPDATE PLOT ERROR]', error);
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      status: 'error',
      message: error.statusCode ? error.message : 'Failed to update plot.',
    });
  }
});

/**
 * DELETE /api/v1/farms/plots/:plotId
 * Delete a plot belonging to the authenticated user
 */
router.delete('/plots/:plotId', async (req, res) => {
  try {
    const result = await deletePlotForUser(req.user.id, req.params.plotId, req.supabaseAccessToken);
    if (!result) {
      return res.status(404).json({
        status: 'error',
        message: 'Plot not found or you do not have permission to delete it.',
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Plot deleted successfully.',
      data: result,
    });
  } catch (error) {
    console.error('[DELETE PLOT ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to delete plot.',
    });
  }
});

export default router;
