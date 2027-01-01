import io
import base64
import logging
import numpy as np
from PIL import Image, ImageFile
ImageFile.LOAD_TRUNCATED_IMAGES = True

import torch
import torchvision.models as models
import torchvision.transforms as transforms
from torchvision.models import MobileNet_V3_Small_Weights
import matplotlib.colors as mcolors

logger = logging.getLogger(__name__)

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

SPECIES_INDICES = {
    "hen": [7, 8, 80, 82, 83, 84, 85, 86],
    "cow": [345, 347, 690],
    "ox": [345, 347, 690],
    "buffalo": [346, 345, 347],
    "sheep": [348, 349],
    "goat": [350, 351, 352, 353, 348],
}

# Broad ImageNet livestock/mammal/bird range so legitimate farm photos aren't falsely rejected
ALL_ANIMAL_INDICES = set(range(7, 25)) | set(range(80, 102)) | set(range(127, 147)) | set(range(270, 360)) | {690}


class LivestockBreedAnalyzer:
    def __init__(self):
        self.model = None
        self.categories = []
        self.is_loaded = False
        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
        ])
        self._load_model()

    def _load_model(self):
        try:
            weights = MobileNet_V3_Small_Weights.IMAGENET1K_V1
            self.categories = list(weights.meta.get("categories", []))
            self.model = models.mobilenet_v3_small(weights=weights)
            self.model.to(DEVICE)
            self.model.eval()
            self.is_loaded = True
            logger.info("Livestock MobileNetV3-Small (ImageNet-1000) loaded successfully.")
        except Exception as e:
            logger.warning(f"Could not load MobileNetV3-Small for breed verification: {e}")
            self.is_loaded = False

    def _decode_image(self, image_data):
        if not image_data or not isinstance(image_data, str):
            raise ValueError("Invalid image data")
        b64 = image_data.split("base64,", 1)[1] if "base64," in image_data else image_data
        raw = base64.b64decode(b64)
        return Image.open(io.BytesIO(raw)).convert("RGB")

    def _extract_visual_signature(self, pil_img):
        """
        Extracts center-weighted coat/plumage color & pattern features while
        ignoring grass-green pasture and sky-blue backgrounds.
        """
        img = pil_img.resize((256, 256))
        # Center 72% crop focuses on the animal body/head
        crop = img.crop((36, 36, 220, 220))
        arr = np.array(crop, dtype=np.float32) / 255.0
        hsv = mcolors.rgb_to_hsv(arr)
        h, s, v = hsv[:, :, 0], hsv[:, :, 1], hsv[:, :, 2]

        # Mask out obvious sky-blue and grass-green background pixels
        sky_mask = (h >= 0.48) & (h <= 0.72) & (s >= 0.18) & (v >= 0.35)
        grass_mask = (h >= 0.20) & (h <= 0.46) & (s >= 0.26) & (v >= 0.15)
        fg_mask = ~(sky_mask | grass_mask)

        fg_count = float(np.sum(fg_mask))
        if fg_count < 400:
            fg_mask = np.ones_like(h, dtype=bool)
            fg_count = float(h.size)

        fh, fs, fv = h[fg_mask], s[fg_mask], v[fg_mask]

        black_ratio = float(np.sum(fv < 0.24) / fg_count)
        white_ratio = float(np.sum((fs < 0.18) & (fv > 0.70)) / fg_count)
        grey_ratio = float(np.sum((fs < 0.20) & (fv >= 0.24) & (fv <= 0.70)) / fg_count)
        red_brown_ratio = float(np.sum((((fh < 0.08) | (fh > 0.92)) & (fs >= 0.26) & (fv >= 0.16) & (fv <= 0.78))) / fg_count)
        fawn_tan_ratio = float(np.sum(((fh >= 0.06) & (fh <= 0.15) & (fs >= 0.18) & (fs <= 0.65) & (fv >= 0.40))) / fg_count)
        comb_red_ratio = float(np.sum((((fh < 0.04) | (fh > 0.95)) & (fs >= 0.58) & (fv >= 0.42))) / fg_count)

        # Patchiness: divide center crop into 6x6 blocks and check how many are strongly dark vs strongly white
        bh, bw = arr.shape[0] // 6, arr.shape[1] // 6
        dark_blocks = 0
        white_blocks = 0
        warm_blocks = 0
        for r in range(6):
            for c in range(6):
                b_h = h[r * bh:(r + 1) * bh, c * bw:(c + 1) * bw]
                b_s = s[r * bh:(r + 1) * bh, c * bw:(c + 1) * bw]
                b_v = v[r * bh:(r + 1) * bh, c * bw:(c + 1) * bw]
                if float(np.mean(b_v < 0.26)) > 0.45:
                    dark_blocks += 1
                elif float(np.mean((b_s < 0.20) & (b_v > 0.68))) > 0.45:
                    white_blocks += 1
                elif float(np.mean(((b_h < 0.13) | (b_h > 0.92)) & (b_s > 0.25))) > 0.40:
                    warm_blocks += 1

        piebald_bw = (black_ratio >= 0.14 and white_ratio >= 0.14 and dark_blocks >= 3 and white_blocks >= 3)
        speckled_rw = (red_brown_ratio >= 0.15 and white_ratio >= 0.14 and warm_blocks >= 3 and white_blocks >= 2)
        multicolor_warm = (warm_blocks >= 4 and (dark_blocks >= 2 or white_blocks >= 2 or fawn_tan_ratio >= 0.14))

        dominant = "Mixed"
        if piebald_bw:
            dominant = "Black & White Patches (Piebald)"
        elif speckled_rw:
            dominant = "Red/Brown & White Spotted"
        elif black_ratio >= 0.46:
            dominant = "Solid Jet Black / Dark"
        elif white_ratio >= 0.44:
            dominant = "White / Light Cream"
        elif red_brown_ratio >= 0.30:
            dominant = "Reddish-Brown / Mahogany"
        elif fawn_tan_ratio >= 0.28:
            dominant = "Fawn / Golden Tan"
        elif grey_ratio >= 0.38:
            dominant = "Steel Grey / Silver-Grey"

        return {
            "black_ratio": round(black_ratio, 3),
            "white_ratio": round(white_ratio, 3),
            "grey_ratio": round(grey_ratio, 3),
            "red_brown_ratio": round(red_brown_ratio, 3),
            "fawn_tan_ratio": round(fawn_tan_ratio, 3),
            "comb_red_ratio": round(comb_red_ratio, 3),
            "piebald_bw": piebald_bw,
            "speckled_rw": speckled_rw,
            "multicolor_warm": multicolor_warm,
            "dominant_coat": dominant,
        }

    def _cnn_verify_species(self, pil_img):
        if not self.is_loaded or self.model is None:
            return {"is_livestock": True, "detected_species": None, "top_label": "unknown", "top_prob": 0.0, "species_probs": {}}

        tensor = self.transform(pil_img).unsqueeze(0).to(DEVICE)
        with torch.no_grad():
            logits = self.model(tensor)
            probs = torch.softmax(logits[0], dim=0).cpu().numpy()

        top_idx = int(np.argmax(probs))
        top_prob = float(probs[top_idx])
        top_label = self.categories[top_idx] if top_idx < len(self.categories) else str(top_idx)

        # Compute species group likelihoods
        p_hen = float(sum(probs[i] for i in SPECIES_INDICES["hen"]))
        p_cattle = float(sum(probs[i] for i in SPECIES_INDICES["cow"]))
        p_buffalo = float(probs[346])
        p_sheep = float(sum(probs[i] for i in SPECIES_INDICES["sheep"]))
        p_goat = float(sum(probs[i] for i in [350, 351, 352, 353]))

        species_probs = {
            "hen": round(p_hen, 4),
            "cow": round(p_cattle, 4),
            "ox": round(p_cattle, 4),
            "buffalo": round(p_buffalo, 4),
            "sheep": round(p_sheep, 4),
            "goat": round(p_goat, 4),
        }

        total_farm_prob = p_hen + p_cattle + p_buffalo + p_sheep + p_goat
        any_animal_prob = float(sum(probs[i] for i in ALL_ANIMAL_INDICES if i < len(probs)))

        # Reject only obvious non-animal objects (electronics, vehicles, faces, furniture, etc.)
        # Avoid rejecting farm-scene backgrounds (barn, fence, hay, plow, pasture)
        farm_scene_words = ("barn", "fence", "hay", "plow", "cart", "valley", "meadow", "pasture", "bucket", "crate", "stone wall")
        is_farm_scene = any(w in top_label.lower() for w in farm_scene_words)
        is_livestock = True
        if not is_farm_scene and top_idx not in ALL_ANIMAL_INDICES and top_prob > 0.40 and total_farm_prob < 0.02 and any_animal_prob < 0.05:
            is_livestock = False

        # Identify most likely broad species group
        group_scores = [
            ("hen", p_hen),
            ("cow", p_cattle),
            ("buffalo", p_buffalo),
            ("sheep", p_sheep),
            ("goat", p_goat),
        ]
        best_sp, best_sp_prob = max(group_scores, key=lambda x: x[1])
        detected_species = best_sp if best_sp_prob >= 0.12 else None

        return {
            "is_livestock": is_livestock,
            "detected_species": detected_species,
            "detected_species_prob": round(best_sp_prob, 4),
            "top_label": top_label,
            "top_prob": round(top_prob, 4),
            "species_probs": species_probs,
        }

    def analyze(self, image_data, animal_type="cow", coat_color="", ear_type="", horn_shape="", visual_desc=""):
        pil_img = self._decode_image(image_data)
        cnn = self._cnn_verify_species(pil_img)

        if not cnn["is_livestock"]:
            return {
                "success": False,
                "is_livestock": False,
                "top_label": cnn["top_label"],
                "message": f"No livestock animal detected in this image (looks like '{cnn['top_label']}'). Please upload a clear photo of a cow, buffalo, goat, sheep, ox, or hen."
            }

        vis = self._extract_visual_signature(pil_img)
        selected = (animal_type or "cow").lower()

        # Warn on strong cross-category mismatch (e.g., user picked cow, photo is clearly a hen)
        species_mismatch = False
        effective_species = selected
        det = cnn.get("detected_species")
        det_p = cnn.get("detected_species_prob", 0)
        if det and det_p >= 0.35:
            same_bovine = (selected in ["cow", "ox", "buffalo"] and det in ["cow", "ox", "buffalo"])
            same_caprine = (selected in ["goat", "sheep"] and det in ["goat", "sheep"])
            if selected != det and not same_bovine and not same_caprine:
                species_mismatch = True
                effective_species = det

        trait_text = f"{coat_color} {ear_type} {horn_shape} {visual_desc}".lower()

        # Score candidate breeds for effective_species using visual signature + user traits
        candidates = self._score_breeds(effective_species, vis, trait_text)

        return {
            "success": True,
            "is_livestock": True,
            "selected_species": selected,
            "effective_species": effective_species,
            "species_mismatch": species_mismatch,
            "cnn_top_label": cnn["top_label"],
            "cnn_species_probs": cnn["species_probs"],
            "visual_telemetry": vis,
            "candidates": candidates,
        }

    def _score_breeds(self, species, vis, trait_text):
        scores = {}
        reasons = {}

        def add(bid, pts, reason=None):
            scores[bid] = scores.get(bid, 30.0) + pts
            if reason:
                reasons.setdefault(bid, []).append(reason)

        b = vis["black_ratio"]
        w = vis["white_ratio"]
        g = vis["grey_ratio"]
        rb = vis["red_brown_ratio"]
        ft = vis["fawn_tan_ratio"]
        cr = vis["comb_red_ratio"]

        if species == "cow":
            for bid in ["hf_cross", "jersey_cross", "gir", "sahiwal", "red_sindhi", "tharparkar", "kankrej"]:
                scores[bid] = 35.0
                reasons[bid] = []

            if vis["piebald_bw"]:
                add("hf_cross", 55, f"Distinct black & white piebald patches ({int(b*100)}% black, {int(w*100)}% white)")
            elif b > 0.25 and w > 0.12:
                add("hf_cross", 38, "Black & white coat contrast")

            if vis["speckled_rw"]:
                add("gir", 44, "Speckled red/brown & white coat")
            if rb >= 0.24 and not vis["piebald_bw"]:
                add("gir", 34, f"Rich reddish-brown coat ({int(rb*100)}%)")
                add("sahiwal", 32, f"Reddish-dun/mahogany coat ({int(rb*100)}%)")
                add("red_sindhi", 35, f"Deep red mahogany coat ({int(rb*100)}%)")
            if ft >= 0.24 and rb < 0.28 and not vis["piebald_bw"]:
                add("jersey_cross", 46, f"Uniform light fawn/golden-tan coat ({int(ft*100)}%)")
                add("sahiwal", 24, "Light reddish-dun tone")
            if w >= 0.38 and b < 0.18:
                add("tharparkar", 45, f"Predominantly white/light grey coat ({int(w*100)}%)")
                add("kankrej", 34, "Light silver-grey/white coat")
            if g >= 0.34 and not vis["piebald_bw"]:
                add("kankrej", 42, f"Silver-grey/steel coat ({int(g*100)}%)")
                add("tharparkar", 30, "Light grey/white coat")

            # Trait text boosts
            if any(k in trait_text for k in ["black and white", "black & white", "patch", "hf", "holstein", "flat back"]):
                add("hf_cross", 35, "Black & white patch trait match")
            if any(k in trait_text for k in ["fawn", "golden", "jersey", "dished", "dark muzzle", "compact"]):
                add("jersey_cross", 35, "Fawn/compact Jersey trait match")
            if any(k in trait_text for k in ["droop", "pendul", "curled leaf", "domed", "half moon", "half-moon", "gir", "spotted"]):
                add("gir", 40, "Drooping leaf ears / half-moon horn trait match")
            if any(k in trait_text for k in ["dewlap", "loose skin", "stumpy", "sahiwal", "dun"]):
                add("sahiwal", 40, "Loose dewlap / stumpy horn trait match")
            if any(k in trait_text for k in ["deep red", "mahogany", "sindhi"]):
                add("red_sindhi", 38, "Deep mahogany red trait match")
            if any(k in trait_text for k in ["white", "grey", "tharparkar", "arid"]):
                add("tharparkar", 35, "White/grey Tharparkar trait match")
            if any(k in trait_text for k in ["lyre", "thick horn", "silver grey", "kankrej"]):
                add("kankrej", 38, "Silver-grey / lyre-horn Kankrej trait match")

        elif species == "buffalo":
            for bid in ["murrah", "jaffarabadi", "surti", "bhadawari"]:
                scores[bid] = 35.0
                reasons[bid] = []

            if b >= 0.42:
                add("murrah", 44, f"Jet black buffalo skin ({int(b*100)}% dark)")
                add("jaffarabadi", 40, f"Heavy black coat ({int(b*100)}% dark)")
            if g >= 0.30 or (w >= 0.15 and b < 0.42):
                add("surti", 42, f"Rusty grey/silver coat ({int(g*100)}% grey)")
            if rb >= 0.18 or ft >= 0.18:
                add("bhadawari", 48, "Copper-brown coat typical of Bhadawari")

            if any(k in trait_text for k in ["spiral", "jalebi", "coiled", "murrah", "short ear"]):
                add("murrah", 45, "Tightly coiled Jalebi spiral horns")
            if any(k in trait_text for k in ["drooping", "heavy", "bulging", "jaffar", "broad horn"]):
                add("jaffarabadi", 45, "Heavy frame / downward-sweeping broad horns")
            if any(k in trait_text for k in ["sickle", "collar", "surti", "mehsana", "medium"]):
                add("surti", 42, "Sickle-shaped horns / medium frame")
            if any(k in trait_text for k in ["copper", "brown", "bhadawari"]):
                add("bhadawari", 45, "Copper-brown Bhadawari trait")

        elif species == "goat":
            for bid in ["jamunapari", "osmanabadi", "black_bengal", "sirohi"]:
                scores[bid] = 35.0
                reasons[bid] = []

            if b >= 0.45:
                add("black_bengal", 44, f"Glossy black coat ({int(b*100)}%)")
                add("osmanabadi", 40, f"Dark black coat ({int(b*100)}%)")
            if w >= 0.32:
                add("jamunapari", 44, f"Predominantly white coat ({int(w*100)}%)")
            if vis["speckled_rw"] or rb >= 0.22 or ft >= 0.22:
                add("sirohi", 46, "Brown/tan & white spotted coat")

            if any(k in trait_text for k in ["long", "droop", "roman", "parrot", "jamuna", "white"]):
                add("jamunapari", 44, "Roman nose / extra-long drooping ears")
            if any(k in trait_text for k in ["compact", "short", "bengal", "twin"]):
                add("black_bengal", 44, "Compact Black Bengal traits")
            if any(k in trait_text for k in ["tall", "osmanabadi", "maharashtra"]):
                add("osmanabadi", 42, "Tall hardy Osmanabadi traits")
            if any(k in trait_text for k in ["brown", "spot", "sirohi", "rajasthan"]):
                add("sirohi", 44, "Spotted brown Sirohi traits")

        elif species == "sheep":
            for bid in ["nellore_sheep", "deccani_marwari", "marwari_sheep"]:
                scores[bid] = 35.0
                reasons[bid] = []

            if w >= 0.35 and b < 0.20:
                add("nellore_sheep", 46, f"Short white hairy coat ({int(w*100)}%)")
            if rb >= 0.22:
                add("nellore_sheep", 42, "Red-brown hairy coat (Nellore Jodipi/Dora)")
            if b >= 0.38 or g >= 0.34:
                add("deccani_marwari", 45, "Dark/grey coarse wool fleece")
            if w >= 0.25 and b >= 0.14:
                add("marwari_sheep", 44, "White fleece with black face contrast")

            if any(k in trait_text for k in ["tall", "hair", "nellore", "andhra"]):
                add("nellore_sheep", 42, "Tall short-haired Nellore traits")
            if any(k in trait_text for k in ["black face", "marwari", "rajasthan"]):
                add("marwari_sheep", 44, "Black-faced Marwari traits")
            if any(k in trait_text for k in ["wool", "fleece", "deccani", "black"]):
                add("deccani_marwari", 40, "Coarse wool Deccani traits")

        elif species == "ox":
            for bid in ["ongole_ox", "kangayam_hallikar"]:
                scores[bid] = 35.0
                reasons[bid] = []

            if w >= 0.38:
                add("ongole_ox", 48, f"Glossy white muscular coat ({int(w*100)}%)")
            if g >= 0.28 or b >= 0.25:
                add("kangayam_hallikar", 46, f"Steel grey / dark forequarter coat ({int(g*100)}% grey)")

            if any(k in trait_text for k in ["white", "stumpy", "short horn", "ongole", "massive"]):
                add("ongole_ox", 42, "Short stumpy horns / glossy white Ongole traits")
            if any(k in trait_text for k in ["grey", "long", "sharp", "backward", "kangayam", "hallikar", "khillari"]):
                add("kangayam_hallikar", 44, "Long sharp swept horns / steel-grey coat")

        elif species == "hen":
            for bid in ["kadaknath", "vanaraja_gramapriya", "white_leghorn", "aseel"]:
                scores[bid] = 35.0
                reasons[bid] = []

            if b >= 0.45 and cr < 0.03:
                add("kadaknath", 54, f"Jet black feathers & dark comb ({int(b*100)}% black, minimal red comb)")
            elif b >= 0.38:
                add("kadaknath", 36, f"Predominantly black plumage ({int(b*100)}%)")

            if w >= 0.42 and cr >= 0.015:
                add("white_leghorn", 52, f"White plumage ({int(w*100)}%) with bright red comb")
            elif w >= 0.45:
                add("white_leghorn", 42, f"Pure white plumage ({int(w*100)}%)")

            if vis["multicolor_warm"] or rb >= 0.18 or ft >= 0.18:
                add("vanaraja_gramapriya", 44, "Multicoloured warm brown/barred backyard plumage")
                add("aseel", 38, "Warm reddish-brown/black plumage")

            if any(k in trait_text for k in ["black", "kadaknath", "dark comb", "kali"]):
                add("kadaknath", 45, "Black comb & black plumage trait match")
            if any(k in trait_text for k in ["white", "leghorn", "broiler", "layer"]):
                add("white_leghorn", 44, "White layer/broiler trait match")
            if any(k in trait_text for k in ["multicolor", "brown", "vanaraja", "gramapriya", "desi", "egg"]):
                add("vanaraja_gramapriya", 40, "Backyard dual-purpose plumage match")
            if any(k in trait_text for k in ["aseel", "tall", "upright", "fighter", "pea comb"]):
                add("aseel", 46, "Upright heavy Aseel traits")

        ranked = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        top_score = ranked[0][1] if ranked else 50.0
        results = []
        for bid, sc in ranked[:3]:
            conf = min(0.98, max(0.55, sc / 105.0))
            results.append({
                "breed_id": bid,
                "confidence": round(conf, 4),
                "score": round(sc, 1),
                "reasons": reasons.get(bid, ["Visual & morphological match"])
            })
        return results


breed_analyzer = LivestockBreedAnalyzer()
