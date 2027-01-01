import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Standard Indian soil nutrient baselines (N, P, K ranges and typical pH)
SOIL_NPK_MAP = {
    "Clay":     {"N": (70, 105), "P": (40, 62), "K": (35, 55), "ph": 6.3},
    "Sandy":    {"N": (12, 35),  "P": (25, 55), "K": (12, 28), "ph": 7.1},
    "Loamy":    {"N": (45, 90),  "P": (35, 65), "K": (20, 48), "ph": 6.8},
    "Black":    {"N": (35, 65),  "P": (25, 48), "K": (25, 45), "ph": 7.6},
    "Red":      {"N": (18, 45),  "P": (35, 68), "K": (15, 35), "ph": 5.8},
    "Alluvial": {"N": (55, 95),  "P": (35, 65), "K": (25, 50), "ph": 7.1},
}

SEASON_MULTIPLIERS = {
    "Monsoon":      {"N": 1.08, "P": 0.98, "K": 1.08},
    "Kharif":       {"N": 1.08, "P": 0.98, "K": 1.08},
    "Summer":       {"N": 0.92, "P": 1.02, "K": 1.00},
    "Zaid":         {"N": 0.92, "P": 1.02, "K": 1.00},
    "Winter":       {"N": 0.90, "P": 1.08, "K": 0.98},
    "Rabi":         {"N": 0.90, "P": 1.08, "K": 0.98},
    "Post-Monsoon": {"N": 1.00, "P": 1.04, "K": 1.02},
    "Spring":       {"N": 1.02, "P": 1.00, "K": 1.04},
}


def clamp(value, min_val, max_val):
    return max(min_val, min(value, max_val))


def compute_water_regime(daily_rain, humidity, season, climate_zone=""):
    """
    Produces a unified 1.0..5.0 agronomic moisture index + dual rainfall scales
    so both 25-250mm classic crops and 500-1800mm horticulture/millet crops
    are evaluated on fair, comparable terms.
    """
    s = (season or "Summer").lower()
    cz = (climate_zone or "").lower()

    # Daily rainfall from 14-day Open-Meteo average usually sits between 0 and 25 mm/day
    # If caller already passed seasonal rainfall (> 35mm), scale appropriately
    if daily_rain > 35:
        rain_factor = clamp(daily_rain / 220.0, 0.0, 1.5)
    else:
        rain_factor = clamp(daily_rain / 14.0, 0.0, 1.5)

    humid_factor = clamp((humidity - 20.0) / 70.0, 0.0, 1.1)

    season_base = 0.45
    if "monsoon" in s or "kharif" in s:
        season_base = 0.80
    elif "post-monsoon" in s:
        season_base = 0.55
    elif "winter" in s or "rabi" in s:
        season_base = 0.42
    elif "summer" in s or "zaid" in s:
        season_base = 0.25

    if cz == "tropical":
        season_base = max(season_base, 0.82)
    elif cz == "arid":
        season_base = min(season_base, 0.22)

    moisture_index = clamp(0.45 * season_base + 0.35 * rain_factor + 0.20 * humid_factor, 0.08, 1.0)

    # Water regime level: 1 (Arid) to 5 (Very High / Tropical Wet)
    water_regime = round(1.0 + moisture_index * 4.0, 2)

    # Dual rainfall scales matching crop_data.csv distributions:
    # Scale A (classic 22 Kaggle crops): 25 - 260 mm
    rain_classic = round(25.0 + moisture_index * 235.0, 1)
    # Scale B (horticulture / spice / millet 29 crops): 150 - 1800 mm
    rain_horti = round(150.0 + moisture_index * 1650.0, 1)

    return water_regime, rain_classic, rain_horti


def map_farmer_inputs(farmer_input):
    """
    Translates farmer soil type, season, daily weather, and optional SoilGrids pH/N
    into rich, realistic inputs without locking every region to identical constants.
    """
    soil_type = farmer_input.get("soil_type", "Loamy")
    season = farmer_input.get("season", "Summer")
    climate_zone = farmer_input.get("climate_zone", "")

    input_temp = float(farmer_input.get("temperature") if farmer_input.get("temperature") is not None else 26.0)
    input_humidity = float(farmer_input.get("humidity") if farmer_input.get("humidity") is not None else 55.0)
    input_rainfall = float(farmer_input.get("rainfall") if farmer_input.get("rainfall") is not None else 5.0)
    elevation = float(farmer_input.get("elevation") if farmer_input.get("elevation") is not None else 150.0)

    base_values = SOIL_NPK_MAP.get(soil_type, SOIL_NPK_MAP["Loamy"])
    multipliers = SEASON_MULTIPLIERS.get(season, SEASON_MULTIPLIERS["Summer"])

    n_val = (base_values["N"][0] + base_values["N"][1]) / 2.0
    p_val = (base_values["P"][0] + base_values["P"][1]) / 2.0
    k_val = (base_values["K"][0] + base_values["K"][1]) / 2.0

    # Blend with real SoilGrids pH / N when available (note: SoilGrids returns pH * 10 sometimes, e.g. 68 -> 6.8)
    real_ph = farmer_input.get("real_ph")
    if real_ph is not None:
        try:
            r_ph = float(real_ph)
            if r_ph > 14.0:
                r_ph = r_ph / 10.0
            if 3.8 <= r_ph <= 9.5:
                mapped_ph = round(0.55 * r_ph + 0.45 * base_values["ph"], 2)
            else:
                mapped_ph = base_values["ph"]
        except Exception:
            mapped_ph = base_values["ph"]
    else:
        mapped_ph = base_values["ph"]

    real_n = farmer_input.get("real_nitrogen")
    if real_n is not None:
        try:
            rn = float(real_n)
            if rn > 0:
                # SoilGrids nitrogen is cg/kg (often 50-300); normalize softly into +/-15% nudge
                n_nudge = clamp((rn - 120.0) / 10.0, -15.0, 15.0) if rn > 10 else clamp((rn - 0.5) * 20.0, -12.0, 12.0)
                n_val = n_val + n_nudge
        except Exception:
            pass

    mapped_n = float(clamp(round(n_val * multipliers["N"], 1), 5.0, 180.0))
    mapped_p = float(clamp(round(p_val * multipliers["P"], 1), 5.0, 145.0))
    mapped_k = float(clamp(round(k_val * multipliers["K"], 1), 5.0, 205.0))
    mapped_ph = float(clamp(mapped_ph, 4.2, 8.8))

    water_regime, rain_classic, rain_horti = compute_water_regime(
        input_rainfall, input_humidity, season, climate_zone
    )

    mapped_temp = float(clamp(input_temp, 6.0, 44.0))
    mapped_humidity = float(clamp(input_humidity, 12.0, 96.0))

    logger.info(
        f"[Soil Mapper] soil={soil_type}, season={season}, temp={mapped_temp}, humid={mapped_humidity}, "
        f"water_regime={water_regime}, rain_classic={rain_classic}, rain_horti={rain_horti}, ph={mapped_ph}, elev={elevation}"
    )

    return {
        "N": mapped_n,
        "P": mapped_p,
        "K": mapped_k,
        "temperature": mapped_temp,
        "humidity": mapped_humidity,
        "ph": mapped_ph,
        "rainfall": rain_classic,
        "rain_classic": rain_classic,
        "rain_horti": rain_horti,
        "water_regime": water_regime,
        "soil_type": soil_type,
        "season": season,
        "elevation": elevation,
    }
