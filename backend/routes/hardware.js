const express = require('express');
const axios = require('axios');
const mongoose = require('mongoose');
const HardwareShopQuote = require('../models/HardwareShopQuote');
const { HARDWARE_ITEMS, HARDWARE_CATEGORIES } = require('../data/hardwareKnowledge');

const router = express.Router();
const isDbConnected = () => mongoose.connection.readyState === 1;

const osmCache = new Map();
const OSM_CACHE_MS = 15 * 60 * 1000;

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return +(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
}

const SEED_SHOP_QUOTES = [
  {
    quoteCode: 'HW-5001',
    shopName: 'Sri Sai Borewell & Kisan Hardware Mart',
    ownerName: 'Srinivas Rao',
    shopPhone: '+91 98480 61230',
    category: 'Borewell & Motors',
    itemId: 'submersible_5hp',
    itemName: '5 HP Borewell Submersible Pump Set (V4/V6)',
    brand: 'CRI Pumps (Pure Copper 20-Stage)',
    specNote: 'V6 5HP 20-Stage + 2Yr Warranty + GST Bill',
    sellingPrice: 25400,
    priceUnit: 'per pump set',
    inStock: true,
    homeDelivery: true,
    gstBillAvailable: true,
    town: 'Subedari, Hanamkonda',
    district: 'Warangal',
    state: 'Telangana'
  },
  {
    quoteCode: 'HW-5002',
    shopName: 'Kakatiya Pipes & Drip Emporium',
    ownerName: 'Ramesh Goud',
    shopPhone: '+91 99491 44510',
    category: 'Drip & Sprinklers',
    itemId: 'sprinkler_set_1acre',
    itemName: '75mm HDPE Portable Sprinkler Set (1 Acre Full Kit — 30 Pipes)',
    brand: 'Jain Irrigation (IS 14151)',
    specNote: '30 Pipes + 5 Brass Twin Nozzles + Risers + PMKSY Bill',
    sellingPrice: 22400,
    priceUnit: 'per 1-acre set',
    inStock: true,
    homeDelivery: true,
    gstBillAvailable: true,
    town: 'Station Road',
    district: 'Warangal',
    state: 'Telangana'
  },
  {
    quoteCode: 'HW-5003',
    shopName: 'NTR Agro Pumps & Finolex Traders',
    ownerName: 'Prasad Naidu',
    shopPhone: '+91 98484 72009',
    category: 'Pipes & Fittings',
    itemId: 'hdpe_pipe_75mm',
    itemName: 'HDPE Water Delivery Pipe Roll (75mm / 2.5 Inch, PN-6)',
    brand: 'Finolex PE-100 ISI',
    specNote: 'Virgin PE-100 6kg/cm² (₹8,600 for 100m roll)',
    sellingPrice: 86,
    priceUnit: 'per meter',
    inStock: true,
    homeDelivery: true,
    gstBillAvailable: true,
    town: 'Autonagar',
    district: 'Guntur',
    state: 'Andhra Pradesh'
  },
  {
    quoteCode: 'HW-5004',
    shopName: 'Vidarbha Kisan Drip & Wire House',
    ownerName: 'Ajay Deshmukh',
    shopPhone: '+91 98223 30981',
    category: 'Drip & Sprinklers',
    itemId: 'drip_lateral_16mm',
    itemName: '16mm Inline Drip Lateral Coil (500m Roll — 40cm Dripper Spacing)',
    brand: 'Netafim India (Class-II PC)',
    specNote: '500m Roll 2 LPH Anti-Clog + PMKSY Empanelled',
    sellingPrice: 5150,
    priceUnit: 'per 500m roll',
    inStock: true,
    homeDelivery: true,
    gstBillAvailable: true,
    town: 'Cotton Market Road',
    district: 'Nagpur',
    state: 'Maharashtra'
  },
  {
    quoteCode: 'HW-5005',
    shopName: 'Deccan Electrical & Submersible Kendra',
    ownerName: 'Mahender Reddy',
    shopPhone: '+91 94402 18776',
    category: 'Borewell & Motors',
    itemId: 'submersible_cable',
    itemName: 'Submersible 3-Core Flat Copper Cable (4.0 sq mm)',
    brand: 'Polycab Heavy Flat Copper',
    specNote: 'Pure Annealed Copper IS 694 (100m Sealed Coil)',
    sellingPrice: 82,
    priceUnit: 'per meter',
    inStock: true,
    homeDelivery: false,
    gstBillAvailable: true,
    town: 'Ranigunj Hardware Market',
    district: 'Hyderabad',
    state: 'Telangana'
  },
  {
    quoteCode: 'HW-5006',
    shopName: 'Patidar Agri Hardware & Tata Fencing',
    ownerName: 'Kantilal Patel',
    shopPhone: '+91 98251 88422',
    category: 'Field Fencing & Tools',
    itemId: 'barbed_wire',
    itemName: 'GI Hot-Dip Barbed Fencing Wire (12×12 Gauge — 50 kg Bundle)',
    brand: 'Tata Wiron (Hot-Dip Zinc)',
    specNote: 'Guaranteed 50kg (~400m) Anti-Rust GI Roll',
    sellingPrice: 4650,
    priceUnit: 'per 50 kg roll',
    inStock: true,
    homeDelivery: true,
    gstBillAvailable: true,
    town: 'Gondal Chowkdi',
    district: 'Rajkot',
    state: 'Gujarat'
  },
  {
    quoteCode: 'HW-5007',
    shopName: 'Malwa Borewell Casing & Texmo Store',
    ownerName: 'Gurpreet Singh',
    shopPhone: '+91 98142 99011',
    category: 'Pipes & Fittings',
    itemId: 'pvc_casing_pipe',
    itemName: 'Borewell UPVC Casing Pipe (6 Inch / 160mm CS-Medium)',
    brand: 'Ashirvad IS 12818',
    specNote: 'Heavy Ribbed Threaded Borewell Casing',
    sellingPrice: 235,
    priceUnit: 'per foot',
    inStock: true,
    homeDelivery: true,
    gstBillAvailable: true,
    town: 'Gill Road Hardware Market',
    district: 'Ludhiana',
    state: 'Punjab'
  },
  {
    quoteCode: 'HW-5008',
    shopName: 'Indore Kisan Tools & Sprayer Depot',
    ownerName: 'Vikram Sharma',
    shopPhone: '+91 98261 45320',
    category: 'Field Fencing & Tools',
    itemId: 'battery_sprayer_16l',
    itemName: '16L Dual (Battery + Manual) Knapsack Agro Sprayer',
    brand: 'Neptune Dual 12V 12Ah',
    specNote: '100 PSI Copper Pump + Brass Lance + Charger',
    sellingPrice: 2850,
    priceUnit: 'per sprayer',
    inStock: true,
    homeDelivery: true,
    gstBillAvailable: true,
    town: 'Chhawani Grain & Hardware Gunj',
    district: 'Indore',
    state: 'Madhya Pradesh'
  }
];

let IN_MEMORY_QUOTES = [...SEED_SHOP_QUOTES];

async function ensureHardwareSeeds() {
  if (!isDbConnected()) return;
  try {
    if ((await HardwareShopQuote.countDocuments()) === 0) {
      await HardwareShopQuote.insertMany(SEED_SHOP_QUOTES);
    }
  } catch (err) {
    console.warn('[HardwareHub] Seed skip:', err.message);
  }
}

async function resolveCoordsFromText(district, state) {
  const q = [district, state, 'India'].filter(Boolean).join(', ');
  try {
    const res = await axios.get('https://nominatim.openstreetmap.org/search', {
      params: { q, format: 'json', limit: 1, countrycodes: 'in' },
      headers: { 'User-Agent': 'KisanVision-HardwareHub/1.0' },
      timeout: 4500
    });
    if (res.data?.[0]) {
      return { lat: parseFloat(res.data[0].lat), lon: parseFloat(res.data[0].lon) };
    }
  } catch {
    // skip silently
  }
  return null;
}

async function fetchOsmNearbyHardwareShops(lat, lon) {
  if (!lat || !lon) return [];
  const rLat = Number(lat).toFixed(2);
  const rLon = Number(lon).toFixed(2);
  const cacheKey = `${rLat}_${rLon}`;
  const cached = osmCache.get(cacheKey);
  if (cached && Date.now() < cached.expiry) return cached.shops;

  try {
    // Query real hardware, DIY, agricultural machinery & electrical shops within 15 km radius
    const query = `
[out:json][timeout:8];
(
  node["shop"~"hardware|doityourself|agrarian|electrical|trade"]["name"](around:15000,${lat},${lon});
  way["shop"~"hardware|doityourself|agrarian|electrical|trade"]["name"](around:15000,${lat},${lon});
);
out center 18;`;

    const body = new URLSearchParams({ data: query }).toString();
    const res = await axios.post(
      'https://overpass-api.de/api/interpreter',
      body,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'KisanVision-HardwareHub/1.0'
        },
        timeout: 9000
      }
    );
    const elements = res.data?.elements || [];
    const shops = elements
      .map((el) => {
        const sLat = el.lat ?? el.center?.lat;
        const sLon = el.lon ?? el.center?.lon;
        const tags = el.tags || {};
        const name = tags.name || tags['name:en'] || tags.brand;
        if (!name || !sLat || !sLon) return null;

        const addressParts = [tags['addr:street'], tags['addr:suburb'], tags['addr:city'], tags['addr:district']]
          .filter(Boolean);
        return {
          osmId: `${el.type}/${el.id}`,
          name,
          shopType: (tags.shop || 'hardware').replace(/_/g, ' '),
          phone: tags.phone || tags['contact:phone'] || '',
          address: addressParts.join(', ') || 'Local Market Area (Open Map for Exact Pin)',
          distanceKm: haversineKm(Number(lat), Number(lon), sLat, sLon),
          lat: sLat,
          lon: sLon,
          mapsUrl: `https://www.google.com/maps/search/?api=1&query=${sLat},${sLon}`
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 12);

    osmCache.set(cacheKey, { shops, expiry: Date.now() + OSM_CACHE_MS });
    return shops;
  } catch (err) {
    console.warn('[HardwareHub] OpenStreetMap Overpass skipped:', err.message);
    return [];
  }
}

function enrichQuoteWithBenchmark(q) {
  const obj = typeof q.toObject === 'function' ? q.toObject() : { ...q };
  const ref = HARDWARE_ITEMS.find((i) => i.id === obj.itemId);
  if (!ref) return obj;
  const mid = Math.round((ref.marketPrice.min + ref.marketPrice.max) / 2);
  const diffPct = Math.round(((obj.sellingPrice - mid) / mid) * 100);
  return {
    ...obj,
    itemImage: ref.image || `/hardware/${obj.itemId}.svg`,
    benchmarkRange: ref.marketPrice,
    priceTag:
      diffPct <= -5
        ? `${Math.abs(diffPct)}% below market avg`
        : diffPct <= 5
        ? 'Fair Market Price'
        : `${diffPct}% above avg (Premium Brand)`
  };
}

// 1. Hardware Price, Company & Type Guide Catalog
router.get('/hardware/catalog', (req, res) => {
  const { category = 'All Categories', q = '' } = req.query;
  const search = q.toLowerCase().trim();
  const items = HARDWARE_ITEMS.filter((item) => {
    if (category && category !== 'All Categories' && item.category !== category) return false;
    if (!search) return true;
    const brands = item.recommendedCompanies.map((c) => c.brand).join(' ');
    const hay = `${item.name} ${item.category} ${item.exactSpec} ${brands} ${item.bestTypeToBuy}`.toLowerCase();
    return hay.includes(search);
  });
  return res.json({ success: true, categories: HARDWARE_CATEGORIES, total: items.length, data: items });
});

// 2. Nearby Real Hardware Shops (OSM Live) + Shop-Verified Prices
router.get('/hardware/nearby-shops', async (req, res) => {
  try {
    let { lat, lon, state = 'all', district = '', itemId = 'all', q = '' } = req.query;

    await ensureHardwareSeeds();

    // Load Partner / Shopkeeper Price Quotes
    let quotes = [];
    if (isDbConnected()) {
      const dbQuery = {};
      if (state && state !== 'all') dbQuery.state = new RegExp(state.trim(), 'i');
      if (itemId && itemId !== 'all') dbQuery.itemId = itemId;
      if (q) {
        const rx = new RegExp(q.trim(), 'i');
        dbQuery.$or = [{ shopName: rx }, { itemName: rx }, { brand: rx }, { district: rx }, { town: rx }];
      }
      quotes = await HardwareShopQuote.find(dbQuery).sort({ createdAt: -1 }).lean();
    } else {
      quotes = IN_MEMORY_QUOTES.filter((item) => {
        if (state && state !== 'all' && item.state.toLowerCase() !== state.toLowerCase()) return false;
        if (itemId && itemId !== 'all' && item.itemId !== itemId) return false;
        if (q) {
          const hay = `${item.shopName} ${item.itemName} ${item.brand} ${item.district} ${item.town}`.toLowerCase();
          if (!hay.includes(q.toLowerCase())) return false;
        }
        return true;
      });
    }

    // Prioritize matching district quotes at the top
    if (district) {
      const dl = district.toLowerCase().trim();
      quotes.sort((a, b) => {
        const am = (a.district || '').toLowerCase().includes(dl) ? 0 : 1;
        const bm = (b.district || '').toLowerCase().includes(dl) ? 0 : 1;
        return am - bm;
      });
    }

    // Fetch live real stores from OpenStreetMap if coords provided or resolvable
    if ((!lat || !lon) && (district || (state && state !== 'all'))) {
      const resolved = await resolveCoordsFromText(district, state !== 'all' ? state : '');
      if (resolved) {
        lat = resolved.lat;
        lon = resolved.lon;
      }
    }

    const osmShops = lat && lon ? await fetchOsmNearbyHardwareShops(lat, lon) : [];

    return res.json({
      success: true,
      coordinatesUsed: lat && lon ? { lat: Number(lat), lon: Number(lon) } : null,
      verifiedQuotes: quotes.map(enrichQuoteWithBenchmark),
      osmNearbyStores: osmShops
    });
  } catch (err) {
    console.error('[HardwareHub Nearby Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to load nearby hardware shops' });
  }
});

// 3. Shopkeeper Posts / Updates Today's Item Price
router.post('/hardware/quotes', async (req, res) => {
  try {
    const {
      shopName,
      ownerName = '',
      shopPhone,
      itemId,
      brand,
      specNote = '',
      sellingPrice,
      gstBillAvailable = true,
      homeDelivery = false,
      town = '',
      district,
      state
    } = req.body;

    if (!shopName || !shopPhone || !itemId || !brand || !sellingPrice || !district || !state) {
      return res.status(400).json({
        success: false,
        message: 'Shop name, phone, hardware item, brand, price, district, and state are required.'
      });
    }

    const itemRef = HARDWARE_ITEMS.find((i) => i.id === itemId);
    if (!itemRef) {
      return res.status(400).json({ success: false, message: 'Invalid hardware item selected.' });
    }

    const payload = {
      quoteCode: `HW-${Math.floor(1000 + Math.random() * 9000)}`,
      shopName: String(shopName).trim(),
      ownerName: String(ownerName || '').trim(),
      shopPhone: String(shopPhone).trim(),
      category: itemRef.category,
      itemId: itemRef.id,
      itemName: itemRef.name,
      brand: String(brand).trim(),
      specNote: String(specNote || itemRef.exactSpec).trim(),
      sellingPrice: Number(sellingPrice),
      priceUnit: itemRef.unit,
      inStock: true,
      homeDelivery: Boolean(homeDelivery),
      gstBillAvailable: Boolean(gstBillAvailable),
      town: String(town || '').trim(),
      district: String(district).trim(),
      state: String(state).trim(),
      createdAt: new Date()
    };

    if (isDbConnected()) {
      const saved = await HardwareShopQuote.create(payload);
      return res.status(201).json({ success: true, data: enrichQuoteWithBenchmark(saved.toObject()) });
    }
    IN_MEMORY_QUOTES.unshift(payload);
    return res.status(201).json({ success: true, data: enrichQuoteWithBenchmark(payload) });
  } catch (err) {
    console.error('[HardwareHub Create Quote Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to publish shop price quote' });
  }
});

// 4. Smart Borewell & Irrigation Kit Budget + PMKSY Subsidy Estimator
router.post('/hardware/estimate-kit', (req, res) => {
  try {
    const {
      kitType = 'borewell', // 'borewell' | 'drip' | 'sprinkler'
      boreDepthFt = 300,
      acres = 2,
      farmerCategory = 'small_marginal' // 'small_marginal' (55%-75%) | 'general' (45%)
    } = req.body;

    if (kitType === 'borewell') {
      const depth = Math.max(100, Math.min(900, Number(boreDepthFt) || 300));
      const hp = depth <= 200 ? 3 : depth <= 420 ? 5 : 7.5;
      const stages = Math.max(8, Math.round(depth / 18));
      const pumpCost = hp === 3 ? 18500 : hp === 5 ? 26500 : 37500;
      const columnPipesCount = Math.ceil((depth - 30) / 10);
      const columnCost = columnPipesCount * (hp >= 7.5 ? 1200 : 950);
      const cableMeters = Math.ceil((depth + 40) * 0.3048);
      const cableGauge = hp >= 7.5 ? '6.0 sq mm' : hp === 5 ? '4.0 sq mm' : '2.5 sq mm';
      const cableRate = hp >= 7.5 ? 118 : hp === 5 ? 85 : 58;
      const cableCost = cableMeters * cableRate;
      const starterCost = hp >= 5 ? 3900 : 2800;
      const fittingsCost = 2200; // Brass NRV, Rope, Clamp, Earthing
      const total = pumpCost + columnCost + cableCost + starterCost + fittingsCost;

      return res.json({
        success: true,
        data: {
          kitType: 'Borewell Submersible Setup',
          summary: `${hp} HP (${stages}-Stage) Setup for ${depth} ft Borewell`,
          recommendedBrands: 'Pump: CRI / Texmo / Kirloskar • Cable: Finolex / Polycab • Column Pipe: Ashirvad / Supreme',
          bestTypeAdvice: `Use Pure 100% Copper Winding (${cableGauge} Polycab/Finolex flat cable) and Schedule-80 Threaded UPVC Column Pipes with steel circlip locks.`,
          breakdown: [
            { item: `${hp} HP Pure Copper Submersible (${stages} Stages)`, qty: '1 Set', cost: pumpCost },
            { item: `UPVC Heavy Column Drop Pipe (10 ft each)`, qty: `${columnPipesCount} Pipes`, cost: columnCost },
            { item: `3-Core Pure Copper Flat Cable (${cableGauge})`, qty: `${cableMeters} Meters`, cost: cableCost },
            { item: `Auto-Start & Dry-Run Preventer Starter Panel`, qty: '1 Box', cost: starterCost },
            { item: `Brass NRV, Bore Cap, Nylon Rope & Clamps`, qty: '1 Kit', cost: fittingsCost }
          ],
          grossTotal: total,
          subsidyPct: 0,
          netPayable: total,
          subsidyNote: 'Tip: Ask dealer for GST invoice & motor serial card. Under PM-KUSUM Solar Pump scheme, eligible farmers can get 60%+ subsidy on solar submersible kits.'
        }
      });
    }

    const landAcres = Math.max(0.5, Math.min(50, Number(acres) || 2));
    const subsidyPct = farmerCategory === 'small_marginal' ? 55 : 45;

    if (kitType === 'sprinkler') {
      const sets = Math.ceil(landAcres * 0.75); // portable sets scale cleanly
      const pipes = sets * 30;
      const setCost = sets * 23000;
      const mainlineCost = Math.round(landAcres * 4500);
      const grossTotal = setCost + mainlineCost;
      const subsidyAmount = Math.round((grossTotal * subsidyPct) / 100);

      return res.json({
        success: true,
        data: {
          kitType: 'HDPE Portable Sprinkler System',
          summary: `${landAcres}-Acre 75mm Sprinkler Kit (${pipes} Pipes)`,
          recommendedBrands: 'Jain Irrigation / Supreme / Finolex Plastro (PMKSY Empanelled)',
          bestTypeAdvice: 'Choose 75mm Class-II (3.2 kg/cm²) IS 14151 HDPE Pipes with Brass Twin-Jet Rotating Nozzles.',
          breakdown: [
            { item: `75mm HDPE Sprinkler Sets (30 Pipes + 5 Brass Nozzles/set)`, qty: `${sets} Set(s)`, cost: setCost },
            { item: `90mm Mainline Feeder PVC Pipe & Couplers`, qty: `${landAcres} Acre Lot`, cost: mainlineCost }
          ],
          grossTotal,
          subsidyPct,
          subsidyAmount,
          netPayable: grossTotal - subsidyAmount,
          subsidyNote: `Under PMKSY Per Drop More Crop (${subsidyPct}% central/state guideline; up to 75%–90% in select states for SC/ST/small farmers), GST bill from registered dealer is mandatory.`
        }
      });
    }

    // Drip Irrigation Kit
    const rollsNeeded = Math.ceil(landAcres * 3.5); // ~1,750m lateral/acre for veg/cotton spacing
    const lateralCost = rollsNeeded * 5200;
    const mainlineCost = Math.round(landAcres * 6800);
    const headUnitCost = 5200; // Screen/Disc Filter + Venturi + Pressure Gauge
    const grossTotal = lateralCost + mainlineCost + headUnitCost;
    const subsidyAmount = Math.round((grossTotal * subsidyPct) / 100);

    return res.json({
      success: true,
      data: {
        kitType: 'Inline Drip Irrigation + Fertigation Setup',
        summary: `${landAcres}-Acre 16mm Class-II Inline Drip System`,
        recommendedBrands: 'Netafim India / Jain Irrigation / Finolex Plastro (PMKSY Approved)',
        bestTypeAdvice: 'Use 16mm Class-II (1.0–1.2mm thick) Cylindrical Anti-Clog Laterals + Disc Filter + Venturi Fertilizer Tank.',
        breakdown: [
          { item: '16mm Class-II Inline Drip Laterals (500m Rolls)', qty: `${rollsNeeded} Rolls (${rollsNeeded * 500}m)`, cost: lateralCost },
          { item: '75mm/63mm PVC Sub-Mainline, Grommets & Take-offs', qty: `${landAcres} Acre Lot`, cost: mainlineCost },
          { item: '120-Mesh Disc Filter + Venturi Fertilizer Injector', qty: '1 Head Unit', cost: headUnitCost }
        ],
        grossTotal,
        subsidyPct,
        subsidyAmount,
        netPayable: grossTotal - subsidyAmount,
        subsidyNote: `Estimated ${subsidyPct}% PMKSY Govt Subsidy saves ₹${subsidyAmount.toLocaleString('en-IN')}. Note: Select states offer 75%–90% subsidy for small/marginal farmers.`
      }
    });
  } catch (err) {
    console.error('[HardwareHub Estimate Error]', err);
    return res.status(500).json({ success: false, message: 'Failed to calculate hardware budget' });
  }
});

module.exports = router;
