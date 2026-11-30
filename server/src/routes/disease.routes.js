import { Router } from 'express';

const router = Router();

/**
 * POST /api/v1/diseases/detect
 * Crop leaf disease detection endpoint.
 * Transparently checks for GEMINI_API_KEY in backend environment.
 * Never fabricates or returns fake AI detections.
 */
router.post('/detect', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(200).json({
        status: 'api_key_required',
        message: 'Backend requires GEMINI_API_KEY in server/.env to enable live computer vision diagnostics.',
      });
    }

    // When GEMINI_API_KEY is configured, forward image payload to Gemini 1.5 Flash Vision
    const { imageBase64, mimeType, crop } = req.body;

    if (!imageBase64) {
      return res.status(400).json({
        status: 'error',
        message: 'No image data provided for diagnosis.',
      });
    }

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    const promptText = `You are an Indian plant pathologist and entomologist supporting farmers (including Karnataka agro-climatic zones: Malnad, Coastal, Northern Dry, and Southern Transition). Analyze this crop image carefully. The user indicates the crop may be: ${crop || 'an agricultural or horticultural crop'}.

CRITICAL RULES:
- Clearly classify whether the visible issue appears to be a Fungal/Bacterial/Viral Disease, an Insect/Mite Pest, or an Abiotic/Nutrient Deficiency (or healthy/unclear).
- Do NOT claim certainty if the photo is blurry or ambiguous; state confidence honestly and suggest likely look-alikes to rule out.
- Never invent pesticide dosages; give CIBRC/ICAR-aligned active ingredients with a reminder to follow product label instructions, PPE, and Pre-Harvest Interval (PHI).

Return strict JSON with keys:
- category ("Disease" | "Pest" | "Nutrient Deficiency" | "Healthy / Unclear")
- diseaseName (Common and Scientific name)
- pathogen (Pathogen, pest species, or nutrient imbalance)
- severity ("Low" | "Medium" | "High" | "Severe")
- observedSymptoms (concise visual cues noticed in the image)
- lookAlikesToCheck (similar disease/pest/nutrient issues to compare before acting)
- organicTreatment (cultural, sanitation, and biological IPM options)
- chemicalTreatment (verified active ingredients if appropriate, with safety/PHI warning)
- expertAdviceTrigger (when to consult KVK / local agricultural officer)
- confidence (integer 0-100)
- analysis (2-3 sentence summary explaining that this is preliminary visual screening, not a confirmed lab diagnosis)`;

    const payload = {
      contents: [
        {
          parts: [
            { text: promptText },
            {
              inline_data: {
                mime_type: mimeType || 'image/jpeg',
                data: imageBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.2,
        response_mime_type: 'application/json',
      },
    };

    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.error('[GEMINI API ERROR]', errBody);
      return res.status(200).json({
        status: 'api_key_required',
        message: `Gemini API returned error: ${response.statusText}`,
      });
    }

    const data = await response.json();
    const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const diagnosis = candidateText ? JSON.parse(candidateText) : null;

    return res.status(200).json({
      status: 'success',
      isConfirmedDiagnosis: false,
      disclaimer:
        'Preliminary AI visual screening only — NOT a confirmed laboratory diagnosis. Compare symptoms carefully and consult a local KVK agronomist before chemical spraying.',
      diagnosis,
    });
  } catch (error) {
    console.error('[DISEASE DETECTION ERROR]', error);
    return res.status(500).json({
      status: 'error',
      message: 'Failed to process crop image diagnosis.',
    });
  }
});

export default router;
