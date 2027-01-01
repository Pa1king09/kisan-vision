// Real-world 51-crop Indian Agronomic Fallback Engine for /api/recommend
// Used automatically if the Python Flask ML server (port 5001) is offline.

const SOIL_BASELINES = {
  Clay:     { N: 88, P: 51, K: 45, ph: 6.3 },
  Sandy:    { N: 24, P: 40, K: 20, ph: 7.1 },
  Loamy:    { N: 68, P: 50, K: 34, ph: 6.8 },
  Black:    { N: 50, P: 36, K: 35, ph: 7.6 },
  Red:      { N: 32, P: 52, K: 25, ph: 5.8 },
  Alluvial: { N: 75, P: 50, K: 38, ph: 7.1 }
};

const CROP_AGRONOMY = [
  { crop: "Rice", soils: ["Clay", "Alluvial", "Loamy"], seasons: ["Monsoon", "Kharif"], temp: [20, 27, 36], water: 4.2, ph: [5.2, 6.6, 7.6], elev: [0, 1200] },
  { crop: "Wheat (Gehun)", soils: ["Alluvial", "Loamy", "Clay", "Black"], seasons: ["Winter", "Rabi", "Post-Monsoon"], temp: [10, 17, 26], water: 2.5, ph: [5.8, 6.9, 8.0], elev: [0, 1800] },
  { crop: "Maize (Corn)", soils: ["Loamy", "Alluvial", "Red", "Black"], seasons: ["Monsoon", "Kharif", "Post-Monsoon", "Spring"], temp: [18, 26, 35], water: 3.2, ph: [5.5, 6.6, 7.6], elev: [0, 1800] },
  { crop: "Cotton (Kapash)", soils: ["Black", "Alluvial", "Loamy"], seasons: ["Monsoon", "Kharif"], temp: [22, 29, 38], water: 3.3, ph: [6.0, 7.4, 8.4], elev: [0, 900] },
  { crop: "Jowar (Sorghum)", soils: ["Black", "Red", "Sandy", "Loamy"], seasons: ["Monsoon", "Kharif", "Post-Monsoon", "Winter"], temp: [22, 29, 39], water: 2.3, ph: [5.5, 6.8, 8.2], elev: [0, 1200] },
  { crop: "Ragi (Finger Millet)", soils: ["Red", "Loamy", "Sandy"], seasons: ["Monsoon", "Kharif", "Post-Monsoon"], temp: [20, 27, 35], water: 3.0, ph: [5.0, 6.0, 7.2], elev: [0, 1800] },
  { crop: "Barley (Jau)", soils: ["Sandy", "Alluvial", "Loamy"], seasons: ["Winter", "Rabi"], temp: [8, 16, 24], water: 2.1, ph: [6.0, 7.3, 8.4], elev: [0, 2600] },
  { crop: "Rapeseed (Sarson)", soils: ["Alluvial", "Loamy", "Sandy"], seasons: ["Winter", "Rabi", "Post-Monsoon"], temp: [11, 18, 26], water: 2.3, ph: [5.8, 6.9, 7.9], elev: [0, 1800] },
  { crop: "Chickpea (Gram)", soils: ["Black", "Alluvial", "Loamy", "Sandy"], seasons: ["Winter", "Rabi", "Post-Monsoon"], temp: [13, 20, 28], water: 2.0, ph: [6.0, 7.3, 8.2], elev: [0, 1400] },
  { crop: "Lentil (Masoor)", soils: ["Alluvial", "Loamy", "Black"], seasons: ["Winter", "Rabi", "Post-Monsoon"], temp: [12, 19, 27], water: 1.9, ph: [6.0, 6.9, 7.9], elev: [0, 1500] },
  { crop: "Kidney Beans (Rajma)", soils: ["Loamy", "Red", "Alluvial"], seasons: ["Winter", "Rabi", "Post-Monsoon", "Monsoon"], temp: [13, 19, 26], water: 2.9, ph: [5.4, 6.2, 7.2], elev: [700, 2600] },
  { crop: "Pigeon Peas (Tur/Arhar)", soils: ["Black", "Red", "Loamy"], seasons: ["Monsoon", "Kharif"], temp: [22, 29, 37], water: 3.3, ph: [5.5, 6.7, 7.8], elev: [0, 1200] },
  { crop: "Soybean (Soyabean)", soils: ["Black", "Loamy", "Clay"], seasons: ["Monsoon", "Kharif"], temp: [20, 27, 34], water: 3.5, ph: [5.8, 6.8, 7.7], elev: [0, 1200] },
  { crop: "Sunflower (Surajmukhi)", soils: ["Black", "Red", "Loamy", "Alluvial"], seasons: ["Winter", "Rabi", "Summer", "Post-Monsoon"], temp: [18, 26, 35], water: 2.4, ph: [5.8, 6.8, 7.9], elev: [0, 1200] },
  { crop: "Moth Beans", soils: ["Sandy", "Red"], seasons: ["Summer", "Zaid", "Monsoon"], temp: [26, 35, 44], water: 1.3, ph: [6.2, 7.3, 8.5], elev: [0, 800] },
  { crop: "Mung Bean (Green Gram/Moong)", soils: ["Sandy", "Loamy", "Alluvial", "Red"], seasons: ["Summer", "Zaid", "Monsoon", "Spring"], temp: [24, 31, 40], water: 2.0, ph: [6.0, 6.9, 7.8], elev: [0, 1000] },
  { crop: "Black Gram (Urad)", soils: ["Black", "Loamy", "Alluvial", "Red"], seasons: ["Monsoon", "Kharif", "Summer"], temp: [23, 30, 38], water: 2.8, ph: [6.0, 7.0, 7.9], elev: [0, 1000] },
  { crop: "Horse Gram (Kulthi)", soils: ["Red", "Sandy", "Loamy"], seasons: ["Post-Monsoon", "Winter", "Monsoon"], temp: [21, 28, 36], water: 1.8, ph: [5.2, 6.3, 7.4], elev: [0, 1400] },
  { crop: "Jute", soils: ["Clay", "Alluvial", "Loamy"], seasons: ["Monsoon", "Kharif", "Summer"], temp: [24, 29, 36], water: 4.6, ph: [5.5, 6.4, 7.2], elev: [0, 300] },
  { crop: "Watermelon", soils: ["Sandy", "Loamy", "Alluvial"], seasons: ["Summer", "Zaid", "Spring"], temp: [24, 32, 42], water: 2.1, ph: [5.8, 6.6, 7.6], elev: [0, 900] },
  { crop: "Muskmelon (Kharbuja)", soils: ["Sandy", "Alluvial", "Loamy"], seasons: ["Summer", "Zaid", "Spring"], temp: [25, 33, 42], water: 1.8, ph: [6.0, 6.8, 7.8], elev: [0, 900] },
  { crop: "Banana", soils: ["Loamy", "Clay", "Alluvial", "Red"], seasons: ["Monsoon", "Kharif", "Post-Monsoon", "Summer"], temp: [22, 28, 36], water: 4.2, ph: [5.5, 6.5, 7.5], elev: [0, 900] },
  { crop: "Coconut (Nariyal)", soils: ["Sandy", "Clay", "Red", "Loamy"], seasons: ["Monsoon", "Kharif", "Post-Monsoon", "Winter", "Summer"], temp: [23, 28, 35], water: 4.6, ph: [5.2, 6.2, 7.5], elev: [0, 500] },
  { crop: "Coffee", soils: ["Red", "Loamy"], seasons: ["Monsoon", "Post-Monsoon", "Winter"], temp: [16, 22, 27], water: 4.3, ph: [5.0, 5.9, 6.7], elev: [700, 1800] },
  { crop: "Apple", soils: ["Loamy", "Clay"], seasons: ["Winter", "Post-Monsoon", "Spring"], temp: [2, 11, 19], water: 2.8, ph: [5.5, 6.3, 7.0], elev: [1300, 3200] },
  { crop: "Grapes", soils: ["Black", "Red", "Loamy", "Sandy"], seasons: ["Winter", "Post-Monsoon", "Summer"], temp: [16, 24, 34], water: 2.3, ph: [5.8, 6.8, 7.8], elev: [0, 1200] },
  { crop: "Mango", soils: ["Loamy", "Alluvial", "Red", "Black"], seasons: ["Summer", "Post-Monsoon"], temp: [23, 30, 40], water: 2.5, ph: [5.5, 6.5, 7.5], elev: [0, 1000] },
  { crop: "Orange (Santra)", soils: ["Black", "Loamy", "Red"], seasons: ["Winter", "Post-Monsoon", "Monsoon"], temp: [15, 24, 33], water: 3.1, ph: [5.5, 6.6, 7.6], elev: [200, 1500] },
  { crop: "Pomegranate", soils: ["Black", "Red", "Sandy", "Loamy"], seasons: ["Winter", "Post-Monsoon", "Summer"], temp: [18, 27, 38], water: 2.0, ph: [5.8, 6.9, 8.0], elev: [0, 1200] },
  { crop: "Papaya", soils: ["Loamy", "Alluvial", "Red", "Sandy"], seasons: ["Monsoon", "Summer", "Post-Monsoon"], temp: [22, 30, 38], water: 3.4, ph: [5.8, 6.6, 7.5], elev: [0, 900] },
  { crop: "Pineapple (Ananas)", soils: ["Red", "Loamy", "Sandy"], seasons: ["Monsoon", "Kharif", "Post-Monsoon"], temp: [20, 26, 33], water: 4.4, ph: [4.8, 5.7, 6.6], elev: [0, 1100] },
  { crop: "Jackfruit (Kathal)", soils: ["Red", "Loamy", "Clay", "Alluvial"], seasons: ["Monsoon", "Summer", "Post-Monsoon"], temp: [22, 28, 36], water: 4.3, ph: [5.0, 6.0, 7.0], elev: [0, 1000] },
  { crop: "Black Pepper (Kali Mirch)", soils: ["Red", "Clay", "Loamy"], seasons: ["Monsoon", "Kharif", "Post-Monsoon"], temp: [20, 26, 32], water: 4.8, ph: [4.8, 5.6, 6.5], elev: [100, 1500] },
  { crop: "Cardamom (Elaichi)", soils: ["Loamy", "Red", "Clay"], seasons: ["Monsoon", "Kharif", "Post-Monsoon"], temp: [15, 22, 27], water: 4.8, ph: [4.8, 5.5, 6.5], elev: [700, 1600] },
  { crop: "Turmeric (Haldi)", soils: ["Red", "Loamy", "Clay", "Alluvial"], seasons: ["Monsoon", "Kharif"], temp: [20, 27, 34], water: 4.0, ph: [5.0, 6.0, 7.2], elev: [0, 1200] },
  { crop: "Drumstick (Moringa/Sahjan)", soils: ["Red", "Sandy", "Loamy"], seasons: ["Summer", "Monsoon", "Post-Monsoon"], temp: [24, 31, 41], water: 2.4, ph: [5.8, 6.8, 8.0], elev: [0, 900] },
  { crop: "Tomato (Tamatar)", soils: ["Loamy", "Red", "Black", "Alluvial"], seasons: ["Winter", "Post-Monsoon", "Monsoon", "Spring"], temp: [16, 24, 32], water: 3.2, ph: [5.8, 6.6, 7.4], elev: [0, 1600] },
  { crop: "Potato (Aloo)", soils: ["Alluvial", "Loamy", "Sandy"], seasons: ["Winter", "Rabi", "Post-Monsoon"], temp: [10, 18, 25], water: 3.0, ph: [5.0, 6.0, 7.0], elev: [0, 2400] },
  { crop: "Onion (Pyaaz)", soils: ["Black", "Loamy", "Alluvial", "Red"], seasons: ["Winter", "Rabi", "Post-Monsoon", "Monsoon"], temp: [15, 24, 32], water: 2.9, ph: [5.8, 6.8, 7.6], elev: [0, 1400] },
  { crop: "Garlic (Lehsun)", soils: ["Alluvial", "Loamy", "Black"], seasons: ["Winter", "Rabi", "Post-Monsoon"], temp: [11, 19, 27], water: 2.7, ph: [5.6, 6.5, 7.4], elev: [0, 1800] },
  { crop: "Brinjal (Eggplant/Baingan)", soils: ["Loamy", "Red", "Alluvial", "Black"], seasons: ["Post-Monsoon", "Winter", "Summer"], temp: [20, 27, 35], water: 3.2, ph: [5.6, 6.5, 7.5], elev: [0, 1200] },
  { crop: "Lady Finger (Okra/Bhindi)", soils: ["Loamy", "Alluvial", "Black", "Red"], seasons: ["Summer", "Monsoon", "Kharif", "Spring"], temp: [22, 30, 38], water: 3.1, ph: [6.0, 6.8, 7.6], elev: [0, 1100] },
  { crop: "Cabbage (Band Gobi)", soils: ["Loamy", "Clay", "Alluvial"], seasons: ["Winter", "Rabi", "Post-Monsoon"], temp: [10, 18, 25], water: 3.4, ph: [5.8, 6.6, 7.4], elev: [0, 2200] },
  { crop: "Cauliflower (Phool Gobi)", soils: ["Loamy", "Alluvial", "Clay"], seasons: ["Winter", "Rabi", "Post-Monsoon"], temp: [11, 19, 26], water: 3.3, ph: [5.8, 6.6, 7.4], elev: [0, 2200] },
  { crop: "Radish (Mooli)", soils: ["Sandy", "Loamy", "Alluvial"], seasons: ["Winter", "Rabi", "Post-Monsoon"], temp: [12, 20, 28], water: 3.1, ph: [5.8, 6.6, 7.5], elev: [0, 1800] },
  { crop: "Coriander (Dhania)", soils: ["Loamy", "Black", "Alluvial"], seasons: ["Winter", "Rabi", "Post-Monsoon"], temp: [14, 21, 28], water: 2.6, ph: [6.0, 6.9, 7.8], elev: [0, 1500] },
  { crop: "Cucumber (Kheera)", soils: ["Sandy", "Loamy", "Alluvial"], seasons: ["Summer", "Zaid", "Monsoon", "Spring"], temp: [22, 29, 37], water: 3.2, ph: [5.8, 6.6, 7.5], elev: [0, 1200] },
  { crop: "Bottle Gourd (Lauki)", soils: ["Loamy", "Alluvial", "Sandy"], seasons: ["Summer", "Zaid", "Monsoon"], temp: [23, 30, 38], water: 3.4, ph: [6.0, 6.8, 7.6], elev: [0, 1000] },
  { crop: "Bitter Gourd (Karela)", soils: ["Loamy", "Sandy", "Red"], seasons: ["Summer", "Monsoon", "Kharif"], temp: [23, 30, 38], water: 3.5, ph: [5.8, 6.6, 7.5], elev: [0, 1000] },
  { crop: "Pumpkin (Kaddu)", soils: ["Loamy", "Sandy", "Alluvial"], seasons: ["Monsoon", "Summer", "Post-Monsoon"], temp: [20, 28, 35], water: 3.2, ph: [5.6, 6.5, 7.4], elev: [0, 1200] },
  { crop: "Sweet Potato (Shakarkandi)", soils: ["Sandy", "Red", "Loamy"], seasons: ["Monsoon", "Post-Monsoon"], temp: [21, 27, 34], water: 3.6, ph: [5.2, 6.0, 7.0], elev: [0, 1400] },
];

function rangeGauss(val, [low, opt, high], hardMargin = 5.0) {
  if (val < low) {
    const diff = low - val;
    const sigma = Math.max((opt - low) * 0.75, hardMargin * 0.4);
    return Math.exp(-0.5 * (diff / sigma) ** 2);
  }
  if (val > high) {
    const diff = val - high;
    const sigma = Math.max((high - opt) * 0.75, hardMargin * 0.4);
    return Math.exp(-0.5 * (diff / sigma) ** 2);
  }
  const span = Math.max(opt - low, high - opt, 1.0);
  return 1.0 - 0.18 * Math.abs(val - opt) / span;
}

function normalizeSeasonTokens(seasonStr) {
  const s = (seasonStr || 'Monsoon').toLowerCase();
  if (s.includes('winter') || s.includes('rabi')) return ['winter', 'rabi'];
  if (s.includes('summer') || s.includes('zaid') || s.includes('spring')) return ['summer', 'zaid', 'spring'];
  if (s.includes('post')) return ['post'];
  return ['monsoon', 'kharif'];
}

function isCropInSeason(cropName, cropSeasons, targetTokens, lat) {
  const southRabi = ['Maize (Corn)', 'Jowar (Sorghum)', 'Sunflower (Surajmukhi)', 'Tomato (Tamatar)', 'Onion (Pyaaz)', 'Brinjal (Eggplant/Baingan)'];
  if (targetTokens.includes('winter') && lat < 21.5 && southRabi.includes(cropName)) return true;
  return cropSeasons.some(cs => {
    const csLow = cs.toLowerCase();
    return targetTokens.some(t => csLow.includes(t));
  });
}

function predictFallbackCrops(inputs) {
  const soil = inputs.soil_type || 'Loamy';
  const season = inputs.season || 'Monsoon';
  const temp = Number(inputs.temperature ?? 26);
  const humid = Number(inputs.humidity ?? 60);
  const rain = Number(inputs.rainfall ?? 5);
  const elev = Number(inputs.elevation ?? 150);
  const lat = Number(inputs.lat ?? 20.0);
  const waterSource = String(inputs.water_source || 'irrigated').toLowerCase();

  const baseSoil = SOIL_BASELINES[soil] || SOIL_BASELINES.Loamy;
  let ph = baseSoil.ph;
  if (inputs.real_ph != null) {
    const rph = Number(inputs.real_ph) > 14 ? Number(inputs.real_ph) / 10 : Number(inputs.real_ph);
    if (rph >= 3.8 && rph <= 9.5) ph = Math.round((0.55 * rph + 0.45 * baseSoil.ph) * 100) / 100;
  }

  const rainFactor = Math.min(1.5, Math.max(0, (rain > 35 ? rain / 220 : rain / 14)));
  const humidFactor = Math.min(1.1, Math.max(0, (humid - 20) / 70));
  const targetTokens = normalizeSeasonTokens(season);
  const sLow = season.toLowerCase();
  let sBase = 0.45;
  if (sLow.includes('monsoon') || sLow.includes('kharif')) sBase = 0.80;
  else if (sLow.includes('post-monsoon')) sBase = 0.55;
  else if (sLow.includes('winter') || sLow.includes('rabi')) sBase = 0.42;
  else if (sLow.includes('summer') || sLow.includes('zaid') || sLow.includes('spring')) sBase = 0.25;

  const moistureIndex = Math.min(1.0, Math.max(0.08, 0.45 * sBase + 0.35 * rainFactor + 0.20 * humidFactor));
  const waterRegime = 1.0 + moistureIndex * 4.0;
  const effWater = (waterSource !== 'rainfed' && waterRegime < 2.8) ? Math.min(3.4, waterRegime + 1.05) : waterRegime;
  const rainClassic = Math.round((25 + moistureIndex * 235) * 10) / 10;

  const scored = CROP_AGRONOMY.map(c => {
    const tScore = rangeGauss(temp, c.temp, 4.2);
    const pScore = rangeGauss(ph, c.ph, 0.8);
    let wScore = Math.exp(-0.5 * ((effWater - c.water) / (waterSource === 'rainfed' ? 0.85 : 1.0)) ** 2);
    if (waterSource === 'rainfed' && waterRegime < 2.2 && c.water >= 3.4) wScore *= 0.25;

    const sIdx = c.soils.indexOf(soil);
    const soilScore = sIdx === 0 ? 1.0 : sIdx === 1 ? 0.94 : sIdx >= 0 ? 0.87 : 0.48;
    const seasonScore = isCropInSeason(c.crop, c.seasons, targetTokens, lat) ? 1.0 : 0.15;
    const [eMin, eMax] = c.elev;
    const elevScore = (elev >= eMin && elev <= eMax)
      ? 1.0
      : Math.exp(-0.5 * (((elev < eMin ? eMin - elev : elev - eMax)) / 260.0) ** 2);

    let regionalMult = 1.0;
    if (targetTokens.includes('winter')) {
      if (lat >= 21.5) {
        if (['Wheat (Gehun)', 'Rapeseed (Sarson)', 'Chickpea (Gram)'].includes(c.crop)) regionalMult = 1.18;
        else if (['Potato (Aloo)', 'Lentil (Masoor)', 'Barley (Jau)', 'Garlic (Lehsun)', 'Coriander (Dhania)'].includes(c.crop)) regionalMult = 1.12;
        else if (['Cauliflower (Phool Gobi)', 'Cabbage (Band Gobi)', 'Radish (Mooli)'].includes(c.crop)) regionalMult = 1.04;
        else if (['Coconut (Nariyal)', 'Black Pepper (Kali Mirch)', 'Cardamom (Elaichi)', 'Pineapple (Ananas)', 'Jackfruit (Kathal)', 'Papaya'].includes(c.crop)) regionalMult = 0.35;
      } else {
        if (['Maize (Corn)', 'Chickpea (Gram)', 'Sunflower (Surajmukhi)', 'Jowar (Sorghum)', 'Tomato (Tamatar)', 'Onion (Pyaaz)', 'Rice'].includes(c.crop) && effWater >= 2.2) regionalMult = 1.10;
        else if (['Wheat (Gehun)', 'Barley (Jau)'].includes(c.crop) && temp > 21.5) regionalMult = 0.58;
      }
    } else if (targetTokens.includes('summer')) {
      if (['Watermelon', 'Muskmelon (Kharbuja)', 'Mung Bean (Green Gram/Moong)', 'Cucumber (Kheera)', 'Bottle Gourd (Lauki)', 'Bitter Gourd (Karela)', 'Lady Finger (Okra/Bhindi)', 'Sunflower (Surajmukhi)', 'Moth Beans'].includes(c.crop)) regionalMult = 1.12;
    } else if (targetTokens.includes('monsoon')) {
      if (['Rice', 'Cotton (Kapash)', 'Soybean (Soyabean)', 'Maize (Corn)', 'Pigeon Peas (Tur/Arhar)', 'Jowar (Sorghum)', 'Ragi (Finger Millet)', 'Black Gram (Urad)', 'Turmeric (Haldi)'].includes(c.crop)) regionalMult = 1.08;
    }

    const weighted = 0.28 * tScore + 0.25 * wScore + 0.21 * soilScore + 0.17 * seasonScore + 0.09 * pScore;
    const seasonGate = seasonScore >= 0.8 ? 1.0 : 0.28;
    const elevGate = elevScore >= 0.95 ? 1.0 : (elevScore ** 1.4);
    const gate = Math.min(1, tScore * 1.12) * elevGate * (0.68 + 0.32 * soilScore) * seasonGate * regionalMult;
    const fit = weighted * gate;
    const conf = Math.min(0.99, Math.max(0.55, 0.38 + fit * 0.65));
    return { crop: c.crop, confidence: Math.round(conf * 10000) / 10000, fit, tScore, wScore, pScore, soilScore };
  }).sort((a, b) => b.fit - a.fit);

  const top3 = scored.slice(0, 3).map(x => ({ crop: x.crop, confidence: x.confidence }));
  const best = scored[0];

  return {
    crop: best.crop,
    confidence: best.confidence,
    recommended_crops: top3,
    explanation: {
      rainfall: Math.round((best.wScore >= 0.65 ? 0.24 * best.wScore : -0.24 * (1 - best.wScore)) * 10000) / 10000,
      temperature: Math.round((best.tScore >= 0.65 ? 0.22 * best.tScore : -0.22 * (1 - best.tScore)) * 10000) / 10000,
      humidity: 0.11,
      ph: Math.round((best.pScore >= 0.65 ? 0.13 * best.pScore : -0.13 * (1 - best.pScore)) * 10000) / 10000,
      N: Math.round(0.11 * best.soilScore * 10000) / 10000,
      P: 0.07,
      K: 0.07
    },
    mapped_values: {
      N: baseSoil.N,
      P: baseSoil.P,
      K: baseSoil.K,
      temperature: temp,
      humidity: humid,
      ph,
      rainfall: rainClassic
    }
  };
}

module.exports = { predictFallbackCrops };
