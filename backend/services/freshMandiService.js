const axios = require('axios');

// Official Agmarknet Open Government Data (data.gov.in) resource ID
const DATA_GOV_RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';

// Comprehensive Indian Horticultural (Vegetables, Fruits, Leafy Greens & Spices) APMC Benchmark Registry
// Prices in INR per Quintal (100 kg), converted cleanly to INR per kg alongside APMC rates
const HORTICULTURE_COMMODITIES = [
  // Vegetables
  { id: 'tomato', name: 'Tomato', category: 'Vegetable', emoji: '🍅', minQtl: 1400, modalQtl: 2200, maxQtl: 3100, trend: 'volatile', agmarknetName: 'Tomato' },
  { id: 'onion', name: 'Onion', category: 'Vegetable', emoji: '🧅', minQtl: 1800, modalQtl: 2600, maxQtl: 3400, trend: 'rising', agmarknetName: 'Onion' },
  { id: 'potato', name: 'Potato', category: 'Vegetable', emoji: '🥔', minQtl: 1300, modalQtl: 1900, maxQtl: 2500, trend: 'stable', agmarknetName: 'Potato' },
  { id: 'brinjal', name: 'Brinjal (Eggplant)', category: 'Vegetable', emoji: '🍆', minQtl: 1500, modalQtl: 2300, maxQtl: 3200, trend: 'stable', agmarknetName: 'Brinjal' },
  { id: 'okra', name: 'Okra (Bhindi)', category: 'Vegetable', emoji: '🫛', minQtl: 2200, modalQtl: 3200, maxQtl: 4200, trend: 'rising', agmarknetName: 'Bhindi(Ladies Finger)' },
  { id: 'cabbage', name: 'Cabbage', category: 'Vegetable', emoji: '🥬', minQtl: 900, modalQtl: 1500, maxQtl: 2100, trend: 'stable', agmarknetName: 'Cabbage' },
  { id: 'cauliflower', name: 'Cauliflower', category: 'Vegetable', emoji: '🥦', minQtl: 1400, modalQtl: 2200, maxQtl: 3000, trend: 'rising', agmarknetName: 'Cauliflower' },
  { id: 'green_chilli', name: 'Green Chilli', category: 'Vegetable', emoji: '🌶️', minQtl: 2800, modalQtl: 4200, maxQtl: 5600, trend: 'volatile', agmarknetName: 'Green Chilli' },
  { id: 'capsicum', name: 'Capsicum (Shimla Mirch)', category: 'Vegetable', emoji: '🫑', minQtl: 2600, modalQtl: 3800, maxQtl: 5000, trend: 'rising', agmarknetName: 'Capsicum' },
  { id: 'carrot', name: 'Carrot', category: 'Vegetable', emoji: '🥕', minQtl: 1800, modalQtl: 2700, maxQtl: 3600, trend: 'stable', agmarknetName: 'Carrot' },
  { id: 'radish', name: 'Radish (Mooli)', category: 'Vegetable', emoji: '🥗', minQtl: 800, modalQtl: 1400, maxQtl: 2000, trend: 'stable', agmarknetName: 'Raddish' },
  { id: 'bottle_gourd', name: 'Bottle Gourd (Lauki)', category: 'Vegetable', emoji: '🥒', minQtl: 1000, modalQtl: 1700, maxQtl: 2400, trend: 'stable', agmarknetName: 'Bottle gourd' },
  { id: 'bitter_gourd', name: 'Bitter Gourd (Karela)', category: 'Vegetable', emoji: '🥒', minQtl: 2000, modalQtl: 3100, maxQtl: 4100, trend: 'rising', agmarknetName: 'Bitter gourd' },
  { id: 'cucumber', name: 'Cucumber (Kheera)', category: 'Vegetable', emoji: '🥒', minQtl: 1200, modalQtl: 1900, maxQtl: 2600, trend: 'stable', agmarknetName: 'Cucumbar(Kheera)' },
  { id: 'pumpkin', name: 'Pumpkin (Kaddu)', category: 'Vegetable', emoji: '🎃', minQtl: 900, modalQtl: 1500, maxQtl: 2100, trend: 'stable', agmarknetName: 'Pumpkin' },
  { id: 'peas', name: 'Green Peas (Matar)', category: 'Vegetable', emoji: '🫛', minQtl: 2600, modalQtl: 3900, maxQtl: 5200, trend: 'falling', agmarknetName: 'Peas Wet' },
  { id: 'beans', name: 'French Beans', category: 'Vegetable', emoji: '🫘', minQtl: 2800, modalQtl: 4100, maxQtl: 5400, trend: 'rising', agmarknetName: 'French Beans (Frasbean)' },
  { id: 'drumstick', name: 'Drumstick (Moringa)', category: 'Vegetable', emoji: '🥬', minQtl: 2500, modalQtl: 3800, maxQtl: 5200, trend: 'volatile', agmarknetName: 'Drumstick' },
  { id: 'sweet_potato', name: 'Sweet Potato', category: 'Vegetable', emoji: '🍠', minQtl: 1600, modalQtl: 2400, maxQtl: 3200, trend: 'stable', agmarknetName: 'Sweet Potato' },

  // Fruits
  { id: 'mango', name: 'Mango', category: 'Fruit', emoji: '🥭', minQtl: 3200, modalQtl: 4800, maxQtl: 6800, trend: 'rising', agmarknetName: 'Mango' },
  { id: 'banana', name: 'Banana', category: 'Fruit', emoji: '🍌', minQtl: 1400, modalQtl: 2200, maxQtl: 3000, trend: 'stable', agmarknetName: 'Banana' },
  { id: 'apple', name: 'Apple', category: 'Fruit', emoji: '🍎', minQtl: 5500, modalQtl: 8200, maxQtl: 11000, trend: 'stable', agmarknetName: 'Apple' },
  { id: 'pomegranate', name: 'Pomegranate (Anar)', category: 'Fruit', emoji: '🍎', minQtl: 5200, modalQtl: 7800, maxQtl: 10500, trend: 'rising', agmarknetName: 'Pomegranate' },
  { id: 'papaya', name: 'Papaya', category: 'Fruit', emoji: '🍈', minQtl: 1200, modalQtl: 1900, maxQtl: 2700, trend: 'stable', agmarknetName: 'Papaya' },
  { id: 'watermelon', name: 'Watermelon', category: 'Fruit', emoji: '🍉', minQtl: 900, modalQtl: 1500, maxQtl: 2200, trend: 'rising', agmarknetName: 'Water Melon' },
  { id: 'muskmelon', name: 'Muskmelon (Kharbuja)', category: 'Fruit', emoji: '🍈', minQtl: 1400, modalQtl: 2200, maxQtl: 3100, trend: 'rising', agmarknetName: 'Karbuja(Musk Melon)' },
  { id: 'grapes', name: 'Grapes', category: 'Fruit', emoji: '🍇', minQtl: 3600, modalQtl: 5400, maxQtl: 7400, trend: 'stable', agmarknetName: 'Grapes' },
  { id: 'orange', name: 'Orange (Santra)', category: 'Fruit', emoji: '🍊', minQtl: 2400, modalQtl: 3600, maxQtl: 4900, trend: 'stable', agmarknetName: 'Orange' },
  { id: 'guava', name: 'Guava (Amrood)', category: 'Fruit', emoji: '🍐', minQtl: 1800, modalQtl: 2800, maxQtl: 3800, trend: 'stable', agmarknetName: 'Guava' },
  { id: 'lemon', name: 'Lemon (Nimbu)', category: 'Fruit', emoji: '🍋', minQtl: 3200, modalQtl: 4800, maxQtl: 6600, trend: 'volatile', agmarknetName: 'Lemon' },
  { id: 'pineapple', name: 'Pineapple', category: 'Fruit', emoji: '🍍', minQtl: 2200, modalQtl: 3400, maxQtl: 4600, trend: 'stable', agmarknetName: 'Pineapple' },
  { id: 'sapota', name: 'Sapota (Chikoo)', category: 'Fruit', emoji: '🥝', minQtl: 2000, modalQtl: 3000, maxQtl: 4100, trend: 'stable', agmarknetName: 'Chikoos(Sapota)' },

  // Leafy Greens & Spices
  { id: 'coriander', name: 'Coriander Leaves (Dhania)', category: 'Leafy Greens', emoji: '🌿', minQtl: 2200, modalQtl: 3500, maxQtl: 5000, trend: 'volatile', agmarknetName: 'Coriander(Leaves)' },
  { id: 'spinach', name: 'Spinach (Palak)', category: 'Leafy Greens', emoji: '🥬', minQtl: 1100, modalQtl: 1800, maxQtl: 2600, trend: 'stable', agmarknetName: 'Spinach' },
  { id: 'garlic', name: 'Garlic (Lehsun)', category: 'Spices', emoji: '🧄', minQtl: 6500, modalQtl: 9500, maxQtl: 13000, trend: 'rising', agmarknetName: 'Garlic' },
  { id: 'ginger', name: 'Ginger (Adrak)', category: 'Spices', emoji: '🫚', minQtl: 4500, modalQtl: 6800, maxQtl: 9200, trend: 'volatile', agmarknetName: 'Ginger(Green)' },
  { id: 'dry_chilli', name: 'Dry Red Chilli', category: 'Spices', emoji: '🌶️', minQtl: 11000, modalQtl: 15500, maxQtl: 19500, trend: 'rising', agmarknetName: 'Chilli Red' },
  { id: 'turmeric', name: 'Turmeric (Haldi)', category: 'Spices', emoji: '🧡', minQtl: 8500, modalQtl: 12200, maxQtl: 15600, trend: 'rising', agmarknetName: 'Turmeric' },
];

const STATE_PRICE_FACTORS = {
  'Telangana': { factor: 1.02, mandis: ['Bowenpally Vegetable Market (Hyderabad)', 'Warangal Enumamula APMC', 'Karimnagar Rythu Bazaar'] },
  'Andhra Pradesh': { factor: 0.99, mandis: ['Guntur NTR Mandi', 'Madanapalle Tomato Market', 'Vijayawada Rythu Bazaar'] },
  'Maharashtra': { factor: 1.04, mandis: ['Lasalgaon APMC (Nashik)', 'Vashi APMC (Navi Mumbai)', 'Pune Gultekdi Market'] },
  'Karnataka': { factor: 1.03, mandis: ['Kolar APMC Market', 'Yeshwanthpur APMC (Bengaluru)', 'Hubballi Market'] },
  'Punjab': { factor: 0.98, mandis: ['Ludhiana Sabzi Mandi', 'Jalandhar APMC', 'Amritsar Vallah Mandi'] },
  'Uttar Pradesh': { factor: 0.95, mandis: ['Azadpur / Agra Sabzi Mandi', 'Lucknow Naveen Mandi', 'Varanasi Paharia Mandi'] },
  'Gujarat': { factor: 1.01, mandis: ['Ahmedabad Jamalpur APMC', 'Surat Sardar Market', 'Rajkot Bedi APMC'] },
  'Tamil Nadu': { factor: 1.05, mandis: ['Koyambedu Wholesale Market (Chennai)', 'Oddanchatram Vegetable Market', 'Coimbatore APMC'] },
  'Madhya Pradesh': { factor: 0.96, mandis: ['Indore Devi Ahilya Mandi', 'Bhopal Karond Mandi', 'Ujjain APMC'] },
  'Rajasthan': { factor: 0.99, mandis: ['Jaipur Muhana Mandi', 'Jodhpur Bhadwasia Mandi', 'Kota Bhama Shah Mandi'] },
  'West Bengal': { factor: 1.00, mandis: ['Koley Market (Kolkata)', 'Siliguri Regulated Market', 'Burdwan Mandi'] },
  'Bihar': { factor: 0.94, mandis: ['Patna Musallahpur Mandi', 'Muzaffarpur APMC', 'Gaya Market'] },
};

const livePriceCache = new Map();
const CACHE_MS = 15 * 60 * 1000;

async function fetchLiveDataGovRecords({ state, commodity }) {
  const apiKey = process.env.DATA_GOV_API_KEY;
  if (!apiKey) return null;

  const cacheKey = `${state || 'all'}_${commodity || 'all'}`;
  const cached = livePriceCache.get(cacheKey);
  if (cached && Date.now() < cached.expiry) return cached.records;

  try {
    const params = new URLSearchParams({
      'api-key': apiKey,
      format: 'json',
      limit: '50'
    });
    if (state && state !== 'All') params.append('filters[state]', state);
    if (commodity) params.append('filters[commodity]', commodity);

    const url = `https://api.data.gov.in/resource/${DATA_GOV_RESOURCE_ID}?${params.toString()}`;
    const res = await axios.get(url, { timeout: 6000 });
    const records = res.data?.records || [];
    if (records.length > 0) {
      livePriceCache.set(cacheKey, { records, expiry: Date.now() + CACHE_MS });
      return records;
    }
    return null;
  } catch (err) {
    console.warn('[FreshMandi] data.gov.in fetch skipped:', err.message);
    return null;
  }
}

async function getMarketPrices({ category = 'all', state = 'Telangana', district = '', search = '', commodity = '' }) {
  let list = HORTICULTURE_COMMODITIES;

  if (category && category !== 'all') {
    list = list.filter(c => c.category.toLowerCase() === category.toLowerCase());
  }
  if (commodity) {
    const cq = commodity.toLowerCase();
    list = list.filter(c => c.name.toLowerCase().includes(cq) || c.id === cq);
  }
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(c => c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q));
  }

  // Try real Govt data.gov.in Agmarknet feed if DATA_GOV_API_KEY is present
  const liveRecords = await fetchLiveDataGovRecords({
    state: state !== 'All' ? state : undefined,
    commodity: list.length === 1 ? list[0].agmarknetName : undefined
  });

  const stateCfg = STATE_PRICE_FACTORS[state] || STATE_PRICE_FACTORS['Telangana'];
  const todayStr = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const dayFactor = 0.96 + ((new Date().getDate() % 7) * 0.015);

  const items = list.map((item, idx) => {
    // Check if live Govt record matches this commodity
    const liveMatch = liveRecords?.find(r =>
      (r.commodity || '').toLowerCase().includes(item.agmarknetName.toLowerCase().split('(')[0]) ||
      item.name.toLowerCase().includes((r.commodity || '').toLowerCase())
    );

    if (liveMatch && Number(liveMatch.modal_price) > 0) {
      const minQtl = Math.round(Number(liveMatch.min_price) || Number(liveMatch.modal_price) * 0.85);
      const modalQtl = Math.round(Number(liveMatch.modal_price));
      const maxQtl = Math.round(Number(liveMatch.max_price) || modalQtl * 1.15);
      const modalKg = +(modalQtl / 100).toFixed(1);
      return {
        ...item,
        state: liveMatch.state || state,
        district: liveMatch.district || district || 'APMC',
        mandi_name: `${liveMatch.market || 'APMC Mandi'} (${liveMatch.district || state})`,
        arrival_date: liveMatch.arrival_date || todayStr,
        is_live_govt: true,
        source_label: 'Live Govt Agmarknet (data.gov.in)',
        min_qtl: minQtl,
        modal_qtl: modalQtl,
        max_qtl: maxQtl,
        min_kg: +(minQtl / 100).toFixed(1),
        modal_kg: modalKg,
        max_kg: +(maxQtl / 100).toFixed(1),
        fair_farm_gate_kg: +(modalKg * 0.92).toFixed(1),
      };
    }

    // Honest benchmarked APMC estimate when no live data.gov.in API key is configured
    const locFactor = stateCfg.factor * dayFactor;
    const minQtl = Math.round((item.minQtl * locFactor) / 10) * 10;
    const modalQtl = Math.round((item.modalQtl * locFactor) / 10) * 10;
    const maxQtl = Math.round((item.maxQtl * locFactor) / 10) * 10;
    const modalKg = +(modalQtl / 100).toFixed(1);
    const mandiName = district ? `${district} Main APMC` : stateCfg.mandis[idx % stateCfg.mandis.length];

    return {
      ...item,
      state,
      district: district || mandiName.split(' ')[0],
      mandi_name: mandiName,
      arrival_date: todayStr,
      is_live_govt: false,
      source_label: 'Agmarknet Reference Benchmark (Add DATA_GOV_API_KEY for live daily sync)',
      min_qtl: minQtl,
      modal_qtl: modalQtl,
      max_qtl: maxQtl,
      min_kg: +(minQtl / 100).toFixed(1),
      modal_kg: modalKg,
      max_kg: +(maxQtl / 100).toFixed(1),
      fair_farm_gate_kg: +(modalKg * 0.92).toFixed(1),
    };
  });

  return {
    is_live_govt_enabled: Boolean(process.env.DATA_GOV_API_KEY && liveRecords?.length),
    state,
    total: items.length,
    data: items
  };
}

function getCommodityModalKg(commodityName, state = 'Telangana') {
  const q = (commodityName || '').toLowerCase();
  const match = HORTICULTURE_COMMODITIES.find(c => c.name.toLowerCase() === q || c.name.toLowerCase().includes(q));
  if (!match) return 25;
  const factor = (STATE_PRICE_FACTORS[state]?.factor || 1.0);
  return +((match.modalQtl * factor) / 100).toFixed(1);
}

module.exports = {
  HORTICULTURE_COMMODITIES,
  STATE_PRICE_FACTORS,
  getMarketPrices,
  getCommodityModalKg
};
