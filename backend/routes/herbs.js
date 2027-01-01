const express = require('express');
const axios = require('axios');
const mongoose = require('mongoose');
const HerbListing = require('../models/HerbListing');
const LabRequirement = require('../models/LabRequirement');
const {
  MEDICINAL_PLANTS,
  findPlantById,
  searchMedicinalPlants
} = require('../data/medicinalKnowledge');

const router = express.Router();
const ML_ENGINE_URL = process.env.ML_ENGINE_URL || process.env.FLASK_URL || 'http://127.0.0.1:5001';
const isDbConnected = () => mongoose.connection.readyState === 1;

async function tryGeminiHerbVision(imageDataUrl, clues = {}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !imageDataUrl || !imageDataUrl.includes('base64,')) return null;
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const [meta, base64Data] = imageDataUrl.split('base64,');
    const mimeMatch = meta.match(/data:(.*?);/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

    const idsList = MEDICINAL_PLANTS.map((p) => `${p.id} (${p.commonName} / ${p.botanicalName})`).join(', ');
    const prompt = `You are a senior Indian botanist & ethnobotanist (AYUSH/NMPB expert). Identify this plant from the photo and clues.
Clues provided: partSeen=${clues.partSeen || 'unknown'}, smell=${clues.smellClue || 'unknown'}, sap=${clues.sapClue || 'unknown'}, form=${clues.growthForm || 'unknown'}, notes="${clues.notes || ''}".
If the image is NOT a plant/leaf/root/bark/flower, return JSON ONLY: {"is_plant": false, "reason": "..."}.
If it IS a plant, pick the closest match from this catalog: [${idsList}].
Return STRICT JSON ONLY:
{
  "is_plant": true,
  "primary_plant_id": "exact catalog id",
  "alternative_ids": ["second_closest_id", "third_closest_id"],
  "confidence": 65 to 97,
  "visual_observations": ["key trait 1", "key trait 2"]
}`;
    const result = await model.generateContent([prompt, { inlineData: { data: base64Data, mimeType } }]);
    const text = result.response?.text?.();
    if (!text) return null;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
  } catch (err) {
    console.warn('[HerbConnect] Optional Gemini Vision skipped:', err.message);
    return null;
  }
}

const SEED_HERB_LISTINGS = [
  {
    listingCode: 'HB-3001',
    plantId: 'ashwagandha',
    plantName: 'Ashwagandha (Indian Ginseng)',
    botanicalName: 'Withania somnifera',
    plantPart: 'Shade-Dried Roots (Grade A Starchy)',
    condition: 'Shade-Dried',
    sourceType: 'Farm Cultivated',
    quantityKg: 180,
    askingPricePerKg: 310,
    sampleAvailable: true,
    farmerName: 'Mahesh Patidar',
    farmerPhone: '+91 98260 44112',
    village: 'Manasa',
    district: 'Neemuch',
    state: 'Madhya Pradesh',
    notes: '170-day harvested JA-134 roots cleanly washed, cut 5cm and shade dried (<9% moisture). 500g lab sample ready.',
    status: 'Available',
    offersCount: 2,
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000)
  },
  {
    listingCode: 'HB-3002',
    plantId: 'kalmegh',
    plantName: 'Kalmegh (King of Bitters)',
    botanicalName: 'Andrographis paniculata',
    plantPart: 'Shade-Dried Whole Herb (Leaves + Stem)',
    condition: 'Shade-Dried',
    sourceType: 'Farm Cultivated',
    quantityKg: 420,
    askingPricePerKg: 88,
    sampleAvailable: true,
    farmerName: 'Raju Gond',
    farmerPhone: '+91 94252 66789',
    village: 'Kurud',
    district: 'Dhamtari',
    state: 'Chhattisgarh',
    notes: 'Harvested at pre-flowering peak potency, dried cleanly on tarpaulin racks away from direct dust.',
    status: 'Available',
    offersCount: 3,
    createdAt: new Date(Date.now() - 9 * 60 * 60 * 1000)
  },
  {
    listingCode: 'HB-3003',
    plantId: 'giloy',
    plantName: 'Giloy / Guduchi (Amrita)',
    botanicalName: 'Tinospora cordifolia',
    plantPart: 'Cut Dried Stems (Neem-Climbed)',
    condition: 'Shade-Dried',
    sourceType: 'Village Bund / Homestead',
    quantityKg: 260,
    askingPricePerKg: 78,
    sampleAvailable: true,
    farmerName: 'Savitri Devi',
    farmerPhone: '+91 99180 22345',
    village: 'Barabanki Rural',
    district: 'Barabanki',
    state: 'Uttar Pradesh',
    notes: 'Neem-tree grown mature finger-thick stems chopped into 4cm clean pieces, zero mold.',
    status: 'Available',
    offersCount: 1,
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000)
  },
  {
    listingCode: 'HB-3004',
    plantId: 'aloe_vera',
    plantName: 'Aloe Vera (Ghritkumari)',
    botanicalName: 'Aloe barbadensis miller',
    plantPart: 'Fresh Thick Mature Leaves (400g+/leaf)',
    condition: 'Fresh Harvested',
    sourceType: 'Farm Cultivated',
    quantityKg: 1500,
    askingPricePerKg: 12,
    sampleAvailable: true,
    farmerName: 'Kishanaram Bishnoi',
    farmerPhone: '+91 94141 77890',
    village: 'Osian',
    district: 'Jodhpur',
    state: 'Rajasthan',
    notes: 'Chemical-free desert-grown succulent leaves harvested to order so gel stays fresh for juice/cosmetic labs.',
    status: 'Available',
    offersCount: 4,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
  },
  {
    listingCode: 'HB-3005',
    plantId: 'brahmi',
    plantName: 'Brahmi (Water Hyssop)',
    botanicalName: 'Bacopa monnieri',
    plantPart: 'Shade-Dried Whole Herb',
    condition: 'Shade-Dried',
    sourceType: 'Farm Cultivated',
    quantityKg: 95,
    askingPricePerKg: 155,
    sampleAvailable: true,
    farmerName: 'Subhash Reddy',
    farmerPhone: '+91 98490 33118',
    village: 'Zaheerabad',
    district: 'Sangareddy',
    state: 'Telangana',
    notes: 'Clean pond-bed grown Brahmi washed thoroughly and indoor shade-dried to preserve high Bacoside A+B.',
    status: 'Available',
    offersCount: 2,
    createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000)
  }
];

const SEED_LAB_REQUIREMENTS = [
  {
    reqCode: 'LAB-9001',
    organizationName: 'VedaPhyto Botanical Extracts Pvt Ltd',
    organizationType: 'Herbal Extract Lab',
    contactPerson: 'Dr. Anand Kulkarni (QC & Procurement)',
    contactPhone: '+91 98450 91234',
    plantId: 'kalmegh',
    plantName: 'Kalmegh (King of Bitters)',
    requiredPart: 'Whole Herb (Leaf + Stem)',
    condition: 'Shade-Dried',
    activeCompoundSpec: 'Min 1.8% Andrographolide (HPLC verified), Moisture <10%',
    requiredQtyKg: 500,
    offeredPricePerKg: 105,
    sampleRequiredGrams: 500,
    cityState: 'Bengaluru, Karnataka',
    notes: 'Send 500g sample first for quick lab HPLC check. Instant NEFT settlement on bulk lot acceptance.',
    status: 'Open',
    responsesCount: 3,
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000)
  },
  {
    reqCode: 'LAB-9002',
    organizationName: 'Dhanwantari Ayush Formulations',
    organizationType: 'Ayurvedic Pharmacy',
    contactPerson: 'Vaidya R. Sharma',
    contactPhone: '+91 98290 66321',
    plantId: 'ashwagandha',
    plantName: 'Ashwagandha (Indian Ginseng)',
    requiredPart: 'Dried Roots (Uncut / 5cm Grade A)',
    condition: 'Shade-Dried',
    activeCompoundSpec: 'Min 2.2% Total Withanolides, Ash <6%, Zero Soil',
    requiredQtyKg: 1000,
    offeredPricePerKg: 350,
    sampleRequiredGrams: 500,
    cityState: 'Jaipur, Rajasthan',
    notes: 'Prefer Nagori / JA-134 starchy white roots from direct growers.',
    status: 'Open',
    responsesCount: 5,
    createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000)
  },
  {
    reqCode: 'LAB-9003',
    organizationName: 'Deccan Neuro-Herb R&D Centre',
    organizationType: 'Research Institute / Scientist',
    contactPerson: 'Dr. Meenakshi Iyer',
    contactPhone: '+91 98495 50129',
    plantId: 'brahmi',
    plantName: 'Brahmi (Water Hyssop)',
    requiredPart: 'Whole Dried Herb (Pesticide-Free)',
    condition: 'Shade-Dried',
    activeCompoundSpec: 'Bacoside A & B >= 2.5%, Heavy Metals below AYUSH limit',
    requiredQtyKg: 150,
    offeredPricePerKg: 175,
    sampleRequiredGrams: 250,
    cityState: 'Hyderabad, Telangana',
    notes: 'Ongoing clinical standardization batch. Requires clean green leaf retention (no fungal spots).',
    status: 'Open',
    responsesCount: 2,
    createdAt: new Date(Date.now() - 15 * 60 * 60 * 1000)
  },
  {
    reqCode: 'LAB-9004',
    organizationName: 'Narmada Naturals & Cosmetics',
    organizationType: 'Export Buyer',
    contactPerson: 'Rajeshwari Verma',
    contactPhone: '+91 98270 19844',
    plantId: 'coleus',
    plantName: 'Coleus / Pashanbhed (Makandi)',
    requiredPart: 'Sliced Dried Tuberous Roots',
    condition: 'Shade-Dried',
    activeCompoundSpec: 'Forskolin >= 0.7%, Clean Slices without Blackening',
    requiredQtyKg: 800,
    offeredPricePerKg: 245,
    sampleRequiredGrams: 500,
    cityState: 'Indore, Madhya Pradesh',
    notes: 'Direct farm-gate pickup arranged for batches over 300 kg.',
    status: 'Open',
    responsesCount: 1,
    createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000)
  }
];

let IN_MEMORY_HERB_LISTINGS = [...SEED_HERB_LISTINGS];
let IN_MEMORY_LAB_REQS = [...SEED_LAB_REQUIREMENTS];
let IN_MEMORY_OFFERS = [];

async function ensureHerbSeeds() {
  if (!isDbConnected()) return;
  try {
    if ((await HerbListing.countDocuments()) === 0) {
      await HerbListing.insertMany(SEED_HERB_LISTINGS);
    }
    if ((await LabRequirement.countDocuments()) === 0) {
      await LabRequirement.insertMany(SEED_LAB_REQUIREMENTS);
    }
  } catch (err) {
    console.warn('[HerbConnect] Seed skip:', err.message);
  }
}

// 1. Catalog of all supported medicinal plants
router.get('/herbs/catalog', (req, res) => {
  const { q = '', category = 'all' } = req.query;
  const items = searchMedicinalPlants(q, category);
  return res.json({ success: true, total: items.length, data: items });
});

// 2. Scan / Identify Medicinal Plant from Photo + Clues
router.post('/herbs/identify', async (req, res) => {
  try {
    const {
      image,
      partSeen = 'leaf',
      smellClue = '',
      sapClue = '',
      growthForm = '',
      notes = ''
    } = req.body;

    if (!image && !notes && !smellClue && !growthForm) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a plant photo or provide botanical clues (smell, growth form, or notes).'
      });
    }

    let mlResult = null;
    let geminiResult = null;

    // A. Call Python ML Vision Analyzer first when photo is uploaded
    if (image) {
      try {
        const mlRes = await axios.post(
          `${ML_ENGINE_URL}/predict-herb-plant`,
          { image, partSeen, smellClue, sapClue, growthForm, notes },
          { timeout: 15000 }
        );
        mlResult = mlRes.data;
      } catch (mlErr) {
        if (mlErr.response?.status === 422) {
          return res.status(422).json({
            success: false,
            is_plant: false,
            error_type: mlErr.response.data?.error_type || 'NON_PLANT_OBJECT',
            message: mlErr.response.data?.message || 'The uploaded photo does not appear to be a plant or herb.'
          });
        }
        console.warn('[HerbConnect] ML service fallback activated:', mlErr.message);
      }

      // B. Optional Gemini Vision for higher field accuracy when API key exists
      if (process.env.GEMINI_API_KEY) {
        geminiResult = await tryGeminiHerbVision(image, { partSeen, smellClue, sapClue, growthForm, notes });
        if (geminiResult && geminiResult.is_plant === false) {
          return res.status(422).json({
            success: false,
            is_plant: false,
            message: geminiResult.reason || 'Photo does not show a recognizable plant or herb.'
          });
        }
      }
    }

    // Resolve primary plant ID cleanly
    let primaryId = geminiResult?.primary_plant_id || mlResult?.primary_plant_id;
    let confidence = geminiResult?.confidence || mlResult?.confidence || 62;
    let candidateIds = [];

    if (geminiResult?.primary_plant_id) {
      candidateIds = [geminiResult.primary_plant_id, ...(geminiResult.alternative_ids || [])];
    } else if (mlResult?.candidates?.length) {
      candidateIds = mlResult.candidates.map((c) => c.plant_id);
    }

    // If no photo (clue/text-only scan), score against botanical knowledge
    if (!primaryId) {
      const q = `${notes} ${smellClue} ${growthForm} ${partSeen}`.toLowerCase();
      const matched = MEDICINAL_PLANTS.find((p) => {
        const hay = `${p.commonName} ${p.botanicalName} ${p.regionalNames} ${p.visualCues.join(' ')} ${p.usefulPart}`.toLowerCase();
        return q.split(/\s+/).some((tok) => tok.length > 3 && hay.includes(tok));
      }) || MEDICINAL_PLANTS[0];
      primaryId = matched.id;
      candidateIds = [primaryId];
    }

    const primaryPlant = findPlantById(primaryId) || MEDICINAL_PLANTS[0];
    const alternatives = candidateIds
      .filter((id) => id !== primaryPlant.id)
      .map((id) => findPlantById(id))
      .filter(Boolean)
      .slice(0, 2);

    // Find matching active lab buyers and farmer listings for this plant
    await ensureHerbSeeds();
    let activeLabs = [];
    if (isDbConnected()) {
      activeLabs = await LabRequirement.find({ plantId: primaryPlant.id, status: 'Open' }).limit(3).lean();
    } else {
      activeLabs = IN_MEMORY_LAB_REQS.filter((r) => r.plantId === primaryPlant.id && r.status === 'Open').slice(0, 3);
    }

    return res.json({
      success: true,
      is_plant: true,
      confidence: Math.round(confidence),
      engineUsed: geminiResult
        ? 'Gemini Botanist Vision + MobileNetV3'
        : mlResult
        ? 'MobileNetV3 Botanical Guard + Trait Matcher'
        : 'Botanical Clue Matcher',
      needsClueRefinement: Boolean(mlResult?.needs_clue_refinement && !geminiResult),
      visualObservations: geminiResult?.visual_observations || mlResult?.visual_metrics || null,
      plant: primaryPlant,
      alternatives,
      activeLabs
    });
  } catch (error) {
    console.error('[HerbConnect Identify Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to analyze plant image' });
  }
});

// 3. Farmer Medicinal Plant Stock Listings
router.get('/herbs/listings', async (req, res) => {
  try {
    const { search = '', state = 'all', status = 'Available' } = req.query;
    let items = [];
    if (isDbConnected()) {
      await ensureHerbSeeds();
      const q = {};
      if (state && state !== 'all') q.state = state;
      if (status && status !== 'all') q.status = status;
      if (search) {
        const rx = new RegExp(search.trim(), 'i');
        q.$or = [{ plantName: rx }, { botanicalName: rx }, { district: rx }, { farmerName: rx }, { plantPart: rx }];
      }
      items = await HerbListing.find(q).sort({ status: 1, createdAt: -1 }).lean();
    } else {
      items = IN_MEMORY_HERB_LISTINGS.filter((item) => {
        if (state !== 'all' && item.state !== state) return false;
        if (status !== 'all' && item.status !== status) return false;
        if (search) {
          const hay = `${item.plantName} ${item.botanicalName} ${item.district} ${item.farmerName} ${item.plantPart}`.toLowerCase();
          if (!hay.includes(search.toLowerCase())) return false;
        }
        return true;
      }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return res.json({ success: true, total: items.length, data: items });
  } catch (err) {
    console.error('[HerbConnect Listings Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to load herb listings' });
  }
});

router.post('/herbs/listings', async (req, res) => {
  try {
    const {
      plantId = 'custom',
      plantName,
      plantPart,
      condition = 'Shade-Dried',
      sourceType = 'Farm Cultivated',
      quantityKg,
      askingPricePerKg,
      sampleAvailable = true,
      farmerName,
      farmerPhone,
      village = '',
      district,
      state,
      notes = ''
    } = req.body;

    if (!plantName || !plantPart || !quantityKg || !askingPricePerKg || !farmerName || !farmerPhone || !district || !state) {
      return res.status(400).json({
        success: false,
        message: 'Please provide plant name, useful part, weight (kg), asking price (₹/kg), farmer name, phone, district, and state.'
      });
    }

    const plantMeta = findPlantById(plantId);
    const payload = {
      listingCode: `HB-${Math.floor(1000 + Math.random() * 9000)}`,
      plantId: plantMeta?.id || plantId,
      plantName: String(plantName).trim(),
      botanicalName: plantMeta?.botanicalName || '',
      plantPart: String(plantPart).trim(),
      condition,
      sourceType,
      quantityKg: Number(quantityKg),
      askingPricePerKg: Number(askingPricePerKg),
      sampleAvailable: Boolean(sampleAvailable),
      farmerName: String(farmerName).trim(),
      farmerPhone: String(farmerPhone).trim(),
      village: String(village || '').trim(),
      district: String(district).trim(),
      state: String(state).trim(),
      notes: String(notes || '').trim(),
      status: 'Available',
      offersCount: 0,
      createdAt: new Date()
    };

    if (isDbConnected()) {
      const saved = await HerbListing.create(payload);
      return res.status(201).json({ success: true, data: saved.toObject() });
    }
    IN_MEMORY_HERB_LISTINGS.unshift(payload);
    return res.status(201).json({ success: true, data: payload });
  } catch (err) {
    console.error('[HerbConnect Post Listing Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to create herb listing' });
  }
});

router.patch('/herbs/listings/:code/status', async (req, res) => {
  try {
    const { code } = req.params;
    const { status } = req.body;
    if (!['Available', 'Sold Out'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be Available or Sold Out' });
    }
    if (isDbConnected()) {
      const updated = await HerbListing.findOneAndUpdate({ listingCode: code }, { status }, { new: true }).lean();
      if (!updated) return res.status(404).json({ success: false, message: 'Listing not found' });
      return res.json({ success: true, data: updated });
    }
    const idx = IN_MEMORY_HERB_LISTINGS.findIndex((x) => x.listingCode === code);
    if (idx === -1) return res.status(404).json({ success: false, message: 'Listing not found' });
    IN_MEMORY_HERB_LISTINGS[idx] = { ...IN_MEMORY_HERB_LISTINGS[idx], status };
    return res.json({ success: true, data: IN_MEMORY_HERB_LISTINGS[idx] });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to update status' });
  }
});

// 4. Scientist / Lab / Ayurveda Company Demand Board ("Wanted Requirements")
router.get('/herbs/requirements', async (req, res) => {
  try {
    const { search = '' } = req.query;
    let items = [];
    if (isDbConnected()) {
      await ensureHerbSeeds();
      const q = { status: 'Open' };
      if (search) {
        const rx = new RegExp(search.trim(), 'i');
        q.$or = [{ plantName: rx }, { organizationName: rx }, { activeCompoundSpec: rx }, { cityState: rx }];
      }
      items = await LabRequirement.find(q).sort({ createdAt: -1 }).lean();
    } else {
      items = IN_MEMORY_LAB_REQS.filter((r) => {
        if (r.status !== 'Open') return false;
        if (!search) return true;
        return `${r.plantName} ${r.organizationName} ${r.activeCompoundSpec} ${r.cityState}`.toLowerCase().includes(search.toLowerCase());
      });
    }
    return res.json({ success: true, total: items.length, data: items });
  } catch (err) {
    console.error('[HerbConnect Requirements Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to load lab requirements' });
  }
});

router.post('/herbs/requirements', async (req, res) => {
  try {
    const {
      organizationName,
      organizationType = 'Herbal Extract Lab',
      contactPerson,
      contactPhone,
      plantId = '',
      plantName,
      requiredPart,
      condition = 'Shade-Dried',
      activeCompoundSpec = 'Standard Pharmacopoeia Grade',
      requiredQtyKg,
      offeredPricePerKg,
      sampleRequiredGrams = 500,
      cityState,
      notes = ''
    } = req.body;

    if (!organizationName || !contactPerson || !contactPhone || !plantName || !requiredPart || !requiredQtyKg || !offeredPricePerKg || !cityState) {
      return res.status(400).json({
        success: false,
        message: 'Organization, contact details, plant name, required part, qty (kg), price (₹/kg), and location are required.'
      });
    }

    const payload = {
      reqCode: `LAB-${Math.floor(1000 + Math.random() * 9000)}`,
      organizationName: String(organizationName).trim(),
      organizationType,
      contactPerson: String(contactPerson).trim(),
      contactPhone: String(contactPhone).trim(),
      plantId,
      plantName: String(plantName).trim(),
      requiredPart: String(requiredPart).trim(),
      condition,
      activeCompoundSpec: String(activeCompoundSpec).trim(),
      requiredQtyKg: Number(requiredQtyKg),
      offeredPricePerKg: Number(offeredPricePerKg),
      sampleRequiredGrams: Number(sampleRequiredGrams) || 500,
      cityState: String(cityState).trim(),
      notes: String(notes || '').trim(),
      status: 'Open',
      responsesCount: 0,
      createdAt: new Date()
    };

    if (isDbConnected()) {
      const saved = await LabRequirement.create(payload);
      return res.status(201).json({ success: true, data: saved.toObject() });
    }
    IN_MEMORY_LAB_REQS.unshift(payload);
    return res.status(201).json({ success: true, data: payload });
  } catch (err) {
    console.error('[HerbConnect Post Req Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to post buyer/lab requirement' });
  }
});

// 5. Connect / Sample / Batch Offer (works for both Lab->Farmer and Farmer->Lab)
router.post('/herbs/offers', async (req, res) => {
  try {
    const {
      targetType, // 'listing' | 'requirement'
      targetCode,
      senderName,
      senderPhone,
      organizationOrVillage = '',
      offeredQtyKg,
      offeredPricePerKg,
      sendingLabSample = true,
      notes = ''
    } = req.body;

    if (!targetType || !targetCode || !senderName || !senderPhone || !offeredQtyKg) {
      return res.status(400).json({
        success: false,
        message: 'Target code, your name, phone number, and quantity (kg) are required.'
      });
    }

    if (targetType === 'listing') {
      if (isDbConnected()) {
        await HerbListing.updateOne({ listingCode: targetCode }, { $inc: { offersCount: 1 } });
      } else {
        const l = IN_MEMORY_HERB_LISTINGS.find((x) => x.listingCode === targetCode);
        if (l) l.offersCount = (l.offersCount || 0) + 1;
      }
    } else if (targetType === 'requirement') {
      if (isDbConnected()) {
        await LabRequirement.updateOne({ reqCode: targetCode }, { $inc: { responsesCount: 1 } });
      } else {
        const r = IN_MEMORY_LAB_REQS.find((x) => x.reqCode === targetCode);
        if (r) r.responsesCount = (r.responsesCount || 0) + 1;
      }
    }

    const offerRecord = {
      offerCode: `HOF-${Math.floor(1000 + Math.random() * 9000)}`,
      targetType,
      targetCode,
      senderName: String(senderName).trim(),
      senderPhone: String(senderPhone).trim(),
      organizationOrVillage: String(organizationOrVillage).trim(),
      offeredQtyKg: Number(offeredQtyKg),
      offeredPricePerKg: Number(offeredPricePerKg || 0),
      sendingLabSample: Boolean(sendingLabSample),
      notes: String(notes || '').trim(),
      createdAt: new Date()
    };
    IN_MEMORY_OFFERS.unshift(offerRecord);

    return res.status(201).json({
      success: true,
      message: sendingLabSample
        ? 'Offer & 500g sample confirmation recorded! You can also call or WhatsApp directly.'
        : 'Bulk batch offer sent successfully!',
      data: offerRecord
    });
  } catch (err) {
    console.error('[HerbConnect Offer Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to submit offer' });
  }
});

module.exports = router;
