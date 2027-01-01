import os
import logging
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"
os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["VECLIB_MAXIMUM_THREADS"] = "1"
os.environ["NUMEXPR_NUM_THREADS"] = "1"

import joblib
import pandas as pd
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from soil_mapper import map_farmer_inputs, compute_water_regime
from functools import lru_cache

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'crop_model.pkl')
LABEL_ENCODER_PATH = os.path.join(BASE_DIR, 'label_encoder.pkl')
CROP_PROFILES_PATH = os.path.join(BASE_DIR, 'crop_profiles.pkl')

model = joblib.load(MODEL_PATH) if os.path.exists(MODEL_PATH) else None
label_encoder = joblib.load(LABEL_ENCODER_PATH) if os.path.exists(LABEL_ENCODER_PATH) else None
crop_profiles = joblib.load(CROP_PROFILES_PATH) if os.path.exists(CROP_PROFILES_PATH) else None

print(f"Model loaded: {model is not None}")
print(f"Label encoder loaded: {label_encoder is not None}")
print(f"Crop profiles loaded: {crop_profiles is not None}")

try:
    from disease_inference import classifier as disease_classifier
    print("PlantVillage Disease Classifier imported successfully!")
except Exception as e:
    logger.warning(f"Disease classifier import error: {e}")
    disease_classifier = None

try:
    from breed_inference import breed_analyzer
    print("Livestock Breed Analyzer imported successfully!")
except Exception as e:
    logger.warning(f"Breed analyzer import error: {e}")
    breed_analyzer = None

try:
    from herb_inference import herb_analyzer
    print("Medicinal Herb Analyzer imported successfully!")
except Exception as e:
    logger.warning(f"Herb analyzer import error: {e}")
    herb_analyzer = None

if model and hasattr(model, 'feature_names_in_'):
    EXPECTED_FEATURES = list(model.feature_names_in_)
elif model and hasattr(model, 'estimator') and hasattr(model.estimator, 'feature_names_in_'):
    EXPECTED_FEATURES = list(model.estimator.feature_names_in_)
else:
    EXPECTED_FEATURES = [
        'N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall',
        'np_ratio', 'kp_ratio', 'nk_ratio', 'fertility_index', 'nutrient_balance_score',
        'temp_humidity_index', 'temp_rainfall_interaction', 'ph_suitability',
        'environmental_stress_score', 'soil_health_index', 'yield_potential_estimate'
    ]

BASE_FEATURES = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']

# Real-world Indian agronomy metadata for all 51 crops in crop_data.csv
# water: 1.0 (Arid/Desert) -> 5.0 (Very High / Flooded / Tropical Wet)
# scale: 'classic' (25-260mm dataset scale) or 'horti' (150-1850mm dataset scale)
CROP_AGRONOMY = {
    "Rice":                         {"soils": ["Clay", "Alluvial", "Loamy"], "seasons": ["Monsoon", "Kharif"], "temp": (20, 27, 36), "water": 4.2, "ph": (5.2, 6.6, 7.6), "elev": (0, 1200), "scale": "classic"},
    "Wheat (Gehun)":                {"soils": ["Alluvial", "Loamy", "Clay", "Black"], "seasons": ["Winter", "Rabi", "Post-Monsoon"], "temp": (10, 17, 26), "water": 2.5, "ph": (5.8, 6.9, 8.0), "elev": (0, 1800), "scale": "classic"},
    "Maize (Corn)":                 {"soils": ["Loamy", "Alluvial", "Red", "Black"], "seasons": ["Monsoon", "Kharif", "Post-Monsoon", "Spring"], "temp": (18, 26, 35), "water": 3.2, "ph": (5.5, 6.6, 7.6), "elev": (0, 1800), "scale": "classic"},
    "Cotton (Kapash)":              {"soils": ["Black", "Alluvial", "Loamy"], "seasons": ["Monsoon", "Kharif"], "temp": (22, 29, 38), "water": 3.3, "ph": (6.0, 7.4, 8.4), "elev": (0, 900), "scale": "classic"},
    "Jowar (Sorghum)":              {"soils": ["Black", "Red", "Sandy", "Loamy"], "seasons": ["Monsoon", "Kharif", "Post-Monsoon", "Winter"], "temp": (22, 29, 39), "water": 2.3, "ph": (5.5, 6.8, 8.2), "elev": (0, 1200), "scale": "horti"},
    "Ragi (Finger Millet)":         {"soils": ["Red", "Loamy", "Sandy"], "seasons": ["Monsoon", "Kharif", "Post-Monsoon"], "temp": (20, 27, 35), "water": 3.0, "ph": (5.0, 6.0, 7.2), "elev": (0, 1800), "scale": "horti"},
    "Barley (Jau)":                 {"soils": ["Sandy", "Alluvial", "Loamy"], "seasons": ["Winter", "Rabi"], "temp": (8, 16, 24), "water": 2.1, "ph": (6.0, 7.3, 8.4), "elev": (0, 2600), "scale": "classic"},
    "Rapeseed (Sarson)":            {"soils": ["Alluvial", "Loamy", "Sandy"], "seasons": ["Winter", "Rabi", "Post-Monsoon"], "temp": (11, 18, 26), "water": 2.3, "ph": (5.8, 6.9, 7.9), "elev": (0, 1800), "scale": "classic"},
    "Chickpea (Gram)":              {"soils": ["Black", "Alluvial", "Loamy", "Sandy"], "seasons": ["Winter", "Rabi", "Post-Monsoon"], "temp": (13, 20, 28), "water": 2.0, "ph": (6.0, 7.3, 8.2), "elev": (0, 1400), "scale": "classic"},
    "Lentil (Masoor)":              {"soils": ["Alluvial", "Loamy", "Black"], "seasons": ["Winter", "Rabi", "Post-Monsoon"], "temp": (12, 19, 27), "water": 1.9, "ph": (6.0, 6.9, 7.9), "elev": (0, 1500), "scale": "classic"},
    "Kidney Beans (Rajma)":         {"soils": ["Loamy", "Red", "Alluvial"], "seasons": ["Winter", "Rabi", "Post-Monsoon", "Monsoon"], "temp": (13, 19, 26), "water": 2.9, "ph": (5.4, 6.2, 7.2), "elev": (700, 2600), "scale": "classic"},
    "Pigeon Peas (Tur/Arhar)":      {"soils": ["Black", "Red", "Loamy"], "seasons": ["Monsoon", "Kharif"], "temp": (22, 29, 37), "water": 3.3, "ph": (5.5, 6.7, 7.8), "elev": (0, 1200), "scale": "classic"},
    "Soybean (Soyabean)":           {"soils": ["Black", "Loamy", "Clay"], "seasons": ["Monsoon", "Kharif"], "temp": (20, 27, 34), "water": 3.5, "ph": (5.8, 6.8, 7.7), "elev": (0, 1200), "scale": "horti"},
    "Sunflower (Surajmukhi)":       {"soils": ["Black", "Red", "Loamy", "Alluvial"], "seasons": ["Winter", "Rabi", "Summer", "Post-Monsoon"], "temp": (18, 26, 35), "water": 2.4, "ph": (5.8, 6.8, 7.9), "elev": (0, 1200), "scale": "horti"},
    "Moth Beans":                   {"soils": ["Sandy", "Red"], "seasons": ["Summer", "Zaid", "Monsoon"], "temp": (26, 35, 44), "water": 1.3, "ph": (6.2, 7.3, 8.5), "elev": (0, 800), "scale": "classic"},
    "Mung Bean (Green Gram/Moong)": {"soils": ["Sandy", "Loamy", "Alluvial", "Red"], "seasons": ["Summer", "Zaid", "Monsoon", "Spring"], "temp": (24, 31, 40), "water": 2.0, "ph": (6.0, 6.9, 7.8), "elev": (0, 1000), "scale": "classic"},
    "Black Gram (Urad)":            {"soils": ["Black", "Loamy", "Alluvial", "Red"], "seasons": ["Monsoon", "Kharif", "Summer"], "temp": (23, 30, 38), "water": 2.8, "ph": (6.0, 7.0, 7.9), "elev": (0, 1000), "scale": "classic"},
    "Horse Gram (Kulthi)":          {"soils": ["Red", "Sandy", "Loamy"], "seasons": ["Post-Monsoon", "Winter", "Monsoon"], "temp": (21, 28, 36), "water": 1.8, "ph": (5.2, 6.3, 7.4), "elev": (0, 1400), "scale": "horti"},
    "Jute":                         {"soils": ["Clay", "Alluvial", "Loamy"], "seasons": ["Monsoon", "Kharif", "Summer"], "temp": (24, 29, 36), "water": 4.6, "ph": (5.5, 6.4, 7.2), "elev": (0, 300), "scale": "classic"},
    "Watermelon":                   {"soils": ["Sandy", "Loamy", "Alluvial"], "seasons": ["Summer", "Zaid", "Spring"], "temp": (24, 32, 42), "water": 2.1, "ph": (5.8, 6.6, 7.6), "elev": (0, 900), "scale": "classic"},
    "Muskmelon (Kharbuja)":         {"soils": ["Sandy", "Alluvial", "Loamy"], "seasons": ["Summer", "Zaid", "Spring"], "temp": (25, 33, 42), "water": 1.8, "ph": (6.0, 6.8, 7.8), "elev": (0, 900), "scale": "classic"},
    "Banana":                       {"soils": ["Loamy", "Clay", "Alluvial", "Red"], "seasons": ["Monsoon", "Kharif", "Post-Monsoon", "Summer"], "temp": (22, 28, 36), "water": 4.2, "ph": (5.5, 6.5, 7.5), "elev": (0, 900), "scale": "classic"},
    "Coconut (Nariyal)":            {"soils": ["Sandy", "Clay", "Red", "Loamy"], "seasons": ["Monsoon", "Kharif", "Post-Monsoon", "Winter", "Summer"], "temp": (23, 28, 35), "water": 4.6, "ph": (5.2, 6.2, 7.5), "elev": (0, 500), "scale": "classic"},
    "Coffee":                       {"soils": ["Red", "Loamy"], "seasons": ["Monsoon", "Post-Monsoon", "Winter"], "temp": (16, 22, 27), "water": 4.3, "ph": (5.0, 5.9, 6.7), "elev": (700, 1800), "scale": "classic"},
    "Apple":                        {"soils": ["Loamy", "Clay"], "seasons": ["Winter", "Post-Monsoon", "Spring"], "temp": (2, 11, 19), "water": 2.8, "ph": (5.5, 6.3, 7.0), "elev": (1300, 3200), "scale": "classic"},
    "Grapes":                       {"soils": ["Black", "Red", "Loamy", "Sandy"], "seasons": ["Winter", "Post-Monsoon", "Summer"], "temp": (16, 24, 34), "water": 2.3, "ph": (5.8, 6.8, 7.8), "elev": (0, 1200), "scale": "classic"},
    "Mango":                        {"soils": ["Loamy", "Alluvial", "Red", "Black"], "seasons": ["Summer", "Post-Monsoon"], "temp": (23, 30, 40), "water": 2.5, "ph": (5.5, 6.5, 7.5), "elev": (0, 1000), "scale": "classic"},
    "Orange (Santra)":              {"soils": ["Black", "Loamy", "Red"], "seasons": ["Winter", "Post-Monsoon", "Monsoon"], "temp": (15, 24, 33), "water": 3.1, "ph": (5.5, 6.6, 7.6), "elev": (200, 1500), "scale": "classic"},
    "Pomegranate":                  {"soils": ["Black", "Red", "Sandy", "Loamy"], "seasons": ["Winter", "Post-Monsoon", "Summer"], "temp": (18, 27, 38), "water": 2.0, "ph": (5.8, 6.9, 8.0), "elev": (0, 1200), "scale": "classic"},
    "Papaya":                       {"soils": ["Loamy", "Alluvial", "Red", "Sandy"], "seasons": ["Monsoon", "Summer", "Post-Monsoon"], "temp": (22, 30, 38), "water": 3.4, "ph": (5.8, 6.6, 7.5), "elev": (0, 900), "scale": "classic"},
    "Pineapple (Ananas)":           {"soils": ["Red", "Loamy", "Sandy"], "seasons": ["Monsoon", "Kharif", "Post-Monsoon"], "temp": (20, 26, 33), "water": 4.4, "ph": (4.8, 5.7, 6.6), "elev": (0, 1100), "scale": "horti"},
    "Jackfruit (Kathal)":           {"soils": ["Red", "Loamy", "Clay", "Alluvial"], "seasons": ["Monsoon", "Summer", "Post-Monsoon"], "temp": (22, 28, 36), "water": 4.3, "ph": (5.0, 6.0, 7.0), "elev": (0, 1000), "scale": "horti"},
    "Black Pepper (Kali Mirch)":    {"soils": ["Red", "Clay", "Loamy"], "seasons": ["Monsoon", "Kharif", "Post-Monsoon"], "temp": (20, 26, 32), "water": 4.8, "ph": (4.8, 5.6, 6.5), "elev": (100, 1500), "scale": "horti"},
    "Cardamom (Elaichi)":           {"soils": ["Loamy", "Red", "Clay"], "seasons": ["Monsoon", "Kharif", "Post-Monsoon"], "temp": (15, 22, 27), "water": 4.8, "ph": (4.8, 5.5, 6.5), "elev": (700, 1600), "scale": "horti"},
    "Turmeric (Haldi)":             {"soils": ["Red", "Loamy", "Clay", "Alluvial"], "seasons": ["Monsoon", "Kharif"], "temp": (20, 27, 34), "water": 4.0, "ph": (5.0, 6.0, 7.2), "elev": (0, 1200), "scale": "horti"},
    "Drumstick (Moringa/Sahjan)":   {"soils": ["Red", "Sandy", "Loamy"], "seasons": ["Summer", "Monsoon", "Post-Monsoon"], "temp": (24, 31, 41), "water": 2.4, "ph": (5.8, 6.8, 8.0), "elev": (0, 900), "scale": "horti"},
    "Tomato (Tamatar)":             {"soils": ["Loamy", "Red", "Black", "Alluvial"], "seasons": ["Winter", "Post-Monsoon", "Monsoon", "Spring"], "temp": (16, 24, 32), "water": 3.2, "ph": (5.8, 6.6, 7.4), "elev": (0, 1600), "scale": "horti"},
    "Potato (Aloo)":                {"soils": ["Alluvial", "Loamy", "Sandy"], "seasons": ["Winter", "Rabi", "Post-Monsoon"], "temp": (10, 18, 25), "water": 3.0, "ph": (5.0, 6.0, 7.0), "elev": (0, 2400), "scale": "horti"},
    "Onion (Pyaaz)":                {"soils": ["Black", "Loamy", "Alluvial", "Red"], "seasons": ["Winter", "Rabi", "Post-Monsoon", "Monsoon"], "temp": (15, 24, 32), "water": 2.9, "ph": (5.8, 6.8, 7.6), "elev": (0, 1400), "scale": "horti"},
    "Garlic (Lehsun)":              {"soils": ["Alluvial", "Loamy", "Black"], "seasons": ["Winter", "Rabi", "Post-Monsoon"], "temp": (11, 19, 27), "water": 2.7, "ph": (5.6, 6.5, 7.4), "elev": (0, 1800), "scale": "horti"},
    "Brinjal (Eggplant/Baingan)":   {"soils": ["Loamy", "Red", "Alluvial", "Black"], "seasons": ["Post-Monsoon", "Winter", "Summer"], "temp": (20, 27, 35), "water": 3.2, "ph": (5.6, 6.5, 7.5), "elev": (0, 1200), "scale": "horti"},
    "Lady Finger (Okra/Bhindi)":   {"soils": ["Loamy", "Alluvial", "Black", "Red"], "seasons": ["Summer", "Monsoon", "Kharif", "Spring"], "temp": (22, 30, 38), "water": 3.1, "ph": (6.0, 6.8, 7.6), "elev": (0, 1100), "scale": "horti"},
    "Cabbage (Band Gobi)":          {"soils": ["Loamy", "Clay", "Alluvial"], "seasons": ["Winter", "Rabi", "Post-Monsoon"], "temp": (10, 18, 25), "water": 3.4, "ph": (5.8, 6.6, 7.4), "elev": (0, 2200), "scale": "horti"},
    "Cauliflower (Phool Gobi)":     {"soils": ["Loamy", "Alluvial", "Clay"], "seasons": ["Winter", "Rabi", "Post-Monsoon"], "temp": (11, 19, 26), "water": 3.3, "ph": (5.8, 6.6, 7.4), "elev": (0, 2200), "scale": "horti"},
    "Radish (Mooli)":               {"soils": ["Sandy", "Loamy", "Alluvial"], "seasons": ["Winter", "Rabi", "Post-Monsoon"], "temp": (12, 20, 28), "water": 3.1, "ph": (5.8, 6.6, 7.5), "elev": (0, 1800), "scale": "horti"},
    "Coriander (Dhania)":           {"soils": ["Loamy", "Black", "Alluvial"], "seasons": ["Winter", "Rabi", "Post-Monsoon"], "temp": (14, 21, 28), "water": 2.6, "ph": (6.0, 6.9, 7.8), "elev": (0, 1500), "scale": "horti"},
    "Cucumber (Kheera)":            {"soils": ["Sandy", "Loamy", "Alluvial"], "seasons": ["Summer", "Zaid", "Monsoon", "Spring"], "temp": (22, 29, 37), "water": 3.2, "ph": (5.8, 6.6, 7.5), "elev": (0, 1200), "scale": "horti"},
    "Bottle Gourd (Lauki)":         {"soils": ["Loamy", "Alluvial", "Sandy"], "seasons": ["Summer", "Zaid", "Monsoon"], "temp": (23, 30, 38), "water": 3.4, "ph": (6.0, 6.8, 7.6), "elev": (0, 1000), "scale": "horti"},
    "Bitter Gourd (Karela)":        {"soils": ["Loamy", "Sandy", "Red"], "seasons": ["Summer", "Monsoon", "Kharif"], "temp": (23, 30, 38), "water": 3.5, "ph": (5.8, 6.6, 7.5), "elev": (0, 1000), "scale": "horti"},
    "Pumpkin (Kaddu)":              {"soils": ["Loamy", "Sandy", "Alluvial"], "seasons": ["Monsoon", "Summer", "Post-Monsoon"], "temp": (20, 28, 35), "water": 3.2, "ph": (5.6, 6.5, 7.4), "elev": (0, 1200), "scale": "horti"},
    "Sweet Potato (Shakarkandi)":   {"soils": ["Sandy", "Red", "Loamy"], "seasons": ["Monsoon", "Post-Monsoon"], "temp": (21, 27, 34), "water": 3.6, "ph": (5.2, 6.0, 7.0), "elev": (0, 1400), "scale": "horti"},
}


def engineer_features_single(input_dict):
    out = input_dict.copy()
    n = float(out.get('N', 0))
    p = float(out.get('P', 0))
    k = float(out.get('K', 0))
    temp = float(out.get('temperature', 0))
    humid = float(out.get('humidity', 0))
    ph = float(out.get('ph', 0))
    rain = float(out.get('rainfall', 0))

    out['np_ratio'] = n / (p + 1e-5)
    out['kp_ratio'] = k / (p + 1e-5)
    out['nk_ratio'] = n / (k + 1e-5)
    out['fertility_index'] = (n + p + k) / 3.0

    total_nutrients = n + p + k + 1e-5
    prop_std = np.std([n / total_nutrients, p / total_nutrients, k / total_nutrients])
    out['nutrient_balance_score'] = 1.0 / (prop_std + 0.1)

    out['temp_humidity_index'] = 0.8 * temp + (humid / 100.0) * (temp - 14.4) + 46.4
    out['temp_rainfall_interaction'] = temp * rain / 100.0
    out['ph_suitability'] = np.exp(-0.5 * ((ph - 6.5) / 1.0) ** 2)

    temp_stress = np.maximum(0, np.maximum(18.0 - temp, temp - 32.0))
    humid_stress = np.maximum(0, np.maximum(40.0 - humid, humid - 85.0)) / 10.0
    ph_stress = np.maximum(0, np.maximum(5.5 - ph, ph - 7.5)) * 2.0
    rain_stress = np.maximum(0, np.maximum(50.0 - rain, rain - 400.0)) / 100.0
    out['environmental_stress_score'] = temp_stress + humid_stress + ph_stress + rain_stress

    fertility = out['fertility_index']
    ph_suit = out['ph_suitability']
    out['soil_health_index'] = fertility * ph_suit
    out['yield_potential_estimate'] = (fertility * ph_suit) / (1.0 + out['environmental_stress_score'])
    return out


def _range_gaussian(val, low, opt, high, hard_margin=6.0):
    if val < low:
        diff = low - val
        sigma = max((opt - low) * 0.75, hard_margin * 0.4)
        return float(np.exp(-0.5 * (diff / sigma) ** 2))
    if val > high:
        diff = val - high
        sigma = max((high - opt) * 0.75, hard_margin * 0.4)
        return float(np.exp(-0.5 * (diff / sigma) ** 2))
    # Inside [low, high], smoothly peak at opt (0.82 to 1.0)
    span = max(opt - low, high - opt, 1.0)
    return float(1.0 - 0.18 * abs(val - opt) / span)


def _normalize_season_tokens(season_str):
    s = (season_str or "Monsoon").strip().lower()
    if any(k in s for k in ("winter", "rabi")):
        return {"winter", "rabi"}
    if any(k in s for k in ("summer", "zaid", "spring")):
        return {"summer", "zaid", "spring"}
    if "post" in s:
        return {"post-monsoon", "post"}
    return {"monsoon", "kharif"}


def _is_crop_in_season(crop_name, crop_seasons, target_tokens, lat):
    # Regional Indian Agronomy: Maize, Sunflower, Jowar & Groundnut-family thrive as irrigated Rabi crops in warm South India (< 21.5°N)
    south_rabi_crops = {"Maize (Corn)", "Jowar (Sorghum)", "Sunflower (Surajmukhi)", "Tomato (Tamatar)", "Onion (Pyaaz)", "Brinjal (Eggplant/Baingan)"}
    if "winter" in target_tokens and lat < 21.5 and crop_name in south_rabi_crops:
        return True
    for cs in crop_seasons:
        cs_tokens = _normalize_season_tokens(cs)
        if target_tokens & cs_tokens:
            return True
    return False


def compute_agronomic_fit(crop_name, temp, humid, ph, water_regime, soil_type, season, elevation, n_val, p_val, k_val, lat=20.0, water_source="irrigated"):
    agro = CROP_AGRONOMY.get(crop_name)
    if not agro:
        return 0.50

    t_low, t_opt, t_high = agro["temp"]
    temp_score = _range_gaussian(temp, t_low, t_opt, t_high, hard_margin=4.2)

    ph_low, ph_opt, ph_high = agro["ph"]
    ph_score = _range_gaussian(ph, ph_low, ph_opt, ph_high, hard_margin=0.8)

    # Effective water regime: irrigated borewell/canal farms sustain medium-water Rabi/Zaid crops despite 0mm winter rain
    eff_water = water_regime
    if water_source != "rainfed" and water_regime < 2.8:
        eff_water = min(3.4, water_regime + 1.05)

    water_diff = abs(eff_water - agro["water"])
    water_sigma = 0.85 if water_source == "rainfed" else 1.0
    water_score = float(np.exp(-0.5 * (water_diff / water_sigma) ** 2))

    # Rainfed dry-season guard: disallow high-water Rice/Banana/Jute/Sugarcane-likes in dry rainfed fields
    if water_source == "rainfed" and water_regime < 2.2 and agro["water"] >= 3.4:
        water_score *= 0.25

    # Soil type fit
    soils = agro["soils"]
    if soil_type in soils:
        rank_idx = soils.index(soil_type)
        soil_score = 1.0 if rank_idx == 0 else (0.94 if rank_idx == 1 else 0.87)
    else:
        soil_score = 0.48

    # Strict Season fit (Winter/Rabi vs Monsoon/Kharif vs Summer/Zaid)
    target_tokens = _normalize_season_tokens(season)
    seasons = agro["seasons"]
    if _is_crop_in_season(crop_name, seasons, target_tokens, lat):
        season_score = 1.0
    else:
        season_score = 0.15

    # Strict Elevation fit (Hill crops stay on hills; plains crops stay on plains)
    e_min, e_max = agro["elev"]
    if e_min <= elevation <= e_max:
        elev_score = 1.0
    else:
        elev_dist = (e_min - elevation) if elevation < e_min else (elevation - e_max)
        elev_score = float(np.exp(-0.5 * (elev_dist / 260.0) ** 2))

    # Regional Indian Real-World Farmer Consensus Belt Alignment (North vs South India)
    regional_mult = 1.0
    if "winter" in target_tokens:
        if lat >= 21.5:
            # North & Central India Winter (Punjab, Haryana, UP, MP, Bihar, Rajasthan)
            if crop_name in {"Wheat (Gehun)", "Rapeseed (Sarson)", "Chickpea (Gram)"}:
                regional_mult = 1.18
            elif crop_name in {"Potato (Aloo)", "Lentil (Masoor)", "Barley (Jau)", "Garlic (Lehsun)", "Coriander (Dhania)"}:
                regional_mult = 1.12
            elif crop_name in {"Cauliflower (Phool Gobi)", "Cabbage (Band Gobi)", "Radish (Mooli)"}:
                regional_mult = 1.04
            elif crop_name in {"Coconut (Nariyal)", "Black Pepper (Kali Mirch)", "Cardamom (Elaichi)", "Pineapple (Ananas)", "Jackfruit (Kathal)", "Papaya"}:
                regional_mult = 0.35
        else:
            # South & Peninsular India Winter (Telangana, AP, Karnataka, TN)
            if crop_name in {"Maize (Corn)", "Chickpea (Gram)", "Sunflower (Surajmukhi)", "Jowar (Sorghum)", "Tomato (Tamatar)", "Onion (Pyaaz)", "Rice"} and eff_water >= 2.2:
                regional_mult = 1.10
            elif crop_name in {"Wheat (Gehun)", "Barley (Jau)"} and temp > 21.5:
                # Too warm for optimum grain-filling in South plains Jan afternoon >22C
                regional_mult = 0.58
    elif "summer" in target_tokens:
        if crop_name in {"Watermelon", "Muskmelon (Kharbuja)", "Mung Bean (Green Gram/Moong)", "Cucumber (Kheera)", "Bottle Gourd (Lauki)", "Bitter Gourd (Karela)", "Lady Finger (Okra/Bhindi)", "Sunflower (Surajmukhi)", "Moth Beans"}:
            regional_mult = 1.12
    elif "monsoon" in target_tokens:
        if crop_name in {"Rice", "Cotton (Kapash)", "Soybean (Soyabean)", "Maize (Corn)", "Pigeon Peas (Tur/Arhar)", "Jowar (Sorghum)", "Ragi (Finger Millet)", "Black Gram (Urad)", "Turmeric (Haldi)"}:
            regional_mult = 1.08

    # NPK profile proximity
    profile = crop_profiles.get(crop_name) if crop_profiles else None
    npk_score = 0.8
    if profile:
        diffs = []
        for feat, val in [('N', n_val), ('P', p_val), ('K', k_val), ('humidity', humid)]:
            mean = profile[feat]['mean']
            sigma = max(profile[feat]['std'] * 1.8, 12.0)
            diffs.append(float(np.exp(-0.5 * ((val - mean) / sigma) ** 2)))
        npk_score = float(np.mean(diffs))

    weighted = (
        0.26 * temp_score +
        0.23 * water_score +
        0.19 * soil_score +
        0.16 * season_score +
        0.08 * ph_score +
        0.08 * npk_score
    )
    # Hard multiplicative gates: off-season crops (0.28), wrong climate/temp, or wrong elevation drop sharply
    season_gate = 1.0 if season_score >= 0.8 else 0.28
    elev_gate = 1.0 if elev_score >= 0.95 else (elev_score ** 1.4)
    viability_gate = min(1.0, temp_score * 1.12) * elev_gate * (0.68 + 0.32 * soil_score) * season_gate * regional_mult
    return float(weighted * viability_gate)


@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok"})


@lru_cache(maxsize=2048)
def _cached_predict(n, p, k, temp, humid, ph, rain_classic, rain_horti, water_regime, soil_type, season, elevation, lat=20.0, water_source="irrigated"):
    # Evaluate trained ML model on BOTH rainfall scales so classic & horti crops compete fairly
    probs_by_scale = {}
    for scale_name, rain_val in [('classic', rain_classic), ('horti', rain_horti)]:
        input_dict = {
            'N': n, 'P': p, 'K': k,
            'temperature': temp, 'humidity': humid,
            'ph': ph, 'rainfall': rain_val
        }
        engineered = engineer_features_single(input_dict)
        ordered = {f: float(engineered.get(f, 0.0)) for f in EXPECTED_FEATURES}
        df = pd.DataFrame([ordered])[EXPECTED_FEATURES]
        probs_by_scale[scale_name] = model.predict_proba(df)[0]

    scores = []
    n_classes = len(label_encoder.classes_)
    for idx in range(n_classes):
        crop_name = str(label_encoder.inverse_transform([idx])[0])
        scale = CROP_AGRONOMY.get(crop_name, {}).get("scale", "classic")
        ml_p = float(probs_by_scale[scale][idx])

        agro_fit = compute_agronomic_fit(
            crop_name, temp, humid, ph, water_regime, soil_type, season, elevation, n, p, k, lat=lat, water_source=water_source
        )

        # Real-world seasonal/regional agronomy (84%) + scale-matched ML probability (16%)
        raw_score = 0.84 * agro_fit + 0.16 * min(1.0, ml_p * 1.8)
        cal_conf = min(0.99, max(0.55, 0.34 + raw_score * 0.70))

        scores.append({
            "crop": crop_name,
            "ml_prob": ml_p,
            "agro_fit": agro_fit,
            "raw_score": raw_score,
            "confidence": round(cal_conf, 4)
        })

    ranked = sorted(scores, key=lambda x: x["raw_score"], reverse=True)
    top_3 = [
        {"crop": r["crop"], "confidence": r["confidence"]}
        for r in ranked[:3]
    ]

    best = ranked[0]

    # Feature-level explanation anchored to the winning crop's real agronomic profile
    try:
        agro = CROP_AGRONOMY.get(best["crop"], {})
        t_low, t_opt, t_high = agro.get("temp", (18, 26, 34))
        ph_low, ph_opt, ph_high = agro.get("ph", (5.5, 6.5, 7.5))
        w_opt = agro.get("water", 3.0)

        t_suit = _range_gaussian(temp, t_low, t_opt, t_high, 5.0)
        ph_suit = _range_gaussian(ph, ph_low, ph_opt, ph_high, 0.8)
        w_suit = float(np.exp(-0.5 * ((water_regime - w_opt) / 0.95) ** 2))
        s_suit = 0.95 if soil_type in agro.get("soils", []) else 0.55

        profile = crop_profiles.get(best["crop"]) if crop_profiles else None
        def _feat_suit(feat, val):
            if not profile:
                return 0.78
            mean = profile[feat]['mean']
            sigma = max(profile[feat]['std'] * 1.8, 12.0)
            return float(np.exp(-0.5 * ((val - mean) / sigma) ** 2))

        raw_suits = {
            'rainfall': w_suit,
            'temperature': t_suit,
            'humidity': _feat_suit('humidity', humid),
            'ph': ph_suit,
            'N': 0.5 * _feat_suit('N', n) + 0.5 * s_suit,
            'P': _feat_suit('P', p),
            'K': _feat_suit('K', k),
        }
        weights = {'rainfall': 0.24, 'temperature': 0.22, 'humidity': 0.14, 'ph': 0.13, 'N': 0.11, 'P': 0.08, 'K': 0.08}
        explanation = {}
        for feat, w in weights.items():
            suit = raw_suits[feat]
            explanation[feat] = round(w * suit if suit >= 0.65 else -w * (1.0 - suit), 4)
    except Exception as ex:
        logger.warning(f"Explanation fallback: {ex}")
        explanation = {f: 0.12 for f in BASE_FEATURES}

    return best["crop"], top_3[0]["confidence"], top_3, explanation


@app.route('/predict', methods=['POST'])
def predict():
    if not model or not label_encoder:
        return jsonify({"error": "Model or label encoder not loaded"}), 500
    try:
        raw_data = request.get_json(force=True)

        is_descriptive = 'soil_type' in raw_data or 'rainfall_level' in raw_data or 'season' in raw_data
        data = map_farmer_inputs(raw_data) if is_descriptive else raw_data

        missing = [f for f in BASE_FEATURES if f not in data or data[f] is None]
        if missing:
            return jsonify({"error": f"Missing required fields: {', '.join(missing)}"}), 400

        n = round(float(data.get('N', 0)), 1)
        p = round(float(data.get('P', 0)), 1)
        k = round(float(data.get('K', 0)), 1)
        temp = round(float(data.get('temperature', 0)), 1)
        humid = round(float(data.get('humidity', 0)), 1)
        ph = round(float(data.get('ph', 0)), 2)

        if 'rain_classic' in data and 'rain_horti' in data:
            rain_classic = float(data['rain_classic'])
            rain_horti = float(data['rain_horti'])
            water_regime = float(data['water_regime'])
        else:
            raw_rain = float(data.get('rainfall', 100))
            water_regime, rain_classic, rain_horti = compute_water_regime(
                raw_rain, humid, raw_data.get('season', 'Monsoon'), raw_data.get('climate_zone', '')
            )

        soil_type = str(data.get('soil_type', raw_data.get('soil_type', 'Loamy')))
        season = str(data.get('season', raw_data.get('season', 'Monsoon')))
        elevation = round(float(data.get('elevation', raw_data.get('elevation', 150))), -1)
        lat = round(float(raw_data.get('lat', 20.0)), 1)
        water_source = str(raw_data.get('water_source', 'irrigated')).lower()

        best_crop, confidence, top_3, explanation = _cached_predict(
            n, p, k, temp, humid, ph, rain_classic, rain_horti, water_regime, soil_type, season, elevation, lat, water_source
        )

        return jsonify({
            "crop": best_crop,
            "confidence": confidence,
            "recommended_crops": top_3,
            "explanation": explanation,
            "mapped_values": {
                "N": n, "P": p, "K": k,
                "temperature": temp, "humidity": humid, "ph": ph,
                "rainfall": rain_classic, "water_regime": water_regime
            },
        })

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 400


@app.route('/predict-disease-image', methods=['POST'])
def predict_disease_image():
    if not disease_classifier or not disease_classifier.is_loaded:
        error_msg = disease_classifier.load_error if disease_classifier else 'Model not initialized'
        return jsonify({
            "success": False,
            "error": f"Disease detection AI model is unavailable: {error_msg}"
        }), 503
    try:
        raw_data = request.get_json(force=True)
        image_data = raw_data.get('image')
        crop = raw_data.get('crop', '')
        if not image_data:
            return jsonify({"success": False, "error": "No image data provided"}), 400

        result = disease_classifier.predict(image_data, crop=crop)
        if result.get("is_plant") is False or result.get("error_type") == "NON_PLANT_OBJECT":
            return jsonify(result), 422
        return jsonify(result), 200 if result.get("success") else 400
    except Exception as e:
        logger.error(f"Disease prediction error: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route('/disease-model-status', methods=['GET'])
def disease_model_status():
    return jsonify({
        "model_name": "MobileNetV2 (PlantVillage 38-Class)",
        "framework": "PyTorch",
        "num_classes": 38,
        "is_loaded": disease_classifier.is_loaded if disease_classifier else False,
        "error": disease_classifier.load_error if disease_classifier else None
    })


@app.route('/predict-animal-breed', methods=['POST'])
def predict_animal_breed():
    if not breed_analyzer:
        return jsonify({"success": False, "error": "Breed analyzer not initialized"}), 503
    try:
        raw_data = request.get_json(force=True)
        image_data = raw_data.get('image')
        if not image_data:
            return jsonify({"success": False, "error": "No animal photo provided"}), 400
        result = breed_analyzer.analyze(
            image_data=image_data,
            animal_type=raw_data.get('animalType', 'cow'),
            coat_color=raw_data.get('coatColor', ''),
            ear_type=raw_data.get('earType', ''),
            horn_shape=raw_data.get('hornShape', ''),
            visual_desc=raw_data.get('visualDescription', ''),
        )
        if result.get("is_livestock") is False:
            return jsonify(result), 422
        return jsonify(result), 200 if result.get("success") else 400
    except Exception as e:
        logger.error(f"Animal breed prediction error: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


@app.route('/predict-herb-plant', methods=['POST'])
def predict_herb_plant():
    if not herb_analyzer:
        return jsonify({"success": False, "error": "Herb analyzer not initialized"}), 503
    try:
        raw_data = request.get_json(force=True)
        image_data = raw_data.get('image')
        if not image_data:
            return jsonify({"success": False, "error": "No plant photo provided"}), 400
        result = herb_analyzer.analyze(
            image_data=image_data,
            part_seen=raw_data.get('partSeen', 'leaf'),
            smell_clue=raw_data.get('smellClue', ''),
            sap_clue=raw_data.get('sapClue', ''),
            growth_form=raw_data.get('growthForm', ''),
            notes=raw_data.get('notes', ''),
        )
        if result.get("is_plant") is False:
            return jsonify(result), 422
        return jsonify(result), 200 if result.get("success") else 400
    except Exception as e:
        logger.error(f"Herb plant prediction error: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001)
