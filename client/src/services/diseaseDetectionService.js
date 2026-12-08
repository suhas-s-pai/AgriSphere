/**
 * Crop Disease & Pest Identification Service for AgriSphere
 * Connects with backend AI visual screening endpoint (when GEMINI_API_KEY is configured)
 * and maps across the full ICAR / KVK / Karnataka Plant Pathology & Entomology Catalog.
 * Rule: NEVER fabricate AI detections or display AI predictions as confirmed diagnoses.
 */

import axios from 'axios';
import { diseasesAndPestsData } from '../data/diseasesData.js';

const envApiBase = (import.meta.env.VITE_API_BASE_URL || '').trim();
const API_BASE_URL =
  import.meta.env.DEV &&
  (!envApiBase || /^https?:\/\/(localhost|127\.0\.0\.1):5000\/api\/v1\/?$/i.test(envApiBase))
    ? '/api/v1'
    : envApiBase || 'http://localhost:5000/api/v1';

// Export full unified catalog under legacy name for backwards compatibility
export const VERIFIED_PATHOLOGY_CATALOG = diseasesAndPestsData;

/**
 * Perform preliminary visual screening via backend Gemini endpoint if configured.
 * Always marks results as preliminary decision-support, never a confirmed diagnosis.
 * @param {File} imageFile - User's uploaded crop leaf/fruit/pest photo
 * @param {string} cropHint - Optional crop name hint
 */
export async function diagnoseCropImage(imageFile, cropHint = '') {
  if (!imageFile) {
    throw new Error('Please select an image file to analyze.');
  }

  try {
    const base64Data = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        const base64 =
          typeof result === 'string' && result.includes(',')
            ? result.split(',')[1]
            : result;
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(imageFile);
    });

    const response = await axios.post(
      `${API_BASE_URL}/diseases/detect`,
      {
        imageBase64: base64Data,
        mimeType: imageFile.type || 'image/jpeg',
        crop: cropHint,
      },
      {
        headers: { 'Content-Type': 'application/json' },
        timeout: 20000,
      }
    );

    if (response.data && response.data.status === 'success') {
      const diagnosis = response.data.diagnosis || {};
      const relatedMatches = findCandidateReferences(
        `${diagnosis.diseaseName || ''} ${diagnosis.observedSymptoms || ''} ${imageFile.name}`,
        cropHint,
        3
      );

      return {
        isLiveAi: true,
        isConfirmedDiagnosis: false,
        disclaimer:
          response.data.disclaimer ||
          'Preliminary AI visual screening only — NOT a confirmed diagnosis. Compare against the ICAR reference entries below and consult your local KVK before spraying.',
        data: diagnosis,
        matchedReferences: relatedMatches,
      };
    }

    if (response.data && response.data.status === 'api_key_required') {
      const matches = findCandidateReferences(imageFile.name, cropHint, 3);
      return {
        isLiveAi: false,
        status: 'api_key_required',
        message:
          response.data.message ||
          'Live Gemini AI Vision API key (GEMINI_API_KEY) not configured in backend.',
        matchedReference: matches[0] || null,
        matchedReferences: matches,
      };
    }

    const matches = findCandidateReferences(imageFile.name, cropHint, 3);
    return {
      isLiveAi: false,
      status: 'service_unavailable',
      message: 'Live diagnosis service currently unavailable.',
      matchedReference: matches[0] || null,
      matchedReferences: matches,
    };
  } catch (error) {
    const matches = findCandidateReferences(imageFile.name, cropHint, 3);
    return {
      isLiveAi: false,
      status: 'backend_offline',
      message:
        'AI Vision Server is offline or GEMINI_API_KEY is not configured in backend environment.',
      matchedReference: matches[0] || null,
      matchedReferences: matches,
    };
  }
}

/**
 * Find top candidate verified disease/pest guidelines matching query tokens & crop hint
 */
export function findCandidateReferences(text = '', cropHint = '', limit = 3) {
  const tokens = `${text} ${cropHint}`
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 3);

  const normalizedCrop = cropHint.trim().toLowerCase();

  const scored = VERIFIED_PATHOLOGY_CATALOG.map((item) => {
    let score = 0;
    const itemCrop = item.crop.toLowerCase();
    const itemName = item.name.toLowerCase();
    const itemSymptoms = item.symptoms.toLowerCase();

    if (normalizedCrop && itemCrop === normalizedCrop) score += 6;
    else if (normalizedCrop && item.affectedCrops?.some((c) => c.toLowerCase().includes(normalizedCrop))) {
      score += 4;
    }

    tokens.forEach((tok) => {
      if (itemName.includes(tok)) score += 4;
      if (itemCrop.includes(tok)) score += 3;
      if (itemSymptoms.includes(tok)) score += 1;
    });

    return { item, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item);

  return scored;
}
