const express = require('express');
const router = express.Router();
const axios = require('axios');
const mongoose = require('mongoose');
const LivestockOrder = require('../models/LivestockOrder');
const {
  ANIMAL_CATEGORIES,
  LIVESTOCK_BREEDS,
  LIVESTOCK_PRODUCTS,
  analyzeLivestockHealth,
  calculateMilkRationPlan,
  analyzeOrRecommendBreeds
} = require('../data/livestockKnowledge');

const ML_ENGINE_URL = process.env.ML_ENGINE_URL || process.env.FLASK_URL || 'http://127.0.0.1:5001';

// In-memory fallback store if MongoDB is temporarily disconnected
const IN_MEMORY_ORDERS = [];

// Optional Gemini Vision helper (used only if GEMINI_API_KEY is configured)
async function tryGeminiLivestockVision(imageDataUrl, promptText) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !imageDataUrl || !imageDataUrl.includes('base64,')) return null;
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const [meta, base64Data] = imageDataUrl.split('base64,');
    const mimeMatch = meta.match(/data:(.*?);/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

    const result = await model.generateContent([
      promptText,
      { inlineData: { data: base64Data, mimeType } }
    ]);
    const text = result.response?.text?.();
    if (!text) return null;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
  } catch (err) {
    console.warn('Optional Gemini livestock vision skipped:', err.message);
    return null;
  }
}

// GET /api/livestock/meta — Animal types, triage checklists, quick examples, breed list
router.get('/livestock/meta', (req, res) => {
  res.json({
    success: true,
    data: {
      animals: ANIMAL_CATEGORIES,
      breeds: LIVESTOCK_BREEDS,
      helplines: [
        { name: 'National Mobile Veterinary Unit (Govt of India)', number: '1962', note: 'Free/subsidized doorstep emergency vet van in most states' },
        { name: 'Kisan Call Center (Livestock & Dairy Desk)', number: '1800-180-1551', note: '24x7 toll-free agriculture & animal husbandry guidance' }
      ]
    }
  });
});

// POST /api/livestock/health-check — Multimodal (Photo + Voice/Text + Guided Triage)
router.post('/livestock/health-check', async (req, res) => {
  try {
    const {
      animalType = 'cow',
      symptoms = '',
      triageFlags = [],
      weightKg,
      image,
      visualHint = ''
    } = req.body;

    const hasPhoto = Boolean(image && typeof image === 'string' && image.length > 50);
    const combinedSymptoms = [symptoms, visualHint].filter(Boolean).join(' ').trim();

    if (!combinedSymptoms && (!Array.isArray(triageFlags) || triageFlags.length === 0) && !hasPhoto) {
      return res.status(400).json({
        success: false,
        message: 'Please describe the problem (voice or text), select symptom checkboxes, or upload a clear photo.'
      });
    }

    // Optional AI vision inspection when GEMINI_API_KEY is present
    let aiVisionNotes = null;
    if (hasPhoto && process.env.GEMINI_API_KEY) {
      aiVisionNotes = await tryGeminiLivestockVision(
        image,
        `You are a veterinary triage assistant helping an Indian farmer. Animal type: ${animalType}. Farmer note: "${combinedSymptoms}".
Return STRICT JSON only: {"is_animal": true|false, "visible_findings": ["..."], "suggested_keywords": "...", "urgency": "Critical|High|Medium|Low"}. Never prescribe injectable antibiotics directly.`
      );
      if (aiVisionNotes && aiVisionNotes.is_animal === false) {
        return res.status(422).json({
          success: false,
          is_animal: false,
          message: 'No livestock animal or visible symptom detected in this photo. Please upload a clear photo of the affected animal, udder, hoof, skin, or poultry.'
        });
      }
    }

    const enrichedSymptoms = [
      combinedSymptoms,
      aiVisionNotes?.suggested_keywords || '',
      Array.isArray(aiVisionNotes?.visible_findings) ? aiVisionNotes.visible_findings.join(' ') : ''
    ].filter(Boolean).join(' ');

    const analysis = analyzeLivestockHealth({
      animalType,
      symptoms: enrichedSymptoms,
      triageFlags,
      weightKg,
      hasPhoto
    });

    if (aiVisionNotes?.visible_findings?.length) {
      analysis.ai_visual_observations = aiVisionNotes.visible_findings;
    }
    analysis.input_summary = {
      hasPhoto,
      symptomsText: symptoms,
      triageFlagsCount: Array.isArray(triageFlags) ? triageFlags.length : 0
    };

    res.json({ success: true, data: analysis });
  } catch (err) {
    console.error('Livestock health check error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to analyze livestock health: ' + err.message });
  }
});

// POST /api/livestock/milk-plan — Milk Yield Diagnostics & Daily Feed Ration Calculator
router.post('/livestock/milk-plan', (req, res) => {
  try {
    const plan = calculateMilkRationPlan(req.body || {});
    res.json({ success: true, data: plan });
  } catch (err) {
    console.error('Milk plan calculation error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to calculate milk & ration plan: ' + err.message });
  }
});

// POST /api/livestock/breed-analyze — Breed Identification (Photo CNN + HSV Visual + Traits) & Farm-Fit Breed Recommendation
router.post('/livestock/breed-analyze', async (req, res) => {
  try {
    const payload = req.body || {};
    const hasPhoto = Boolean(payload.image && typeof payload.image === 'string' && payload.image.length > 50);

    if (payload.mode === 'identify' && hasPhoto) {
      try {
        const mlRes = await axios.post(`${ML_ENGINE_URL}/predict-animal-breed`, {
          image: payload.image,
          animalType: payload.animalType || 'cow',
          coatColor: payload.coatColor || '',
          earType: payload.earType || '',
          hornShape: payload.hornShape || '',
          visualDescription: payload.visualDescription || ''
        }, { timeout: 20000, maxContentLength: 50 * 1024 * 1024 });

        const mlData = mlRes.data;
        if (mlData?.success && Array.isArray(mlData.candidates) && mlData.candidates.length > 0) {
          const matchedBreeds = mlData.candidates
            .map(c => ({
              breed: LIVESTOCK_BREEDS.find(b => b.id === c.breed_id),
              confidence: Math.round((c.confidence || 0.75) * 100),
              reasons: c.reasons || []
            }))
            .filter(x => Boolean(x.breed));

          if (matchedBreeds.length > 0) {
            const top = matchedBreeds[0];
            const runnerUp = matchedBreeds[1];
            const isCloseMatch = runnerUp && (top.confidence - runnerUp.confidence <= 8);

            return res.json({
              success: true,
              data: {
                mode: 'identify',
                animalType: mlData.effective_species || payload.animalType || 'cow',
                selected_species: mlData.selected_species,
                species_mismatch: Boolean(mlData.species_mismatch),
                cnn_top_label: mlData.cnn_top_label,
                visual_telemetry: mlData.visual_telemetry,
                confidence: top.confidence,
                identified_breed: top.breed,
                matched_traits: top.reasons,
                other_possibilities: matchedBreeds.slice(1, 3).map(x => ({
                  ...x.breed,
                  match_confidence: x.confidence,
                  reasons: x.reasons
                })),
                is_close_match: Boolean(isCloseMatch),
                refinement_hint: isCloseMatch
                  ? `Photo shows similar visual coat to ${runnerUp.breed.name} (${runnerUp.confidence}%). Confirm ear or horn shape below to lock 100% accurately.`
                  : null,
                recommendation_fit_note: top.breed.mistake_warning || `${top.breed.name} has ${top.breed.heat_tolerance} heat tolerance and ${top.breed.maintenance_cost} maintenance cost.`
              }
            });
          }
        }
      } catch (mlErr) {
        if (mlErr.response?.status === 422 && mlErr.response?.data?.is_livestock === false) {
          return res.status(422).json({
            success: false,
            is_livestock: false,
            message: mlErr.response.data.message || 'No livestock animal detected in this photo.'
          });
        }
        console.warn('ML breed analyzer fallback to trait matching:', mlErr.message);
      }
    }

    // Optional Gemini Vision fallback if ML offline & GEMINI_API_KEY configured
    let aiBreedHint = '';
    if (payload.mode === 'identify' && hasPhoto && process.env.GEMINI_API_KEY) {
      const visionRes = await tryGeminiLivestockVision(
        payload.image,
        `Identify the Indian livestock breed for species "${payload.animalType || 'cow'}". Return JSON only: {"breed_name":"...","coat_color":"...","horn_shape":"...","ear_type":"...","visual_summary":"..."}`
      );
      if (visionRes) {
        aiBreedHint = `${visionRes.breed_name || ''} ${visionRes.coat_color || ''} ${visionRes.horn_shape || ''} ${visionRes.ear_type || ''} ${visionRes.visual_summary || ''}`;
      }
    }

    const result = analyzeOrRecommendBreeds({
      ...payload,
      visualDescription: [payload.visualDescription, aiBreedHint].filter(Boolean).join(' ')
    });

    res.json({ success: true, data: result });
  } catch (err) {
    console.error('Breed analyze error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to analyze breed: ' + err.message });
  }
});

// GET /api/livestock/products — Pashu Care Supplements, Tonics & Vet-Advisory Catalog
router.get('/livestock/products', (req, res) => {
  try {
    const { species, category, search, orderableOnly } = req.query;
    let items = LIVESTOCK_PRODUCTS;

    if (species && species !== 'all') {
      items = items.filter(p => p.species.includes(species.toLowerCase()));
    }
    if (category && category !== 'all') {
      items = items.filter(p => p.category === category);
    }
    if (orderableOnly === 'true') {
      items = items.filter(p => !p.requires_vet_approval);
    }
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.why_used.toLowerCase().includes(q)
      );
    }

    res.json({ success: true, total: items.length, data: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/livestock/orders — Place OTC Supplement Order or Vet Consultation Request
router.post('/livestock/orders', async (req, res) => {
  try {
    const {
      orderType = 'otc_order',
      farmerName,
      farmerPhone,
      village = '',
      district = '',
      animalType = 'cow',
      animalWeightKg = 0,
      symptomsSummary = '',
      items = [],
      paymentMethod = 'Cash on Delivery'
    } = req.body;

    if (!farmerName?.trim() || !farmerPhone?.trim()) {
      return res.status(400).json({ success: false, message: 'Farmer name and mobile phone number are required.' });
    }

    const sanitizedItems = [];
    let totalAmount = 0;

    if (orderType === 'otc_order') {
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ success: false, message: 'Your Pashu Care cart is empty.' });
      }

      for (const reqItem of items) {
        const product = LIVESTOCK_PRODUCTS.find(p => p.id === reqItem.productId);
        if (!product) continue;
        if (product.requires_vet_approval) {
          return res.status(403).json({
            success: false,
            message: `"${product.name}" requires veterinary approval and cannot be ordered without a vet consultation.`
          });
        }
        const qty = Math.max(1, Math.min(20, parseInt(reqItem.quantity, 10) || 1));
        const lineTotal = product.price * qty;
        totalAmount += lineTotal;
        sanitizedItems.push({
          productId: product.id,
          name: product.name,
          unit: product.unit,
          quantity: qty,
          unitPrice: product.price,
          lineTotal
        });
      }

      if (sanitizedItems.length === 0) {
        return res.status(400).json({ success: false, message: 'No valid OTC products selected.' });
      }
    }

    const orderCode = `${orderType === 'vet_consult_request' ? 'VET' : 'KV-PASHU'}-${Date.now().toString().slice(-6)}`;
    const orderDoc = {
      orderCode,
      orderType,
      farmerName: farmerName.trim(),
      farmerPhone: farmerPhone.trim(),
      village: village.trim(),
      district: district.trim(),
      animalType,
      animalWeightKg: Number(animalWeightKg) || 0,
      symptomsSummary: symptomsSummary.trim(),
      items: sanitizedItems,
      totalAmount,
      paymentMethod: orderType === 'vet_consult_request' ? 'Free Vet Callback' : paymentMethod,
      status: orderType === 'vet_consult_request' ? 'Vet Callback Scheduled' : 'Confirmed',
      createdAt: new Date()
    };

    if (mongoose.connection.readyState === 1) {
      const saved = await LivestockOrder.create(orderDoc);
      return res.status(201).json({ success: true, data: saved });
    }

    IN_MEMORY_ORDERS.unshift(orderDoc);
    return res.status(201).json({ success: true, data: orderDoc });
  } catch (err) {
    console.error('Livestock order error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to place order: ' + err.message });
  }
});

// GET /api/livestock/orders — Recent orders & vet requests
router.get('/livestock/orders', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const orders = await LivestockOrder.find().sort({ createdAt: -1 }).limit(15);
      return res.json({ success: true, data: orders });
    }
    return res.json({ success: true, data: IN_MEMORY_ORDERS.slice(0, 15) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
