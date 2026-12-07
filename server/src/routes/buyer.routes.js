import { Router } from 'express';
import marketplaceStore from '../db/marketplaceStore.js';
import { optionalAuth, authenticateToken } from '../middleware/auth.js';

const router = Router();

/**
 * GET /api/v1/marketplace/buyers/discover
 * Location-based Crop Buyer & Profit Discovery Engine
 * Calculates gross revenue, transportation cost, loading/packaging, and net profit
 * to recommend the most profitable buyer.
 */
router.get('/discover', optionalAuth, (req, res) => {
  try {
    const {
      crop = 'Tomato',
      category = 'All',
      quantity = 100,
      unit = 'kg',
      grade = 'Grade A',
      minExpectedPrice,
      userLat,
      userLng,
      maxDistanceKm,
      nationwide,
      baseFare,
      ratePerKm,
      loadingPerQuintal,
      packagingPerKg,
      otherCharges,
      sortBy = 'net_profit',
    } = req.query;

    const lat = userLat != null && userLat !== '' && !Number.isNaN(Number(userLat)) ? Number(userLat) : null;
    const lng = userLng != null && userLng !== '' && !Number.isNaN(Number(userLng)) ? Number(userLng) : null;
    const isNationwide = nationwide === 'true' || maxDistanceKm === 'all';
    const effectiveMaxDistanceKm = isNationwide
      ? null
      : maxDistanceKm != null && maxDistanceKm !== '' && !Number.isNaN(Number(maxDistanceKm))
      ? Number(maxDistanceKm)
      : lat != null && lng != null
      ? 30
      : null;

    const transportSettings = {
      baseFare: baseFare != null ? Number(baseFare) : undefined,
      ratePerKm: ratePerKm != null ? Number(ratePerKm) : undefined,
      loadingPerQuintal: loadingPerQuintal != null ? Number(loadingPerQuintal) : undefined,
      packagingPerKg: packagingPerKg != null ? Number(packagingPerKg) : undefined,
      otherCharges: otherCharges != null ? Number(otherCharges) : undefined,
    };

    const discoveryResult = marketplaceStore.discoverBuyers({
      crop,
      category,
      quantity: Number(quantity) || 100,
      unit,
      grade,
      minExpectedPrice: minExpectedPrice ? Number(minExpectedPrice) : null,
      userLat: lat,
      userLng: lng,
      maxDistanceKm: effectiveMaxDistanceKm,
      transportSettings,
      sortBy,
    });

    return res.status(200).json({
      status: 'success',
      data: discoveryResult,
    });
  } catch (error) {
    console.error('[DISCOVER BUYERS ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to discover nearby crop buyers.',
    });
  }
});

/**
 * GET /api/v1/marketplace/buyers/all
 * List all verified wholesale buyers, traders, and APMC yards
 */
router.get('/all', optionalAuth, (req, res) => {
  try {
    const { district, userLat, userLng } = req.query;
    const lat = userLat ? Number(userLat) : null;
    const lng = userLng ? Number(userLng) : null;

    const buyers = marketplaceStore.getAllBuyers({
      district,
      userLat: lat,
      userLng: lng,
    });

    return res.status(200).json({
      status: 'success',
      count: buyers.length,
      data: buyers,
    });
  } catch (error) {
    console.error('[GET ALL BUYERS ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to retrieve crop buyers.',
    });
  }
});

/**
 * POST /api/v1/marketplace/buyers/enquiry
 * Submit a direct selling enquiry from a farmer to a selected buyer
 */
router.post('/enquiry', optionalAuth, (req, res) => {
  try {
    const {
      buyer_id,
      buyer_name,
      crop_name,
      category,
      quantity,
      unit,
      quality_grade,
      offered_price_per_unit,
      expected_price_per_unit,
      estimated_distance_km,
      estimated_transport_cost,
      estimated_other_expenses,
      estimated_gross_revenue,
      estimated_net_profit,
      preferred_sale_date,
      delivery_mode,
      farmer_name,
      farmer_phone,
      farmer_notes,
    } = req.body;

    if (!buyer_id || !crop_name || !quantity || !offered_price_per_unit || !farmer_phone) {
      return res.status(400).json({
        status: 'error',
        message: 'Buyer, crop name, quantity, price, and farmer phone number are required.',
      });
    }

    const farmerId = req.user?.id || (req.body.farmer_id || 'farmer-guest');
    const farmerActualName = req.user?.full_name || farmer_name || 'AgriSphere Farmer';

    const enquiry = marketplaceStore.createSellingEnquiry({
      farmer_id: farmerId,
      farmer_name: farmerActualName,
      farmer_phone,
      farmer_email: req.user?.email || req.body.farmer_email,
      buyer_id,
      buyer_name,
      offer_id: req.body.offer_id,
      crop_name,
      category,
      quantity,
      unit,
      quality_grade,
      offered_price_per_unit,
      expected_price_per_unit,
      estimated_distance_km,
      estimated_transport_cost,
      estimated_other_expenses,
      estimated_gross_revenue,
      estimated_net_profit,
      preferred_sale_date,
      delivery_mode,
      farmer_notes,
    });

    return res.status(201).json({
      status: 'success',
      message: 'Selling enquiry submitted successfully. The buyer has been notified.',
      data: enquiry,
    });
  } catch (error) {
    console.error('[CREATE SELLING ENQUIRY ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to submit selling enquiry.',
    });
  }
});

/**
 * GET /api/v1/marketplace/buyers/enquiries
 * Retrieve farmer's active and past selling enquiries
 */
router.get('/enquiries', optionalAuth, (req, res) => {
  try {
    const farmerId = req.user?.id || req.query.farmerId || 'all';
    const enquiries = marketplaceStore.listSellingEnquiries({ farmerId });

    return res.status(200).json({
      status: 'success',
      count: enquiries.length,
      data: enquiries,
    });
  } catch (error) {
    console.error('[LIST ENQUIRIES ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to retrieve selling enquiries.',
    });
  }
});

/**
 * PATCH /api/v1/marketplace/buyers/enquiry/:id/status
 * Update status of a selling enquiry (for testing / negotiation / acceptance)
 */
router.patch('/enquiry/:id/status', optionalAuth, (req, res) => {
  try {
    const { status, responseNotes } = req.body;
    if (!status) {
      return res.status(400).json({ status: 'error', message: 'Status is required.' });
    }

    const updated = marketplaceStore.updateEnquiryStatus(req.params.id, status, responseNotes);
    if (!updated) {
      return res.status(404).json({ status: 'error', message: 'Enquiry not found.' });
    }

    return res.status(200).json({
      status: 'success',
      message: `Enquiry status updated to ${status}.`,
      data: updated,
    });
  } catch (error) {
    console.error('[UPDATE ENQUIRY STATUS ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: error.message || 'Failed to update enquiry status.',
    });
  }
});

export default router;
