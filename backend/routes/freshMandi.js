const express = require('express');
const mongoose = require('mongoose');
const HarvestListing = require('../models/HarvestListing');
const HarvestEnquiry = require('../models/HarvestEnquiry');
const {
  HORTICULTURE_COMMODITIES,
  STATE_PRICE_FACTORS,
  getMarketPrices,
  getCommodityModalKg
} = require('../services/freshMandiService');

const router = express.Router();

const isDbConnected = () => mongoose.connection.readyState === 1;

function makeFutureDate(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

const SEED_LISTINGS = [
  {
    listingCode: 'FM-1001',
    farmerName: 'Ramesh Reddy',
    farmerPhone: '+91 98480 11223',
    category: 'Vegetable',
    commodity: 'Tomato',
    variety: 'Desi Hybrid (Natu)',
    grade: 'Grade A - Fresh Sorted',
    quantityKg: 650,
    minOrderKg: 25,
    askingPricePerKg: 20,
    govtModalPricePerKg: 22,
    harvestStatus: 'Ready Now',
    deliveryOption: 'Can Deliver Locally',
    deliveryRadiusKm: 30,
    village: 'Chevella',
    district: 'Rangareddy',
    state: 'Telangana',
    description: 'Morning-harvested firm red tomatoes sorted into 25 kg crates. Ideal for retail shops and supermarkets.',
    status: 'Available',
    enquiriesCount: 3,
    expiresAt: makeFutureDate(4),
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000)
  },
  {
    listingCode: 'FM-1002',
    farmerName: 'Venkatesh Naidu',
    farmerPhone: '+91 94401 55678',
    category: 'Fruit',
    commodity: 'Mango',
    variety: 'Banganapalli (Benishan)',
    grade: 'Organic Certified',
    quantityKg: 1200,
    minOrderKg: 40,
    askingPricePerKg: 45,
    govtModalPricePerKg: 48,
    harvestStatus: 'Ready Now',
    deliveryOption: 'Can Deliver Locally',
    deliveryRadiusKm: 50,
    village: 'Nuzvid',
    district: 'Eluru',
    state: 'Andhra Pradesh',
    description: 'Naturally ripened carbide-free orchard mangoes picked directly from trees. Zero chemical ripening.',
    status: 'Available',
    enquiriesCount: 5,
    expiresAt: makeFutureDate(5),
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000)
  },
  {
    listingCode: 'FM-1003',
    farmerName: 'Suresh Pawar',
    farmerPhone: '+91 98220 33445',
    category: 'Vegetable',
    commodity: 'Onion',
    variety: 'Nashik Red Garwa',
    grade: 'Grade A - Fresh Sorted',
    quantityKg: 2500,
    minOrderKg: 100,
    askingPricePerKg: 24,
    govtModalPricePerKg: 27,
    harvestStatus: 'Ready Now',
    deliveryOption: 'Farm Pickup Only',
    deliveryRadiusKm: 0,
    village: 'Pimpalgaon',
    district: 'Nashik',
    state: 'Maharashtra',
    description: 'Well-cured double-patti dry red onions with high shelf life. 50 kg mesh bags ready for shopkeepers.',
    status: 'Available',
    enquiriesCount: 4,
    expiresAt: makeFutureDate(7),
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000)
  },
  {
    listingCode: 'FM-1004',
    farmerName: 'Lakshmi Devi',
    farmerPhone: '+91 99123 77889',
    category: 'Vegetable',
    commodity: 'Okra (Bhindi)',
    variety: 'Tender Green (Samrat)',
    grade: 'Grade A - Fresh Sorted',
    quantityKg: 180,
    minOrderKg: 15,
    askingPricePerKg: 29,
    govtModalPricePerKg: 32,
    harvestStatus: 'Ready Now',
    deliveryOption: 'Can Deliver Locally',
    deliveryRadiusKm: 20,
    village: 'Mulugu',
    district: 'Siddipet',
    state: 'Telangana',
    description: 'Picked early morning at 5 AM. Soft tender pods suitable for daily vegetable vendors.',
    status: 'Available',
    enquiriesCount: 2,
    expiresAt: makeFutureDate(3),
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000)
  },
  {
    listingCode: 'FM-1005',
    farmerName: 'Manjunath Gowda',
    farmerPhone: '+91 97400 88991',
    category: 'Fruit',
    commodity: 'Banana',
    variety: 'Yelakki / Robusta',
    grade: 'Grade A - Fresh Sorted',
    quantityKg: 900,
    minOrderKg: 30,
    askingPricePerKg: 21,
    govtModalPricePerKg: 23,
    harvestStatus: 'Ready in 1-2 Days',
    deliveryOption: 'Can Deliver Locally',
    deliveryRadiusKm: 35,
    village: 'Chikkaballapur',
    district: 'Kolar',
    state: 'Karnataka',
    description: 'Clean uniform banana bunches direct from drip-irrigated farm. Bulk shopkeeper rates available.',
    status: 'Available',
    enquiriesCount: 1,
    expiresAt: makeFutureDate(5),
    createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000)
  },
  {
    listingCode: 'FM-1006',
    farmerName: 'Harpreet Singh',
    farmerPhone: '+91 98140 66552',
    category: 'Vegetable',
    commodity: 'Potato',
    variety: 'Kufri Jyoti (Fresh Soil)',
    grade: 'Grade A - Fresh Sorted',
    quantityKg: 3000,
    minOrderKg: 100,
    askingPricePerKg: 17,
    govtModalPricePerKg: 19,
    harvestStatus: 'Ready Now',
    deliveryOption: 'Farm Pickup Only',
    deliveryRadiusKm: 0,
    village: 'Nakodar',
    district: 'Jalandhar',
    state: 'Punjab',
    description: 'Medium-large graded table potatoes sorted without cuts or greening. Direct farm-gate loading.',
    status: 'Available',
    enquiriesCount: 2,
    expiresAt: makeFutureDate(6),
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000)
  },
  {
    listingCode: 'FM-1007',
    farmerName: 'Anitha Kumari',
    farmerPhone: '+91 96660 22331',
    category: 'Leafy Greens',
    commodity: 'Coriander Leaves (Dhania)',
    variety: 'Aromatic Desi',
    grade: 'Organic Certified',
    quantityKg: 85,
    minOrderKg: 10,
    askingPricePerKg: 32,
    govtModalPricePerKg: 35,
    harvestStatus: 'Ready Now',
    deliveryOption: 'Can Deliver Locally',
    deliveryRadiusKm: 18,
    village: 'Shamshabad',
    district: 'Rangareddy',
    state: 'Telangana',
    description: 'Fresh aromatic coriander bundles harvested cleanly with roots washed.',
    status: 'Available',
    enquiriesCount: 3,
    expiresAt: makeFutureDate(2),
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000)
  },
  {
    listingCode: 'FM-1008',
    farmerName: 'Prakash Patel',
    farmerPhone: '+91 98250 44118',
    category: 'Fruit',
    commodity: 'Pomegranate (Anar)',
    variety: 'Bhagwa Red',
    grade: 'Grade A - Fresh Sorted',
    quantityKg: 500,
    minOrderKg: 25,
    askingPricePerKg: 72,
    govtModalPricePerKg: 79,
    harvestStatus: 'Ready in 1-2 Days',
    deliveryOption: 'Can Deliver Locally',
    deliveryRadiusKm: 40,
    village: 'Deesa',
    district: 'Banaskantha',
    state: 'Gujarat',
    description: 'Deep red sweet Bhagwa pomegranates packed in 10 kg ventilated boxes.',
    status: 'Available',
    enquiriesCount: 2,
    expiresAt: makeFutureDate(5),
    createdAt: new Date(Date.now() - 14 * 60 * 60 * 1000)
  }
];

let IN_MEMORY_LISTINGS = [...SEED_LISTINGS];
let IN_MEMORY_ENQUIRIES = [
  {
    enquiryCode: 'ENQ-2001',
    listingCode: 'FM-1001',
    commodity: 'Tomato',
    buyerName: 'Sri Balaji Fresh Mart',
    buyerPhone: '+91 90001 44556',
    shopName: 'Sri Balaji Vegetables & Fruits',
    buyerType: 'Retail Shop / Vendor',
    requestedKg: 100,
    offeredPricePerKg: 20,
    pickupDate: 'Today Evening',
    notes: 'Will send mini auto at 5 PM for 4 crates.',
    status: 'Confirmed',
    createdAt: new Date(Date.now() - 45 * 60 * 1000)
  }
];

async function ensureSeedListings() {
  if (!isDbConnected()) return;
  try {
    const count = await HarvestListing.countDocuments();
    if (count === 0) {
      await HarvestListing.insertMany(SEED_LISTINGS);
    }
  } catch (err) {
    console.warn('[FreshMandi] Seed check skipped:', err.message);
  }
}

function enrichListingWithComparison(doc) {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const liveModal = getCommodityModalKg(obj.commodity, obj.state) || obj.govtModalPricePerKg || obj.askingPricePerKg;
  const govtModal = obj.govtModalPricePerKg > 0 ? obj.govtModalPricePerKg : liveModal;
  const diffPct = govtModal > 0 ? Math.round(((obj.askingPricePerKg - govtModal) / govtModal) * 100) : 0;
  return {
    ...obj,
    govtModalPricePerKg: govtModal,
    priceVsGovtPct: diffPct,
    priceTag:
      diffPct <= -5
        ? `${Math.abs(diffPct)}% below Govt APMC`
        : diffPct <= 3
        ? 'Matches Govt APMC Rate'
        : `${diffPct}% above Govt APMC`
  };
}

// 1. Get Govt Agmarknet / Benchmark Market Prices for Vegetables & Fruits
router.get('/fresh-mandi/prices', async (req, res) => {
  try {
    const { category = 'all', state = 'Telangana', district = '', search = '', commodity = '' } = req.query;
    const result = await getMarketPrices({ category, state, district, search, commodity });
    return res.json({ success: true, ...result });
  } catch (error) {
    console.error('[FreshMandi Prices Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to load market prices' });
  }
});

// 2. Get Supported Commodities & States Metadata
router.get('/fresh-mandi/commodities', (req, res) => {
  return res.json({
    success: true,
    commodities: HORTICULTURE_COMMODITIES,
    states: Object.keys(STATE_PRICE_FACTORS)
  });
});

// 3. Get Farmer Direct Harvest Listings (for Shopkeepers / Vendors / Buyers)
router.get('/fresh-mandi/listings', async (req, res) => {
  try {
    const { category = 'all', state = 'all', search = '', status = 'all', commodity = '' } = req.query;
    let items = [];

    if (isDbConnected()) {
      await ensureSeedListings();
      const query = {};
      if (category && category !== 'all') query.category = category;
      if (state && state !== 'all') query.state = state;
      if (status && status !== 'all') query.status = status;
      if (commodity) query.commodity = new RegExp(commodity, 'i');
      if (search) {
        const rx = new RegExp(search.trim(), 'i');
        query.$or = [
          { commodity: rx },
          { variety: rx },
          { farmerName: rx },
          { district: rx },
          { village: rx },
          { state: rx }
        ];
      }
      items = await HarvestListing.find(query).sort({ status: 1, createdAt: -1 }).lean();
    } else {
      items = IN_MEMORY_LISTINGS.filter((item) => {
        if (category !== 'all' && item.category !== category) return false;
        if (state !== 'all' && item.state !== state) return false;
        if (status !== 'all' && item.status !== status) return false;
        if (commodity && !item.commodity.toLowerCase().includes(commodity.toLowerCase())) return false;
        if (search) {
          const q = search.toLowerCase();
          const hay = `${item.commodity} ${item.variety} ${item.farmerName} ${item.district} ${item.village} ${item.state}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      }).sort((a, b) => {
        if (a.status !== b.status) return a.status === 'Available' ? -1 : 1;
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
    }

    const enriched = items.map(enrichListingWithComparison);
    return res.json({ success: true, total: enriched.length, data: enriched });
  } catch (error) {
    console.error('[FreshMandi Listings Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to load farmer listings' });
  }
});

// 4. Create New Farmer Harvest Listing
router.post('/fresh-mandi/listings', async (req, res) => {
  try {
    const {
      farmerName,
      farmerPhone,
      category = 'Vegetable',
      commodity,
      variety = 'Fresh Local',
      grade = 'Grade A - Fresh Sorted',
      quantityKg,
      minOrderKg = 20,
      askingPricePerKg,
      harvestStatus = 'Ready Now',
      deliveryOption = 'Farm Pickup Only',
      deliveryRadiusKm = 0,
      village = '',
      district,
      state,
      description = ''
    } = req.body;

    if (!farmerName || !farmerPhone || !commodity || !quantityKg || !askingPricePerKg || !district || !state) {
      return res.status(400).json({
        success: false,
        message: 'Please provide farmer name, phone, commodity, quantity (kg), asking price (₹/kg), district, and state.'
      });
    }

    const listingCode = `FM-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;
    const govtModal = getCommodityModalKg(commodity, state);

    const payload = {
      listingCode,
      farmerName: String(farmerName).trim(),
      farmerPhone: String(farmerPhone).trim(),
      category,
      commodity: String(commodity).trim(),
      variety: String(variety || 'Fresh Local').trim(),
      grade,
      quantityKg: Number(quantityKg),
      minOrderKg: Math.max(1, Number(minOrderKg) || 10),
      askingPricePerKg: Number(askingPricePerKg),
      govtModalPricePerKg: govtModal,
      harvestStatus,
      deliveryOption,
      deliveryRadiusKm: deliveryOption === 'Can Deliver Locally' ? Number(deliveryRadiusKm) || 20 : 0,
      village: String(village || '').trim(),
      district: String(district).trim(),
      state: String(state).trim(),
      description: String(description || '').trim(),
      status: 'Available',
      enquiriesCount: 0,
      expiresAt: makeFutureDate(4),
      createdAt: new Date()
    };

    let saved = payload;
    if (isDbConnected()) {
      const created = await HarvestListing.create(payload);
      saved = created.toObject();
    } else {
      IN_MEMORY_LISTINGS.unshift(payload);
    }

    return res.status(201).json({
      success: true,
      message: 'Harvest listing published to FreshMandi Direct!',
      data: enrichListingWithComparison(saved)
    });
  } catch (error) {
    console.error('[FreshMandi Create Listing Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to create harvest listing' });
  }
});

// 5. Update Listing Status (Available / Sold Out)
router.patch('/fresh-mandi/listings/:code/status', async (req, res) => {
  try {
    const { code } = req.params;
    const { status } = req.body;
    if (!['Available', 'Sold Out'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be Available or Sold Out' });
    }

    if (isDbConnected()) {
      const updated = await HarvestListing.findOneAndUpdate(
        { listingCode: code },
        { status },
        { new: true }
      ).lean();
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Listing not found' });
      }
      return res.json({ success: true, data: enrichListingWithComparison(updated) });
    }

    const idx = IN_MEMORY_LISTINGS.findIndex((x) => x.listingCode === code);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }
    IN_MEMORY_LISTINGS[idx] = { ...IN_MEMORY_LISTINGS[idx], status };
    return res.json({ success: true, data: enrichListingWithComparison(IN_MEMORY_LISTINGS[idx]) });
  } catch (error) {
    console.error('[FreshMandi Status Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to update listing status' });
  }
});

// 6. Buyer / Shopkeeper Sends Deal Enquiry to Farmer
router.post('/fresh-mandi/enquiries', async (req, res) => {
  try {
    const {
      listingCode,
      buyerName,
      buyerPhone,
      shopName = '',
      buyerType = 'Retail Shop / Vendor',
      requestedKg,
      offeredPricePerKg,
      pickupDate = 'Today / Tomorrow',
      notes = ''
    } = req.body;

    if (!listingCode || !buyerName || !buyerPhone || !requestedKg || !offeredPricePerKg) {
      return res.status(400).json({
        success: false,
        message: 'Listing code, buyer name, phone, requested kg, and offered price are required.'
      });
    }

    let listing = null;
    if (isDbConnected()) {
      listing = await HarvestListing.findOne({ listingCode }).lean();
    } else {
      listing = IN_MEMORY_LISTINGS.find((x) => x.listingCode === listingCode);
    }

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Harvest listing not found' });
    }

    const enquiryCode = `ENQ-${Math.floor(1000 + Math.random() * 9000)}`;
    const enquiryPayload = {
      enquiryCode,
      listingCode,
      commodity: listing.commodity,
      buyerName: String(buyerName).trim(),
      buyerPhone: String(buyerPhone).trim(),
      shopName: String(shopName || '').trim(),
      buyerType,
      requestedKg: Number(requestedKg),
      offeredPricePerKg: Number(offeredPricePerKg),
      pickupDate: String(pickupDate || 'Today / Tomorrow').trim(),
      notes: String(notes || '').trim(),
      status: 'Sent',
      createdAt: new Date()
    };

    if (isDbConnected()) {
      await HarvestEnquiry.create(enquiryPayload);
      await HarvestListing.updateOne({ listingCode }, { $inc: { enquiriesCount: 1 } });
    } else {
      IN_MEMORY_ENQUIRIES.unshift(enquiryPayload);
      const idx = IN_MEMORY_LISTINGS.findIndex((x) => x.listingCode === listingCode);
      if (idx !== -1) IN_MEMORY_LISTINGS[idx].enquiriesCount = (IN_MEMORY_LISTINGS[idx].enquiriesCount || 0) + 1;
    }

    return res.status(201).json({
      success: true,
      message: `Enquiry sent to farmer ${listing.farmerName}! You can also call or WhatsApp directly.`,
      data: enquiryPayload,
      farmerContact: {
        farmerName: listing.farmerName,
        farmerPhone: listing.farmerPhone,
        village: listing.village,
        district: listing.district,
        state: listing.state
      }
    });
  } catch (error) {
    console.error('[FreshMandi Enquiry Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to submit deal enquiry' });
  }
});

// 7. Get Recent Enquiries
router.get('/fresh-mandi/enquiries', async (req, res) => {
  try {
    const { listingCode } = req.query;
    let items = [];
    if (isDbConnected()) {
      const query = listingCode ? { listingCode } : {};
      items = await HarvestEnquiry.find(query).sort({ createdAt: -1 }).limit(30).lean();
    } else {
      items = listingCode
        ? IN_MEMORY_ENQUIRIES.filter((e) => e.listingCode === listingCode)
        : IN_MEMORY_ENQUIRIES.slice(0, 30);
    }
    return res.json({ success: true, total: items.length, data: items });
  } catch (error) {
    console.error('[FreshMandi Enquiries List Error]', error);
    return res.status(500).json({ success: false, message: 'Failed to load enquiries' });
  }
});

module.exports = router;
