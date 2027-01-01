const express = require('express');
const router = express.Router();
const axios = require('axios');
const Recommendation = require('../models/Recommendation');
const { success, error: errorRes } = require('../utils/response');
const cropData = require('../utils/cropData');
const agroServices = require('../utils/agroServices');
const {
    generateContrastiveTradeoffs,
    calibrateUncertainty,
    computeCounterfactual
} = require('../services/xaiService');
const { predictFallbackCrops } = require('../services/cropAgronomyService');
const { getLiveMandiPrices } = require('../services/agriEconomicsService');

function getCalendarSeason() {
    const month = new Date().getMonth() + 1;
    if (month === 12 || month <= 2) return 'Winter';
    if (month >= 3 && month <= 5) return 'Summer';
    if (month >= 6 && month <= 9) return 'Monsoon';
    return 'Post-Monsoon';
}

const getCropMetadata = (cropName) => {
    if (!cropName) return { total_duration: 'Varies', difficulty: 'Medium' };
    
    const clean = cropName.toLowerCase()
        .replace(/\s+/g, '')
        .replace(/\(.*?\)/g, '')
        .replace(/[^a-z]/g, '');
        
    for (const key of Object.keys(cropData)) {
        const cleanKey = key.toLowerCase()
            .replace(/\s+/g, '')
            .replace(/\(.*?\)/g, '')
            .replace(/[^a-z]/g, '');
            
        if (clean.includes(cleanKey) || cleanKey.includes(clean)) {
            return cropData[key];
        }
    }
    
    return { total_duration: 'Varies', difficulty: 'Medium' };
};

// POST /api/recommend
router.post('/recommend', async (req, res) => {
    try {
        const {
            location,
            soil_mode = 'manual',
            manual_soil_type = 'Loamy',
            season: requestedSeason,
            water_source = 'irrigated',
            farm_area_acres = 1,
            weather_override
        } = req.body;

        if (!location) {
            return errorRes(res, 'Location is required', 400);
        }

        const mlUrl = process.env.ML_API_URL || `${process.env.FLASK_URL || 'http://localhost:5001'}/predict`;

        // Step 1: Get coordinates & regional state/district
        let lat = location.lat || location.latitude;
        let lon = location.lon || location.longitude;
        let resolvedState = location.state || '';
        let resolvedDistrict = location.district || '';
        let resolvedCity = location.village || location.city || '';

        if (!lat || !lon) {
            const { state, district, village } = location;
            if (!state && !district) {
                return errorRes(res, 'State or district required for manual location', 400);
            }
            const geoData = await agroServices.getGeocode(state, district, village);
            lat = geoData.latitude;
            lon = geoData.longitude;
        }

        if (!lat || !lon) {
            return errorRes(res, 'Could not resolve location coordinates', 400);
        }

        if (!resolvedState || !resolvedDistrict) {
            try {
                const place = await agroServices.reverseGeocodePlace(lat, lon);
                if (place) {
                    resolvedState = resolvedState || place.state || '';
                    resolvedDistrict = resolvedDistrict || place.district || place.city || '';
                    resolvedCity = resolvedCity || place.city || place.district || '';
                }
            } catch {}
        }
        resolvedState = resolvedState || 'Telangana';
        resolvedDistrict = resolvedDistrict || 'Hyderabad';

        // Step 2: Get live weather & current real-time season (or honor override when supplied)
        let weather = await agroServices.getWeather(lat, lon);
        if (weather_override && typeof weather_override === 'object') {
            weather = {
                ...weather,
                ...weather_override,
                location: weather_override.location || weather.location
            };
        }

        const resolvedSeason = (requestedSeason && requestedSeason.toLowerCase() !== 'auto')
            ? requestedSeason
            : (weather.season || getCalendarSeason());
        weather = {
            ...weather,
            season: resolvedSeason,
            location: weather.location || [resolvedCity, resolvedDistrict, resolvedState].filter(Boolean).join(', ')
        };

        // Step 3: Derive descriptive levels
        const rainfall_level = weather.rainfall < 3 ? 'Low' : weather.rainfall < 10 ? 'Medium' : 'High';
        const humidity_level = weather.humidity < 40 ? 'Low' : weather.humidity < 75 ? 'Medium' : 'High';

        // Step 4: Get SoilGrids pH/N telemetry even in manual mode to localize soil chemistry
        let soil_info = { soil_type: manual_soil_type };
        try {
            soil_info = await agroServices.getSoil(lat, lon);
        } catch {}
        const soil_type = soil_mode === 'auto' ? (soil_info.soil_type || manual_soil_type) : manual_soil_type;

        // Step 5: Prepare localized farmer inputs
        const farmer_inputs = {
            temperature: weather.temperature ?? 26,
            humidity: weather.humidity ?? 60,
            rainfall: weather.rainfall ?? 5,
            season: resolvedSeason,
            soil_type,
            water_source: String(water_source || 'irrigated').toLowerCase(),
            rainfall_level,
            humidity_level,
            elevation: weather.elevation || 150,
            climate_zone: agroServices.determineClimateZone(weather.temperature, weather.rainfall, weather.humidity, weather.elevation),
            real_ph: soil_info?.ph,
            real_nitrogen: soil_info?.nitrogen,
            lat,
            lon
        };

        // Step 6: ML prediction (with Node agronomy fallback if Python service is unreachable)
        let mlData;
        try {
            const mlRes = await axios.post(mlUrl, farmer_inputs, { timeout: 12000 });
            mlData = mlRes.data;
        } catch (mlErr) {
            console.warn('[Recommend] Flask ML service unreachable, using Node agronomic fallback:', mlErr.message);
            mlData = predictFallbackCrops(farmer_inputs);
        }

        let top_crops = mlData.recommended_crops || [{ crop: mlData.crop, confidence: mlData.confidence }];

        // Step 7: Ensure top 3 are preserved cleanly without overriding agronomic rankings
        const final_recommended = top_crops.slice(0, 3);
        const top1 = final_recommended[0] || top_crops[0];

        // Enrich with crop metadata
        const cropInfo = getCropMetadata(top1.crop);

        // Core XAI Enhancements: Uncertainty Calibration & Multi-Crop Contrastive Trade-offs
        const uncertainty_calibration = calibrateUncertainty(
            final_recommended,
            mlData.mapped_values || farmer_inputs
        );

        const contrastive_tradeoffs = generateContrastiveTradeoffs(
            top1.crop,
            final_recommended.slice(1),
            mlData.mapped_values || farmer_inputs,
            weather
        );

        // Fetch live regional APMC / private facility prices for Top 3 crops in parallel
        let live_market_prices = [];
        try {
            live_market_prices = await Promise.all(
                final_recommended.map(async (item) => {
                    const mandi = await getLiveMandiPrices({
                        crop: item.crop,
                        state: resolvedState,
                        district: resolvedDistrict
                    });
                    return {
                        crop: item.crop,
                        confidence: item.confidence,
                        modal_price_qtl: mandi.modal_price,
                        modal_price_kg: mandi.modal_price_kg,
                        min_price_qtl: mandi.min_price,
                        max_price_qtl: mandi.max_price,
                        msp: mandi.msp,
                        is_live_govt: mandi.is_live_govt,
                        source_label: mandi.source_label,
                        primary_mandi: mandi.primary_mandi,
                        arrival_date: mandi.arrival_date,
                        nearby_private_facilities: (mandi.nearby_private_facilities || []).slice(0, 2)
                    };
                })
            );
        } catch (priceErr) {
            console.warn('[Recommend] Live mandi lookup skipped:', priceErr.message);
        }

        return success(res, {
            crop: top1.crop,
            confidence: top1.confidence,
            recommended_crops: final_recommended,
            weather,
            season: resolvedSeason,
            soil_type,
            water_source: farmer_inputs.water_source,
            farm_area_acres: Number(farm_area_acres) || 1,
            resolved_location: {
                lat,
                lon,
                city: resolvedCity,
                district: resolvedDistrict,
                state: resolvedState
            },
            live_market_prices,
            explanation: mlData.explanation,
            mapped_values: mlData.mapped_values,
            workflow_summary: farmer_inputs,
            total_duration: cropInfo.total_duration,
            uncertainty_calibration,
            contrastive_tradeoffs
        });
    } catch (err) {
        console.error('Error in /recommend:', err.message);
        const statusCode = err.response?.status || 500;
        return errorRes(res, 'Recommendation service temporarily unavailable', statusCode, err.message);
    }
});

// POST /api/counterfactual (Interactive "What-If" Counterfactual Engine)
router.post('/counterfactual', (req, res) => {
    try {
        const { current_inputs = {}, target_crop } = req.body;
        if (!target_crop) {
            return errorRes(res, 'target_crop is required', 400);
        }
        const result = computeCounterfactual(current_inputs, target_crop);
        return success(res, result);
    } catch (err) {
        console.error('Error in /counterfactual:', err.message);
        return errorRes(res, 'Counterfactual computation failed', 500, err.message);
    }
});

module.exports = router;
