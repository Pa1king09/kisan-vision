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

NON_PLANT_OBJECT_KEYWORDS = (
    "mouse", "laptop", "keyboard", "monitor", "screen", "cellular telephone", "smartphone", "ipod",
    "television", "camera", "car", "truck", "bus", "bicycle", "motorcycle", "shoe", "sneaker", "boot",
    "shirt", "jersey", "suit", "jean", "chair", "desk", "table", "sofa", "bed", "cup", "mug", "bottle",
    "cow", "ox", "buffalo", "goat", "sheep", "ram", "hen", "cock", "dog", "cat", "bird", "fish",
    "book", "notebook", "clock", "watch", "glasses", "sunglasses", "person", "face"
)

# Visual + botanical profiles aligned with backend medicinalKnowledge IDs
HERB_VISUAL_PROFILES = [
    {"id": "aloe_vera", "form": "succulent", "part": "leaf", "smell": "odorless", "sap": "gel", "flower": "yellow", "leaf_hue": "glaucous_green", "speckled": True},
    {"id": "tulsi", "form": "herb", "part": "leaf", "smell": "aromatic", "sap": "clear", "flower": "purple", "leaf_hue": "purple_green", "serrated": True},
    {"id": "ashwagandha", "form": "shrub", "part": "root", "smell": "earthy", "sap": "clear", "flower": "yellow_green", "berry": "red_orange", "leaf_hue": "dull_green"},
    {"id": "giloy", "form": "climber", "part": "stem", "smell": "bitter", "sap": "clear", "flower": "yellow", "leaf_hue": "heart_bright_green"},
    {"id": "kalmegh", "form": "herb", "part": "whole_herb", "smell": "very_bitter", "sap": "clear", "flower": "white_purple", "leaf_hue": "dark_green"},
    {"id": "brahmi", "form": "creeping_herb", "part": "whole_herb", "smell": "mild_bitter", "sap": "clear", "flower": "white_blue", "leaf_hue": "fleshy_bright_green"},
    {"id": "neem", "form": "tree", "part": "leaf", "smell": "bitter_pungent", "sap": "clear", "flower": "white", "leaf_hue": "pinnate_deep_green"},
    {"id": "turmeric_black", "form": "rhizome", "part": "root", "smell": "camphor_earthy", "sap": "clear", "flower": "pink_white", "leaf_hue": "broad_green", "rhizome": True},
    {"id": "shatavari", "form": "climber", "part": "root", "smell": "mild_sweet", "sap": "clear", "flower": "white", "leaf_hue": "needle_green"},
    {"id": "safed_musli", "form": "herb", "part": "root", "smell": "earthy", "sap": "clear", "flower": "white", "leaf_hue": "grass_green"},
    {"id": "lemongrass", "form": "grass", "part": "leaf", "smell": "citrus_lemon", "sap": "clear", "flower": "none", "leaf_hue": "tall_blade_green"},
    {"id": "amla", "form": "tree", "part": "fruit", "smell": "sour_astringent", "sap": "clear", "flower": "yellow_green", "leaf_hue": "feathery_green"},
    {"id": "senna", "form": "shrub", "part": "leaf", "smell": "mild_bitter", "sap": "clear", "flower": "bright_yellow", "leaf_hue": "pale_olive_green"},
    {"id": "stevia", "form": "herb", "part": "leaf", "smell": "very_sweet", "sap": "clear", "flower": "white", "leaf_hue": "bright_serrated_green"},
    {"id": "moringa", "form": "tree", "part": "leaf", "smell": "mild_mustard", "sap": "clear", "flower": "white", "leaf_hue": "tiny_oval_green"},
    {"id": "kaunch", "form": "climber", "part": "seed", "smell": "beany", "sap": "clear", "flower": "deep_purple", "leaf_hue": "trifoliate_green"},
    {"id": "sarpagandha", "form": "shrub", "part": "root", "smell": "earthy_bitter", "sap": "clear", "flower": "pink_white", "berry": "black_red", "leaf_hue": "whorled_glossy_green"},
    {"id": "vasaka", "form": "shrub", "part": "leaf", "smell": "bitter_tea", "sap": "clear", "flower": "white", "leaf_hue": "large_lance_green"},
    {"id": "bhringraj", "form": "herb", "part": "whole_herb", "smell": "earthy", "sap": "dark_juice", "flower": "white_daisy", "leaf_hue": "rough_dark_green"},
    {"id": "punarnava", "form": "creeping_herb", "part": "root", "smell": "earthy", "sap": "clear", "flower": "pink_magenta", "leaf_hue": "reddish_stem_green"},
    {"id": "gokshura", "form": "creeping_herb", "part": "fruit", "smell": "mild", "sap": "clear", "flower": "yellow", "leaf_hue": "tiny_pinnate_green"},
    {"id": "shankhpushpi", "form": "creeping_herb", "part": "whole_herb", "smell": "mild", "sap": "clear", "flower": "blue_white", "leaf_hue": "narrow_hairy_green"},
    {"id": "mulethi", "form": "shrub", "part": "root", "smell": "sweet_woody", "sap": "clear", "flower": "lavender", "leaf_hue": "brown_woody_root"},
    {"id": "arjuna", "form": "tree", "part": "bark", "smell": "astringent", "sap": "clear", "flower": "pale_yellow", "leaf_hue": "pinkish_grey_bark"},
    {"id": "coleus", "form": "herb", "part": "root", "smell": "camphor_aromatic", "sap": "clear", "flower": "blue_purple", "leaf_hue": "velvet_scalloped_green"},
    {"id": "vetiver", "form": "grass", "part": "root", "smell": "earthy_perfume", "sap": "clear", "flower": "brown", "leaf_hue": "fibrous_tuft"},
]


class MedicinalHerbAnalyzer:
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
            logger.info("Herb MobileNetV3-Small guard loaded successfully.")
        except Exception as e:
            logger.warning(f"Herb analyzer model load error: {e}")
            self.is_loaded = False

    def _decode_image(self, image_data):
        if not image_data or not isinstance(image_data, str):
            raise ValueError("Invalid image data")
        b64 = image_data.split("base64,", 1)[1] if "base64," in image_data else image_data
        raw = base64.b64decode(b64)
        return Image.open(io.BytesIO(raw)).convert("RGB")

    def _extract_botanical_metrics(self, pil_img):
        img = pil_img.resize((224, 224))
        arr = np.array(img, dtype=np.float32) / 255.0
        hsv = mcolors.rgb_to_hsv(arr)
        h, s, v = hsv[:, :, 0], hsv[:, :, 1], hsv[:, :, 2]

        # Color distributions across center-focused plant region (avoid background edges)
        c_h = h[22:202, 22:202]
        c_s = s[22:202, 22:202]
        c_v = v[22:202, 22:202]
        total = float(c_h.size)

        green_leaf = float(np.sum((c_h >= 0.17) & (c_h <= 0.46) & (c_s >= 0.15) & (c_v >= 0.12)) / total)
        dark_green = float(np.sum((c_h >= 0.22) & (c_h <= 0.46) & (c_s >= 0.25) & (c_v >= 0.10) & (c_v <= 0.42)) / total)
        pale_glaucous = float(np.sum((c_h >= 0.20) & (c_h <= 0.45) & (c_s >= 0.10) & (c_s <= 0.38) & (c_v > 0.42)) / total)
        purple_tint = float(np.sum(((c_h >= 0.72) & (c_h <= 0.90)) & (c_s >= 0.18)) / total)
        yellow_flower = float(np.sum((c_h >= 0.11) & (c_h <= 0.18) & (c_s >= 0.42) & (c_v >= 0.45)) / total)
        red_orange_berry = float(np.sum(((c_h < 0.09) | (c_h > 0.93)) & (c_s >= 0.45) & (c_v >= 0.25)) / total)
        white_petal = float(np.sum((c_s < 0.16) & (c_v > 0.76)) / total)
        blue_flower = float(np.sum((c_h >= 0.54) & (c_h <= 0.71) & (c_s >= 0.25) & (c_v >= 0.25)) / total)
        woody_brown_root = float(np.sum((c_h >= 0.04) & (c_h <= 0.14) & (c_s >= 0.15) & (c_s <= 0.65) & (c_v >= 0.15) & (c_v <= 0.62)) / total)

        # Edge / texture density differentiates needle/feathery foliage (Amla, Neem, Moringa, Shatavari) from smooth succulent blades (Aloe)
        gray = np.mean(arr[22:202, 22:202], axis=2)
        gx = np.abs(np.diff(gray, axis=1)).mean()
        gy = np.abs(np.diff(gray, axis=0)).mean()
        texture_density = float(gx + gy)

        return {
            "green_leaf": round(green_leaf, 3),
            "dark_green": round(dark_green, 3),
            "pale_glaucous": round(pale_glaucous, 3),
            "purple_tint": round(purple_tint, 3),
            "yellow_flower": round(yellow_flower, 3),
            "red_orange_berry": round(red_orange_berry, 3),
            "white_petal": round(white_petal, 3),
            "blue_flower": round(blue_flower, 3),
            "woody_brown_root": round(woody_brown_root, 3),
            "texture_density": round(texture_density, 4),
        }

    def analyze(self, image_data, part_seen="leaf", smell_clue="", sap_clue="", growth_form="", notes=""):
        pil_img = self._decode_image(image_data)
        metrics = self._extract_botanical_metrics(pil_img)

        # 1. Plant vs Non-Plant Safety Check
        top_labels = []
        if self.is_loaded and self.model is not None:
            tensor = self.transform(pil_img).unsqueeze(0).to(DEVICE)
            with torch.no_grad():
                logits = self.model(tensor)
                probs = torch.softmax(logits, dim=1)[0]
                top5 = torch.topk(probs, 5)
                for p, idx in zip(top5.values.tolist(), top5.indices.tolist()):
                    lbl = self.categories[idx].lower() if idx < len(self.categories) else ""
                    top_labels.append((lbl, p))

        # Reject clear non-plant images unless image visibly has strong foliage/root/flower signature
        has_botanical_color = (
            metrics["green_leaf"] >= 0.14
            or metrics["woody_brown_root"] >= 0.25
            or metrics["yellow_flower"] >= 0.05
            or metrics["red_orange_berry"] >= 0.06
        )
        top_obj_conf = sum(p for lbl, p in top_labels if any(k in lbl for k in NON_PLANT_OBJECT_KEYWORDS))
        if top_obj_conf >= 0.35 and not has_botanical_color:
            detected_label = top_labels[0][0] if top_labels else "non-plant object"
            return {
                "success": False,
                "is_plant": False,
                "error_type": "NON_PLANT_OBJECT",
                "message": f"Image looks like a '{detected_label}', not a medicinal plant, leaf, root, or bark. Please upload a clear outdoor/close-up photo of the plant.",
            }

        if not has_botanical_color and top_labels:
            # If practically zero botanical tones and zero plant cues
            if (metrics["green_leaf"] + metrics["woody_brown_root"]) < 0.08:
                return {
                    "success": False,
                    "is_plant": False,
                    "error_type": "UNCLEAR_PLANT_IMAGE",
                    "message": "No clear leaf, herb, flower, or root tissue detected in the image. Take a well-lit close-up photo.",
                }

        # 2. Rank Medicinal Plants using Visual Signature + Field Botanical Clues
        part_q = (part_seen or "").lower().strip()
        smell_q = (smell_clue or "").lower().strip()
        sap_q = (sap_clue or "").lower().strip()
        form_q = (growth_form or "").lower().strip()
        notes_q = (notes or "").lower().strip()

        scored = []
        for prof in HERB_VISUAL_PROFILES:
            score = 42.0  # baseline compatibility for verified plant photos

            # Field clues match strongly
            if form_q and form_q != "unsure":
                if form_q in prof["form"] or prof["form"] in form_q:
                    score += 22.0
                elif (form_q == "herb" and prof["form"] in ("creeping_herb", "succulent")):
                    score += 8.0
                else:
                    score -= 6.0

            if part_q and part_q != "unsure":
                if part_q == prof["part"]:
                    score += 14.0
                elif part_q in ("root", "rhizome", "bark") and prof["part"] in ("root", "bark"):
                    score += 9.0

            if smell_q and smell_q != "unsure":
                if smell_q in prof["smell"] or prof["smell"] in smell_q:
                    score += 24.0
                elif smell_q == "bitter" and "bitter" in prof["smell"]:
                    score += 20.0
                elif smell_q == "aromatic" and prof["smell"] in ("aromatic", "citrus_lemon", "camphor_aromatic", "camphor_earthy"):
                    score += 16.0
                elif smell_q == "sweet" and "sweet" in prof["smell"]:
                    score += 22.0

            if sap_q and sap_q != "unsure":
                if sap_q == prof["sap"]:
                    score += 18.0
                elif sap_q == "gel" and prof["id"] != "aloe_vera":
                    score -= 15.0

            # Visual signature boosts
            if prof["id"] == "aloe_vera":
                if metrics["pale_glaucous"] > 0.22 and metrics["texture_density"] < 0.08:
                    score += 16.0
            elif prof["id"] == "tulsi":
                if metrics["purple_tint"] > 0.025 and metrics["green_leaf"] > 0.22:
                    score += 18.0
            elif prof["id"] == "ashwagandha":
                if metrics["red_orange_berry"] > 0.03 and metrics["green_leaf"] > 0.15:
                    score += 16.0
            elif prof["id"] == "senna":
                if metrics["yellow_flower"] > 0.035 and metrics["green_leaf"] > 0.20:
                    score += 15.0
            elif prof["id"] == "shankhpushpi" or prof["id"] == "coleus":
                if metrics["blue_flower"] > 0.02:
                    score += 16.0
            elif prof["id"] in ("bhringraj", "stevia", "shatavari", "safed_musli", "moringa"):
                if metrics["white_petal"] > 0.04 and metrics["green_leaf"] > 0.22:
                    score += 12.0
            elif prof["id"] in ("mulethi", "arjuna", "vetiver", "turmeric_black", "ashwagandha"):
                if metrics["woody_brown_root"] > 0.34 and metrics["green_leaf"] < 0.18:
                    score += 17.0
            elif prof["id"] in ("neem", "amla", "moringa", "lemongrass"):
                if metrics["texture_density"] > 0.09 and metrics["green_leaf"] > 0.28:
                    score += 12.0
            elif prof["id"] in ("kalmegh", "vasaka", "giloy"):
                if metrics["dark_green"] > 0.24:
                    score += 11.0

            # Optional free-text notes bonus
            if notes_q:
                if prof["id"].replace("_", " ") in notes_q:
                    score += 28.0

            # Label cues from ImageNet (when top label happens to catch flower/herb/cabbage-like leaf/lemon grass/cactus/succulent)
            for lbl, p in top_labels[:3]:
                if prof["id"] == "aloe_vera" and any(w in lbl for w in ("cucumber", "zucchini", "pineapple", "cardoon", "artichoke")):
                    score += p * 18.0
                elif prof["id"] in ("ashwagandha", "turmeric_black") and any(w in lbl for w in ("ginger", "sweet potato", "truffle")):
                    score += p * 15.0
                elif prof["id"] == "amla" and any(w in lbl for w in ("lemon", "fig", "granny smith")):
                    score += p * 18.0

            scored.append((prof["id"], round(min(96.0, max(20.0, score)), 1)))

        scored.sort(key=lambda x: x[1], reverse=True)
        top_matches = scored[:3]
        best_id, best_score = top_matches[0]
        second_score = top_matches[1][1] if len(top_matches) > 1 else 0.0
        gap = best_score - second_score

        return {
            "success": True,
            "is_plant": True,
            "primary_plant_id": best_id,
            "confidence": round(min(94.0, max(54.0, best_score)), 1),
            "needs_clue_refinement": gap < 8.0,
            "candidates": [{"plant_id": pid, "score": sc} for pid, sc in top_matches],
            "visual_metrics": metrics,
            "imagenet_context": [lbl for lbl, _ in top_labels[:3]],
        }


herb_analyzer = MedicinalHerbAnalyzer()
