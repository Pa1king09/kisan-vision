const express = require('express');
const router = express.Router();
const agroServices = require('../utils/agroServices');
const {
  calculateEconomics,
  CROP_ECONOMIC_DATA,
  getLiveMandiPrices,
  getHarvestHorizonForecast,
  resolveCropKey
} = require('../services/agriEconomicsService');

// POST /api/yield-forecast
router.post('/yield-forecast', async (req, res) => {
  try {
    const {
      crop = 'rice',
      land_area_acres = 1,
      soil_type = 'Loamy',
      rainfall_level = 'Medium',
      season = 'Kharif',
      fertilizer_used = true,
      state = 'Telangana',
      district = 'Warangal'
    } = req.body;

    // 1. Fetch Live / Location-Adjusted Market Rates FIRST so revenue, forecast & profit stay 100% synced
    const liveMandi = await getLiveMandiPrices({ crop, state, district });

    const acres = parseFloat(land_area_acres) || 1;
    const econ = calculateEconomics({
      crop,
      landAreaAcres: acres,
      soilType: soil_type,
      rainfallLevel: rainfall_level,
      liveMarketPrice: liveMandi.modal_price
    });

    const normalizedKey = resolveCropKey(crop);
    const rawData = CROP_ECONOMIC_DATA[normalizedKey] || CROP_ECONOMIC_DATA.rice;

    const revenueValue = econ.grossRevenue;
    const costValue = econ.inputCost;
    const profitValue = econ.netProfit;

    // 2. Monthly Price Trend anchored dynamically to today's real-time local modal price
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const basePrice = liveMandi.modal_price;
    const priceTrend = months.map((month, idx) => ({
      month,
      price: econ.bestMonths.includes(month)
        ? Math.round((basePrice * 1.14) / 10) * 10
        : Math.round((basePrice * (0.91 + (idx % 3) * 0.025)) / 10) * 10
    }));

    const harvestHorizons = getHarvestHorizonForecast({
      crop,
      totalYield: econ.totalYield,
      basePrice: liveMandi.modal_price
    });

    res.json({
      success: true,
      data: {
        crop: econ.cropUsed,
        land_area_acres: acres,
        soil_type,
        rainfall_level,
        season,
        fertilizer_used,
        expected_yield_per_acre: econ.yieldPerAcre,
        yield_unit: econ.unit,
        total_yield: econ.totalYield,
        market_prices: {
          min: liveMandi.min_price,
          max: liveMandi.max_price,
          avg: liveMandi.modal_price,
          msp: rawData.msp,
          unit: '₹ per quintal'
        },
        estimated_revenue: `₹${revenueValue.toLocaleString('en-IN')}`,
        estimated_cost: `₹${costValue.toLocaleString('en-IN')}`,
        net_profit: `₹${profitValue.toLocaleString('en-IN')}`,
        profit_value: profitValue,
        revenue_value: revenueValue,
        cost_value: costValue,
        best_selling_months: econ.bestMonths,
        price_trend: econ.trend,
        price_trend_chart: priceTrend,
        market_advice: econ.advice,
        live_mandi: liveMandi,
        harvest_horizons: harvestHorizons
      }
    });
  } catch (err) {
    console.error('Yield forecast error:', err.message);
    res.status(500).json({ success: false, message: 'Error generating forecast' });
  }
});

// GET /api/mandi-prices (Query live district APMC & nearby private ginning/factory rates)
router.get('/mandi-prices', async (req, res) => {
  try {
    const { crop = 'Rice', state = 'Telangana', district = 'Warangal' } = req.query;
    const mandiData = await getLiveMandiPrices({ crop, state, district });
    res.json({ success: true, data: mandiData });
  } catch (err) {
    console.error('Mandi prices query error:', err.message);
    res.status(500).json({ success: false, message: 'Error fetching mandi rates' });
  }
});

// GET /api/mandi-resolve-location (Reverse-geocode GPS lat/lon into Indian State + District)
router.get('/mandi-resolve-location', async (req, res) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ success: false, message: 'lat and lon are required' });
    }
    const geo = await agroServices.reverseGeocodePlace(lat, lon);
    return res.json({
      success: true,
      data: {
        city: geo.city || '',
        district: geo.district || geo.city || '',
        state: geo.state || 'Telangana',
        country: geo.country || 'IN'
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to resolve GPS location' });
  }
});

module.exports = router;
